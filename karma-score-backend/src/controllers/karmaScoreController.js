const asyncHandler = require('../utils/asyncHandler');
const karmaScoreService = require('../services/karmaScoreService');

const getMyScore = asyncHandler(async (req, res) => {
    const score = await karmaScoreService.getScoreForEmployee(req.user.id);
    res.status(200).json({ score });
});

const getScoreForEmployee = asyncHandler(async (req, res) => {
    const score = await karmaScoreService.getScoreForEmployee(req.params.id);
    res.status(200).json({ score });
});

const getMyHistory = asyncHandler(async (req, res) => {
    const history = await karmaScoreService.getScoreHistory(req.user.id);
    res.status(200).json({ history });
});

const recalculate = asyncHandler(async (req, res) => {
    const score = await karmaScoreService.calculateAndUpdateScore(req.params.id);
    res.status(200).json({ message: 'Score recalculated', score });
});

const getLeaderboard = asyncHandler(async (req, res) => {
    const leaderboard = await karmaScoreService.getLeaderboard();
    res.status(200).json({ leaderboard });
});

module.exports = { getMyScore, getScoreForEmployee, getMyHistory, recalculate, getLeaderboard };
