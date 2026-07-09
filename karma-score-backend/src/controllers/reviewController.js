const asyncHandler = require('../utils/asyncHandler');
const reviewService = require('../services/reviewService');

const addReview = asyncHandler(async (req, res) => {
    const { employeeId, rating, comment, reviewType } = req.body;
    const result = await reviewService.addReview({
        reviewerId: req.user.id,
        employeeId,
        rating,
        comment,
        reviewType
    });
    res.status(201).json({ message: 'Review submitted', ...result });
});

const getReviewsForEmployee = asyncHandler(async (req, res) => {
    const reviews = await reviewService.getReviewsForEmployee(req.params.id);
    res.status(200).json({ reviews });
});

const updateReview = asyncHandler(async (req, res) => {
    const updatedScore = await reviewService.updateReview(req.params.id, req.user.id, req.user.role, req.body);
    res.status(200).json({ message: 'Review updated', updatedScore });
});

const deleteReview = asyncHandler(async (req, res) => {
    await reviewService.deleteReview(req.params.id, req.user.id, req.user.role);
    res.status(200).json({ message: 'Review deleted' });
});

const verifyReview = asyncHandler(async (req, res) => {
    const updatedScore = await reviewService.verifyReview(req.params.id);
    res.status(200).json({ message: 'Review verified', updatedScore });
});

module.exports = { addReview, getReviewsForEmployee, updateReview, deleteReview, verifyReview };
