const jwt = require('jsonwebtoken');

const adminAuth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            throw new Error();
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.type !== 'admin') {
            throw new Error();
        }
        
        req.adminId = decoded.id;
        next();
    } catch (error) {
        res.status(401).json({ error: 'Admin authentication required' });
    }
};

module.exports = adminAuth;