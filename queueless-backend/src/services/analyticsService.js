const Token = require('../models/Token');
const Queue = require('../models/Queue');
const Review = require('../models/Review');
const Branch = require('../models/Branch');

/**
 * Computes today's dashboard stats for a given branch:
 * active queue size, completed, skipped, avg service time, satisfaction.
 */
const getBranchAnalytics = async (branchId) => {
  const startOfDay = new Date(new Date().setHours(0, 0, 0, 0));
  const endOfDay = new Date(new Date().setHours(23, 59, 59, 999));

  const queues = await Queue.find({ branchId, date: { $gte: startOfDay, $lte: endOfDay } });
  const queueIds = queues.map((q) => q._id);

  const [waiting, completed, skipped, cancelled, completedTokens] = await Promise.all([
    Token.countDocuments({ queueId: { $in: queueIds }, status: 'waiting' }),
    Token.countDocuments({ queueId: { $in: queueIds }, status: 'completed' }),
    Token.countDocuments({ queueId: { $in: queueIds }, status: 'skipped' }),
    Token.countDocuments({ queueId: { $in: queueIds }, status: 'cancelled' }),
    Token.find({ queueId: { $in: queueIds }, status: 'completed', calledAt: { $ne: null }, completedAt: { $ne: null } }),
  ]);

  const totalCustomersToday = waiting + completed + skipped + cancelled;

  let avgServiceTimeMinutes = 0;
  if (completedTokens.length > 0) {
    const totalMs = completedTokens.reduce(
      (sum, t) => sum + (new Date(t.completedAt) - new Date(t.calledAt)),
      0
    );
    avgServiceTimeMinutes = Math.round(totalMs / completedTokens.length / 60000);
  }

  const branch = await Branch.findById(branchId).populate('businessId', 'ratingsAverage ratingsCount');

  return {
    activeQueueSize: waiting,
    totalCustomersToday,
    completedTokens: completed,
    skippedTokens: skipped,
    cancelledTokens: cancelled,
    avgServiceTimeMinutes,
    customerSatisfaction: branch?.businessId?.ratingsAverage || 0,
    ratingsCount: branch?.businessId?.ratingsCount || 0,
  };
};

/**
 * Recomputes a business's aggregate rating from all its reviews.
 */
const recalculateBusinessRating = async (businessId) => {
  const Business = require('../models/Business');
  const stats = await Review.aggregate([
    { $match: { businessId } },
    { $group: { _id: '$businessId', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (stats.length > 0) {
    await Business.findByIdAndUpdate(businessId, {
      ratingsAverage: Math.round(stats[0].avgRating * 10) / 10,
      ratingsCount: stats[0].count,
    });
  } else {
    await Business.findByIdAndUpdate(businessId, { ratingsAverage: 0, ratingsCount: 0 });
  }
};

module.exports = { getBranchAnalytics, recalculateBusinessRating };
