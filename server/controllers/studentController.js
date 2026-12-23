
const { Project, Booking } = require('../models');

const {
  resolve,
  catalogue
} = require('../services/catalogue');

const { mutate } = require('../services/mutation');
const { fail } = require('../services/errors');

// ========================================
// STUDENT PROJECT CATALOGUE
// ========================================

// Get projects available for the logged-in student's batch
exports.catalogue = async (req, res) => {
  res.json(await catalogue(req.user));
};

// ========================================
// PROJECT DETAILS
// ========================================

// Get one project by masterProjectId
exports.detail = async (req, res) => {
  const data = await catalogue(req.user);

  const project = data.projects.find(
    p => p.masterProjectId === req.params.id
  );

  if (!project) {
    fail(404, 'Project not in your batch catalogue.');
  }

  res.json({
    project,
    hasBooking: data.hasBooking,
    titleSetId: data.titleSetId
  });
};

// ========================================
// BOOK PROJECT
// ========================================

exports.book = async (req, res) => {
  const id = req.body.masterProjectId;

  if (typeof id !== 'string') {
    fail(400, 'Select a project.');
  }

  const user = req.user;

  const result = await mutate(async session => {

    // Get the approved title set assigned to the student's batch
    const { set } = await resolve(user, session, true);

    // Find the presentation title for the selected project
    const title = set.titles.find(
      t => t.masterProjectId === id
    );

    if (!title) {
      fail(404, 'Project not in your batch catalogue.');
    }

    // Check whether the student's catalogue has changed
    if (
      req.body.titleSetId !== String(set._id) ||
      req.body.presentationTitle !== title.presentationTitle
    ) {
      fail(
        409,
        'Your catalogue changed. Reopen the project before booking.'
      );
    }

    // Check whether the master project is active
    const filter = {
      masterProjectId: id,
      status: 'active'
    };

    const project = session
      ? await Project.findOneAndUpdate(
          filter,
          { $inc: { revision: 1 } },
          { session, new: true }
        )
      : await Project.findOne(filter);

    if (!project) {
      fail(409, 'Project is inactive or missing.');
    }

    // Check whether student already has an active booking
    if (
      await Booking.exists({
        studentId: user.studentId,
        batchId: user.batchId,
        status: 'active'
      }).session(session)
    ) {
      fail(
        409,
        'Release your current booking before selecting another.'
      );
    }

    // Check whether another student booked this project
    // in the same batch
    if (
      await Booking.exists({
        masterProjectId: id,
        batchId: user.batchId,
        status: 'active'
      }).session(session)
    ) {
      fail(
        409,
        'This project is already booked in your batch.'
      );
    }

    // Create booking record
    const [booking] = await Booking.create(
      [{
        studentId: user.studentId,
        batchId: user.batchId,
        masterProjectId: id,
        presentationTitleSnapshot: title.presentationTitle,
        titleSetId: set._id,
        titleSetVersion: set.version
      }],
      { session }
    );

    return booking;
  });

  res.status(201).json(result);
};

// ========================================
// STUDENT BOOKING HISTORY
// ========================================

exports.history = async (req, res) => {
  res.json(
    await Booking.find({
      studentId: req.user.studentId
    })
      .sort({ bookedAt: -1 })
      .lean()
  );
};

// ========================================
// RELEASE PROJECT BOOKING
// ========================================

exports.release = async (req, res) => {
  const reason = req.body.reason ?? '';

  // Validate release reason
  if (
    typeof reason !== 'string' ||
    reason.length > 500
  ) {
    fail(400, 'Reason must be at most 500 characters.');
  }

  // Find only the logged-in student's active booking
  const filter = {
    _id: req.params.id,
    studentId: req.user.studentId,
    status: 'active'
  };

  // Update booking status
  const b = await mutate(session =>
    Booking.findOneAndUpdate(
      filter,
      {
        $set: {
          status: 'released',
          releasedAt: new Date(),
          releaseReason: reason,
          releasedBy: req.user.studentId
        }
      },
      {
        new: true,
        session
      }
    )
  );

  if (!b) {
    fail(
      409,
      'Active booking not found or already released.'
    );
  }

  res.json(b);
};
