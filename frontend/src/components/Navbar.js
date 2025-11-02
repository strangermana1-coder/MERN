// Navbar component - navigation bar for the application
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <Link to="/" className="navbar-brand">
          <h1>Jobnest</h1>
        </Link>
        
        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <Link to="/jobs" className="nav-link">Jobs</Link>
              {user?.role === 'job_seeker' && (
                <Link to="/profile" className="nav-link">My Profile</Link>
              )}
              {user?.role === 'employer' && (
                <>
                  <Link to="/create-job" className="nav-link">Post Job</Link>
                  <Link to="/my-jobs" className="nav-link">My Jobs</Link>
                </>
              )}
              <Link to="/connections" className="nav-link">Connections</Link>
              <Link to="/messages" className="nav-link">Messages</Link>
              <span className="nav-user">{user?.email}</span>
              <button onClick={handleLogout} className="btn btn-danger">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/signup" className="btn btn-primary">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


