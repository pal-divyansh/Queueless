const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Business = require('../models/Business');
const Branch = require('../models/Branch');
const Service = require('../models/Service');
const { getPagination, buildMeta } = require('../utils/pagination');

// @desc    Create a business (becomes a business_owner)
// @route   POST /api/businesses
// @access  Private (user -> business_owner)
const createBusiness = asyncHandler(async (req, res) => {
  const { name, category, description, city, address } = req.body;

  const business = await Business.create({
    ownerId: req.user._id,
    name,
    category,
    description,
    city,
    address,
  });

  if (req.user.role === 'user') {
    req.user.role = 'business_owner';
    await req.user.save();
  }

  res.status(201).json(new ApiResponse(201, { business }, 'Business created successfully'));
});

// @desc    Search/list businesses with filters: category, city, rating, wait time, text search
// @route   GET /api/businesses
// @access  Public
const getBusinesses = asyncHandler(async (req, res) => {
  const { category, city, minRating, search } = req.query;
  const { page, limit, skip, sort } = getPagination(req.query);

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (city) filter.city = new RegExp(`^${city}$`, 'i');
  if (minRating) filter.ratingsAverage = { $gte: Number(minRating) };
  if (search) filter.$text = { $search: search };

  const [businesses, total] = await Promise.all([
    Business.find(filter).sort(sort).skip(skip).limit(limit).populate('ownerId', 'name email'),
    Business.countDocuments(filter),
  ]);

  res.status(200).json(new ApiResponse(200, { businesses, meta: buildMeta(page, limit, total) }));
});

// @desc    Get single business with branches & services
// @route   GET /api/businesses/:id
// @access  Public
const getBusinessById = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id)
    .populate('branches')
    .populate('services')
    .populate('ownerId', 'name email avatar');

  if (!business) throw new ApiError(404, 'Business not found');

  res.status(200).json(new ApiResponse(200, { business }));
});

// @desc    Update business
// @route   PATCH /api/businesses/:id
// @access  Private (owner or admin)
const updateBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) throw new ApiError(404, 'Business not found');

  if (String(business.ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to update this business');
  }

  const allowedFields = ['name', 'category', 'description', 'city', 'address', 'logo', 'coverImage', 'isActive'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) business[field] = req.body[field];
  });

  await business.save();
  res.status(200).json(new ApiResponse(200, { business }, 'Business updated'));
});

// @desc    Delete business (cascades branches & services)
// @route   DELETE /api/businesses/:id
// @access  Private (owner or admin)
const deleteBusiness = asyncHandler(async (req, res) => {
  const business = await Business.findById(req.params.id);
  if (!business) throw new ApiError(404, 'Business not found');

  if (String(business.ownerId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this business');
  }

  await Promise.all([
    Branch.deleteMany({ businessId: business._id }),
    Service.deleteMany({ businessId: business._id }),
    business.deleteOne(),
  ]);

  res.status(200).json(new ApiResponse(200, null, 'Business deleted'));
});

// @desc    Get businesses owned by current user
// @route   GET /api/businesses/mine
// @access  Private (business_owner)
const getMyBusinesses = asyncHandler(async (req, res) => {
  const businesses = await Business.find({ ownerId: req.user._id }).populate('branches services');
  res.status(200).json(new ApiResponse(200, { businesses }));
});

module.exports = {
  createBusiness,
  getBusinesses,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
  getMyBusinesses,
};
