const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const employeeProfileModel = require('../models/employeeProfileModel');
const karmaScoreModel = require('../models/karmaScoreModel');

const SALT_ROUNDS = 10;

// HR-only: create an employee directly (distinct from self-registration).
const createEmployee = async ({ name, email, password, role, department, joiningDate, designation, experience }) => {
    const existing = await userModel.findUserByEmail(email);
    if (existing) {
        const error = new Error('Email already registered');
        error.statusCode = 409;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const userId = await userModel.createUser({ name, email, hashedPassword, role, department, joiningDate });

    await employeeProfileModel.createProfile(userId, {
        designation: designation || 'Not specified',
        experience: experience || 0,
        attendancePercentage: 100
    });
    await karmaScoreModel.upsertScore(userId, {
        managerScore: 0, peerScore: 0, attendanceScore: 100, tenureScore: 0, finalScore: 0
    });

    return { id: userId, name, email, role };
};

const getAllEmployees = async () => {
    return userModel.getAllEmployees();
};

const getEmployeeById = async (id) => {
    const user = await userModel.findUserById(id);
    if (!user) {
        const error = new Error('Employee not found');
        error.statusCode = 404;
        throw error;
    }
    const profile = await employeeProfileModel.getProfile(id);
    return { ...user, profile };
};

const updateEmployee = async (id, { name, department, designation, experience, attendancePercentage }) => {
    await userModel.updateUser(id, { name, department });
    await employeeProfileModel.updateProfile(id, { designation, experience, attendancePercentage });
};

const deleteEmployee = async (id) => {
    await userModel.deleteUser(id);
};

module.exports = { createEmployee, getAllEmployees, getEmployeeById, updateEmployee, deleteEmployee };
