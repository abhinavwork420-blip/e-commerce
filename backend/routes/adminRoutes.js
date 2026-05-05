const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const adminController = require('../controllers/adminController');
const adminAuth = require('../middleware/adminAuth');

// Configure multer for image uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// Admin authentication routes
router.post('/login', adminController.login);
router.post('/change-password', adminAuth, adminController.changePassword);
router.put('/update-username', adminAuth, adminController.updateUsername);

// Admin management routes
router.post('/add-admin', adminAuth, adminController.addAdmin);
router.get('/all-admins', adminAuth, adminController.getAllAdmins);
router.delete('/remove-admin/:id', adminAuth, adminController.removeAdmin);

// Product management routes
router.post('/add-product', adminAuth, upload.single('image'), adminController.addProduct);
router.put('/update-product/:id', adminAuth, adminController.updateProduct);
router.put('/update-product-image/:id', adminAuth, upload.single('image'), adminController.updateProductImage);
router.delete('/delete-product/:id', adminAuth, adminController.deleteProduct);
router.get('/products', adminAuth, adminController.getAllProducts);

module.exports = router;