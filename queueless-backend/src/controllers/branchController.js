const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Branch = require('../models/Branch');
const Business = require('../models/Business');

const assertOwnership = async (businessId, user) => {
  const business = await Business.findById(businessId);
  if (!business) throw new ApiError(404, 'Business not found');
  if (String(business.ownerId) !== String(user._id) && user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized for this business');
  }
  return business;
};

// @desc    Create branch under a business
// @route   POST /api/businesses/:businessId/branches
// @access  Private (owner)
const createBranch = asyncHandler(async (req, res) => {
  const business = await assertOwnership(req.params.businessId, req.user);

  const { name, address, city, lat, lng, openingHours } = req.body;
  const branch = await Branch.create({
    businessId: business._id,
    name,
    location: { address, city, coordinates: { lat, lng } },
    openingHours,
  });

  business.branches.push(branch._id);
  await business.save();

  res.status(201).json(new ApiResponse(201, { branch }, 'Branch created'));
});

// @desc    List branches for a business
// @route   GET /api/businesses/:businessId/branches
// @access  Public
const getBranches = asyncHandler(async (req, res) => {
  const branches = await Branch.find({ businessId: req.params.businessId });
  res.status(200).json(new ApiResponse(200, { branches }));
});

// @desc    Get single branch
// @route   GET /api/branches/:id
// @access  Public
const getBranchById = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.id).populate('activeQueue');
  if (!branch) throw new ApiError(404, 'Branch not found');
  res.status(200).json(new ApiResponse(200, { branch }));
});

// @desc    Update branch
// @route   PATCH /api/branches/:id
// @access  Private (owner)
const updateBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.id);
  if (!branch) throw new ApiError(404, 'Branch not found');
  await assertOwnership(branch.businessId, req.user);

  const { name, address, city, lat, lng, openingHours, status } = req.body;
  if (name) branch.name = name;
  if (address) branch.location.address = address;
  if (city) branch.location.city = city;
  if (lat !== undefined) branch.location.coordinates.lat = lat;
  if (lng !== undefined) branch.location.coordinates.lng = lng;
  if (openingHours) branch.openingHours = { ...branch.openingHours, ...openingHours };
  if (status) branch.status = status;

  await branch.save();
  res.status(200).json(new ApiResponse(200, { branch }, 'Branch updated'));
});

// @desc    Delete branch
// @route   DELETE /api/branches/:id
// @access  Private (owner)
const deleteBranch = asyncHandler(async (req, res) => {
  const branch = await Branch.findById(req.params.id);
  if (!branch) throw new ApiError(404, 'Branch not found');
  const business = await assertOwnership(branch.businessId, req.user);

  business.branches = business.branches.filter((b) => String(b) !== String(branch._id));
  await business.save();
  await branch.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Branch deleted'));
});

module.exports = { createBranch, getBranches, getBranchById, updateBranch, deleteBranch, assertOwnership };
