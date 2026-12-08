const express = require('express');
const controller = require('../controllers/hubController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
router.get('/', controller.list);
router.patch('/:id', authGuard, authorize('agent', 'admin'), controller.toggle);
module.exports = router;
