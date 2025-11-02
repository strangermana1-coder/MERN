// Create Job page component (for employers)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import './CreateJob.css';

const CreateJob = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [skillsRequired, setSkillsRequired] = useState('');
  const [salaryRange, setSalaryRange] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [remote, setRemote] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Validate required fields - check for empty strings after trimming
    if (!title || title.trim() === '') {
      setError('Job title is required. Please enter a job title.');
      setLoading(false);
      return;
    }

    if (!description || description.trim() === '') {
      setError('Job description is required. Please provide a detailed description of the job.');
      setLoading(false);
      return;
    }

    if (!skillsRequired || skillsRequired.trim() === '') {
      setError('Required skills are required. Please enter at least one skill separated by commas.');
      setLoading(false);
      return;
    }

    // Validate that at least one skill is provided
    const skillsArray = skillsRequired.split(',').map(s => s.trim()).filter(s => s);
    if (skillsArray.length === 0) {
      setError('Please enter at least one valid required skill.');
      setLoading(false);
      return;
    }

    if (!salaryRange || salaryRange.trim() === '') {
      setError('Salary range is required. Please enter the salary range for this position.');
      setLoading(false);
      return;
    }

    try {
      const jobData = {
        title: title.trim(),
        description: description.trim(),
        skillsRequired: skillsArray,
        salaryRange: salaryRange.trim(),
        location: location.trim(),
        jobType,
        remote
      };

      const response = await jobAPI.createJob(jobData);
      
      // Clear form on success
      setTitle('');
      setDescription('');
      setSkillsRequired('');
      setSalaryRange('');
      setLocation('');
      setJobType('full-time');
      setRemote(false);
      
      // Show success message
      setSuccess('Job posted successfully! It will be matched with candidates based on their skills, preferences, and cultural fit.');
      setLoading(false);
      
      // Navigate after showing success message
      setTimeout(() => {
        navigate('/my-jobs');
      }, 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create job posting');
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requireRole="employer">
      <div className="create-job-container">
        <div className="container">
          <h2>Post a New Job</h2>
          <div className="card">
            <form onSubmit={handleSubmit}>
              {error && <div className="error-message">{error}</div>}
              {success && <div className="success-message">{success}</div>}
              
              <div className="profile-section-divider">
                <h3>Job Details</h3>
                <p className="section-description">Provide essential information about the position. This job will be matched with candidates based on their skills, preferences, and cultural fit.</p>
              </div>

              <div className="form-group">
                <label>Job Title *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>

              <div className="form-group">
                <label>Job Description *</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                  placeholder="Describe the job responsibilities, requirements, etc."
                  rows="8"
                />
              </div>

              <div className="form-group">
                <label>Required Skills (comma-separated) *</label>
                <input
                  type="text"
                  value={skillsRequired}
                  onChange={(e) => setSkillsRequired(e.target.value)}
                  required
                  placeholder="e.g., JavaScript, React, Node.js, MongoDB"
                />
                <small className="form-help-text">Enter at least one skill separated by commas. These skills will be used to match candidates.</small>
              </div>

              <div className="form-group">
                <label>Salary Range *</label>
                <input
                  type="text"
                  value={salaryRange}
                  onChange={(e) => setSalaryRange(e.target.value)}
                  required
                  placeholder="e.g., $50,000 - $70,000"
                />
              </div>

              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g., New York, NY or Remote"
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
                  Remote position
                </label>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Posting Job...' : 'Post Job'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default CreateJob;

