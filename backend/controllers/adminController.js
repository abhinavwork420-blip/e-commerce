const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Product = require('../models/Product');

const adminController = {
    // Admin login
    login: async (req, res) => {
        try {
            const { username, password } = req.body;
            
            const admin = await Admin.findByUsername(username);
            if (!admin) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const isValidPassword = await bcrypt.compare(password, admin.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { id: admin.id, username: admin.username, type: 'admin' },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            res.json({
                token,
                admin: {
                    id: admin.id,
                    username: admin.username,
                    email: admin.email
                }
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Change admin password
    changePassword: async (req, res) => {
        try {
            const { oldPassword, newPassword } = req.body;
            const adminId = req.adminId;

            const admin = await Admin.findByUsername((await Admin.findById(adminId)).username);
            const isValidPassword = await bcrypt.compare(oldPassword, admin.password);
            
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Old password is incorrect' });
            }

            await Admin.updatePassword(adminId, newPassword);
            res.json({ message: 'Password updated successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Update username
    updateUsername: async (req, res) => {
        try {
            const { newUsername } = req.body;
            const adminId = req.adminId;

            const updatedAdmin = await Admin.updateUsername(adminId, newUsername);
            res.json({ message: 'Username updated successfully', admin: updatedAdmin });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Add new admin
    addAdmin: async (req, res) => {
        try {
            const { username, password, email } = req.body;
            
            const existingAdmin = await Admin.findByUsername(username);
            if (existingAdmin) {
                return res.status(400).json({ error: 'Username already exists' });
            }

            const newAdmin = await Admin.create(username, password, email);
            res.status(201).json({ message: 'Admin added successfully', admin: newAdmin });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get all admins
    getAllAdmins: async (req, res) => {
        try {
            const admins = await Admin.getAll();
            res.json(admins);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Remove admin
    removeAdmin: async (req, res) => {
        try {
            const { id } = req.params;
            
            if (parseInt(id) === req.adminId) {
                return res.status(400).json({ error: 'Cannot remove yourself' });
            }

            await Admin.delete(id);
            res.json({ message: 'Admin removed successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Add product
    addProduct: async (req, res) => {
        try {
            const productData = JSON.parse(req.body.productData);
            const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
            
            const product = await Product.create({
                ...productData,
                image_url: imageUrl
            });
            
            res.status(201).json({ message: 'Product added successfully', product });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Update product
    updateProduct: async (req, res) => {
        try {
            const { id } = req.params;
            const productData = req.body;
            
            const updatedProduct = await Product.update(id, productData);
            if (!updatedProduct) {
                return res.status(404).json({ error: 'Product not found' });
            }
            
            res.json({ message: 'Product updated successfully', product: updatedProduct });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Update product image
    updateProductImage: async (req, res) => {
        try {
            const { id } = req.params;
            const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
            
            if (!imageUrl) {
                return res.status(400).json({ error: 'No image provided' });
            }
            
            const updatedProduct = await Product.updateImage(id, imageUrl);
            res.json({ message: 'Product image updated successfully', product: updatedProduct });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Delete product
    deleteProduct: async (req, res) => {
        try {
            const { id } = req.params;
            await Product.delete(id);
            res.json({ message: 'Product deleted successfully' });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get all products (admin view)
    getAllProducts: async (req, res) => {
        try {
            const products = await Product.findAll();
            res.json(products);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    }
};

module.exports = adminController;