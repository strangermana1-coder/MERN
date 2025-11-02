// My Jobs page component (for employers)
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import './MyJobs.css';

const MyJobs = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await jobAPI.getMyJobs();
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch your jobs');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requireRole="employer">
        <div className="my-jobs-container">
          <div className="container">
            <div className="loading">Loading your jobs...</div>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute requireRole="employer">
        <div className="my-jobs-container">
          <div className="container">
            <div className="error-message">{error}</div>
            <button onClick={fetchMyJobs} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requireRole="employer">
      <div className="my-jobs-container">
        <div className="container">
          <div className="my-jobs-header">
            <h2>My Job Postings</h2>
            <Link to="/create-job" className="btn btn-primary">
              Post New Job
            </Link>
          </div>

          {jobs.length === 0 ? (
            <div className="card">
              <p className="no-jobs-message">
                You haven't posted any jobs yet. Start posting jobs to find the perfect candidates!
              </p>
              <Link to="/create-job" className="btn btn-primary">
                Post Your First Job
              </Link>
            </div>
          ) : (
            <div className="jobs-list">
              {jobs.map((job) => (
                <div key={job._id} className="job-card card">
                  <div className="job-header">
                    <h3>{job.title}</h3>
                    <span className={`job-status ${job.isActive ? 'active' : 'inactive'}`}>
                      {job.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="job-description">{job.description}</p>
                  
                  <div className="job-details">
                    <span className="detail-tag">{job.jobType}</span>
                    {job.remote && <span className="detail-tag">Remote</span>}
                    <span className="detail-tag">{job.location || 'Location not specified'}</span>
                    <span className="detail-tag">{job.salaryRange}</span>
                  </div>

                  <div className="skills-section">
                    <strong>Required Skills:</strong>
                    <div className="skills-list">
                      {job.skillsRequired?.map((skill, idx) => (
                        <span key={idx} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="applications-info">
                    <strong>
                      Applications: {job.applications?.length || 0}
                    </strong>
                    {job.applications && job.applications.length > 0 && (
                      <div className="applications-breakdown">
                        {job.applications.filter(app => app.status === 'pending').length} Pending,{' '}
                        {job.applications.filter(app => app.status === 'reviewed').length} Reviewed,{' '}
                        {job.applications.filter(app => app.status === 'accepted').length} Accepted,{' '}
                        {job.applications.filter(app => app.status === 'rejected').length} Rejected
                      </div>
                    )}
                  </div>

                  <div className="job-actions">
                    <Link to={`/jobs/${job._id}`} className="btn btn-secondary">
                      View Details
                    </Link>
                    <span className="job-date">
                      Posted: {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default MyJobs;


