const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const Review = require('../models/Review');
const Business = require('../models/Business');
const { recalculateBusinessRating } = require('../services/analyticsService');
const { getPagination, buildMeta } = require('../utils/pagination');

// @desc    Submit a review for a business
// @route   POST /api/businesses/:businessId/reviews
// @access  Private (user)
const createReview = asyncHandler(async (req, res) => {
  const { businessId } = req.params;
  const { rating, comment, tokenId } = req.body;

  const business = await Business.findById(businessId);
  if (!business) throw new ApiError(404, 'Business not found');

  const existing = await Review.findOne({ userId: req.user._id, businessId });
  if (existing) throw new ApiError(409, 'You have already reviewed this business');

  const review = await Review.create({
    userId: req.user._id,
    businessId,
    tokenId: tokenId || null,
    rating,
    comment,
  });

  await recalculateBusinessRating(businessId);

  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted'));
});

// @desc    List reviews for a business
// @route   GET /api/businesses/:businessId/reviews
// @access  Public
const getReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip, sort } = getPagination(req.query);
  const filter = { businessId: req.params.businessId };

  const [reviews, total] = await Promise.all([
    Review.find(filter).sort(sort).skip(skip).limit(limit).populate('userId', 'name avatar'),
    Review.countDocuments(filter),
  ]);

  res.status(200).json(new ApiResponse(200, { reviews, meta: buildMeta(page, limit, total) }));
});

// @desc    Update own review
// @route   PATCH /api/reviews/:id
// @access  Private (review owner)
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (String(review.userId) !== String(req.user._id)) {
    throw new ApiError(403, 'Not authorized to edit this review');
  }

  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();

  await recalculateBusinessRating(review.businessId);

  res.status(200).json(new ApiResponse(200, { review }, 'Review updated'));
});

// @desc    Delete own review
// @route   DELETE /api/reviews/:id
// @access  Private (review owner or admin)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  if (String(review.userId) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this review');
  }

  const { businessId } = review;
  await review.deleteOne();
  await recalculateBusinessRating(businessId);

  res.status(200).json(new ApiResponse(200, null, 'Review deleted'));
});

module.exports = { createReview, getReviews, updateReview, deleteReview };
