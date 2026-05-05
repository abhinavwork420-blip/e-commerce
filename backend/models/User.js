const pool = require('../config/database');
const bcrypt = require('bcrypt');

class User {
    static async create(userData) {
        const { full_name, email, password, phone, address, city, state, zip_code, country } = userData;
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const result = await pool.query(
            `INSERT INTO users (full_name, email, password, phone, address, city, state, zip_code, country) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
             RETURNING id, full_name, email, phone, address, city, state, zip_code, country, created_at`,
            [full_name, email, hashedPassword, phone, address, city, state, zip_code, country]
        );
        return result.rows[0];
    }

    static async findByEmail(email) {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        return result.rows[0];
    }

    static async findById(id) {
        const result = await pool.query(
            'SELECT id, full_name, email, phone, address, city, state, zip_code, country, created_at FROM users WHERE id = $1',
            [id]
        );
        return result.rows[0];
    }

    static async updateProfile(id, userData) {
        const { full_name, phone, address, city, state, zip_code, country } = userData;
        const result = await pool.query(
            `UPDATE users 
             SET full_name = $1, phone = $2, address = $3, city = $4, state = $5, zip_code = $6, country = $7, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $8 
             RETURNING id, full_name, email, phone, address, city, state, zip_code, country`,
            [full_name, phone, address, city, state, zip_code, country, id]
        );
        return result.rows[0];
    }
}

module.exports = User;