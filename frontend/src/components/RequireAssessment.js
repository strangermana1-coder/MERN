// Require Assessment component - ensures personality assessment is completed
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileAPI } from '../services/api';

const RequireAssessment = ({ children }) => {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [hasAssessment, setHasAssessment] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    const checkAssessment = async () => {
      if (!isAuthenticated || !user || user.role !== 'job_seeker') {
        setLoading(false);
        return;
      }

      try {
        const response = await profileAPI.getMyProfile();
        const profile = response.data.profile;
        
        if (profile && profile.personalityAssessment && profile.personalityAssessment.completed) {
          setHasAssessment(true);
        }
      } catch (error) {
        // Profile might not exist yet
        setHasAssessment(false);
      } finally {
        setProfileLoading(false);
        setLoading(false);
      }
    };

    if (isAuthenticated && !authLoading) {
      checkAssessment();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [isAuthenticated, user, authLoading]);

  if (authLoading || loading || profileLoading) {
    return <div className="loading">Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Only enforce assessment for job seekers
  if (user?.role !== 'job_seeker') {
    return children;
  }

  // If job seeker hasn't completed assessment, redirect to assessment
  if (!hasAssessment) {
    return <Navigate to="/personality-assessment" replace />;
  }

  return children;
};

export default RequireAssessment;


