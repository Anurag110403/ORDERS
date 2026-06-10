import React, { useState } from 'react';
import './AdminPanel.css';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    let newErrors = {};
    if (!email) newErrors.email = 'Email is required';
    if (!password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    if (Object.keys(newErrors).length !== 0) return;

    setLoading(true);

    // Try admin login first
    try {
      const adminRes = await fetch('http://localhost:5000/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const adminData = await adminRes.json();
      if (adminRes.ok) {
        localStorage.setItem('adminToken', adminData.token);
        localStorage.setItem('adminName', adminData.name);
        window.location.href = '/admin-dashboard';
        return;
      }
    } catch (err) {
      console.log(err);
    }

    // Try user login
    try {
      const userRes = await fetch('http://localhost:5000/api/auth/user/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const userData = await userRes.json();
      if (userRes.ok) {
        localStorage.setItem('userToken', userData.token);
        localStorage.setItem('userPermissions', JSON.stringify(userData.permissions));
        localStorage.setItem('userName', userData.name);
        localStorage.setItem('userEmail', userData.email || email);
        window.location.href = '/user-login';
        return;
      }
    } catch (err) {
      console.log(err);
    }

    setErrors({ email: 'Invalid email or password' });
    setLoading(false);
  };

  return (
    <div className="admin-app">
      <div className="admin-header">
        <h1 className="admin-title">ORDERS</h1>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
        <div style={{
          background: '#fff', borderRadius: '16px', padding: '40px',
          width: '100%', maxWidth: '420px', border: '1px solid #e0e0e0',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" style={{ marginBottom: '16px' }}>
              <circle cx="32" cy="32" r="32" fill="#f0f2f5"/>
              <circle cx="32" cy="24" r="10" fill="#888"/>
              <ellipse cx="32" cy="50" rx="18" ry="10" fill="#888"/>
            </svg>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111', marginBottom: '8px' }}>Login</h2>
            <p style={{ fontSize: '13px', color: '#888' }}>Enter your credentials to continue</p>
          </div>

          <div className="form-group">
            <label>Email ID</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
            />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <button
            className="admin-btn"
            style={{ marginTop: '8px' }}
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login →'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;