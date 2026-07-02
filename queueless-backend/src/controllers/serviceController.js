const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Service = require('../models/Service');
const Business = require('../models/Business');

const assertOwnership = async (businessId, user) => {
  const business = await Business.findById(businessId);
  if (!business) throw new ApiError(404, 'Business not found');
  if (String(business.ownerId) !== String(user._id) && user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized for this business');
  }
  return business;
};

// @desc    Add service to a business
// @route   POST /api/businesses/:businessId/services
// @access  Private (owner)
const createService = asyncHandler(async (req, res) => {
  const business = await assertOwnership(req.params.businessId, req.user);

  const { serviceName, description, avgServiceTime, price } = req.body;
  const service = await Service.create({
    businessId: business._id,
    serviceName,
    description,
    avgServiceTime,
    price,
  });

  business.services.push(service._id);
  await business.save();

  res.status(201).json(new ApiResponse(201, { service }, 'Service added'));
});

// @desc    List services for a business
// @route   GET /api/businesses/:businessId/services
// @access  Public
const getServices = asyncHandler(async (req, res) => {
  const services = await Service.find({ businessId: req.params.businessId, isActive: true });
  res.status(200).json(new ApiResponse(200, { services }));
});

// @desc    Update a service
// @route   PATCH /api/services/:id
// @access  Private (owner)
const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new ApiError(404, 'Service not found');
  await assertOwnership(service.businessId, req.user);

  const allowedFields = ['serviceName', 'description', 'avgServiceTime', 'price', 'isActive'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) service[field] = req.body[field];
  });

  await service.save();
  res.status(200).json(new ApiResponse(200, { service }, 'Service updated'));
});

// @desc    Delete a service
// @route   DELETE /api/services/:id
// @access  Private (owner)
const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new ApiError(404, 'Service not found');
  const business = await assertOwnership(service.businessId, req.user);

  business.services = business.services.filter((s) => String(s) !== String(service._id));
  await business.save();
  await service.deleteOne();

  res.status(200).json(new ApiResponse(200, null, 'Service deleted'));
});

module.exports = { createService, getServices, updateService, deleteService };
