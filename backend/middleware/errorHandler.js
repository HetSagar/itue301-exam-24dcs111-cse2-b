function notFoundHandler(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let message = err.message || 'An unexpected server error occurred.';
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors).map((item) => item.message).join(' ');
  } else if (err.code === 11000) {
    status = 409;
    message = 'A record with that value already exists.';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'The supplied identifier is invalid.';
  }
  if (status >= 500) console.error('[ERROR]', message);
  res.status(status).json({ success: false, message });
}

module.exports = { notFoundHandler, errorHandler };
