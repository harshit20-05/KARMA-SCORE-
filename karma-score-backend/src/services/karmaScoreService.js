const { getAverageRatingByType, getAllScoresRanked } = require('../models/karmaScoreModel');
const karmaScoreModel = require('../models/karmaScoreModel');
const { getProfile } = require('../models/employeeProfileModel');
const reviewModel = require('../models/reviewModel');

// --- Weighted Karma Score Algorithm ---
// Manager Rating  = 50%
// Peer Rating     = 20%
// Attendance      = 15%
// Experience      = 10%
// Verified Reviews = 5%
//
// Each component is normalized to a 0-100 scale before weighting so the
// final_score is always comparable and easy to read as "out of 100".
const WEIGHTS = {
    manager: 0.5,
    peer: 0.2,
    attendance: 0.15,
    tenure: 0.1,
    verified: 0.05
};

const MAX_EXPERIENCE_YEARS = 10; // experience beyond this caps the tenure score at 100

const round2 = (num) => Math.round((num + Number.EPSILON) * 100) / 100;

const calculateAndUpdateScore = async (employeeId, triggeredByReviewId = null) => {
    const managerStats = await reviewModel.getAverageRatingByType(employeeId, 'manager');
    const peerStats = await reviewModel.getAverageRatingByType(employeeId, 'peer');
    const profile = await getProfile(employeeId);

    // Ratings are stored 1-5; convert to a 0-100 scale. No reviews yet = 0 for that component.
    const managerScore = managerStats.avg_rating ? round2((managerStats.avg_rating / 5) * 100) : 0;
    const peerScore = peerStats.avg_rating ? round2((peerStats.avg_rating / 5) * 100) : 0;

    // Attendance is already a percentage in employee_profiles.
    const attendanceScore = profile ? round2(Number(profile.attendance_percentage)) : 0;

    // Experience is capped at MAX_EXPERIENCE_YEARS so a 10+ year veteran and a
    // 25-year veteran both score 100 on this component (diminishing returns is intentional).
    const experienceYears = profile ? Number(profile.experience) : 0;
    const tenureScore = round2(Math.min(experienceYears / MAX_EXPERIENCE_YEARS, 1) * 100);

    // What fraction of all reviews received have been HR-verified.
    const totalReviews = Number(managerStats.total || 0) + Number(peerStats.total || 0);
    const verifiedReviews = Number(managerStats.verified_count || 0) + Number(peerStats.verified_count || 0);
    const verifiedScore = totalReviews > 0 ? round2((verifiedReviews / totalReviews) * 100) : 0;

    const finalScore = round2(
        managerScore * WEIGHTS.manager +
        peerScore * WEIGHTS.peer +
        attendanceScore * WEIGHTS.attendance +
        tenureScore * WEIGHTS.tenure +
        verifiedScore * WEIGHTS.verified
    );

    await karmaScoreModel.upsertScore(employeeId, {
        managerScore,
        peerScore,
        attendanceScore,
        tenureScore,
        finalScore
    });

    await karmaScoreModel.insertHistory(employeeId, finalScore, triggeredByReviewId);

    return { managerScore, peerScore, attendanceScore, tenureScore, verifiedScore, finalScore };
};

const getScoreForEmployee = async (employeeId) => {
    const score = await karmaScoreModel.getScore(employeeId);
    if (!score) {
        const error = new Error('No karma score found for this employee');
        error.statusCode = 404;
        throw error;
    }
    return score;
};

const getScoreHistory = async (employeeId) => {
    return karmaScoreModel.getHistory(employeeId);
};

const getLeaderboard = async () => {
    return getAllScoresRanked();
};

module.exports = { calculateAndUpdateScore, getScoreForEmployee, getScoreHistory, getLeaderboard };
