const pool = require('../config/db');

const createDispute = async ({ reviewId, employeeId, reason }) => {
    const [result] = await pool.query(
        'INSERT INTO disputes (review_id, employee_id, reason) VALUES (?, ?, ?)',
        [reviewId, employeeId, reason]
    );
    return result.insertId;
};

const getDisputeById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM disputes WHERE id = ?', [id]);
    return rows[0];
};

const getAllDisputes = async (status) => {
    let query = `SELECT d.*, u.name AS employee_name, r.rating, r.comment AS review_comment
                 FROM disputes d
                 JOIN users u ON d.employee_id = u.id
                 JOIN reviews r ON d.review_id = r.id`;
    const params = [];
    if (status) {
        query += ' WHERE d.status = ?';
        params.push(status);
    }
    query += ' ORDER BY d.created_at DESC';
    const [rows] = await pool.query(query, params);
    return rows;
};

const getDisputesForEmployee = async (employeeId) => {
    const [rows] = await pool.query(
        'SELECT * FROM disputes WHERE employee_id = ? ORDER BY created_at DESC',
        [employeeId]
    );
    return rows;
};

const resolveDispute = async (id, status) => {
    await pool.query(
        'UPDATE disputes SET status = ?, resolved_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id]
    );
};

module.exports = { createDispute, getDisputeById, getAllDisputes, getDisputesForEmployee, resolveDispute };
