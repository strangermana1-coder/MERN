// Profile model - handles job seeker and employer profiles
const mongoose = require('mongoose');

// Define Profile Schema
const profileSchema = new mongoose.Schema({
  // Reference to the user account
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  // Profile type: job_seeker or employer
  profileType: {
    type: String,
    required: true,
    enum: ['job_seeker', 'employer']
  },
  
  // ========== Job Seeker Specific Fields ==========
  name: {
    type: String,
    required: function() { return this.profileType === 'job_seeker'; }
  },
  resume: {
    type: String, // Path to uploaded resume file
    default: null
  },
  coverLetter: {
    type: String, // Path to uploaded cover letter file
    default: null
  },
  skills: {
    type: [String],
    default: []
  },
  preferences: {
    type: {
      location: String,
      salaryRange: String,
      jobType: String, // full-time, part-time, contract, etc.
      remote: Boolean
    },
    default: {}
  },
  personalityAssessment: {
    completed: {
      type: Boolean,
      default: false
    },
    data: {
      type: mongoose.Schema.Types.Mixed,
      default: null
    },
    culturalFitScore: {
      type: Number,
      default: 0
    }
  },
  socialMediaProfiles: {
    linkedin: String,
    github: String,
    twitter: String
  },
  
  // ========== Employer Specific Fields ==========
  companyName: {
    type: String,
    required: function() { return this.profileType === 'employer'; }
  },
  companyLogo: {
    type: String, // Path to uploaded logo file
    default: null
  },
  companyDescription: {
    type: String,
    default: ''
  },
  companyCulture: {
    type: String,
    default: ''
  },
  companyValues: {
    type: [String],
    default: []
  },
  jobPreferences: {
    requiredSkills: {
      type: [String],
      default: []
    },
    salaryRange: String,
    experienceLevel: String
  }
}, {
  timestamps: true
});

// Create and export Profile model
const Profile = mongoose.model('Profile', profileSchema);
module.exports = Profile;


