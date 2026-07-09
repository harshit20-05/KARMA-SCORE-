const express = require('express');
const router = express.Router();
const karmaScoreController = require('../controllers/karmaScoreController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { idParamRule, validate } = require('../middleware/validators');

router.use(verifyToken);

router.get('/me', karmaScoreController.getMyScore);
router.get('/me/history', karmaScoreController.getMyHistory);
router.get('/leaderboard', authorizeRoles('hr', 'manager'), karmaScoreController.getLeaderboard);
router.get('/:id', idParamRule, validate, karmaScoreController.getScoreForEmployee);
router.post('/:id/recalculate', idParamRule, validate, authorizeRoles('hr'), karmaScoreController.recalculate);

module.exports = router;
