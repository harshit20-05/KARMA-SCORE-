const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const { idParamRule, validate } = require('../middleware/validators');

router.use(verifyToken);

router.get('/me', employeeController.getMyProfile);
router.get('/', authorizeRoles('hr', 'manager'), employeeController.getAllEmployees);
router.get('/:id', idParamRule, validate, employeeController.getEmployeeById);

router.post('/', authorizeRoles('hr'), employeeController.createEmployee);
router.put('/:id', idParamRule, validate, authorizeRoles('hr'), employeeController.updateEmployee);
router.delete('/:id', idParamRule, validate, authorizeRoles('hr'), employeeController.deleteEmployee);

module.exports = router;
