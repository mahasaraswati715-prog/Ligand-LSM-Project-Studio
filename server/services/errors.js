
// CUSTOM HTTP ERROR CLASS
class HttpError extends Error {
  constructor(status, message) {
    super(message);

    this.status = status;
  }
}

// FUNCTION TO THROW AN HTTP ERROR
const fail = (status, message) => {
  throw new HttpError(status, message);
};

// ASYNC ERROR HANDLER
const wrap = fn => {
  if (typeof fn !== 'function') {
    throw new TypeError('wrap expects a middleware or route handler function');
  }

  return (req, res, next) => {
    try {
      return Promise.resolve(fn(req, res, next)).catch(next);
    } catch (error) {
      return next(error);
    }
  };
};

// EXPORT FUNCTIONS
module.exports = {
  fail,
  wrap
};
