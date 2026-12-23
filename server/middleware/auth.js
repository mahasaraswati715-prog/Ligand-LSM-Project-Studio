
const identity = require('../config/identity');
const { wrap, fail } = require('../services/errors');

// ========================================
// AUTHENTICATION MIDDLEWARE
// ========================================

const protect = wrap(async (req, res, next) => {

  // Verify user identity
  req.user = await identity.authenticate(req);

  // Check whether valid student/admin identity exists
  if (!req.user || !req.user.studentId) {
    fail(401, 'Invalid identity.');
  }

  // Continue to the next middleware or route
  next();
});

// ========================================
// ROLE-BASED AUTHORIZATION
// ========================================

const role = roleName => (req, res, next) => {

  // Check user's role
  if (req.user.role === roleName) {
    return next();
  }

  // Reject unauthorized access
  return res.status(403).json({
    message: 'You do not have permission.'
  });
};

// Export middleware
module.exports = {
  protect,
  admin: role('admin'),
  student: role('student')
};
