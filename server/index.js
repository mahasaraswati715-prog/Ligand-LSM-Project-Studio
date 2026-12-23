
// Load environment variables
require('./config/env')();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

// CHECK ENVIRONMENT CONFIGURATION
if (!process.env.MONGO_URI) {
  throw Error('Set MONGO_URI in server/.env');
}

if (
  process.env.LOCAL_AUTH === 'true' &&
  (process.env.JWT_SECRET || '').length < 32
) {
  throw Error('Set JWT_SECRET (32+ characters)');
}

if (
  process.env.LOCAL_AUTH !== 'true' &&
  process.env.BOOKING_TRANSACTIONS !== 'true'
) {
  throw Error('Production requires replica-set transactions.');
}

// CREATE EXPRESS APPLICATION
const app = express();

// SECURITY MIDDLEWARE
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        styleSrc: ["'self'", "'unsafe-inline'"]
      }
    }
  })
);

// CORS CONFIGURATION
app.use(
  cors({
    origin:
      process.env.CLIENT_ORIGIN ||
      'http://localhost:3000'
  })
);

// JSON REQUEST BODY PARSER
app.use(
  express.json({
    limit: '1mb'
  })
);

// HEALTH CHECK API
app.get('/api/health', (req, res) => {
  res.json({
    service: 'Ligand Project Studio',
    database: 'connected',
    localAuth: process.env.LOCAL_AUTH === 'true'
  });
});

// AUTHENTICATION ROUTES
app.use(
  '/api/auth',
  require('./routes/authRoutes')
);

// STUDENT ROUTES
app.use(
  '/api/student',
  require('./routes/studentRoutes')
);

// ADMIN ROUTES
app.use(
  '/api/admin',
  require('./routes/adminRoutes')
);

// API NOT FOUND HANDLER
app.use('/api', (req, res) => {
  res.status(404).json({
    message: 'API route not found.'
  });
});

// SERVE REACT FRONTEND BUILD
const dist = path.resolve(
  __dirname,
  '../client/dist'
);

if (fs.existsSync(dist)) {
  app.use(express.static(dist));

  app.get('*', (req, res) => {
    res.sendFile(
      path.join(dist, 'index.html')
    );
  });
}

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {

  // Handle duplicate MongoDB records
  if (err.code === 11000) {
    return res.status(409).json({
      message:
        'Conflict: a booking or unique record already exists. Refresh and try again.'
    });
  }

  // Handle validation and invalid ID errors
  if (
    ['ValidationError', 'CastError'].includes(err.name)
  ) {
    return res.status(400).json({
      message: err.message
    });
  }

  // Log server errors
  if (!err.status || err.status >= 500) {
    console.error(err);
  }

  // Send error response
  res.status(err.status || 500).json({
    message: err.status
      ? err.message
      : 'Server error. Please try again.'
  });
});

// CONNECT DATABASE AND START SERVER
require('./config/db')()
  .then(() => {
    app.listen(
      process.env.PORT || 5000,
      () => {
        console.log(
          'Ligand API ready on port',
          process.env.PORT || 5000
        );
      }
    );
  })
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
