const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Queue = require('../models/Queue');
const Branch = require('../models/Branch');
const Service = require('../models/Service');
const Token = require('../models/Token');
const { assertOwnership } = require('./branchController');

const startOfToday = () => new Date(new Date().setHours(0, 0, 0, 0));

const emitQueueUpdate = (req, queue) => {
  const io = req.app.get('io');
  if (io) io.to(`queue:${queue._id}`).emit('queue:update', queue);
};

// @desc    Start (or fetch today's) queue for a branch+service
// @route   POST /api/queues/start
// @access  Private (owner)
const startQueue = asyncHandler(async (req, res) => {
  const { branchId, serviceId } = req.body;

  const branch = await Branch.findById(branchId);
  if (!branch) throw new ApiError(404, 'Branch not found');
  await assertOwnership(branch.businessId, req.user);

  const service = await Service.findById(serviceId);
  if (!service) throw new ApiError(404, 'Service not found');

  let queue = await Queue.findOne({ branchId, serviceId, date: startOfToday() });
  if (!queue) {
    queue = await Queue.create({ branchId, serviceId, queueStatus: 'active' });
  } else {
    queue.queueStatus = 'active';
    await queue.save();
  }

  branch.activeQueue = queue._id;
  branch.status = 'open';
  await branch.save();

  emitQueueUpdate(req, queue);
  res.status(200).json(new ApiResponse(200, { queue }, 'Queue started'));
});

// @desc    Pause an active queue
// @route   PATCH /api/queues/:id/pause
// @access  Private (owner)
const pauseQueue = asyncHandler(async (req, res) => {
  const queue = await Queue.findById(req.params.id);
  if (!queue) throw new ApiError(404, 'Queue not found');

  const branch = await Branch.findById(queue.branchId);
  await assertOwnership(branch.businessId, req.user);

  queue.queueStatus = 'paused';
  await queue.save();
  branch.status = 'paused';
  await branch.save();

  emitQueueUpdate(req, queue);
  res.status(200).json(new ApiResponse(200, { queue }, 'Queue paused'));
});

// @desc    Close a queue for the day
// @route   PATCH /api/queues/:id/close
// @access  Private (owner)
const closeQueue = asyncHandler(async (req, res) => {
  const queue = await Queue.findById(req.params.id);
  if (!queue) throw new ApiError(404, 'Queue not found');

  const branch = await Branch.findById(queue.branchId);
  await assertOwnership(branch.businessId, req.user);

  queue.queueStatus = 'closed';
  await queue.save();
  branch.status = 'closed';
  await branch.save();

  emitQueueUpdate(req, queue);
  res.status(200).json(new ApiResponse(200, { queue }, 'Queue closed'));
});

// @desc    Get live queue status (current token, waiting list)
// @route   GET /api/queues/:id
// @access  Public
const getQueueStatus = asyncHandler(async (req, res) => {
  const queue = await Queue.findById(req.params.id).populate('branchId serviceId');
  if (!queue) throw new ApiError(404, 'Queue not found');

  const waitingTokens = await Token.find({ queueId: queue._id, status: 'waiting' })
    .sort('tokenNumber')
    .populate('userId', 'name avatar');

  res.status(200).json(new ApiResponse(200, { queue, waitingTokens }));
});

module.exports = { startQueue, pauseQueue, closeQueue, getQueueStatus, emitQueueUpdate, startOfToday };
