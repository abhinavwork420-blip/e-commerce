const Order = require('../models/Order');
const Product = require('../models/Product');

const orderController = {
    // Create new order
    createOrder: async (req, res) => {
        try {
            const { items, shipping_address, payment_method, total_amount } = req.body;
            const userId = req.userId;
            
            // Generate unique order number
            const orderNumber = 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 6).toUpperCase();
            
            // Create order
            const order = await Order.create({
                user_id: userId,
                order_number: orderNumber,
                total_amount: total_amount,
                shipping_address: shipping_address,
                payment_method: payment_method
            });
            
            // Add order items
            for (const item of items) {
                const product = await Product.findById(item.product_id);
                await Order.addOrderItem({
                    order_id: order.id,
                    product_id: item.product_id,
                    quantity: item.quantity,
                    price: item.price,
                    product_name: product.name,
                    product_image: product.image_url
                });
            }
            
            res.status(201).json({ message: 'Order created successfully', order });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get user's orders
    getMyOrders: async (req, res) => {
        try {
            const orders = await Order.findByUserId(req.userId);
            res.json(orders);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get order details
    getOrderDetails: async (req, res) => {
        try {
            const { id } = req.params;
            const order = await Order.findById(id);
            
            if (!order) {
                return res.status(404).json({ error: 'Order not found' });
            }
            
            // Check if order belongs to the user
            if (order.user_id !== req.userId && req.userType !== 'admin') {
                return res.status(403).json({ error: 'Unauthorized' });
            }
            
            res.json(order);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Update order status (admin only)
    updateOrderStatus: async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            const updatedOrder = await Order.updateStatus(id, status);
            res.json({ message: 'Order status updated', order: updatedOrder });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    }
};

module.exports = orderController;