// Job Detail page component
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './JobDetail.css';

const JobDetail = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchJob();
  }, [jobId]);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getJobById(jobId);
      setJob(response.data.job);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'job_seeker') {
      setError('Only job seekers can apply for jobs');
      return;
    }

    try {
      setApplying(true);
      setError('');
      const response = await jobAPI.applyForJob(jobId);
      setSuccess(response.data.message);
      setTimeout(() => {
        navigate('/jobs');
      }, 2000);
    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Failed to apply for job';
      setError(errorMessage);
      // If application fails due to mismatch, show detailed message
      if (errorMessage.includes('do not match') || errorMessage.includes('cannot apply')) {
        setError(errorMessage);
      }
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading job details...</div>;
  }

  if (error && !job) {
    return <div className="error-message">{error}</div>;
  }

  if (!job) {
    return <div className="error-message">Job not found</div>;
  }

  return (
    <div className="job-detail-container">
      <div className="container">
        <Link to="/jobs" className="back-link">← Back to Jobs</Link>
        
        <div className="job-detail-card card">
          <div className="job-detail-header">
            <div>
              <h1>{job.title}</h1>
              <p className="company-name">{job.company?.companyName || 'Company Name'}</p>
            </div>
            {user?.role === 'job_seeker' && (
              <div className="apply-section">
                {job.relevanceScore !== undefined && job.relevanceScore > 0 ? (
                  <>
                    <span className="relevance-badge">
                      {Math.round(job.relevanceScore)}% Match - Ready to Apply
                    </span>
                    <button 
                      onClick={handleApply} 
                      className="btn btn-primary btn-large"
                      disabled={applying || success}
                    >
                      {applying ? 'Applying...' : success ? 'Applied!' : 'Apply Now'}
                    </button>
                  </>
                ) : (
                  <div className="cannot-apply-message">
                    <p className="cannot-apply-text">
                      ⚠️ This job does not match your skills and preferences. You cannot apply for this position.
                    </p>
                    <Link to="/jobs" className="btn btn-secondary">
                      View Matching Jobs
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="job-details-row">
            <span className="detail-item">{job.jobType}</span>
            {job.remote && <span className="detail-item">Remote</span>}
            <span className="detail-item">{job.location || 'Location not specified'}</span>
            <span className="detail-item">{job.salaryRange}</span>
          </div>

          <div className="job-section">
            <h2>Job Description</h2>
            <p className="job-description">{job.description}</p>
          </div>

          <div className="job-section">
            <h2>Required Skills</h2>
            <div className="skills-list">
              {job.skillsRequired?.map((skill, idx) => (
                <span key={idx} className="skill-tag">{skill}</span>
              ))}
            </div>
          </div>

          {job.company && (
            <div className="job-section">
              <h2>About the Company</h2>
              <p>{job.company.companyDescription}</p>
              {job.company.companyCulture && (
                <div>
                  <h3>Company Culture</h3>
                  <p>{job.company.companyCulture}</p>
                </div>
              )}
              {job.company.companyValues && job.company.companyValues.length > 0 && (
                <div>
                  <h3>Company Values</h3>
                  <div className="skills-list">
                    {job.company.companyValues.map((value, idx) => (
                      <span key={idx} className="skill-tag">{value}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobDetail;

