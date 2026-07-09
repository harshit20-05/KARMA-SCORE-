const asyncHandler = require('../utils/asyncHandler');
const { registerUser, loginUser } = require('../services/authService');

const register = asyncHandler(async (req, res) => {
    const { name, email, password, role, department, joiningDate, designation, experience } = req.body;
    const newUser = await registerUser({ name, email, password, role, department, joiningDate, designation, experience });
    res.status(201).json({ message: 'User registered successfully', user: newUser });
});

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    res.status(200).json({ message: 'Login successful', ...result });
});

// JWT is stateless, so "logout" has nothing to invalidate server-side by
// default. This endpoint exists for a consistent client-facing API contract;
// the frontend simply discards the token. (A production system wanting true
// server-side invalidation would maintain a token blocklist keyed by jti.)
const logout = (req, res) => {
    res.status(200).json({ message: 'Logged out. Please discard your token on the client.' });
};

module.exports = { register, login, logout };
