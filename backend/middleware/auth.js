// Authentication middleware - verifies JWT tokens
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Profile = require('../models/Profile');

// Middleware to verify JWT token
const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided. Please authenticate.' });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.substring(7);

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find user and attach to request
    const user = await User.findById(decoded.userId).populate('profile');
    
    if (!user) {
      return res.status(401).json({ error: 'User not found. Token invalid.' });
    }

    // Attach user to request object
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token. Please authenticate again.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired. Please login again.' });
    }
    res.status(500).json({ error: 'Authentication error', message: error.message });
  }
};

// Middleware to check if user has a profile
const requireProfile = async (req, res, next) => {
  try {
    if (!req.user.profile) {
      return res.status(400).json({ 
        error: 'Profile not found. Please create a profile first.' 
      });
    }

    // Populate profile if not already populated
    if (typeof req.user.profile === 'string') {
      req.user.profile = await Profile.findById(req.user.profile);
    }

    next();
  } catch (error) {
    res.status(500).json({ error: 'Profile verification error', message: error.message });
  }
};

// Middleware to restrict routes to specific roles
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        error: 'You do not have permission to perform this action.' 
      });
    }
    next();
  };
};

module.exports = {
  authenticate,
  requireProfile,
  restrictTo
};


