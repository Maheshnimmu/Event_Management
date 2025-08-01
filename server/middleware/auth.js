const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');
        console.log('Auth token received:', token ? 'Yes' : 'No');

        if (!token) {
            throw new Error('No token provided');
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Token decoded, user ID:', decoded.id);
        
        const user = await User.findOne({ _id: decoded.id, isActive: true });
        console.log('User found:', user ? 'Yes' : 'No');
        console.log('User role:', user?.role);

        if (!user) {
            throw new Error('User not found or inactive');
        }

        req.user = user;
        req.token = token;
        next();
    } catch (error) {
        console.error('Authentication error:', error.message);
        res.status(401).json({ message: 'Please authenticate: ' + error.message });
    }
};

const checkRole = (roles) => {
    return (req, res, next) => {
        console.log('Checking role. User role:', req.user.role, 'Required roles:', roles);
        
        if (!roles.includes(req.user.role)) {
            console.log('Access denied. User role not in allowed roles');
            return res.status(403).json({ message: 'Access denied. Your role is not authorized for this action.' });
        }
        next();
    };
};

module.exports = { auth, checkRole }; 