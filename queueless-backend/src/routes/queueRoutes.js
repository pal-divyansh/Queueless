const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  startQueue,
  pauseQueue,
  closeQueue,
  getQueueStatus,
} = require('../controllers/queueController');
const { markNextToken, skipToken, completeToken } = require('../controllers/tokenController');

const router = express.Router();

router.post(
  '/start',
  protect,
  authorize('business_owner', 'admin'),
  [body('branchId').notEmpty(), body('serviceId').notEmpty()],
  validate,
  startQueue
);

router.get('/:id', getQueueStatus);
router.patch('/:id/pause', protect, authorize('business_owner', 'admin'), pauseQueue);
router.patch('/:id/close', protect, authorize('business_owner', 'admin'), closeQueue);

// Owner token controls operate on a queue's current/next token
router.patch('/:queueId/next', protect, authorize('business_owner', 'admin'), markNextToken);
router.patch('/:queueId/skip', protect, authorize('business_owner', 'admin'), skipToken);
router.patch('/:queueId/complete', protect, authorize('business_owner', 'admin'), completeToken);

module.exports = router;
