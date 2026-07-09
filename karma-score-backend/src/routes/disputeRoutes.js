const express = require('express');
const router = express.Router();
const disputeController = require('../controllers/disputeController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { disputeValidationRules, idParamRule, validate } = require('../middleware/validators');

router.use(verifyToken);

router.post('/', disputeValidationRules, validate, disputeController.raiseDispute);
router.get('/', authorizeRoles('hr'), disputeController.getAllDisputes);
router.get('/me', disputeController.getMyDisputes);
router.patch('/:id/resolve', idParamRule, validate, authorizeRoles('hr'), disputeController.resolveDispute);

module.exports = router;
