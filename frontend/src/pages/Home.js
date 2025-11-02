// Home page component
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Home.css';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      <div className="hero">
        <div className="container">
          <h1>Welcome to Jobnest</h1>
          <p className="hero-subtitle">
            Find your perfect job match based on skills, preferences, and cultural fit
          </p>
          {!isAuthenticated && (
            <div className="hero-actions">
              <Link to="/signup" className="btn btn-primary btn-large">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-secondary btn-large">
                Login
              </Link>
            </div>
          )}
          {isAuthenticated && (
            <div className="hero-actions">
              <Link to="/jobs" className="btn btn-primary btn-large">
                Browse Jobs
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="features">
        <div className="container">
          <h2>Features</h2>
          <div className="features-grid">
            <div className="feature-card">
              <h3>For Job Seekers</h3>
              <ul>
                <li>Create your profile with skills and experience</li>
                <li>Take personality assessment for cultural fit</li>
                <li>Get matched with relevant job openings</li>
                <li>Apply for jobs easily</li>
                <li>Connect with employers and professionals</li>
              </ul>
            </div>
            <div className="feature-card">
              <h3>For Employers</h3>
              <ul>
                <li>Create company profile with culture and values</li>
                <li>Post job openings</li>
                <li>Get matched with qualified candidates</li>
                <li>Manage applications efficiently</li>
                <li>Connect with talented job seekers</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;


