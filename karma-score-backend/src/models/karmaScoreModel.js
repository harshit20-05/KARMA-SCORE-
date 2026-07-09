const pool = require('../config/db');

const upsertScore = async (employeeId, scores) => {
    const { managerScore, peerScore, attendanceScore, tenureScore, finalScore } = scores;
    await pool.query(
        `INSERT INTO karma_scores (employee_id, manager_score, peer_score, attendance_score, tenure_score, final_score)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
            manager_score = VALUES(manager_score),
            peer_score = VALUES(peer_score),
            attendance_score = VALUES(attendance_score),
            tenure_score = VALUES(tenure_score),
            final_score = VALUES(final_score)`,
        [employeeId, managerScore, peerScore, attendanceScore, tenureScore, finalScore]
    );
};

const getScore = async (employeeId) => {
    const [rows] = await pool.query('SELECT * FROM karma_scores WHERE employee_id = ?', [employeeId]);
    return rows[0];
};

const getAllScoresRanked = async () => {
    const [rows] = await pool.query(
        `SELECT u.id, u.name, u.department, k.final_score
         FROM karma_scores k
         JOIN users u ON u.id = k.employee_id
         ORDER BY k.final_score DESC`
    );
    return rows;
};

const insertHistory = async (employeeId, finalScore, triggeredByReviewId = null) => {
    await pool.query(
        'INSERT INTO karma_score_history (employee_id, final_score, triggered_by_review_id) VALUES (?, ?, ?)',
        [employeeId, finalScore, triggeredByReviewId]
    );
};

const getHistory = async (employeeId) => {
    const [rows] = await pool.query(
        'SELECT final_score, recorded_at FROM karma_score_history WHERE employee_id = ? ORDER BY recorded_at ASC',
        [employeeId]
    );
    return rows;
};

module.exports = { upsertScore, getScore, getAllScoresRanked, insertHistory, getHistory };
