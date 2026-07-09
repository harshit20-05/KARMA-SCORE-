const pool = require('../config/db');

const findUserByEmail = async (email) => {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
};

const findUserById = async (id) => {
    const [rows] = await pool.query(
        'SELECT id, name, email, role, department, joining_date, created_at FROM users WHERE id = ?',
        [id]
    );
    return rows[0];
};

const createUser = async ({ name, email, hashedPassword, role, department, joiningDate }) => {
    const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, department, joining_date) VALUES (?, ?, ?, ?, ?, ?)',
        [name, email, hashedPassword, role, department, joiningDate]
    );
    return result.insertId;
};

const getAllEmployees = async () => {
    const [rows] = await pool.query(
        `SELECT u.id, u.name, u.email, u.role, u.department, u.joining_date,
                p.designation, p.experience, p.attendance_percentage
         FROM users u
         LEFT JOIN employee_profiles p ON u.id = p.employee_id
         ORDER BY u.name ASC`
    );
    return rows;
};

const updateUser = async (id, { name, department }) => {
    await pool.query('UPDATE users SET name = ?, department = ? WHERE id = ?', [name, department, id]);
};

const deleteUser = async (id) => {
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
};

module.exports = {
    findUserByEmail,
    findUserById,
    createUser,
    getAllEmployees,
    updateUser,
    deleteUser
};
