
const express = require('express');
const router = express.Router();

const controller = require('../controllers/adminController');
const { wrap } = require('../services/errors');
const { protect, admin } = require('../middleware/auth');

// Authentication and admin authorization
router.use(protect, admin);

// Admin API routes
const routes = [
  ['get', '/projects', 'projects'],
  ['post', '/projects', 'createProject'],
  ['put', '/projects/:id', 'updateProject'],

  ['get', '/title-sets', 'sets'],
  ['post', '/title-sets', 'createSet'],
  ['put', '/title-sets/:id', 'updateSet'],
  ['patch', '/title-sets/:id/status', 'transitionSet'],

  ['get', '/batches', 'batches'],
  ['post', '/batches', 'createBatch'],

  ['get', '/assignments', 'assignments'],
  ['put', '/assignments', 'assign'],

  ['get', '/bookings', 'bookings'],
  ['get', '/dashboard', 'dashboard'],
  ['get', '/audit', 'audit'],

  ['get', '/students', 'students'],
  ['patch', '/students/:id', 'assignStudent']
];

// Register and validate controller functions
for (const [method, path, handler] of routes) {
  const controllerFunction = controller[handler];

  if (typeof controllerFunction !== 'function') {
    throw new Error(
      `Missing controller function: ${handler} in adminController.js`
    );
  }

  router[method](path, wrap(controllerFunction));
}

module.exports = router;
