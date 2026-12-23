
// Load environment variables
require('../config/env')();

const mongoose = require('mongoose');
const { User } = require('../models');

// Main function
(async () => {
  try {
    // Check whether local authentication is enabled
    if (process.env.LOCAL_AUTH !== 'true') {
      throw Error(
        'Manage admin accounts in the existing LSM.'
      );
    }

    // Get email from command-line arguments
    const email = (process.argv[2] || '')
      .trim()
      .toLowerCase();

    // Validate email
    if (!email || !email.includes('@')) {
      throw Error(
        'Usage: npm run make-admin -- your@email.com'
      );
    }

    // Connect to MongoDB
    await require('../config/db')();

    // Find registered user
    const account = await User.findOne({ email });

    if (!account) {
      throw Error(
        'Register this email on the website first.'
      );
    }

    // Do not convert an account already assigned to a student batch
    if (account.batchId) {
      throw Error(
        'Choose a separate account that has not been assigned to a student batch.'
      );
    }

    // Change user role to admin
    account.role = 'admin';

    // Save changes in MongoDB
    await account.save();

    console.log(
      'Administrator enabled for ' +
      email +
      '. Log out and sign in again.'
    );

  } catch (err) {
    console.error(err.message);
    process.exitCode = 1;

  } finally {
    // Close MongoDB connection
    await mongoose.disconnect();
  }
})();
