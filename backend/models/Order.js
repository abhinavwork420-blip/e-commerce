const pool = require('../config/database');

class Order {
    static async create(orderData) {
        const { user_id, order_number, total_amount, shipping_address, payment_method } = orderData;
        
        const result = await pool.query(
            `INSERT INTO orders (user_id, order_number, total_amount, shipping_address, payment_method) 
             VALUES ($1, $2, $3, $4, $5) 
             RETURNING *`,
            [user_id, order_number, total_amount, shipping_address, payment_method]
        );
        return result.rows[0];
    }

    static async addOrderItem(orderItemData) {
        const { order_id, product_id, quantity, price, product_name, product_image } = orderItemData;
        
        const result = await pool.query(
            `INSERT INTO order_items (order_id, product_id, quantity, price, product_name, product_image) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING *`,
            [order_id, product_id, quantity, price, product_name, product_image]
        );
        return result.rows[0];
    }

    static async findByUserId(userId) {
        const result = await pool.query(
            `SELECT o.*, 
                    json_agg(json_build_object('id', oi.id, 'product_name', oi.product_name, 'quantity', oi.quantity, 'price', oi.price, 'product_image', oi.product_image)) as items
             FROM orders o
             LEFT JOIN order_items oi ON o.id = oi.order_id
             WHERE o.user_id = $1
             GROUP BY o.id
             ORDER BY o.created_at DESC`,
            [userId]
        );
        return result.rows;
    }

    static async findById(orderId) {
        const result = await pool.query(
            `SELECT o.*, 
                    json_agg(json_build_object('id', oi.id, 'product_name', oi.product_name, 'quantity', oi.quantity, 'price', oi.price)) as items
             FROM orders o
             LEFT JOIN order_items oi ON o.id = oi.order_id
             WHERE o.id = $1
             GROUP BY o.id`,
            [orderId]
        );
        return result.rows[0];
    }

    static async updateStatus(orderId, status) {
        const result = await pool.query(
            'UPDATE orders SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
            [status, orderId]
        );
        return result.rows[0];
    }
}

module.exports = Order;