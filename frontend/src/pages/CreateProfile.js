// Create Profile page component
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';
import './Profile.css';

const CreateProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Job Seeker fields
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [resume, setResume] = useState(null);
  const [coverLetter, setCoverLetter] = useState(null);
  const [personalityData, setPersonalityData] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [remote, setRemote] = useState(false);
  
  // Social media profiles
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [twitter, setTwitter] = useState('');

  // Employer fields
  const [companyName, setCompanyName] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyCulture, setCompanyCulture] = useState('');
  const [companyValues, setCompanyValues] = useState('');
  const [requiredSkills, setRequiredSkills] = useState('');
  const [companyLogo, setCompanyLogo] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let profileData;

      if (user.role === 'job_seeker') {
        // Validate required fields
        if (!name || name.trim() === '') {
          setError('Name is required. Please enter your full name.');
          setLoading(false);
          return;
        }

        if (!skills || skills.trim() === '') {
          setError('Skills are required. Please enter at least one skill.');
          setLoading(false);
          return;
        }

        const skillsArray = skills.split(',').map(s => s.trim()).filter(s => s);
        if (skillsArray.length === 0) {
          setError('Please enter at least one valid skill.');
          setLoading(false);
          return;
        }

        profileData = {
          name: name.trim(),
          skills: skillsArray,
          preferences: {
            location: location.trim(),
            salaryRange: salaryRange.trim(),
            jobType,
            remote
          },
          personalityAssessment: personalityData || null,
          resume,
          coverLetter,
          socialMediaProfiles: {
            linkedin: linkedin.trim() || undefined,
            github: github.trim() || undefined,
            twitter: twitter.trim() || undefined
          }
        };
      } else {
        // Validate required fields for employer
        if (!companyName || companyName.trim() === '') {
          setError('Company name is required. Please enter your company name.');
          setLoading(false);
          return;
        }

        // Validate job preferences (required skills should be part of preferences)
        if (!requiredSkills || requiredSkills.trim() === '') {
          setError('Required skills are part of job preferences and are required. Please enter at least one skill you are looking for.');
          setLoading(false);
          return;
        }

        const requiredSkillsArray = requiredSkills.split(',').map(s => s.trim()).filter(s => s);
        if (requiredSkillsArray.length === 0) {
          setError('Please enter at least one valid required skill.');
          setLoading(false);
          return;
        }

        profileData = {
          companyName: companyName.trim(),
          companyDescription: companyDescription.trim(),
          companyCulture: companyCulture.trim(),
          companyValues: companyValues.split(',').map(v => v.trim()).filter(v => v),
          jobPreferences: {
            requiredSkills: requiredSkillsArray,
            salaryRange: salaryRange.trim(),
            experienceLevel: 'intermediate'
          },
          companyLogo
        };
      }

      await profileAPI.createProfile(profileData);
      setSuccess('Profile created successfully!');
      setTimeout(() => {
        if (user.role === 'job_seeker') {
          navigate('/personality-assessment');
        } else {
          navigate('/');
        }
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create profile');
    }
    setLoading(false);
  };

  if (user?.role === 'job_seeker') {
    return (
      <div className="profile-container">
        <div className="container">
          <h2>Create Your Job Seeker Profile</h2>
          <div className="card">
            <form onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your full name"
                />
              </div>

              <div className="form-group">
                <label>Skills (comma-separated) *</label>
                <input
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  required
                  placeholder="e.g., JavaScript, React, Node.js"
                />
                <small className="form-help-text">Enter at least one skill separated by commas</small>
              </div>

              <div className="form-group">
                <label>Resume (PDF)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResume(e.target.files[0])}
                />
              </div>

              <div className="form-group">
                <label>Cover Letter (PDF)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setCoverLetter(e.target.files[0])}
                />
              </div>

              <div className="form-group">
                <label>Job Preferences - Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., New York, Remote"
                />
              </div>

              <div className="form-group">
                <label>Preferred Salary Range</label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="e.g., $50,000 - $70,000"
                />
              </div>

              <div className="form-group">
                <label>Job Type</label>
                <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <input
                    type="checkbox"
                    checked={remote}
                    onChange={(e) => setRemote(e.target.checked)}
                  />
                  Open to remote work
                </label>
              </div>

              <div className="form-group">
                <label>Personality Assessment Data (JSON format, optional)</label>
                <textarea
                  value={personalityData}
                  onChange={(e) => setPersonalityData(e.target.value)}
                  placeholder='{"trait1": "value1", "trait2": "value2"}'
                />
              </div>

              <div className="profile-section-divider">
                <h3>Social Media Profiles (Optional)</h3>
                <p className="section-description">Connect your social media profiles to enhance your professional presence</p>
              </div>

              <div className="form-group">
                <label>LinkedIn Profile URL</label>
                <input
                  type="url"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>

              <div className="form-group">
                <label>GitHub Profile URL</label>
                <input
                  type="url"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="https://github.com/yourusername"
                />
              </div>

              <div className="form-group">
                <label>Twitter/X Profile URL</label>
                <input
                  type="url"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="https://twitter.com/yourusername"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating Profile...' : 'Create Profile'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  } else {
    return (
      <div className="profile-container">
        <div className="container">
          <h2>Create Your Employer Profile</h2>
          <div className="card">
            <form onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}

              <div className="form-group">
                <label>Company Name *</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  required
                  placeholder="Your company name"
                />
              </div>

              <div className="form-group">
                <label>Company Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setCompanyLogo(e.target.files[0])}
                />
              </div>

              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  value={companyDescription}
                  onChange={(e) => setCompanyDescription(e.target.value)}
                  placeholder="Describe your company, its mission, industry, and what you do..."
                  rows="4"
                />
              </div>

              <div className="profile-section-divider">
                <h3>Company Culture & Values</h3>
                <p className="section-description">Help candidates understand your company culture and what you stand for</p>
              </div>

              <div className="form-group">
                <label>Company Culture</label>
                <textarea
                  value={companyCulture}
                  onChange={(e) => setCompanyCulture(e.target.value)}
                  placeholder="Describe your company culture, work environment, and what makes your company unique..."
                  rows="5"
                />
              </div>

              <div className="form-group">
                <label>Company Values (comma-separated)</label>
                <input
                  type="text"
                  value={companyValues}
                  onChange={(e) => setCompanyValues(e.target.value)}
                  placeholder="e.g., Innovation, Integrity, Teamwork, Excellence"
                />
                <small className="form-help-text">List the core values that guide your company</small>
              </div>

              <div className="profile-section-divider">
                <h3>Job Preferences</h3>
                <p className="section-description">Define the skills and requirements you're looking for in candidates</p>
              </div>

              <div className="form-group">
                <label>Required Skills (comma-separated) *</label>
                <input
                  type="text"
                  value={requiredSkills}
                  onChange={(e) => setRequiredSkills(e.target.value)}
                  required
                  placeholder="e.g., JavaScript, React, Node.js"
                />
                <small className="form-help-text">Enter at least one skill separated by commas</small>
              </div>

              <div className="form-group">
                <label>Preferred Salary Range</label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  placeholder="e.g., $50,000 - $70,000"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating Profile...' : 'Create Profile'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }
};

export default CreateProfile;

