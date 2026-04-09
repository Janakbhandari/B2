/**
 * Centralized error handling middleware for the API.
 * Catches all errors and returns a consistent JSON response.
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);

  // SQLite constraint errors
  if (err.message && err.message.includes('SQLITE_CONSTRAINT')) {
    return res.status(400).json({
      success: false,
      error: 'Database constraint violation. Please check your input data.'
    });
  }

  // Validation errors
  if (err.status === 400) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Bad request'
    });
  }

  // Not found errors
  if (err.status === 404) {
    return res.status(404).json({
      success: false,
      error: err.message || 'Resource not found'
    });
  }

  // Default to 500 server error
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error'
  });
};

module.exports = errorHandler;
