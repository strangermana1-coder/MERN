// Message model - handles messaging between users
const mongoose = require('mongoose');

// Define Message Schema
const messageSchema = new mongoose.Schema({
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  },
  message: {
    type: String,
    required: [true, 'Message content is required']
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Create and export Message model
const Message = mongoose.model('Message', messageSchema);
module.exports = Message;


