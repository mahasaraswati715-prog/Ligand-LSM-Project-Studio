
const mongoose = require('mongoose');
const { Schema } = mongoose;

// Common schema function
const schema = (fields, options = {}) =>
  new Schema(fields, {
    timestamps: true,
    ...options
  });

// Common field definitions
const str = {
  type: String,
  trim: true,
  required: true
};

const optional = {
  type: String,
  trim: true,
  default: ''
};

const list = {
  type: [String],
  default: []
};

// 1. PROJECT MODEL
const project = schema({
  masterProjectId: {
    ...str,
    unique: true,
    immutable: true
  },
  canonicalTitle: str,
  category: str,
  description: str,
  problemStatement: str,
  proposedSolution: str,
  innovation: optional,
  features: list,
  technologyStack: list,
  modules: list,
  applications: list,
  expectedOutcome: str,
  status: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  revision: {
    type: Number,
    default: 0
  }
});

// 2. TITLE SET MODEL
const titleSet = schema({
  setCode: str,
  setName: str,
  version: {
    type: Number,
    default: 1
  },
  status: {
    type: String,
    enum: ['draft', 'review', 'approved'],
    default: 'draft'
  },
  titles: [
    new Schema(
      {
        masterProjectId: str,
        presentationTitle: str
      },
      { _id: false }
    )
  ],
  createdBy: str,
  approvedBy: optional,
  approvedAt: Date
});

titleSet.index(
  { setCode: 1, version: 1 },
  { unique: true }
);

// 3. ASSIGNMENT MODEL
const assignment = schema({
  batchId: {
    ...str,
    unique: true
  },
  titleSetId: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTitleSet',
    required: true
  },
  assignmentStatus: {
    type: String,
    enum: ['active', 'inactive'],
    default: 'active'
  },
  assignedBy: str,
  assignedAt: Date,
  version: {
    type: Number,
    default: 1
  },
  revision: {
    type: Number,
    default: 0
  }
});

// 4. BOOKING MODEL
const booking = schema({
  studentId: str,
  batchId: str,
  masterProjectId: str,
  presentationTitleSnapshot: str,
  titleSetId: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTitleSet',
    required: true
  },
  titleSetVersion: Number,
  status: {
    type: String,
    enum: ['active', 'released'],
    default: 'active'
  },
  bookedAt: {
    type: Date,
    default: Date.now
  },
  releasedAt: Date,
  releaseReason: optional,
  releasedBy: optional
});

// Booking indexes
booking.index(
  { studentId: 1, batchId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'active' }
  }
);

booking.index(
  { masterProjectId: 1, batchId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'active' }
  }
);

booking.index({ studentId: 1, bookedAt: -1 });
booking.index({ batchId: 1, status: 1, bookedAt: -1 });

// 5. AUDIT MODEL
const audit = schema({
  actorId: str,
  eventType: str,
  entityId: str,
  details: Schema.Types.Mixed
});

// 6. USER MODEL
// Used for standalone development authentication.
// Production uses the existing LSM adapter.
const user = schema({
  studentId: {
    ...str,
    unique: true
  },
  name: str,
  email: {
    ...str,
    lowercase: true,
    unique: true
  },
  passwordHash: {
    ...str,
    select: false
  },
  role: {
    type: String,
    enum: ['student', 'admin'],
    default: 'student'
  },
  batchId: optional
});

// 7. BATCH MODEL
const batch = schema({
  batchId: {
    ...str,
    unique: true
  },
  name: str,
  active: {
    type: Boolean,
    default: true
  }
});

// EXPORT ALL MODELS
module.exports = {
  Project: mongoose.model('Project', project, 'projects'),

  TitleSet: mongoose.model(
    'ProjectTitleSet',
    titleSet,
    'projectTitleSets'
  ),

  Assignment: mongoose.model(
    'BatchTitleAssignment',
    assignment,
    'batchTitleAssignments'
  ),

  Booking: mongoose.model(
    'ProjectBooking',
    booking,
    'projectBookings'
  ),

  Audit: mongoose.model(
    'ProjectAudit',
    audit,
    'projectModuleAudit'
  ),

  User: mongoose.model('User', user, 'users'),

  Batch: mongoose.model('Batch', batch, 'batches')
};
