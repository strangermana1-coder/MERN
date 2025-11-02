// Connection Controller - handles user connections
const Connection = require('../models/Connection');
const Profile = require('../models/Profile');

// Send connection request
const sendConnectionRequest = async (req, res) => {
  try {
    const { user_id } = req.body;
    const requesterProfile = req.user.profile;

    if (!requesterProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    // Validate user_id - must be provided and not empty
    if (!user_id || (typeof user_id === 'string' && user_id.trim() === '')) {
      return res.status(400).json({ 
        error: 'User ID is required to send a connection request. Please provide a valid user ID.' 
      });
    }

    // Find target profile
    const targetProfile = await Profile.findById(user_id);
    if (!targetProfile) {
      return res.status(404).json({ 
        error: 'User profile not found' 
      });
    }

    // Cannot connect with yourself
    if (requesterProfile._id.toString() === targetProfile._id.toString()) {
      return res.status(400).json({ 
        error: 'You cannot connect with yourself' 
      });
    }

    // Check if connection already exists
    const existingConnection = await Connection.findOne({
      $or: [
        { user1: requesterProfile._id, user2: targetProfile._id },
        { user1: targetProfile._id, user2: requesterProfile._id }
      ]
    });

    if (existingConnection) {
      return res.status(400).json({ 
        error: 'Connection already exists' 
      });
    }

    // Create connection request
    const connection = new Connection({
      user1: requesterProfile._id,
      user2: targetProfile._id,
      requestedBy: requesterProfile._id,
      status: 'pending'
    });

    await connection.save();

    res.status(200).json({
      message: 'Connection request sent successfully',
      connection
    });
  } catch (error) {
    console.error('Send connection error:', error);
    res.status(500).json({ 
      error: 'Error sending connection request', 
      message: error.message 
    });
  }
};

// Accept connection request
const acceptConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const userProfile = req.user.profile;

    const connection = await Connection.findById(connectionId);

    if (!connection) {
      return res.status(404).json({ error: 'Connection request not found' });
    }

    // Verify user is the recipient
    if (connection.user2.toString() !== userProfile._id.toString()) {
      return res.status(403).json({ 
        error: 'You can only accept connection requests sent to you' 
      });
    }

    connection.status = 'accepted';
    await connection.save();

    res.status(200).json({
      message: 'Connection accepted successfully',
      connection
    });
  } catch (error) {
    console.error('Accept connection error:', error);
    res.status(500).json({ 
      error: 'Error accepting connection', 
      message: error.message 
    });
  }
};

// Get all connections for current user
const getMyConnections = async (req, res) => {
  try {
    const userProfile = req.user.profile;

    if (!userProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    const connections = await Connection.find({
      $or: [
        { user1: userProfile._id },
        { user2: userProfile._id }
      ],
      status: 'accepted'
    })
    .populate('user1', 'name companyName profileType')
    .populate('user2', 'name companyName profileType');

    res.status(200).json({ connections });
  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({ 
      error: 'Error fetching connections', 
      message: error.message 
    });
  }
};

// Get pending connection requests
const getPendingRequests = async (req, res) => {
  try {
    const userProfile = req.user.profile;

    if (!userProfile) {
      return res.status(400).json({ 
        error: 'Please create a profile first.' 
      });
    }

    const pendingRequests = await Connection.find({
      user2: userProfile._id,
      status: 'pending'
    })
    .populate('user1', 'name companyName profileType');

    res.status(200).json({ pendingRequests });
  } catch (error) {
    console.error('Get pending requests error:', error);
    res.status(500).json({ 
      error: 'Error fetching pending requests', 
      message: error.message 
    });
  }
};

module.exports = {
  sendConnectionRequest,
  acceptConnection,
  getMyConnections,
  getPendingRequests
};

