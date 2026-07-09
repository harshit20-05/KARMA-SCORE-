const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { reviewValidationRules, idParamRule, validate } = require('../middleware/validators');

router.use(verifyToken);

router.post('/', reviewValidationRules, validate, reviewController.addReview);
router.get('/employee/:id', idParamRule, validate, reviewController.getReviewsForEmployee);
router.put('/:id', idParamRule, validate, reviewController.updateReview);
router.delete('/:id', idParamRule, validate, reviewController.deleteReview);
router.patch('/:id/verify', idParamRule, validate, authorizeRoles('hr'), reviewController.verifyReview);

module.exports = router;
