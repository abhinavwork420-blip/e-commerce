const pool = require('../config/database');
const bcrypt = require('bcrypt');

class Admin {
    static async create(username, password, email) {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO admins (username, password, email) VALUES ($1, $2, $3) RETURNING id, username, email',
            [username, hashedPassword, email]
        );
        return result.rows[0];
    }

    static async findByUsername(username) {
        const result = await pool.query('SELECT * FROM admins WHERE username = $1', [username]);
        return result.rows[0];
    }

    static async findById(id) {
        const result = await pool.query('SELECT id, username, email FROM admins WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async updateUsername(id, newUsername) {
        const result = await pool.query(
            'UPDATE admins SET username = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, username, email',
            [newUsername, id]
        );
        return result.rows[0];
    }

    static async updatePassword(id, newPassword) {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const result = await pool.query(
            'UPDATE admins SET password = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING id, username',
            [hashedPassword, id]
        );
        return result.rows[0];
    }

    static async getAll() {
        const result = await pool.query('SELECT id, username, email, created_at FROM admins ORDER BY id');
        return result.rows;
    }

    static async delete(id) {
        const result = await pool.query('DELETE FROM admins WHERE id = $1 RETURNING id', [id]);
        return result.rows[0];
    }
}

module.exports = Admin;