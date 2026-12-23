const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

module.exports = function loadEnv() {
  // Get the .env file path
  const file = path.join(__dirname, '..', '.env');

  // Check whether .env file exists
  if (!fs.existsSync(file)) {

    // Read the .env.example template
    const template = fs.readFileSync(
      path.join(__dirname, '..', '.env.example'),
      'utf8'
    );

    // Generate a secure random JWT secret
    const contents = template.replace(
      /^JWT_SECRET=.*$/m,
      'JWT_SECRET=' + crypto.randomBytes(32).toString('hex')
    );

    // Create the .env file
    fs.writeFileSync(file, contents, {
      flag: 'wx',
      mode: 0o600
    });
  }

  // Load environment variables
  require('dotenv').config({ path: file });
};