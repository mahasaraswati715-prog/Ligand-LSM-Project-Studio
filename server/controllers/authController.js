
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const { User } = require('../models');
const { fail } = require('../services/errors');

// Return only public user information
const publicUser = u => ({
  studentId: u.studentId,
  name: u.name,
  email: u.email,
  role: u.role,
  batchId: u.batchId
});

// Generate JWT session
function session(u) {
  return {
    user: publicUser(u),

    token: jwt.sign(
      { sub: String(u._id) },
      process.env.JWT_SECRET,
      {
        algorithm: 'HS256',
        expiresIn: '8h'
      }
    )
  };
}

// Allow authentication only in local mode
function localOnly() {
  if (process.env.LOCAL_AUTH !== 'true') {
    fail(403, 'Use the existing LSM sign-in.');
  }
}

// ========================================
// STUDENT LOGIN
// ========================================

exports.login = async (req, res) => {
  localOnly();

  const { email, password } = req.body;

  if (
    typeof email !== 'string' ||
    typeof password !== 'string'
  ) {
    fail(400, 'Enter email and password.');
  }

  // Find student using email
  const u = await User.findOne({
    email: email.trim().toLowerCase()
  }).select('+passwordHash');

  // Verify password
  if (
    !u ||
    !await bcrypt.compare(password, u.passwordHash)
  ) {
    fail(401, 'Invalid email or password.');
  }

  // Send user information and JWT token
  res.json(session(u));
};

// ========================================
// STUDENT REGISTRATION
// ========================================

exports.register = async (req, res) => {
  localOnly();

  const { name, email, password } = req.body;

  // Validate registration details
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof email !== 'string' ||
    !/^\S+@\S+\.\S+$/.test(email) ||
    typeof password !== 'string' ||
    password.length < 8 ||
    password.length > 72
  ) {
    fail(
      400,
      'Enter a name, valid email and password of 8–72 characters.'
    );
  }

  // Create student account
  const u = await User.create({
    studentId: 'STU-' + crypto.randomUUID(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await bcrypt.hash(password, 12),
    role: 'student',
    batchId: ''
  });

  // Return registered user and token
  res.status(201).json(session(u));
};

// ========================================
// CURRENT LOGGED-IN USER
// ========================================

exports.me = async (req, res) => {
  res.json({
    user: publicUser(req.user)
  });
};
