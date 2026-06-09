import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const { register } = useAuth();
  const navigate = useNavigate();
  const { theme } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Input Validations
    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // additional client-side rule: enforce at least 8 for UX (server still accepts 6)
    if (password.length < 8) {
      setError('Password should be at least 8 characters for stronger security.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await register(username, email, password);
    setSubmitting(false);

    if (result.success) {
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Get started by creating your account</p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. johndoe"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={submitting}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              {/* Password rules (single column) */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ fontSize: 13, color: theme === 'dark' ? '#cfcfcf' : '#555', marginBottom: 6 }}>Password rules</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: password.length >= 8 ? 'green' : (theme === 'dark' ? '#cfcfcf' : '#666') }}>
                    <span style={{ width: 16, height: 16 }}>{password.length >= 8 ? '✔' : '○'}</span>
                    <span>At least 8 characters</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: (/[A-Z]/.test(password)) ? 'green' : (theme === 'dark' ? '#cfcfcf' : '#666') }}>
                    <span style={{ width: 16, height: 16 }}>{(/[A-Z]/.test(password)) ? '✔' : '○'}</span>
                    <span>Contain an uppercase letter</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: (/\d/.test(password)) ? 'green' : (theme === 'dark' ? '#cfcfcf' : '#666') }}>
                    <span style={{ width: 16, height: 16 }}>{(/\d/.test(password)) ? '✔' : '○'}</span>
                    <span>Contain a number</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: (/[!@#$%^&*(),.?":{}|<>~`_+=\-\\/\[\];\"]/.test(password)) ? 'green' : (theme === 'dark' ? '#cfcfcf' : '#666') }}>
                    <span style={{ width: 16, height: 16 }}>{(/[!@#$%^&*(),.?":{}|<>~`_+=\-\\/\[\];\"]/.test(password)) ? '✔' : '○'}</span>
                    <span>Contain a special character</span>
                  </div>
                </div>
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                style={{ position: 'absolute', right: 10, top: 8, background: 'var(--primary)', border: 'none', color: '#fff', padding: '4px 8px', borderRadius: 6, cursor: 'pointer' }}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={submitting}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((s) => !s)}
                style={{ position: 'absolute', right: 10, top: 8, background: 'var(--primary)', border: 'none', color: '#fff', padding: '4px 8px', borderRadius: 6, cursor: 'pointer' }}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-block"
            disabled={submitting}
            style={{ marginTop: '1.5rem' }}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
