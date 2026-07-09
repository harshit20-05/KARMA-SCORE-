const { body, param, validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

const registerValidationRules = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('role').isIn(['employee', 'manager', 'hr']).withMessage('Invalid role'),
    body('department').optional().trim(),
    body('joiningDate').isISO8601().withMessage('Valid joining date is required')
];

const loginValidationRules = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const reviewValidationRules = [
    body('employeeId').isInt().withMessage('Valid employee id is required'),
    body('rating').isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').optional().trim().isLength({ max: 1000 }),
    body('reviewType').isIn(['peer', 'manager']).withMessage('Review type must be peer or manager')
];

const disputeValidationRules = [
    body('reviewId').isInt().withMessage('Valid review id is required'),
    body('reason').trim().notEmpty().withMessage('Reason is required')
];

const idParamRule = [param('id').isInt().withMessage('Invalid id parameter')];

module.exports = {
    validate,
    registerValidationRules,
    loginValidationRules,
    reviewValidationRules,
    disputeValidationRules,
    idParamRule
};
