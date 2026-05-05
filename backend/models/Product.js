const pool = require('../config/database');

class Product {
    static async create(productData) {
        const { name, description, price, image_url, weight, color, size, category, stock_quantity } = productData;
        
        const result = await pool.query(
            `INSERT INTO products (name, description, price, image_url, weight, color, size, category, stock_quantity) 
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
             RETURNING *`,
            [name, description, price, image_url, weight, color, size, category, stock_quantity]
        );
        return result.rows[0];
    }

    static async findAll(filters = {}) {
        let query = 'SELECT * FROM products WHERE 1=1';
        const values = [];
        let paramCount = 1;

        if (filters.category) {
            query += ` AND category = $${paramCount}`;
            values.push(filters.category);
            paramCount++;
        }

        query += ' ORDER BY id DESC';
        
        const result = await pool.query(query, values);
        return result.rows;
    }

    static async findById(id) {
        const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
        return result.rows[0];
    }

    static async update(id, productData) {
        const { name, description, price, image_url, weight, color, size, category, stock_quantity } = productData;
        
        const result = await pool.query(
            `UPDATE products 
             SET name = $1, description = $2, price = $3, image_url = $4, weight = $5, 
                 color = $6, size = $7, category = $8, stock_quantity = $9, updated_at = CURRENT_TIMESTAMP 
             WHERE id = $10 
             RETURNING *`,
            [name, description, price, image_url, weight, color, size, category, stock_quantity, id]
        );
        return result.rows[0];
    }

    static async delete(id) {
        const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
        return result.rows[0];
    }

    static async updateImage(id, imageUrl) {
        const result = await pool.query(
            'UPDATE products SET image_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [imageUrl, id]
        );
        return result.rows[0];
    }
}

module.exports = Product;