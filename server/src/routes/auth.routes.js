const express = require('express');
const { signup, login, logout } = require('../controllers/auth.controller');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user._id.toString(), name: req.user.name, email: req.user.email } });
});

module.exports = router;
