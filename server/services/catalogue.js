
const {
  Project,
  TitleSet,
  Assignment,
  Booking
} = require('../models');

const identity = require('../config/identity');
const { fail } = require('./errors');

// RESOLVE STUDENT'S BATCH AND ASSIGNED TITLE SET
async function resolve(user, session = null, lock = false) {

  // Check whether the student has an active batch
  if (
    !user.batchId ||
    !await identity.getBatch(user.batchId)
  ) {
    fail(
      403,
      'No active batch assigned. Contact your administrator.'
    );
  }

  let assignment;

  // Lock assignment by increasing its revision inside a transaction
  if (lock && session) {
    assignment = await Assignment.findOneAndUpdate(
      {
        batchId: user.batchId,
        assignmentStatus: 'active'
      },
      {
        $inc: { revision: 1 }
      },
      {
        new: true,
        session
      }
    );
  } else {
    assignment = await Assignment.findOne({
      batchId: user.batchId,
      assignmentStatus: 'active'
    }).session(session);
  }

  // Check whether a title set is assigned
  if (!assignment) {
    fail(
      409,
      'Your batch does not have a title set assigned.'
    );
  }

  // Find the approved title set
  const set = await TitleSet.findOne({
    _id: assignment.titleSetId,
    status: 'approved'
  }).session(session);

  if (!set) {
    fail(
      409,
      'No approved title set is available.'
    );
  }

  return {
    assignment,
    set
  };
}

// GET STUDENT PROJECT CATALOGUE
async function catalogue(user) {

  // Resolve student's assigned title set
  const { set } = await resolve(user);

  // Find projects included in the assigned title set
  const projects = await Project.find({
    masterProjectId: {
      $in: set.titles.map(
        title => title.masterProjectId
      )
    }
  }).lean();

  // Find active bookings in the student's batch
  const bookings = await Booking.find({
    batchId: user.batchId,
    status: 'active'
  })
    .select('studentId masterProjectId')
    .lean();

  // Create lookup map for bookings
  const byId = new Map(
    bookings.map(booking => [
      booking.masterProjectId,
      booking
    ])
  );

  // Create lookup map for presentation titles
  const titles = new Map(
    set.titles.map(title => [
      title.masterProjectId,
      title.presentationTitle
    ])
  );

  // Return catalogue data
  return {
    titleSetId: String(set._id),
    setCode: set.setCode,
    version: set.version,
    batchId: user.batchId,

    hasBooking: bookings.some(
      booking => booking.studentId === user.studentId
    ),

    projects: projects.map(project => {

      const booking = byId.get(project.masterProjectId);

      // Remove internal fields from project response
      const {
        canonicalTitle,
        revision,
        __v,
        ...safe
      } = project;

      return {
        ...safe,

        // Batch-specific presentation title
        presentationTitle: titles.get(
          project.masterProjectId
        ),

        // Calculate project availability
        availability:
          booking?.studentId === user.studentId
            ? 'My Booking'
            : project.status === 'inactive'
              ? 'Inactive'
              : booking
                ? 'Booked'
                : 'Available'
      };
    })
  };
}

// EXPORT FUNCTIONS
module.exports = {
  resolve,
  catalogue
};
