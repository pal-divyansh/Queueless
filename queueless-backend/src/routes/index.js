const express = require('express');
const authRoutes = require('./authRoutes');
const businessRoutes = require('./businessRoutes');
const branchRoutes = require('./branchRoutes');
const serviceRoutes = require('./serviceRoutes');
const queueRoutes = require('./queueRoutes');
const tokenRoutes = require('./tokenRoutes');
const reviewRoutes = require('./reviewRoutes');

const router = express.Router();

router.get('/health', (req, res) => res.json({ success: true, message: 'QueueLess API is running' }));

router.use('/auth', authRoutes);
router.use('/businesses', businessRoutes);
router.use('/branches', branchRoutes);
router.use('/services', serviceRoutes);
router.use('/queues', queueRoutes);
router.use('/tokens', tokenRoutes);
router.use('/reviews', reviewRoutes);

module.exports = router;
