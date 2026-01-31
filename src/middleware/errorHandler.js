const logger = require('../config/logger');

function errorHandler(err, req, res, next) {
  // Log the error
  logger.error('Error occurred', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    url: req.url,
    method: req.method,
    userId: req.session?.userId
  });

  // Determine status code
  const status = err.status || err.statusCode || 500;
  
  // Handle duplicate key error (MongoDB)
  if (err.code === 11000) {
    if (req.accepts('html')) {
      req.flash('error', 'A record with that value already exists');
      return res.redirect('back');
    }
    return res.status(400).json({ error: 'Duplicate entry' });
  }

  // Handle validation errors (Mongoose)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    if (req.accepts('html')) {
      req.flash('error', messages.join(', '));
      return res.redirect('back');
    }
    return res.status(400).json({ error: messages });
  }

  // Respond based on content type
  if (req.accepts('html')) {
    res.status(status).render('error', {
      message: process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message,
      status,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
  } else {
    res.status(status).json({
      error: process.env.NODE_ENV === 'production' ? 'An error occurred' : err.message
    });
  }
}

module.exports = { errorHandler };