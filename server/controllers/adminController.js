
const {
  Project,
  TitleSet,
  Batch,
  Assignment,
  Booking,
  Audit,
  User
} = require('../models');

const { fail } = require('../services/errors');
const { mutate } = require('../services/mutation');

const filters = req => {
  const allowedFields = [
    'batchId',
    'studentId',
    'masterProjectId',
    'status'
  ];

  const result = {};

  for (const field of allowedFields) {
    const value = req.query[field];

    if (typeof value !== 'string') continue;

    const cleanedValue = value.trim();

    // Ignore empty values and frontend placeholder values
    if (
      !cleanedValue ||
      cleanedValue === '-' ||
      cleanedValue.toLowerCase() === 'all'
    ) {
      continue;
    }

    result[field] = cleanedValue;
  }

  return result;
};

const audit = (actorId, eventType, entityId, details) =>
  Audit.create({
    actorId,
    eventType,
    entityId,
    details
  });

const cleanText = value => (
  typeof value === 'string' ? value.trim() : ''
);

exports.projects = async (req, res) => {
  res.json(
    await Project.find()
      .sort({ masterProjectId: 1 })
      .lean()
  );
};

exports.createProject = async (req, res) => {
  const project = await mutate(session =>
    Project.create([req.body], { session }).then(result => result[0])
  );

  await audit(
    req.user.studentId,
    'PROJECT_CREATED',
    project.masterProjectId,
    { status: project.status }
  );

  res.status(201).json(project);
};

exports.updateProject = async (req, res) => {
  const project = await mutate(session =>
    Project.findOneAndUpdate(
      { masterProjectId: req.params.id },
      { $set: req.body },
      { new: true, runValidators: true, session }
    )
  );

  if (!project) {
    fail(404, 'Project not found.');
  }

  await audit(
    req.user.studentId,
    'PROJECT_UPDATED',
    project.masterProjectId,
    { status: project.status }
  );

  res.json(project);
};

exports.sets = async (req, res) => {
  res.json(
    await TitleSet.find()
      .sort({ setCode: 1, version: -1 })
      .lean()
  );
};

exports.createSet = async (req, res) => {
  const setCode = cleanText(req.body.setCode);
  const setName = cleanText(req.body.setName);

  if (!setCode || !setName) {
    fail(400, 'Set code and set name are required.');
  }

  if (!Array.isArray(req.body.titles)) {
    fail(400, 'Titles must be an array.');
  }

  const latest = await TitleSet.findOne({ setCode })
    .sort({ version: -1 })
    .lean();

  const set = await mutate(session =>
    TitleSet.create([{
      setCode,
      setName,
      version: latest ? latest.version + 1 : 1,
      status: 'draft',
      titles: req.body.titles,
      createdBy: req.user.studentId
    }], { session }).then(result => result[0])
  );

  await audit(
    req.user.studentId,
    'TITLE_SET_CREATED',
    String(set._id),
    { setCode, setName, version: set.version }
  );

  res.status(201).json(set);
};

exports.updateSet = async (req, res) => {
  const set = await TitleSet.findById(req.params.id);

  if (!set) {
    fail(404, 'Title set not found.');
  }

  if (set.status !== 'draft') {
    fail(409, 'Only draft title sets can be edited.');
  }

  set.setName = cleanText(req.body.setName) || set.setName;
  set.titles = req.body.titles;
  await set.save();

  await audit(
    req.user.studentId,
    'TITLE_SET_UPDATED',
    String(set._id),
    { setCode: set.setCode, version: set.version }
  );

  res.json(set);
};

exports.transitionSet = async (req, res) => {
  const set = await TitleSet.findById(req.params.id);

  if (!set) {
    fail(404, 'Title set not found.');
  }

  const action = req.body.action;

  if (action === 'review' && set.status === 'draft') {
    set.status = 'review';
  } else if (action === 'return' && set.status === 'review') {
    set.status = 'draft';
  } else if (action === 'approve' && set.status === 'review') {
    set.status = 'approved';
    set.approvedBy = req.user.studentId;
    set.approvedAt = new Date();
  } else {
    fail(409, 'Title set cannot perform that status transition.');
  }

  await set.save();

  await audit(
    req.user.studentId,
    'TITLE_SET_TRANSITIONED',
    String(set._id),
    { status: set.status, action }
  );

  res.json(set);
};

exports.batches = async (req, res) => {
  res.json(
    await Batch.find()
      .sort({ batchId: 1 })
      .lean()
  );
};

exports.createBatch = async (req, res) => {
  const batchId = cleanText(req.body.batchId);
  const name = cleanText(req.body.name);

  if (!batchId || !name) {
    fail(400, 'Batch ID and name are required.');
  }

  const batch = await mutate(session =>
    Batch.create([{ batchId, name }], { session }).then(result => result[0])
  );

  await audit(
    req.user.studentId,
    'BATCH_CREATED',
    batch.batchId,
    { name: batch.name }
  );

  res.status(201).json(batch);
};

exports.assignments = async (req, res) => {
  res.json(
    await Assignment.find()
      .populate('titleSetId', 'setCode setName version status')
      .sort({ batchId: 1 })
      .lean()
  );
};

exports.assign = async (req, res) => {
  const batchId = cleanText(req.body.batchId);
  const titleSetId = cleanText(req.body.titleSetId);

  if (!batchId || !titleSetId) {
    fail(400, 'Batch and title set are required.');
  }

  if (!await Batch.exists({ batchId, active: true })) {
    fail(404, 'Active batch not found.');
  }

  const set = await TitleSet.findOne({
    _id: titleSetId,
    status: 'approved'
  });

  if (!set) {
    fail(404, 'Approved title set not found.');
  }

  const assignment = await mutate(session =>
    Assignment.findOneAndUpdate(
      { batchId },
      {
        $set: {
          titleSetId: set._id,
          assignmentStatus: 'active',
          assignedBy: req.user.studentId,
          assignedAt: new Date(),
          version: set.version
        },
        $inc: { revision: 1 }
      },
      { upsert: true, new: true, runValidators: true, session }
    )
  );

  await audit(
    req.user.studentId,
    'BATCH_ASSIGNMENT_UPDATED',
    batchId,
    { titleSetId: String(set._id), version: set.version }
  );

  res.json(assignment);
};


exports.bookings = async (req, res) => {
  try {
    // Get filter values from the frontend
    const query = filters(req);

    // Normalize status
    if (query.status) {
      query.status = query.status.toLowerCase();
    }

    // Debug information
    console.log('Received booking filters:', query);

    // Search bookings in MongoDB
    const bookings = await Booking.find(query)
      .sort({ bookedAt: -1 })
      .lean();

    console.log('Matching bookings:', bookings.length);

    // Return filtered records
    res.status(200).json(bookings);

  } catch (error) {
    console.error('Booking filter error:', error);

    res.status(500).json({
      message: 'Unable to filter bookings.',
      error: error.message
    });
  }
};


exports.dashboard = async (req, res) => {
  const batchId = cleanText(req.query.batchId);

  const [
    totalProjects,
    activeProjects,
    activeBookings,
    releasedBookings,
    assignments
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ status: 'active' }),
    Booking.countDocuments(batchId
      ? { batchId, status: 'active' }
      : { status: 'active' }),
    Booking.countDocuments(batchId
      ? { batchId, status: 'released' }
      : { status: 'released' }),
    Assignment.countDocuments({ assignmentStatus: 'active' })
  ]);

  let availableProjects = null;

  if (batchId) {
    const assignment = await Assignment.findOne({
      batchId,
      assignmentStatus: 'active'
    }).lean();

    if (assignment) {
      const set = await TitleSet.findById(
        assignment.titleSetId
      ).lean();

      if (set) {
        const bookedIds = await Booking.distinct('masterProjectId', {
          batchId,
          status: 'active'
        });

        availableProjects = set.titles.filter(title =>
          !bookedIds.includes(title.masterProjectId)
        ).length;
      }
    }
  }

  res.json({
    totalProjects,
    activeProjects,
    availableProjects,
    activeBookings,
    releasedBookings,
    assignments
  });
};

exports.audit = async (req, res) => {
  res.json(
    await Audit.find()
      .sort({ createdAt: -1 })
      .limit(500)
      .lean()
  );
};

exports.students = async (req, res) => {
  res.json(
    await User.find({ role: 'student' })
      .sort({ studentId: 1 })
      .lean()
  );
};

exports.assignStudent = async (req, res) => {
  const batchId = cleanText(req.body.batchId);

  if (!batchId) {
    fail(400, 'Select a batch.');
  }

  if (!await Batch.exists({ batchId, active: true })) {
    fail(404, 'Active batch not found.');
  }

  const student = await User.findOneAndUpdate(
    { studentId: req.params.id, role: 'student' },
    { $set: { batchId } },
    { new: true, runValidators: true }
  );

  if (!student) {
    fail(404, 'Student not found.');
  }

  await audit(
    req.user.studentId,
    'STUDENT_BATCH_ASSIGNED',
    student.studentId,
    { batchId }
  );

  res.json(student);
};
