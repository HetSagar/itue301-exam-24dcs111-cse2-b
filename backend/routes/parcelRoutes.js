const express = require('express');
const controller = require('../controllers/parcelController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();
router.use(authGuard);
router.post('/', authorize('customer'), validateParcel, controller.create);
router.get('/my', authorize('customer'), controller.listMine);
router.get('/agent', authorize('agent', 'admin'), controller.listForAgents);
router.patch('/:id/cancel', authorize('customer'), controller.cancel);
router.patch('/:id/status', authorize('agent', 'admin'), controller.updateStatus);
module.exports = router;
