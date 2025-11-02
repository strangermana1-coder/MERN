// Jobs page component - displays list of jobs
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Jobs.css';

const Jobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [jobStats, setJobStats] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await jobAPI.getJobs();
      setJobs(response.data.jobs || []);
      setJobStats({
        total: response.data.totalJobs || 0,
        matched: response.data.matchedJobs || 0,
        message: response.data.message || ''
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading jobs...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="jobs-container">
      <div className="container">
        <h2>Job Openings</h2>
        
        {user?.role === 'employer' && (
          <div style={{ marginBottom: '20px' }}>
            <Link to="/create-job" className="btn btn-primary">
              Post New Job
            </Link>
          </div>
        )}

        {user?.role === 'job_seeker' && jobStats && (
          <div className="job-stats-card card">
            <p className="job-stats-message">{jobStats.message}</p>
            {jobStats.total > jobStats.matched && (
              <p className="job-stats-note">
                {jobStats.total - jobStats.matched} job{jobStats.total - jobStats.matched === 1 ? '' : 's'} filtered out - no matching skills.
              </p>
            )}
          </div>
        )}

        {jobs.length === 0 ? (
          <div className="card">
            <p className="no-jobs-message">
              {user?.role === 'job_seeker' 
                ? 'No jobs match your skills and preferences at this time. Please update your profile or try again later.' 
                : 'No jobs available at the moment.'}
            </p>
            {user?.role === 'job_seeker' && (
              <p className="no-jobs-suggestion">
                💡 Tip: Update your skills and preferences in your profile to see more job matches.
              </p>
            )}
          </div>
        ) : (
          <div className="jobs-list">
            {jobs.map((job) => (
              <div key={job._id} className="job-card card">
                <div className="job-header">
                  <h3>{job.title}</h3>
                  {job.relevanceScore !== undefined && (
                    <span className={`relevance-score relevance-${getRelevanceClass(job.relevanceScore)}`}>
                      {Math.round(job.relevanceScore)}% Match
                    </span>
                  )}
                </div>
                <p className="company-name">
                  {job.company?.companyName || 'Company Name'}
                </p>
                <p className="job-description">{job.description}</p>
                
                {/* Match breakdown for job seekers */}
                {user?.role === 'job_seeker' && job.relevanceScore !== undefined && (
                  <div className="match-breakdown">
                    <div className="match-item">
                      <span className="match-label">Skills Match:</span>
                      <span className="match-value">{job.skillsScore || 0}%</span>
                      {job.matchingSkills && job.matchingSkills.length > 0 && (
                        <span className="matching-skills-text">
                          ({job.matchingSkills.length} of {job.skillsRequired?.length || 0} skills match)
                        </span>
                      )}
                    </div>
                    {job.culturalFitScore > 0 && (
                      <div className="match-item">
                        <span className="match-label">Cultural Fit:</span>
                        <span className="match-value">{job.culturalFitScore}%</span>
                      </div>
                    )}
                    {job.preferencesScore > 0 && (
                      <div className="match-item">
                        <span className="match-label">Preferences Match:</span>
                        <span className="match-value">{job.preferencesScore}%</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="job-details">
                  <span className="detail-tag">{job.jobType}</span>
                  {job.remote && <span className="detail-tag">Remote</span>}
                  <span className="detail-tag">{job.location || 'Location not specified'}</span>
                  <span className="detail-tag">{job.salaryRange}</span>
                </div>
                
                <div className="skills-section">
                  <strong>Required Skills:</strong>
                  <div className="skills-list">
                    {job.skillsRequired?.map((skill, idx) => {
                      const isMatch = job.matchingSkills?.includes(skill);
                      return (
                        <span 
                          key={idx} 
                          className={`skill-tag ${isMatch ? 'skill-match' : 'skill-no-match'}`}
                          title={isMatch ? 'You have this skill' : 'Skill not in your profile'}
                        >
                          {skill} {isMatch && '✓'}
                        </span>
                      );
                    })}
                  </div>
                </div>
                <div className="job-actions">
                  <Link to={`/jobs/${job._id}`} className="btn btn-secondary">
                    View Details
                  </Link>
                  {user?.role === 'job_seeker' && (
                    <Link to={`/jobs/${job._id}`} className="btn btn-primary">
                      Apply Now
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  function getRelevanceClass(score) {
    if (score >= 80) return 'high';
    if (score >= 50) return 'medium';
    return 'low';
  }
};

export default Jobs;

