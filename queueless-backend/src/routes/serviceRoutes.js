const express = require('express');
const { protect } = require('../middleware/auth');
const { updateService, deleteService } = require('../controllers/serviceController');

const router = express.Router();

router.patch('/:id', protect, updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;
