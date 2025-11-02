// Job routes
const express = require('express');
const router = express.Router();
const {
  createJob,
  getJobs,
  getJobById,
  applyForJob,
  getMyJobs
} = require('../controllers/jobController');
const { authenticate, requireProfile } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Get all jobs (with matching for job seekers)
router.get('/', requireProfile, getJobs);

// Get single job by ID
router.get('/:jobId', getJobById);

// Create job posting (employer only)
router.post('/', requireProfile, createJob);

// Apply for job (job seeker only)
router.post('/:jobId/apply', requireProfile, applyForJob);

// Get jobs posted by current employer
router.get('/employer/my-jobs', requireProfile, getMyJobs);

module.exports = router;


