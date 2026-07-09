const pool = require('../config/db');

const createProfile = async (employeeId, { designation, experience, attendancePercentage }) => {
    await pool.query(
        'INSERT INTO employee_profiles (employee_id, designation, experience, attendance_percentage) VALUES (?, ?, ?, ?)',
        [employeeId, designation, experience || 0, attendancePercentage || 100]
    );
};

const getProfile = async (employeeId) => {
    const [rows] = await pool.query('SELECT * FROM employee_profiles WHERE employee_id = ?', [employeeId]);
    return rows[0];
};

const updateProfile = async (employeeId, { designation, experience, attendancePercentage }) => {
    await pool.query(
        'UPDATE employee_profiles SET designation = ?, experience = ?, attendance_percentage = ? WHERE employee_id = ?',
        [designation, experience, attendancePercentage, employeeId]
    );
};

module.exports = { createProfile, getProfile, updateProfile };
