const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Token = require('../models/Token');
const Queue = require('../models/Queue');
const Branch = require('../models/Branch');
const User = require('../models/User');
const { getPeopleAhead, estimateWaitTime } = require('../services/queueService');
const { sendEmail, emailTemplates } = require('../utils/email');
const { assertOwnership } = require('./branchController');
const { emitQueueUpdate, startOfToday } = require('./queueController');
const { getPagination, buildMeta } = require('../utils/pagination');

const emitTokenUpdate = (req, queueId, token) => {
  const io = req.app.get('io');
  if (io) io.to(`queue:${queueId}`).emit('token:update', token);
};

// @desc    Join a queue — generates a token, position, and ETA
// @route   POST /api/tokens/join
// @access  Private (user)
const joinQueue = asyncHandler(async (req, res) => {
  const { branchId, serviceId } = req.body;

  const branch = await Branch.findById(branchId).populate('businessId', 'name');
  if (!branch) throw new ApiError(404, 'Branch not found');

  let queue = await Queue.findOne({ branchId, serviceId, date: startOfToday() });
  if (!queue || queue.queueStatus === 'closed') {
    throw new ApiError(400, 'This queue is not currently accepting tokens');
  }
  if (queue.queueStatus === 'paused') {
    throw new ApiError(400, 'This queue is currently paused');
  }

  // Prevent a user from holding two active tokens in the same queue
  const existingActive = await Token.findOne({
    userId: req.user._id,
    queueId: queue._id,
    status: { $in: ['waiting', 'serving'] },
  });
  if (existingActive) {
    throw new ApiError(409, 'You already have an active token in this queue');
  }

  queue.totalTokens += 1;
  await queue.save();

  const tokenNumber = queue.totalTokens;
  const peopleAhead = await getPeopleAhead(queue._id, tokenNumber);
  const { estimatedTime } = await estimateWaitTime(serviceId, peopleAhead);

  const token = await Token.create({
    userId: req.user._id,
    queueId: queue._id,
    tokenNumber,
    estimatedTime,
  });

  await User.findByIdAndUpdate(req.user._id, { $push: { queueHistory: token._id } });

  emitQueueUpdate(req, queue);
  emitTokenUpdate(req, queue._id, token);

  sendEmail({
    to: req.user.email,
    ...emailTemplates.tokenConfirmation({
      name: req.user.name,
      businessName: branch.businessId?.name || branch.name,
      tokenNumber,
      estimatedTime: estimatedTime.toLocaleTimeString(),
    }),
  });

  res.status(201).json(new ApiResponse(201, { token, peopleAhead, estimatedTime }, 'Token issued'));
});

// @desc    Get live status of the current user's token (position, wait time)
// @route   GET /api/tokens/:id/status
// @access  Private (token owner)
const getTokenStatus = asyncHandler(async (req, res) => {
  const token = await Token.findById(req.params.id).populate('queueId');
  if (!token) throw new ApiError(404, 'Token not found');
  if (String(token.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to view this token');
  }

  const queue = token.queueId;
  const peopleAhead = await getPeopleAhead(queue._id, token.tokenNumber);
  const { estimatedTime, avgServiceTime } = await estimateWaitTime(queue.serviceId, peopleAhead);

  res.status(200).json(new ApiResponse(200, {
    token,
    currentToken: queue.currentToken,
    peopleAhead,
    estimatedTime,
    avgServiceTime,
  }));
});

// @desc    Cancel a token
// @route   PATCH /api/tokens/:id/cancel
// @access  Private (token owner)
const cancelToken = asyncHandler(async (req, res) => {
  const token = await Token.findById(req.params.id);
  if (!token) throw new ApiError(404, 'Token not found');
  if (String(token.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to cancel this token');
  }
  if (!['waiting'].includes(token.status)) {
    throw new ApiError(400, `Cannot cancel a token with status "${token.status}"`);
  }

  token.status = 'cancelled';
  await token.save();

  const queue = await Queue.findById(token.queueId);
  emitQueueUpdate(req, queue);
  emitTokenUpdate(req, queue._id, token);

  res.status(200).json(new ApiResponse(200, { token }, 'Token cancelled'));
});

// @desc    Get current user's queue history
// @route   GET /api/tokens/history
// @access  Private (user)
const getMyHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);

  const filter = { userId: req.user._id };
  const [tokens, total] = await Promise.all([
    Token.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate({ path: 'queueId', populate: [{ path: 'branchId' }, { path: 'serviceId' }] }),
    Token.countDocuments(filter),
  ]);

  res.status(200).json(new ApiResponse(200, { tokens, meta: buildMeta(page, limit, total) }));
});

// --- Business-owner token management ---

const loadQueueAndAssertOwner = async (queueId, user) => {
  const queue = await Queue.findById(queueId);
  if (!queue) throw new ApiError(404, 'Queue not found');
  const branch = await Branch.findById(queue.branchId);
  await assertOwnership(branch.businessId, user);
  return queue;
};

// @desc    Mark the next waiting token as currently being served
// @route   PATCH /api/queues/:queueId/next
// @access  Private (owner)
const markNextToken = asyncHandler(async (req, res) => {
  const queue = await loadQueueAndAssertOwner(req.params.queueId, req.user);

  // Complete the currently-serving token, if any
  const currentlyServing = await Token.findOne({ queueId: queue._id, status: 'serving' });
  if (currentlyServing) {
    currentlyServing.status = 'completed';
    currentlyServing.completedAt = new Date();
    await currentlyServing.save();
  }

  const next = await Token.findOne({ queueId: queue._id, status: 'waiting' }).sort('tokenNumber');
  if (!next) {
    throw new ApiError(400, 'No waiting tokens left in this queue');
  }

  next.status = 'serving';
  next.calledAt = new Date();
  await next.save();

  queue.currentToken = next.tokenNumber;
  await queue.save();

  emitQueueUpdate(req, queue);
  emitTokenUpdate(req, queue._id, next);

  // Notify the next-in-line user that their turn is approaching
  const upcoming = await Token.find({ queueId: queue._id, status: 'waiting' }).sort('tokenNumber').limit(1).populate('userId');
  if (upcoming[0] && !upcoming[0].notifiedNearTurn) {
    const branch = await Branch.findById(queue.branchId).populate('businessId', 'name');
    sendEmail({
      to: upcoming[0].userId.email,
      ...emailTemplates.turnApproaching({
        name: upcoming[0].userId.name,
        businessName: branch.businessId.name,
        tokenNumber: upcoming[0].tokenNumber,
        peopleAhead: 0,
      }),
    });
    upcoming[0].notifiedNearTurn = true;
    await upcoming[0].save();
  }

  res.status(200).json(new ApiResponse(200, { queue, currentToken: next }, 'Advanced to next token'));
});

// @desc    Skip the currently serving token
// @route   PATCH /api/queues/:queueId/skip
// @access  Private (owner)
const skipToken = asyncHandler(async (req, res) => {
  const queue = await loadQueueAndAssertOwner(req.params.queueId, req.user);

  const serving = await Token.findOne({ queueId: queue._id, status: 'serving' });
  if (!serving) throw new ApiError(400, 'No token is currently being served');

  serving.status = 'skipped';
  await serving.save();

  emitQueueUpdate(req, queue);
  emitTokenUpdate(req, queue._id, serving);

  res.status(200).json(new ApiResponse(200, { token: serving }, 'Token skipped'));
});

// @desc    Mark the currently serving token as completed
// @route   PATCH /api/queues/:queueId/complete
// @access  Private (owner)
const completeToken = asyncHandler(async (req, res) => {
  const queue = await loadQueueAndAssertOwner(req.params.queueId, req.user);

  const serving = await Token.findOne({ queueId: queue._id, status: 'serving' });
  if (!serving) throw new ApiError(400, 'No token is currently being served');

  serving.status = 'completed';
  serving.completedAt = new Date();
  await serving.save();

  emitQueueUpdate(req, queue);
  emitTokenUpdate(req, queue._id, serving);

  res.status(200).json(new ApiResponse(200, { token: serving }, 'Token marked complete'));
});

module.exports = {
  joinQueue,
  getTokenStatus,
  cancelToken,
  getMyHistory,
  markNextToken,
  skipToken,
  completeToken,
};
