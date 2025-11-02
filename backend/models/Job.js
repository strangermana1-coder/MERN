// Job model - handles job postings
const mongoose = require('mongoose');

// Define Job Schema
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required']
  },
  description: {
    type: String,
    required: [true, 'Job description is required']
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Profile',
    required: [true, 'Company is required']
  },
  skillsRequired: {
    type: [String],
    required: [true, 'At least one skill is required'],
    default: []
  },
  salaryRange: {
    type: String,
    required: [true, 'Salary range is required']
  },
  location: {
    type: String,
    default: ''
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship'],
    default: 'full-time'
  },
  remote: {
    type: Boolean,
    default: false
  },
  applications: [{
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'rejected', 'accepted'],
      default: 'pending'
    }
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create and export Job model
const Job = mongoose.model('Job', jobSchema);
module.exports = Job;


