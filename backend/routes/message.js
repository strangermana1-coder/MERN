// Message routes
const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getMessages,
  getConversations,
  markAsRead
} = require('../controllers/messageController');
const { authenticate, requireProfile } = require('../middleware/auth');

// All routes require authentication
router.use(authenticate);

// Send message
router.post('/', requireProfile, sendMessage);

// Get conversations list
router.get('/conversations', requireProfile, getConversations);

// Get messages with specific user
router.get('/:userId', requireProfile, getMessages);

// Mark message as read
router.put('/:messageId/read', requireProfile, markAsRead);

module.exports = router;


