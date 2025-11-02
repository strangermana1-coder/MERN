// Profile page component - view and edit user profile
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Form state for editing
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [location, setLocation] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [remote, setRemote] = useState(false);
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [twitter, setTwitter] = useState('');

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await profileAPI.getMyProfile();
      const profileData = response.data.profile;
      setProfile(profileData);

      // Populate form fields if profile exists
      if (profileData) {
        setName(profileData.name || '');
        setSkills(profileData.skills?.join(', ') || '');
        setLocation(profileData.preferences?.location || '');
        setSalaryRange(profileData.preferences?.salaryRange || '');
        setJobType(profileData.preferences?.jobType || 'full-time');
        setRemote(profileData.preferences?.remote || false);
        setLinkedin(profileData.socialMediaProfiles?.linkedin || '');
        setGithub(profileData.socialMediaProfiles?.github || '');
        setTwitter(profileData.socialMediaProfiles?.twitter || '');
      }
    } catch (err) {
      if (err.response?.status === 404) {
        // Profile doesn't exist yet
        navigate('/profile/create');
      } else {
        setError(err.response?.data?.error || 'Failed to fetch profile');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate required fields
      if (!name || name.trim() === '') {
        setError('Name is required.');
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

      const profileData = {
        name: name.trim(),
        skills: skillsArray,
        preferences: {
          location: location.trim(),
          salaryRange: salaryRange.trim(),
          jobType,
          remote
        },
        socialMediaProfiles: {
          linkedin: linkedin.trim() || undefined,
          github: github.trim() || undefined,
          twitter: twitter.trim() || undefined
        }
      };

      await profileAPI.updateProfile(profileData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      fetchProfile();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <ProtectedRoute>
        <div className="profile-container">
          <div className="container">
            <div className="loading">Loading profile...</div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (!profile) {
    return (
      <ProtectedRoute>
        <div className="profile-container">
          <div className="container">
            <div className="card">
              <p>You haven't created a profile yet.</p>
              <Link to="/profile/create" className="btn btn-primary">
                Create Profile
              </Link>
            </div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="profile-container">
        <div className="container">
          <div className="profile-header">
            <h2>My Profile</h2>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                Edit Profile
              </button>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          {isEditing ? (
            <div className="card">
              <form onSubmit={handleUpdate}>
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

                <div className="profile-section-divider">
                  <h3>Job Preferences</h3>
                </div>

                <div className="form-group">
                  <label>Preferred Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., New York, NY"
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
                    Prefer remote work
                  </label>
                </div>

                <div className="profile-section-divider">
                  <h3>Social Media Profiles (Optional)</h3>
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

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Updating...' : 'Update Profile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      fetchProfile();
                    }}
                    className="btn btn-secondary"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="profile-card">
              <div className="profile-section">
                <h3>Personal Information</h3>
                <p><strong>Name:</strong> {profile.name}</p>
              </div>

              <div className="profile-section">
                <h3>Skills</h3>
                <div className="skills-list">
                  {profile.skills && profile.skills.length > 0 ? (
                    profile.skills.map((skill, idx) => (
                      <span key={idx} className="skill-tag">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <p>No skills listed.</p>
                  )}
                </div>
              </div>

              <div className="profile-section">
                <h3>Job Preferences</h3>
                <p><strong>Location:</strong> {profile.preferences?.location || 'Not specified'}</p>
                <p><strong>Salary Range:</strong> {profile.preferences?.salaryRange || 'Not specified'}</p>
                <p><strong>Job Type:</strong> {profile.preferences?.jobType || 'Not specified'}</p>
                <p><strong>Remote Work:</strong> {profile.preferences?.remote ? 'Yes' : 'No'}</p>
              </div>

              {profile.personalityAssessment?.completed && (
                <div className="profile-section">
                  <h3>Personality Assessment</h3>
                  <p><strong>Status:</strong> Completed</p>
                  {profile.personalityAssessment?.culturalFitScore && (
                    <p><strong>Cultural Fit Score:</strong> {profile.personalityAssessment.culturalFitScore}%</p>
                  )}
                  <Link to="/personality-assessment" className="btn btn-secondary">
                    View Assessment
                  </Link>
                </div>
              )}

              {(profile.socialMediaProfiles?.linkedin || profile.socialMediaProfiles?.github || profile.socialMediaProfiles?.twitter) && (
                <div className="profile-section">
                  <h3>Social Media Profiles</h3>
                  {profile.socialMediaProfiles?.linkedin && (
                    <p><strong>LinkedIn:</strong> <a href={profile.socialMediaProfiles.linkedin} target="_blank" rel="noopener noreferrer">{profile.socialMediaProfiles.linkedin}</a></p>
                  )}
                  {profile.socialMediaProfiles?.github && (
                    <p><strong>GitHub:</strong> <a href={profile.socialMediaProfiles.github} target="_blank" rel="noopener noreferrer">{profile.socialMediaProfiles.github}</a></p>
                  )}
                  {profile.socialMediaProfiles?.twitter && (
                    <p><strong>Twitter:</strong> <a href={profile.socialMediaProfiles.twitter} target="_blank" rel="noopener noreferrer">{profile.socialMediaProfiles.twitter}</a></p>
                  )}
                </div>
              )}

              {profile.resume && (
                <div className="profile-section">
                  <h3>Resume</h3>
                  <p><a href={profile.resume} target="_blank" rel="noopener noreferrer">View Resume</a></p>
                </div>
              )}

              {profile.coverLetter && (
                <div className="profile-section">
                  <h3>Cover Letter</h3>
                  <p><a href={profile.coverLetter} target="_blank" rel="noopener noreferrer">View Cover Letter</a></p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Profile;


