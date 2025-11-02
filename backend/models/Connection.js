// Connection model - handles user connections/networking
const mongoose = require('mongoose');

// Define Connection Schema
const connectionSchema = new mongoose.Schema({
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  },
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending'
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: true
  }
}, {
  timestamps: true
});

// Ensure unique connections (user1-user2 pair is unique)
connectionSchema.index({ user1: 1, user2: 1 }, { unique: true });

// Create and export Connection model
const Connection = mongoose.model('Connection', connectionSchema);
module.exports = Connection;


