const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Root redirect
router.get('/', (req, res) => {
  if (req.session?.userId) {
    return res.redirect('/tasks');
  }
  res.redirect('/login');
});

// Auth routes
router.get('/register', authController.showRegister);
router.post('/register', authController.register);

router.get('/login', authController.showLogin);
router.post('/login', authController.login);

router.post('/logout', authController.logout);

module.exports = router;