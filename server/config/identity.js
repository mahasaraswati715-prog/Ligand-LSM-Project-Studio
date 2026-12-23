const jwt = require('jsonwebtoken');
const { User, Batch } = require('../models');
const { fail } = require('../services/errors');
const path = require('path');

// Check whether local authentication is enabled
const local = process.env.LOCAL_AUTH === 'true';

// If local authentication is disabled,
// an existing LSM adapter must be configured.
if (!local && !process.env.LSM_ADAPTER_PATH) {
  throw new Error(
    'Configure LSM_ADAPTER_PATH for the existing LSM identity integration.'
  );
}

// Export the appropriate authentication adapter
module.exports = local
  ? {
      // Authenticate the logged-in user
      async authenticate(req) {
        const token = req.headers.authorization
          ?.match(/^Bearer (.+)$/)?.[1];

        if (!token) {
          fail(401, 'Please sign in.');
        }

        let claims;

        try {
          claims = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
          );
        } catch {
          fail(401, 'Session expired. Sign in again.');
        }

        // Find user using JWT subject ID
        const user = await User.findById(claims.sub).lean();

        if (!user) {
          fail(401, 'Account not found.');
        }

        return user;
      },

      // Find an active batch using batchId
      async getBatch(batchId) {
        return Batch.findOne({
          batchId,
          active: true
        }).lean();
      },

      // Get all active batches
      async listBatches() {
        return Batch.find({
          active: true
        })
          .sort({ batchId: 1 })
          .lean();
      }
    }

  // Load the actual LSM authentication adapter
  : require(
      path.resolve(process.env.LSM_ADAPTER_PATH)
    );