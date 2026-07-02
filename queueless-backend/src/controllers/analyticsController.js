const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Branch = require('../models/Branch');
const { getBranchAnalytics } = require('../services/analyticsService');
const { assertOwnership } = require('./branchController');

// @desc    Get today's analytics for a branch (active queue, completed, skipped, avg time, satisfaction)
// @route   GET /api/branches/:branchId/analytics
// @access  Private (owner)
const getAnalytics = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.branchId);
  if (!branch) throw new ApiError(404, 'Branch not found');
  await assertOwnership(branch.businessId, req.user);

  const analytics = await getBranchAnalytics(branch._id);
  res.status(200).json(new ApiResponse(200, { analytics }));
});

module.exports = { getAnalytics };
