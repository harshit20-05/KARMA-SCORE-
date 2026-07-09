const reviewModel = require('../models/reviewModel');
const { calculateAndUpdateScore } = require('./karmaScoreService');

const addReview = async ({ reviewerId, employeeId, rating, comment, reviewType }) => {
    if (reviewerId === employeeId) {
        const error = new Error('You cannot review yourself');
        error.statusCode = 400;
        throw error;
    }

    const reviewId = await reviewModel.createReview({ reviewerId, employeeId, rating, comment, reviewType });

    // Every new review immediately triggers a score recalculation, so the
    // employee's karma score is always in sync with the latest feedback.
    const updatedScore = await calculateAndUpdateScore(employeeId, reviewId);

    return { reviewId, updatedScore };
};

const getReviewsForEmployee = async (employeeId) => {
    return reviewModel.getReviewsForEmployee(employeeId);
};

const updateReview = async (reviewId, requesterId, requesterRole, { rating, comment }) => {
    const review = await reviewModel.getReviewById(reviewId);
    if (!review) {
        const error = new Error('Review not found');
        error.statusCode = 404;
        throw error;
    }
    if (review.reviewer_id !== requesterId && requesterRole !== 'hr') {
        const error = new Error('You can only edit your own reviews');
        error.statusCode = 403;
        throw error;
    }

    await reviewModel.updateReview(reviewId, { rating, comment });
    const updatedScore = await calculateAndUpdateScore(review.employee_id, reviewId);
    return updatedScore;
};

const deleteReview = async (reviewId, requesterId, requesterRole) => {
    const review = await reviewModel.getReviewById(reviewId);
    if (!review) {
        const error = new Error('Review not found');
        error.statusCode = 404;
        throw error;
    }
    if (review.reviewer_id !== requesterId && requesterRole !== 'hr') {
        const error = new Error('You can only delete your own reviews');
        error.statusCode = 403;
        throw error;
    }

    await reviewModel.deleteReview(reviewId);
    // Recalculate since removing a review changes the averages.
    await calculateAndUpdateScore(review.employee_id, null);
};

const verifyReview = async (reviewId) => {
    const review = await reviewModel.getReviewById(reviewId);
    if (!review) {
        const error = new Error('Review not found');
        error.statusCode = 404;
        throw error;
    }
    await reviewModel.verifyReview(reviewId);
    const updatedScore = await calculateAndUpdateScore(review.employee_id, reviewId);
    return updatedScore;
};

module.exports = { addReview, getReviewsForEmployee, updateReview, deleteReview, verifyReview };
