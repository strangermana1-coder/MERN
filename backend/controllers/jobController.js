// Job Controller - handles job posting, viewing, and applications
const Job = require('../models/Job');
const Profile = require('../models/Profile');

// Create job posting (employer only)
const createJob = async (req, res) => {
  try {
    const employerProfile = req.user.profile;

    // Verify employer has a profile
    if (!employerProfile) {
      return res.status(400).json({ 
        error: 'Please create an employer profile first.' 
      });
    }

    // Verify user is an employer
    if (employerProfile.profileType !== 'employer') {
      return res.status(403).json({ 
        error: 'Only employers can create job postings.' 
      });
    }

    const { title, description, skillsRequired, salaryRange, location, jobType, remote } = req.body;

    // Validate required fields - check for empty strings after trimming
    if (!title || title.trim() === '') {
      return res.status(400).json({ 
        error: 'Job title is required. Please provide a job title.' 
      });
    }

    if (!description || description.trim() === '') {
      return res.status(400).json({ 
        error: 'Job description is required. Please provide a detailed description of the job.' 
      });
    }

    // Validate required skills - must have at least one skill
    let skillsArray = [];
    if (Array.isArray(skillsRequired)) {
      skillsArray = skillsRequired.map(s => s.trim()).filter(s => s);
    } else if (typeof skillsRequired === 'string') {
      skillsArray = skillsRequired.split(',').map(s => s.trim()).filter(s => s);
    } else {
      return res.status(400).json({ 
        error: 'Required skills must be provided. Please specify at least one skill.' 
      });
    }

    if (skillsArray.length === 0) {
      return res.status(400).json({ 
        error: 'At least one required skill must be provided. Please specify the skills needed for this position.' 
      });
    }

    if (!salaryRange || salaryRange.trim() === '') {
      return res.status(400).json({ 
        error: 'Salary range is required. Please provide the salary range for this position.' 
      });
    }

    // Create job
    const job = new Job({
      title: title.trim(),
      description: description.trim(),
      company: employerProfile._id,
      skillsRequired: skillsArray,
      salaryRange: salaryRange.trim(),
      location: location?.trim() || '',
      jobType: jobType || 'full-time',
      remote: remote || false
    });

    await job.save();

    res.status(201).json({
      message: 'Job posting created successfully',
      job
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ 
      error: 'Error creating job posting', 
      message: error.message 
    });
  }
};

// Get all jobs with matching logic
const getJobs = async (req, res) => {
  try {
    const userProfile = req.user.profile;

    // If user doesn't have a profile, return all active jobs
    if (!userProfile || userProfile.profileType !== 'job_seeker') {
      const allJobs = await Job.find({ isActive: true })
        .populate('company', 'companyName companyLogo')
        .sort({ createdAt: -1 });
      
      return res.status(200).json({ jobs: allJobs });
    }

    // For job seekers, match jobs based on skills and preferences
    const jobSeekerSkills = userProfile.skills || [];
    const preferences = userProfile.preferences || {};
    
    let jobs = await Job.find({ isActive: true })
      .populate('company', 'companyName companyLogo companyDescription companyCulture companyValues')
      .lean();

    // Calculate relevance score for each job (skills + cultural fit + preferences)
    const personalityAssessment = userProfile.personalityAssessment;
    const culturalFitScores = personalityAssessment?.data?.cultureFitScores || {};
    
    const jobsWithScore = jobs.map(job => {
      const requiredSkills = job.skillsRequired || [];
      const matchingSkills = requiredSkills.filter(skill => 
        jobSeekerSkills.some(seekerSkill => 
          seekerSkill.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(seekerSkill.toLowerCase())
        )
      );
      
      // Calculate skills match score (0-50 points)
      // Must have at least one matching skill to be considered
      const skillsScore = requiredSkills.length > 0 
        ? (matchingSkills.length / requiredSkills.length) * 50 
        : 0;

      // If no skills match, job doesn't match - set score to 0
      if (matchingSkills.length === 0 && requiredSkills.length > 0) {
        return {
          ...job,
          relevanceScore: 0,
          matchingSkills: [],
          skillsScore: 0,
          culturalFitScore: 0,
          preferencesMatch: false,
          matchesPreferences: false
        };
      }

      // Calculate cultural fit score based on company culture (0-25 points)
      let culturalFitScore = 0;
      const companyName = job.company?.companyName?.toLowerCase() || '';
      
      // Determine culture type based on company characteristics
      let cultureType = 'dynamic_tech'; // default
      if (companyName.includes('startup') || companyName.includes('solutions') || companyName.includes('techcorp')) {
        cultureType = 'innovative_startup';
      } else if (companyName.includes('utilities') || companyName.includes('established') || companyName.includes('greenpower')) {
        cultureType = 'established_corporate';
      }
      
      const companyCulturalFit = culturalFitScores[cultureType] || 0;
      culturalFitScore = (companyCulturalFit / 100) * 25;

      // Calculate preferences match score (0-25 points)
      let preferencesScore = 0;
      let preferencesMatch = {
        jobType: false,
        remote: false,
        location: false,
        salary: false
      };

      // Job type match
      if (preferences.jobType && job.jobType === preferences.jobType) {
        preferencesScore += 10;
        preferencesMatch.jobType = true;
      }

      // Remote work match
      if (preferences.remote !== undefined) {
        if (preferences.remote === true && job.remote === true) {
          preferencesScore += 10;
          preferencesMatch.remote = true;
        } else if (preferences.remote === false && job.remote === false) {
          preferencesScore += 5;
          preferencesMatch.remote = true;
        }
      }

      // Location match (fuzzy matching)
      if (preferences.location && job.location) {
        const preferredLocation = preferences.location.toLowerCase();
        const jobLocation = job.location.toLowerCase();
        if (preferredLocation === jobLocation || 
            preferredLocation.includes('remote') && job.remote ||
            jobLocation.includes(preferredLocation)) {
          preferencesScore += 5;
          preferencesMatch.location = true;
        }
      } else if (preferences.location && preferences.location.toLowerCase().includes('remote') && job.remote) {
        preferencesScore += 5;
        preferencesMatch.remote = true;
      }

      // Total relevance score (skills + cultural fit + preferences)
      const relevanceScore = Math.round(skillsScore + culturalFitScore + preferencesScore);

      return {
        ...job,
        relevanceScore,
        matchingSkills,
        skillsScore: Math.round(skillsScore),
        culturalFitScore: Math.round(culturalFitScore),
        preferencesScore: Math.round(preferencesScore),
        preferencesMatch: preferencesMatch,
        matchesPreferences: preferencesScore > 0 || (preferences.jobType === undefined && preferences.remote === undefined)
      };
    });

    // Filter: Only show jobs with relevance score > 0 (must have matching skills)
    // Minimum threshold: at least one skill must match
    const matchedJobs = jobsWithScore.filter(job => job.relevanceScore > 0);

    // Sort by relevance score (highest first)
    matchedJobs.sort((a, b) => b.relevanceScore - a.relevanceScore);

    res.status(200).json({ 
      jobs: matchedJobs,
      totalJobs: jobs.length,
      matchedJobs: matchedJobs.length,
      message: matchedJobs.length === 0 
        ? 'No jobs match your skills and preferences at this time.' 
        : `Found ${matchedJobs.length} job${matchedJobs.length === 1 ? '' : 's'} matching your profile.`
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ 
      error: 'Error fetching jobs', 
      message: error.message 
    });
  }
};

// Get single job by ID
const getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userProfile = req.user.profile;

    const job = await Job.findById(jobId)
      .populate('company', 'companyName companyLogo companyDescription companyCulture companyValues')
      .populate('applications.applicant', 'name skills resume')
      .lean();

    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // For job seekers, calculate relevance score
    if (userProfile && userProfile.profileType === 'job_seeker') {
      const jobSeekerSkills = userProfile.skills || [];
      const preferences = userProfile.preferences || {};
      const requiredSkills = job.skillsRequired || [];
      
      // Calculate skills match
      const matchingSkills = requiredSkills.filter(skill => 
        jobSeekerSkills.some(seekerSkill => 
          seekerSkill.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(seekerSkill.toLowerCase())
        )
      );

      const skillsScore = requiredSkills.length > 0 
        ? (matchingSkills.length / requiredSkills.length) * 50 
        : 0;

      // Calculate cultural fit
      const personalityAssessment = userProfile.personalityAssessment;
      const culturalFitScores = personalityAssessment?.data?.cultureFitScores || {};
      const companyName = job.company?.companyName?.toLowerCase() || '';
      
      let cultureType = 'dynamic_tech';
      if (companyName.includes('startup') || companyName.includes('solutions') || companyName.includes('techcorp')) {
        cultureType = 'innovative_startup';
      } else if (companyName.includes('utilities') || companyName.includes('established') || companyName.includes('greenpower')) {
        cultureType = 'established_corporate';
      }
      
      const companyCulturalFit = culturalFitScores[cultureType] || 0;
      const culturalFitScore = (companyCulturalFit / 100) * 25;

      // Calculate preferences match
      let preferencesScore = 0;
      if (preferences.jobType && job.jobType === preferences.jobType) {
        preferencesScore += 10;
      }
      if (preferences.remote !== undefined && preferences.remote === job.remote) {
        preferencesScore += preferences.remote ? 10 : 5;
      }
      if (preferences.location && job.location) {
        const preferredLocation = preferences.location.toLowerCase();
        const jobLocation = job.location.toLowerCase();
        if (preferredLocation === jobLocation || 
            (preferredLocation.includes('remote') && job.remote) ||
            jobLocation.includes(preferredLocation)) {
          preferencesScore += 5;
        }
      }

      const relevanceScore = Math.round(skillsScore + culturalFitScore + preferencesScore);

      job.relevanceScore = relevanceScore;
      job.matchingSkills = matchingSkills;
      job.skillsScore = Math.round(skillsScore);
      job.culturalFitScore = Math.round(culturalFitScore);
      job.preferencesScore = Math.round(preferencesScore);
    }

    res.status(200).json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ 
      error: 'Error fetching job', 
      message: error.message 
    });
  }
};

// Apply for job
const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const jobSeekerProfile = req.user.profile;
    const User = require('../models/User');
    const emailService = require('../utils/emailService');

    // Verify job seeker has a profile
    if (!jobSeekerProfile) {
      return res.status(400).json({ 
        error: 'Please create a job seeker profile first.' 
      });
    }

    // Verify user is a job seeker
    if (jobSeekerProfile.profileType !== 'job_seeker') {
      return res.status(403).json({ 
        error: 'Only job seekers can apply for jobs.' 
      });
    }

    // Find job
    const job = await Job.findById(jobId).populate('company');
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }

    // Check if already applied
    const alreadyApplied = job.applications.some(
      app => app.applicant.toString() === jobSeekerProfile._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ 
        error: 'You have already applied for this job.' 
      });
    }

    // Calculate job match score (must match skills and preferences)
    const jobSeekerSkills = jobSeekerProfile.skills || [];
    const preferences = jobSeekerProfile.preferences || {};
    
    // Check skills match (REQUIRED - at least one skill must match if job has required skills)
    let matchingSkills = [];
    if (job.skillsRequired && job.skillsRequired.length > 0) {
      matchingSkills = job.skillsRequired.filter(skill => 
        jobSeekerSkills.some(seekerSkill => 
          seekerSkill.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(seekerSkill.toLowerCase())
        )
      );

      // If job has required skills but none match, reject application
      if (matchingSkills.length === 0) {
        return res.status(400).json({ 
          error: 'Your skills do not match the required skills for this job. You cannot apply for jobs that don\'t match your skills and preferences.' 
        });
      }
    }
    // If job has no required skills, allow application (skills check passed)

    // Check preferences match
    let preferencesMatch = true;
    const preferenceMismatches = [];

    // Job type preference (only check if preference is set)
    if (preferences.jobType && preferences.jobType !== job.jobType) {
      preferencesMatch = false;
      preferenceMismatches.push(`Job type: you prefer ${preferences.jobType}, but this is ${job.jobType}`);
    }

    // Remote preference (strict check only if explicitly set)
    if (preferences.remote === true && job.remote === false) {
      preferencesMatch = false;
      preferenceMismatches.push('Remote work: you prefer remote, but this position is on-site');
    } else if (preferences.remote === false && job.remote === true) {
      preferencesMatch = false;
      preferenceMismatches.push('Remote work: you prefer on-site, but this position is remote');
    }
    // If remote is undefined or null, allow both remote and on-site jobs

    // Location preference (if specified and not remote)
    if (preferences.location && !preferences.location.toLowerCase().includes('remote') && !job.remote) {
      const preferredLocation = preferences.location.toLowerCase();
      const jobLocation = job.location?.toLowerCase() || '';
      if (jobLocation && !jobLocation.includes(preferredLocation) && !preferredLocation.includes(jobLocation)) {
        preferencesMatch = false;
        preferenceMismatches.push(`Location: you prefer ${preferences.location}, but this position is in ${job.location}`);
      }
    }

    // If preferences don't match, reject application
    // Only reject if user has set preferences and they don't match
    if (!preferencesMatch && preferenceMismatches.length > 0) {
      // Check if user has any preferences set - if none set, allow application
      const hasPreferences = preferences.jobType !== undefined || 
                             preferences.remote !== undefined || 
                             preferences.location !== undefined;
      
      if (hasPreferences) {
        return res.status(400).json({ 
          error: `This job does not match your preferences. ${preferenceMismatches.join('. ')}. You cannot apply for jobs that don't match your skills and preferences.` 
        });
      }
      // If no preferences set, allow application (only skills validation required)
    }

    // Add application
    const newApplication = {
      applicant: jobSeekerProfile._id,
      status: 'pending',
      appliedAt: new Date()
    };

    job.applications.push(newApplication);
    await job.save();

    // Send confirmation email
    let emailSent = false;
    try {
      const user = await User.findById(jobSeekerProfile.user);
      if (user && user.email) {
        const jobSeekerEmail = user.email;
        const jobSeekerName = jobSeekerProfile.name || 'Job Seeker';
        const companyName = job.company?.companyName || 'Company';

        await emailService.sendApplicationConfirmation(
          jobSeekerEmail,
          jobSeekerName,
          job.title,
          companyName
        );
        emailSent = true;
      }
    } catch (emailError) {
      console.error('Error sending confirmation email:', emailError);
      // Don't fail the application if email fails - log error but continue
      emailSent = false;
    }

    const responseMessage = emailSent 
      ? 'Application submitted successfully. A confirmation email has been sent to your email address.'
      : 'Application submitted successfully.';

    res.status(200).json({
      message: responseMessage,
      application: job.applications[job.applications.length - 1],
      emailSent: emailSent
    });
  } catch (error) {
    console.error('Apply for job error:', error);
    res.status(500).json({ 
      error: 'Error applying for job', 
      message: error.message 
    });
  }
};

// Get jobs posted by current employer
const getMyJobs = async (req, res) => {
  try {
    const employerProfile = req.user.profile;

    if (!employerProfile || employerProfile.profileType !== 'employer') {
      return res.status(403).json({ 
        error: 'Only employers can view their job postings.' 
      });
    }

    const jobs = await Job.find({ company: employerProfile._id })
      .populate('applications.applicant', 'name skills resume')
      .sort({ createdAt: -1 });

    res.status(200).json({ jobs });
  } catch (error) {
    console.error('Get my jobs error:', error);
    res.status(500).json({ 
      error: 'Error fetching your jobs', 
      message: error.message 
    });
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  applyForJob,
  getMyJobs
};

