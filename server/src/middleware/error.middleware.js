export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let message = err.message || 'Internal server error';

  // PostgreSQL error codes
  if (err.code === '23505') {
    status = 409;
    message = 'That value already exists (duplicate)';
  } else if (err.code === '23503') {
    status = 400;
    message = 'A related record does not exist';
  } else if (err.code === '23514') {
    status = 400;
    message = 'A value violates a database constraint';
  } else if (err.code === '22P02') {
    status = 400;
    message = 'Invalid identifier or value';
  }

  if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  }

  if (status >= 500) console.error(err);
  res.status(status).json({ message });
}
