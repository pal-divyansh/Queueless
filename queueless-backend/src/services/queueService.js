const Token = require('../models/Token');
const Service = require('../models/Service');

/**
 * Counts how many tokens are still waiting ahead of a given token in its queue.
 */
const getPeopleAhead = async (queueId, tokenNumber) => {
  const count = await Token.countDocuments({
    queueId,
    status: 'waiting',
    tokenNumber: { $lt: tokenNumber },
  });
  return count;
};

/**
 * Estimates the wait time (in minutes) and the projected serve timestamp
 * for a new token, based on the service's average handling time and
 * how many people are currently waiting ahead.
 */
const estimateWaitTime = async (serviceId, peopleAhead) => {
  const service = await Service.findById(serviceId).select('avgServiceTime');
  const avgServiceTime = service?.avgServiceTime || 5; // minutes, fallback default
  const waitMinutes = peopleAhead * avgServiceTime;
  const estimatedTime = new Date(Date.now() + waitMinutes * 60 * 1000);
  return { waitMinutes, estimatedTime, avgServiceTime };
};

/**
 * Returns the next sequential token number for a queue.
 */
const getNextTokenNumber = async (queue) => {
  return queue.totalTokens + 1;
};

module.exports = { getPeopleAhead, estimateWaitTime, getNextTokenNumber };
