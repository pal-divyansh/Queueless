const express = require('express');
const { protect } = require('../middleware/auth');
const { getBranchById, updateBranch, deleteBranch } = require('../controllers/branchController');
const { getAnalytics } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/:id', getBranchById);
router.patch('/:id', protect, updateBranch);
router.delete('/:id', protect, deleteBranch);
router.get('/:branchId/analytics', protect, getAnalytics);

module.exports = router;
