// Message Controller - handles messaging between users
const Message = require('../models/Message');
const Connection = require('../models/Connection');
const Profile = require('../models/Profile');

// Send message
const sendMessage = async (req, res) => {
  try {
    const { recipient_id, message } = req.body;
    const senderProfile = req.user.profile;

    if (!senderProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    // Validate required fields - check for empty strings after trimming
    if (!recipient_id || (typeof recipient_id === 'string' && recipient_id.trim() === '')) {
      return res.status(400).json({ 
        error: 'Recipient ID is required. Please provide a valid recipient ID.' 
      });
    }

    if (!message || message.trim() === '') {
      return res.status(400).json({ 
        error: 'Message content is required. Please enter a message to send.' 
      });
    }

    // Find recipient profile
    const recipientProfile = await Profile.findById(recipient_id);
    if (!recipientProfile) {
      return res.status(404).json({ 
        error: 'Recipient profile not found' 
      });
    }

    // Cannot message yourself
    if (senderProfile._id.toString() === recipientProfile._id.toString()) {
      return res.status(400).json({ 
        error: 'You cannot message yourself' 
      });
    }

    // Optional: Check if users are connected
    // In a real app, you might want to require a connection first
    const areConnected = await Connection.findOne({
      $or: [
        { user1: senderProfile._id, user2: recipientProfile._id, status: 'accepted' },
        { user1: recipientProfile._id, user2: senderProfile._id, status: 'accepted' }
      ]
    });

    // For now, we'll allow messaging without connection requirement
    // Uncomment below to require connection:
    // if (!areConnected) {
    //   return res.status(403).json({ 
    //     error: 'You must be connected with this user to send messages' 
    //   });
    // }

    // Create message
    const newMessage = new Message({
      sender: senderProfile._id,
      recipient: recipientProfile._id,
      message
    });

    await newMessage.save();

    res.status(200).json({
      message: 'Message sent successfully',
      sentMessage: newMessage
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ 
      error: 'Error sending message', 
      message: error.message 
    });
  }
};

// Get messages (conversation with a specific user)
const getMessages = async (req, res) => {
  try {
    const { userId } = req.params;
    const userProfile = req.user.profile;

    if (!userProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    const messages = await Message.find({
      $or: [
        { sender: userProfile._id, recipient: userId },
        { sender: userId, recipient: userProfile._id }
      ]
    })
    .populate('sender', 'name companyName profileType')
    .populate('recipient', 'name companyName profileType')
    .sort({ createdAt: 1 }); // Oldest first

    res.status(200).json({ messages });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ 
      error: 'Error fetching messages', 
      message: error.message 
    });
  }
};

// Get all conversations for current user
const getConversations = async (req, res) => {
  try {
    const userProfile = req.user.profile;

    if (!userProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    // Get all messages where user is sender or recipient
    const messages = await Message.find({
      $or: [
        { sender: userProfile._id },
        { recipient: userProfile._id }
      ]
    })
    .populate('sender', 'name companyName profileType')
    .populate('recipient', 'name companyName profileType')
    .sort({ createdAt: -1 });

    // Group messages by conversation partner
    const conversationsMap = new Map();

    messages.forEach(msg => {
      const partnerId = msg.sender._id.toString() === userProfile._id.toString() 
        ? msg.recipient._id.toString() 
        : msg.sender._id.toString();

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partner: msg.sender._id.toString() === userProfile._id.toString() 
            ? msg.recipient 
            : msg.sender,
          lastMessage: msg,
          unreadCount: 0
        });
      } else {
        const conversation = conversationsMap.get(partnerId);
        if (msg.createdAt > conversation.lastMessage.createdAt) {
          conversation.lastMessage = msg;
        }
      }

      // Count unread messages
      if (msg.recipient._id.toString() === userProfile._id.toString() && !msg.read) {
        const conversation = conversationsMap.get(partnerId);
        conversation.unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    res.status(200).json({ conversations });
  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({ 
      error: 'Error fetching conversations', 
      message: error.message 
    });
  }
};

// Mark message as read
const markAsRead = async (req, res) => {
  try {
    const { messageId } = req.params;
    const userProfile = req.user.profile;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Verify user is the recipient
    if (message.recipient.toString() !== userProfile._id.toString()) {
      return res.status(403).json({ 
        error: 'You can only mark your own received messages as read' 
      });
    }

    message.read = true;
    message.readAt = new Date();
    await message.save();

    res.status(200).json({
      message: 'Message marked as read',
      updatedMessage: message
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ 
      error: 'Error marking message as read', 
      message: error.message 
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  getConversations,
  markAsRead
};

