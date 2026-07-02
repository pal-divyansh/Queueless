const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  joinQueue,
  getTokenStatus,
  cancelToken,
  getMyHistory,
} = require('../controllers/tokenController');

const router = express.Router();

router.post(
  '/join',
  protect,
  [body('branchId').notEmpty(), body('serviceId').notEmpty()],
  validate,
  joinQueue
);

router.get('/history', protect, getMyHistory);
router.get('/:id/status', protect, getTokenStatus);
router.patch('/:id/cancel', protect, cancelToken);

module.exports = router;
