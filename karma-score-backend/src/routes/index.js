const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/employees', require('./employeeRoutes'));
router.use('/reviews', require('./reviewRoutes'));
router.use('/karma-scores', require('./karmaScoreRoutes'));
router.use('/disputes', require('./disputeRoutes'));

module.exports = router;
