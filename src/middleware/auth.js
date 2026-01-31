const User = require('../models/User');

function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  
  if (req.accepts('html')) {
    return res.redirect('/login');
  }
  
  return res.status(401).json({ error: 'Unauthorized' });
}

async function attachUser(req, res, next) {
  if (!req.session?.userId) {
    return next();
  }

  try {
    const user = await User.findById(req.session.userId);
    if (!user) {
      req.session.destroy(() => {
        res.redirect('/login');
      });
      return;
    }
    
    req.user = user;
    res.locals.currentUser = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireAuth, attachUser };