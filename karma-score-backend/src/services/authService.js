const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { findUserByEmail, createUser } = require('../models/userModel');
const { createProfile } = require('../models/employeeProfileModel');
const { upsertScore } = require('../models/karmaScoreModel');

const SALT_ROUNDS = 10;

const registerUser = async ({ name, email, password, role, department, joiningDate, designation, experience }) => {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
        const error = new Error('Email already registered');
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = await createUser({ name, email, hashedPassword, role, department, joiningDate });

    // Every employee gets a profile + a zeroed karma score row so downstream
    // queries (GET /karma-scores/me) never have to special-case "no row yet".
    await createProfile(userId, {
        designation: designation || 'Not specified',
        experience: experience || 0,
        attendancePercentage: 100
    });
    await upsertScore(userId, {
        managerScore: 0,
        peerScore: 0,
        attendanceScore: 100,
        tenureScore: 0,
        finalScore: 0
    });

    return { id: userId, name, email, role };
};

const loginUser = async (email, password) => {
    const user = await findUserByEmail(email);
    if (!user) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        const error = new Error('Invalid email or password');
        error.statusCode = 401;
        throw error;
    }

    const token = jwt.sign(
        { id: user.id, role: user.role, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role }
    };
};

module.exports = { registerUser, loginUser };
