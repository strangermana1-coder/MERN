// Messages page component
import React, { useState, useEffect } from 'react';
import { messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import './Messages.css';

const Messages = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConversations();
    
    // Check if there's a user parameter in URL (for direct message link from connections)
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('user');
    if (userId) {
      setSelectedConversation(userId);
    }
  }, []);

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation);
    }
  }, [selectedConversation]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await messageAPI.getConversations();
      setConversations(response.data.conversations || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch conversations');
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (userId) => {
    try {
      const response = await messageAPI.getMessages(userId);
      setMessages(response.data.messages || []);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch messages');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    // Validate required information
    if (!selectedConversation) {
      setError('Please select a conversation to send a message.');
      return;
    }

    if (!newMessage || newMessage.trim() === '') {
      setError('Message content is required. Please enter a message.');
      return;
    }

    try {
      setError('');
      await messageAPI.sendMessage({
        recipient_id: selectedConversation,
        message: newMessage.trim()
      });
      setNewMessage('');
      fetchMessages(selectedConversation);
      fetchConversations();
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to send message';
      setError(errorMsg);
      setTimeout(() => setError(''), 5000);
    }
  };

  if (loading) {
    return <div className="loading">Loading messages...</div>;
  }

  return (
    <ProtectedRoute>
      <div className="messages-container">
        <div className="container">
          <h2>Messages</h2>

          {error && <div className="error-message">{error}</div>}

          <div className="messages-layout">
            <div className="conversations-sidebar">
              <h3>Conversations</h3>
              {conversations.length === 0 ? (
                <p className="empty-state">No conversations yet.</p>
              ) : (
                <div className="conversations-list">
                  {conversations.map((conv) => (
                    <div
                      key={conv.partner._id}
                      className={`conversation-item ${
                        selectedConversation === conv.partner._id ? 'active' : ''
                      }`}
                      onClick={() => setSelectedConversation(conv.partner._id)}
                    >
                      <div>
                        <h4>{conv.partner.name || conv.partner.companyName}</h4>
                        <p className="last-message">
                          {conv.lastMessage.message.substring(0, 50)}...
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="unread-badge">{conv.unreadCount}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="messages-main">
              {selectedConversation ? (
                <>
                  <div className="messages-header">
                    <h3>
                      {conversations.find(
                        c => c.partner._id === selectedConversation
                      )?.partner.name ||
                      conversations.find(
                        c => c.partner._id === selectedConversation
                      )?.partner.companyName}
                    </h3>
                  </div>
                  <div className="messages-list">
                    {messages.map((msg) => (
                      <div
                        key={msg._id}
                        className={`message ${
                          msg.sender._id === user?.id ? 'sent' : 'received'
                        }`}
                      >
                        <div className="message-content">{msg.message}</div>
                        <div className="message-time">
                          {new Date(msg.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                  <form onSubmit={handleSendMessage} className="message-input-form">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="message-input"
                    />
                    <button type="submit" className="btn btn-primary">
                      Send
                    </button>
                  </form>
                </>
              ) : (
                <div className="no-conversation">
                  <p>Select a conversation to start messaging</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Messages;

