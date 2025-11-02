// Connection routes
const express = require('express');
const router = express.Router();
const {
  sendConnectionRequest,
  acceptConnection,
  getMyConnections,
  getPendingRequests
} = require('../controllers/connectionController');
const { authenticate, requireProfile } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Send connection request
router.post('/', requireProfile, sendConnectionRequest);

// Accept connection request
router.put('/:connectionId/accept', requireProfile, acceptConnection);

// Get my connections
router.get('/me', requireProfile, getMyConnections);

// Get pending connection requests
router.get('/pending', requireProfile, getPendingRequests);

module.exports = router;


