// Profile routes
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { 
  createProfile, 
  getMyProfile, 
  updateProfile, 
  getAllProfiles 
} = require('../controllers/profileController');
const { authenticate, requireProfile } = require('../middleware/auth');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// All routes require authentication
router.use(authenticate);

// Create profile
router.post('/', 
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'coverLetter', maxCount: 1 },
    { name: 'companyLogo', maxCount: 1 }
  ]),
  createProfile
);

// Get current user's profile
router.get('/me', getMyProfile);

// Update profile
router.put('/me', 
  upload.fields([
    { name: 'resume', maxCount: 1 },
    { name: 'coverLetter', maxCount: 1 },
    { name: 'companyLogo', maxCount: 1 }
  ]),
  updateProfile
);

// Get all profiles (for networking)
router.get('/', getAllProfiles);

module.exports = router;


