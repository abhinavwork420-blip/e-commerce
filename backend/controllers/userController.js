const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');

const userController = {
    // User registration
    register: async (req, res) => {
        try {
            const { full_name, email, password, phone, address, city, state, zip_code, country } = req.body;
            
            const existingUser = await User.findByEmail(email);
            if (existingUser) {
                return res.status(400).json({ error: 'Email already registered' });
            }

            const newUser = await User.create({
                full_name, email, password, phone, address, city, state, zip_code, country
            });
            
            const token = jwt.sign(
                { id: newUser.id, email: newUser.email, type: 'user' },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            res.status(201).json({
                message: 'Registration successful',
                token,
                user: newUser
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // User login
    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            
            const user = await User.findByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = jwt.sign(
                { id: user.id, email: user.email, type: 'user' },
                process.env.JWT_SECRET,
                { expiresIn: process.env.JWT_EXPIRE }
            );

            const { password: _, ...userWithoutPassword } = user;
            res.json({
                message: 'Login successful',
                token,
                user: userWithoutPassword
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get user profile
    getProfile: async (req, res) => {
        try {
            const user = await User.findById(req.userId);
            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }
            res.json(user);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Update user profile
    updateProfile: async (req, res) => {
        try {
            const updatedUser = await User.updateProfile(req.userId, req.body);
            res.json({ message: 'Profile updated successfully', user: updatedUser });
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    },

    // Get user orders
    getUserOrders: async (req, res) => {
        try {
            const orders = await Order.findByUserId(req.userId);
            res.json(orders);
        } catch (error) {
            console.error(error);
            res.status(500).json({ error: 'Server error' });
        }
    }
};

module.exports = userController;