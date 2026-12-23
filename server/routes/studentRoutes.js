
const express = require('express');
const router = express.Router();

const controller = require('../controllers/studentController');
const { wrap } = require('../services/errors');
const { protect, student } = require('../middleware/auth');

// Apply authentication and student authorization
// to all routes in this file.
router.use(protect, student);

// GET PROJECT CATALOGUE
router.get(
  '/projects',
  wrap(controller.catalogue)
);

// GET SINGLE PROJECT DETAILS
router.get(
  '/projects/:id',
  wrap(controller.detail)
);

// GET STUDENT BOOKING HISTORY
router.get(
  '/bookings',
  wrap(controller.history)
);

// BOOK A PROJECT
router.post(
  '/bookings',
  wrap(controller.book)
);

// RELEASE A BOOKED PROJECT
router.patch(
  '/bookings/:id/release',
  wrap(controller.release)
);

// Export router
module.exports = router;
