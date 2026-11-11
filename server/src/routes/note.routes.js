const express = require('express');
const notes = require('../controllers/note.controller');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);
router.post('/', notes.create);
router.get('/', notes.list);
router.patch('/:id', notes.update);
router.delete('/:id', notes.remove);

module.exports = router;
