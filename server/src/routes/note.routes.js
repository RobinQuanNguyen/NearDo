const express = require('express');
const notes = require('../controllers/note.controller');

const router = express.Router();
router.post('/', notes.create);
router.get('/', notes.list);
router.patch('/:id', notes.update);
router.delete('/:id', notes.remove);

module.exports = router;
