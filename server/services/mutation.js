
const mongoose = require('mongoose');

// Local single-process development serializes metadata/booking writes.
// Production uses MongoDB replica-set transactions.

let tail = Promise.resolve();

// MUTATION FUNCTION
async function mutate(fn) {

  // TRANSACTION MODE
  if (process.env.BOOKING_TRANSACTIONS === 'true') {

    // Start MongoDB session
    const session = await mongoose.startSession();

    try {
      // Execute operation inside transaction
      return await session.withTransaction(() => fn(session));

    } finally {
      // Close MongoDB session
      await session.endSession();
    }
  }

  // LOCAL DEVELOPMENT MODE
  // Execute write operations one after another.
  const promise = tail.then(() => fn(null));

  // Keep the queue working even if one operation fails.
  tail = promise.catch(() => {});

  return promise;
}

// EXPORT FUNCTION
module.exports = {
  mutate
};
