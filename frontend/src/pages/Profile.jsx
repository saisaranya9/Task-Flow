import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await axios.get('/user/profile');
        setUsername(response.data.username || '');
        setEmail(response.data.email || '');
        setJobTitle(response.data.job_title || '');
        setDepartment(response.data.department || '');
        setTimezone(response.data.timezone || 'UTC');
      } catch (err) {
        setError('Failed to load profile data.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { username, email, job_title: jobTitle, department, timezone };
      if (password) payload.password = password;

      const response = await axios.put('/user/profile', payload);
      setSuccess('Profile updated successfully! Redirecting to dashboard...');
      setPassword('');
      setConfirmPassword('');
      // Update global context state
      updateUser({ username: response.data.username, email: response.data.email });
      setTimeout(() => {
        navigate('/');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: '5rem' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px', marginTop: '1rem' }}>
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <h1 className="dashboard-title">Account Settings</h1>
      </div>
      
      <div style={{ 
        backgroundColor: 'var(--panel-bg)', 
        borderRadius: 'var(--radius-lg)', 
        border: '1px solid var(--border-color)', 
        boxShadow: 'var(--shadow-md)', 
        overflow: 'hidden' 
      }}>
        
        {/* Profile Header Block */}
        <div style={{ 
          padding: '2.5rem 2rem', 
          borderBottom: '1px solid var(--border-color)', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1.5rem', 
          backgroundColor: 'var(--secondary-bg)' 
        }}>
          <div style={{ 
            width: '80px', height: '80px', borderRadius: '50%', 
            backgroundColor: 'var(--primary)', color: 'white', 
            display: 'flex', alignItems: 'center', justifyContent: 'center', 
            fontSize: '2.5rem', fontWeight: 'bold', boxShadow: 'var(--shadow-sm)'
          }}>
            {username ? username.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
              {username || 'User Profile'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', margin: '0.3rem 0 0 0', fontSize: '0.95rem' }}>
              Manage your personal information and security preferences
            </p>
          </div>
        </div>

        {/* Form Block */}
        <div style={{ padding: '2.5rem 2rem' }}>
          {error && <div className="alert alert-danger" style={{ marginBottom: '2rem' }}>{error}</div>}
          {success && <div className="alert alert-success" style={{ marginBottom: '2rem' }}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <h3 style={{ 
              marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--text-primary)', 
              borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' 
            }}>Personal Information</h3>

            <div style={{ 
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1.5rem', marginBottom: '2.5rem' 
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-input"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <h3 style={{ 
              marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--text-primary)', 
              borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' 
            }}>Work Information</h3>

            <div style={{ 
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1.5rem', marginBottom: '2.5rem' 
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Job Title / Role</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Frontend Developer"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Department</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Engineering"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Timezone</label>
                <select
                  className="select-filter"
                  style={{ width: '100%', padding: '0.7rem' }}
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  disabled={submitting}
                >
                  <option value="UTC">UTC (Universal Time)</option>
                  <option value="EST">EST (Eastern Standard Time)</option>
                  <option value="CST">CST (Central Standard Time)</option>
                  <option value="MST">MST (Mountain Standard Time)</option>
                  <option value="PST">PST (Pacific Standard Time)</option>
                  <option value="GMT">GMT (Greenwich Mean Time)</option>
                  <option value="CET">CET (Central European Time)</option>
                  <option value="IST">IST (Indian Standard Time)</option>
                  <option value="AEST">AEST (Australian Eastern Time)</option>
                </select>
              </div>
            </div>

            <h3 style={{ 
              marginBottom: '1.25rem', fontSize: '1.1rem', color: 'var(--text-primary)', 
              borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' 
            }}>Security Settings</h3>

            <div style={{ 
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', 
              gap: '1.5rem' 
            }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Leave blank to keep current"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2.5rem' }}>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting}
                style={{ padding: '0.75rem 2.5rem', fontSize: '1rem' }}
              >
                {submitting ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
