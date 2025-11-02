// Connections page component
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { connectionAPI, profileAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import './Connections.css';

const Connections = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('connections');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [connectionsRes, pendingRes, profilesRes] = await Promise.all([
        connectionAPI.getMyConnections(),
        connectionAPI.getPendingRequests(),
        profileAPI.getAllProfiles()
      ]);

      setConnections(connectionsRes.data.connections || []);
      setPendingRequests(pendingRes.data.pendingRequests || []);
      
      // Filter out current user's profile
      const filteredProfiles = (profilesRes.data.profiles || []).filter(
        profile => profile.user?._id !== user?.id
      );
      setAllProfiles(filteredProfiles);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId) => {
    if (!userId) {
      setError('User ID is required to send a connection request.');
      return;
    }

    try {
      setError('');
      setSuccess('');
      await connectionAPI.sendConnectionRequest(userId);
      setSuccess('Connection request sent successfully!');
      setTimeout(() => setSuccess(''), 3000);
      fetchData();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to send connection request';
      setError(errorMsg);
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleAcceptRequest = async (connectionId) => {
    try {
      setError('');
      await connectionAPI.acceptConnection(connectionId);
      setSuccess('Connection accepted!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept connection');
    }
  };

  if (loading) {
    return <div className="loading">Loading connections...</div>;
  }

  return (
    <ProtectedRoute>
      <div className="connections-container">
        <div className="container">
          <h2>Connections</h2>

          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}

          <div className="tabs">
            <button
              className={activeTab === 'connections' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('connections')}
            >
              My Connections ({connections.length})
            </button>
            <button
              className={activeTab === 'pending' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('pending')}
            >
              Pending Requests ({pendingRequests.length})
            </button>
            <button
              className={activeTab === 'discover' ? 'tab active' : 'tab'}
              onClick={() => setActiveTab('discover')}
            >
              Discover People
            </button>
          </div>

          <div className="tab-content">
            {activeTab === 'connections' && (
              <div className="connections-list">
                {connections.length === 0 ? (
                  <div className="card">
                    <p>No connections yet. Start connecting with people!</p>
                  </div>
                ) : (
                  connections.map((conn) => {
                    // Determine which profile is the partner (not current user's profile)
                    // user1 and user2 are populated Profile objects
                    // We'll show the one that isn't obviously the current user based on name/companyName
                    const partner = conn.user1 || conn.user2;
                    return (
                      <div key={conn._id} className="connection-card card">
                      <div>
                        <h3>{partner.name || partner.companyName}</h3>
                        <p className="profile-type">
                          {partner.profileType === 'job_seeker' ? 'Job Seeker' : 'Employer'}
                        </p>
                      </div>
                      <div className="connection-actions">
                        <button
                          onClick={() => navigate(`/messages?user=${partner._id}`)}
                          className="btn btn-primary"
                        >
                          Message
                        </button>
                      </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {activeTab === 'pending' && (
              <div className="pending-list">
                {pendingRequests.length === 0 ? (
                  <div className="card">
                    <p>No pending requests.</p>
                  </div>
                ) : (
                  pendingRequests.map((req) => (
                    <div key={req._id} className="connection-card card">
                      <div>
                        <h3>{req.user1?.name || req.user1?.companyName}</h3>
                        <p className="profile-type">
                          {req.user1?.profileType === 'job_seeker' ? 'Job Seeker' : 'Employer'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleAcceptRequest(req._id)}
                        className="btn btn-primary"
                      >
                        Accept
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'discover' && (
              <div className="discover-list">
                {allProfiles.length === 0 ? (
                  <div className="card">
                    <p>No profiles to discover.</p>
                  </div>
                ) : (
                  allProfiles.map((profile) => (
                    <div key={profile._id} className="connection-card card">
                      <div>
                        <h3>{profile.name || profile.companyName}</h3>
                        <p className="profile-type">
                          {profile.profileType === 'job_seeker' ? 'Job Seeker' : 'Employer'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleSendRequest(profile._id)}
                        className="btn btn-secondary"
                      >
                        Connect
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Connections;

