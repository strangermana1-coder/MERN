// Profile Controller - handles profile creation and management
const Profile = require('../models/Profile');
const User = require('../models/User');

// Create profile
const createProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const profileType = req.user.role; // 'job_seeker' or 'employer'

    // Check if profile already exists
    const existingProfile = await Profile.findOne({ user: userId });
    if (existingProfile) {
      return res.status(400).json({ 
        error: 'Profile already exists. Use update endpoint to modify.' 
      });
    }

    // Prepare profile data based on type
    let profileData = {
      user: userId,
      profileType
    };

    if (profileType === 'job_seeker') {
      const { name, skills, preferences, personalityAssessment, socialMediaProfiles } = req.body;

      // Validate required fields
      if (!name || name.trim() === '') {
        return res.status(400).json({ 
          error: 'Name is required for job seeker profile' 
        });
      }

      // Validate skills - at least one skill is required
      let skillsArray = [];
      if (typeof skills === 'string') {
        skillsArray = skills.split(',').map(s => s.trim()).filter(s => s);
      } else if (Array.isArray(skills)) {
        skillsArray = skills.filter(s => s && s.trim() !== '');
      }

      if (skillsArray.length === 0) {
        return res.status(400).json({ 
          error: 'At least one skill is required for job seeker profile' 
        });
      }

      profileData.name = name.trim();
      profileData.skills = skillsArray; // Use validated skills array

      // Handle social media profiles (could be JSON string from FormData)
      if (socialMediaProfiles) {
        let parsedSocialMedia = socialMediaProfiles;
        if (typeof socialMediaProfiles === 'string') {
          try {
            parsedSocialMedia = JSON.parse(socialMediaProfiles);
          } catch (e) {
            parsedSocialMedia = {};
          }
        }
        
        if (parsedSocialMedia && typeof parsedSocialMedia === 'object') {
          profileData.socialMediaProfiles = {
            linkedin: parsedSocialMedia.linkedin?.trim() || undefined,
            github: parsedSocialMedia.github?.trim() || undefined,
            twitter: parsedSocialMedia.twitter?.trim() || undefined
          };
        }
      }

      // Parse preferences if it's a JSON string (from FormData)
      if (typeof preferences === 'string') {
        try {
          profileData.preferences = JSON.parse(preferences);
        } catch (e) {
          profileData.preferences = {};
        }
      } else if (preferences && typeof preferences === 'object') {
        profileData.preferences = preferences;
      } else {
        profileData.preferences = {};
      }

      // Parse personalityAssessment if it's a JSON string
      let parsedPersonalityAssessment = null;
      if (typeof personalityAssessment === 'string' && personalityAssessment.trim()) {
        try {
          parsedPersonalityAssessment = JSON.parse(personalityAssessment);
        } catch (e) {
          parsedPersonalityAssessment = personalityAssessment;
        }
      } else if (personalityAssessment) {
        parsedPersonalityAssessment = personalityAssessment;
      }

      // Extract cultural fit score from assessment data if available
      let culturalFitScore = 0;
      if (parsedPersonalityAssessment && parsedPersonalityAssessment.overallScore) {
        culturalFitScore = parsedPersonalityAssessment.overallScore;
      }

      profileData.personalityAssessment = {
        completed: !!parsedPersonalityAssessment,
        data: parsedPersonalityAssessment || null,
        culturalFitScore: culturalFitScore
      };

      // Handle file uploads (if using multer)
      if (req.files) {
        if (req.files.resume) {
          profileData.resume = req.files.resume[0].path;
        }
        if (req.files.coverLetter) {
          profileData.coverLetter = req.files.coverLetter[0].path;
        }
      }
    } else if (profileType === 'employer') {
      const { companyName, companyDescription, companyCulture, companyValues, jobPreferences } = req.body;

      if (!companyName) {
        return res.status(400).json({ 
          error: 'Company name is required for employer profile' 
        });
      }

      profileData.companyName = companyName.trim();
      profileData.companyDescription = companyDescription?.trim() || '';
      profileData.companyCulture = companyCulture?.trim() || '';

      // Handle companyValues - could be comma-separated string or array
      if (typeof companyValues === 'string') {
        profileData.companyValues = companyValues.split(',').map(v => v.trim()).filter(v => v);
      } else if (Array.isArray(companyValues)) {
        profileData.companyValues = companyValues.filter(v => v && v.trim() !== '');
      } else {
        profileData.companyValues = [];
      }

      // Parse and validate jobPreferences (required - must have requiredSkills)
      let parsedJobPreferences = {};
      if (typeof jobPreferences === 'string') {
        try {
          parsedJobPreferences = JSON.parse(jobPreferences);
        } catch (e) {
          parsedJobPreferences = {};
        }
      } else if (jobPreferences && typeof jobPreferences === 'object') {
        parsedJobPreferences = jobPreferences;
      }

      // Validate job preferences - requiredSkills is part of job preferences
      const requiredSkills = parsedJobPreferences.requiredSkills || [];
      let skillsArray = [];
      if (typeof requiredSkills === 'string') {
        skillsArray = requiredSkills.split(',').map(s => s.trim()).filter(s => s);
      } else if (Array.isArray(requiredSkills)) {
        skillsArray = requiredSkills.filter(s => s && s.trim() !== '');
      }

      // Job preferences must include required skills (part of job preferences requirement)
      if (skillsArray.length === 0) {
        return res.status(400).json({ 
          error: 'Job preferences must include required skills. Please specify at least one skill you are looking for in candidates.' 
        });
      }

      profileData.jobPreferences = {
        requiredSkills: skillsArray,
        salaryRange: parsedJobPreferences.salaryRange?.trim() || '',
        experienceLevel: parsedJobPreferences.experienceLevel || 'intermediate'
      };

      // Handle logo upload
      if (req.files && req.files.companyLogo) {
        profileData.companyLogo = req.files.companyLogo[0].path;
      }
    }

    // Create profile
    const profile = new Profile(profileData);
    await profile.save();

    // Update user with profile reference
    await User.findByIdAndUpdate(userId, { profile: profile._id });

    res.status(201).json({
      message: 'Profile created successfully',
      profile
    });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ 
      error: 'Error creating profile', 
      message: error.message 
    });
  }
};

// Get current user's profile
const getMyProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const profile = await Profile.findOne({ user: userId });

    if (!profile) {
      return res.status(404).json({ 
        error: 'Profile not found. Please create a profile first.' 
      });
    }

    res.status(200).json({ profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      error: 'Error fetching profile', 
      message: error.message 
    });
  }
};

// Update profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const profile = await Profile.findOne({ user: userId });

    if (!profile) {
      return res.status(404).json({ 
        error: 'Profile not found. Please create a profile first.' 
      });
    }

    // Update fields based on profile type
    if (profile.profileType === 'job_seeker') {
      if (req.body.name) profile.name = req.body.name;
      
      // Handle skills
      if (req.body.skills) {
        if (typeof req.body.skills === 'string') {
          profile.skills = req.body.skills.split(',').map(s => s.trim()).filter(s => s);
        } else if (Array.isArray(req.body.skills)) {
          profile.skills = req.body.skills;
        }
      }

      // Parse preferences if it's a JSON string
      if (req.body.preferences) {
        let parsedPreferences = req.body.preferences;
        if (typeof req.body.preferences === 'string') {
          try {
            parsedPreferences = JSON.parse(req.body.preferences);
          } catch (e) {
            parsedPreferences = {};
          }
        }
        profile.preferences = { ...profile.preferences, ...parsedPreferences };
      }

      if (req.body.personalityAssessment) {
        let parsedAssessment = req.body.personalityAssessment;
        if (typeof req.body.personalityAssessment === 'string' && req.body.personalityAssessment.trim()) {
          try {
            parsedAssessment = JSON.parse(req.body.personalityAssessment);
          } catch (e) {
            // Keep as string if parsing fails
          }
        }
        
        // Extract cultural fit score from assessment data if available
        let culturalFitScore = 0;
        if (parsedAssessment && parsedAssessment.overallScore) {
          culturalFitScore = parsedAssessment.overallScore;
        } else if (req.body.culturalFitScore) {
          culturalFitScore = req.body.culturalFitScore;
        }
        
        profile.personalityAssessment = {
          completed: true,
          data: parsedAssessment,
          culturalFitScore: culturalFitScore
        };
      }
      if (req.body.socialMediaProfiles) {
        profile.socialMediaProfiles = { ...profile.socialMediaProfiles, ...req.body.socialMediaProfiles };
      }

      // Handle file uploads
      if (req.files) {
        if (req.files.resume) {
          profile.resume = req.files.resume[0].path;
        }
        if (req.files.coverLetter) {
          profile.coverLetter = req.files.coverLetter[0].path;
        }
      }
    } else if (profile.profileType === 'employer') {
      if (req.body.companyName) profile.companyName = req.body.companyName;
      if (req.body.companyDescription) profile.companyDescription = req.body.companyDescription;
      if (req.body.companyCulture) profile.companyCulture = req.body.companyCulture;
      
      // Handle companyValues
      if (req.body.companyValues) {
        if (typeof req.body.companyValues === 'string') {
          profile.companyValues = req.body.companyValues.split(',').map(v => v.trim()).filter(v => v);
        } else if (Array.isArray(req.body.companyValues)) {
          profile.companyValues = req.body.companyValues;
        }
      }

      // Parse jobPreferences if it's a JSON string
      if (req.body.jobPreferences) {
        let parsedJobPreferences = req.body.jobPreferences;
        if (typeof req.body.jobPreferences === 'string') {
          try {
            parsedJobPreferences = JSON.parse(req.body.jobPreferences);
          } catch (e) {
            parsedJobPreferences = {};
          }
        }
        profile.jobPreferences = { ...profile.jobPreferences, ...parsedJobPreferences };
      }

      // Handle logo upload
      if (req.files && req.files.companyLogo) {
        profile.companyLogo = req.files.companyLogo[0].path;
      }
    }

    await profile.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      profile
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      error: 'Error updating profile', 
      message: error.message 
    });
  }
};

// Get all profiles (for networking)
const getAllProfiles = async (req, res) => {
  try {
    const profiles = await Profile.find().select('-password');
    res.status(200).json({ profiles });
  } catch (error) {
    console.error('Get all profiles error:', error);
    res.status(500).json({ 
      error: 'Error fetching profiles', 
      message: error.message 
    });
  }
};

module.exports = {
  createProfile,
  getMyProfile,
  updateProfile,
  getAllProfiles
};

