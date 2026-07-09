// Creates one HR admin account so you have a way to log in on a fresh database.
// Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

const seed = async () => {
    const email = 'hr@karmascore.com';
    const plainPassword = 'HrAdmin@123';

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
        console.log('HR admin already exists:', email);
        process.exit(0);
    }

    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const [result] = await pool.query(
        'INSERT INTO users (name, email, password, role, department, joining_date) VALUES (?, ?, ?, ?, ?, ?)',
        ['HR Admin', email, hashedPassword, 'hr', 'Human Resources', '2023-01-01']
    );

    console.log('HR admin created:');
    console.log('  email:', email);
    console.log('  password:', plainPassword);
    console.log('  user id:', result.insertId);
    process.exit(0);
};

seed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
});
