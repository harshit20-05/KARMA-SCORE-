const rateLimit = require('express-rate-limit');

// General limiter for all API routes
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    message: { error: 'Too many requests, please try again later' },
    standardHeaders: true,
    legacyHeaders: false
});

// Stricter limiter for auth routes to slow down brute-force login/register attempts
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { error: 'Too many auth attempts, please try again later' },
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = { generalLimiter, authLimiter };
