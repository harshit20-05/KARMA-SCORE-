const pool = require('../config/db');

const createReview = async ({ reviewerId, employeeId, rating, comment, reviewType }) => {
    const [result] = await pool.query(
        'INSERT INTO reviews (reviewer_id, employee_id, rating, comment, review_type) VALUES (?, ?, ?, ?, ?)',
        [reviewerId, employeeId, rating, comment, reviewType]
    );
    return result.insertId;
};

const getReviewById = async (id) => {
    const [rows] = await pool.query('SELECT * FROM reviews WHERE id = ?', [id]);
    return rows[0];
};

const getReviewsForEmployee = async (employeeId) => {
    const [rows] = await pool.query(
        `SELECT r.*, u.name AS reviewer_name
         FROM reviews r
         JOIN users u ON r.reviewer_id = u.id
         WHERE r.employee_id = ?
         ORDER BY r.created_at DESC`,
        [employeeId]
    );
    return rows;
};

const getAverageRatingByType = async (employeeId, reviewType) => {
    const [rows] = await pool.query(
        `SELECT AVG(rating) AS avg_rating, COUNT(*) AS total,
                SUM(CASE WHEN verified = 1 THEN 1 ELSE 0 END) AS verified_count
         FROM reviews
         WHERE employee_id = ? AND review_type = ?`,
        [employeeId, reviewType]
    );
    return rows[0];
};

const updateReview = async (id, { rating, comment }) => {
    await pool.query('UPDATE reviews SET rating = ?, comment = ? WHERE id = ?', [rating, comment, id]);
};

const deleteReview = async (id) => {
    await pool.query('DELETE FROM reviews WHERE id = ?', [id]);
};

const verifyReview = async (id) => {
    await pool.query('UPDATE reviews SET verified = TRUE WHERE id = ?', [id]);
};

module.exports = {
    createReview,
    getReviewById,
    getReviewsForEmployee,
    getAverageRatingByType,
    updateReview,
    deleteReview,
    verifyReview
};
