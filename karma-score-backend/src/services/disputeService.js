const disputeModel = require('../models/disputeModel');
const reviewModel = require('../models/reviewModel');
const { calculateAndUpdateScore } = require('./karmaScoreService');

const raiseDispute = async (employeeId, { reviewId, reason }) => {
    const review = await reviewModel.getReviewById(reviewId);
    if (!review) {
        const error = new Error('Review not found');
        error.statusCode = 404;
        throw error;
    }
    if (review.employee_id !== employeeId) {
        const error = new Error('You can only dispute reviews written about you');
        error.statusCode = 403;
        throw error;
    }

    const disputeId = await disputeModel.createDispute({ reviewId, employeeId, reason });
    return disputeId;
};

const getAllDisputes = async (status) => {
    return disputeModel.getAllDisputes(status);
};

const getMyDisputes = async (employeeId) => {
    return disputeModel.getDisputesForEmployee(employeeId);
};

// HR resolves a dispute. If approved, the disputed review is deleted (treated
// as invalid) and the employee's karma score is recalculated without it.
const resolveDispute = async (disputeId, status) => {
    const dispute = await disputeModel.getDisputeById(disputeId);
    if (!dispute) {
        const error = new Error('Dispute not found');
        error.statusCode = 404;
        throw error;
    }

    await disputeModel.resolveDispute(disputeId, status);

    if (status === 'approved') {
        await reviewModel.deleteReview(dispute.review_id);
        await calculateAndUpdateScore(dispute.employee_id, null);
    }
};

module.exports = { raiseDispute, getAllDisputes, getMyDisputes, resolveDispute };
