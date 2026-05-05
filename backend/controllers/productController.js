const Product = require('../models/Product');

const productController = {
    // Get all products (public)
    getAllProducts: async (req, res) => {
        try {
            const { category } = req.query;
            const filters = {};
            if (category) filters.category = category;
            
            const products = await Product.findAll(filters);
            res.json(products);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get product by ID
    getProductById: async (req, res) => {
        try {
            const { id } = req.params;
            const product = await Product.findById(id);
            
            if (!product) {
                return res.status(404).json({ error: 'Product not found' });
            }
            
            res.json(product);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get products by category
    getProductsByCategory: async (req, res) => {
        try {
            const { category } = req.params;
            const products = await Product.findAll({ category });
            res.json(products);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    }
};

module.exports = productController;