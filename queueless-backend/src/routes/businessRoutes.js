const express = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  createBusiness,
  getBusinesses,
  getBusinessById,
  updateBusiness,
  deleteBusiness,
  getMyBusinesses,
} = require('../controllers/businessController');
const { createBranch, getBranches } = require('../controllers/branchController');
const { createService, getServices } = require('../controllers/serviceController');
const { createReview, getReviews } = require('../controllers/reviewController');

const router = express.Router();

router.get('/', getBusinesses);
router.get('/mine', protect, authorize('business_owner', 'admin'), getMyBusinesses);

router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Business name is required'),
    body('category').isIn(['canteen', 'clinic', 'salon', 'bank', 'office', 'restaurant', 'pharmacy', 'other']),
    body('city').trim().notEmpty().withMessage('City is required'),
  ],
  validate,
  createBusiness
);

router.get('/:id', getBusinessById);
router.patch('/:id', protect, updateBusiness);
router.delete('/:id', protect, deleteBusiness);

// Nested: branches
router.get('/:businessId/branches', getBranches);
router.post(
  '/:businessId/branches',
  protect,
  [
    body('name').trim().notEmpty(),
    body('address').trim().notEmpty(),
    body('city').trim().notEmpty(),
  ],
  validate,
  createBranch
);

// Nested: services
router.get('/:businessId/services', getServices);
router.post(
  '/:businessId/services',
  protect,
  [
    body('serviceName').trim().notEmpty(),
    body('avgServiceTime').isInt({ min: 1 }).withMessage('avgServiceTime must be a positive integer (minutes)'),
  ],
  validate,
  createService
);

// Nested: reviews
router.get('/:businessId/reviews', getReviews);
router.post(
  '/:businessId/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().isLength({ max: 1000 }),
  ],
  validate,
  createReview
);

module.exports = router;
