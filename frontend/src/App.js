import React, { useState } from 'react';
import UserPanel from './UserPanel';
import AdminPanel from './AdminPanel';
import LoginPage from './LoginPage';

function App() {
  const [user, setUser] = useState(() => {
    // Restore session from localStorage if available
    const savedUser = localStorage.getItem('app_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [currentView, setCurrentView] = useState('user'); // 'user' | 'admin'

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('app_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('app_user');
    setCurrentView('user');
  };

  return (
    <div style={styles.appContainer}>
      {/* Navigation Bar */}
      <header style={styles.navbar}>
        <div style={styles.brand}>
          <h1 style={{ margin: 0, fontSize: '20px' }}>ORDERS</h1>
        </div>

        <nav style={styles.navLinks}>
          <button
            onClick={() => setCurrentView('user')}
            style={{
              ...styles.navBtn,
              borderBottom: currentView === 'user' ? '2px solid #007bff' : 'none',
              fontWeight: currentView === 'user' ? 'bold' : 'normal',
            }}
          >
            PRODUCTS
          </button>

          {user && user.role === 'admin' && (
            <button
              onClick={() => setCurrentView('admin')}
              style={{
                ...styles.navBtn,
                borderBottom: currentView === 'admin' ? '2px solid #007bff' : 'none',
                fontWeight: currentView === 'admin' ? 'bold' : 'normal',
              }}
            >
              ADMIN DASHBOARD
            </button>
          )}
        </nav>

        <div style={styles.authSection}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={styles.userEmail}>{user.email}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                Logout
              </button>
            </div>
          ) : (
            <button onClick={() => setCurrentView('login')} style={styles.loginBtn}>
              Login
            </button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main style={styles.mainContent}>
        {currentView === 'login' && !user ? (
          <LoginPage
            onLoginSuccess={(userData) => {
              handleLoginSuccess(userData);
              setCurrentView('admin');
            }}
          />
        ) : currentView === 'admin' && user?.role === 'admin' ? (
          <AdminPanel />
        ) : (
          <UserPanel />
        )}
      </main>
    </div>
  );
}

const styles = {
  appContainer: {
    minHeight: '100vh',
    backgroundColor: '#f8f9fa',
    fontFamily: 'Arial, sans-serif',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 30px',
    height: '60px',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e0e0e0',
  },
  brand: {
    cursor: 'pointer',
  },
  navLinks: {
    display: 'flex',
    gap: '20px',
  },
  navBtn: {
    background: 'none',
    border: 'none',
    padding: '18px 0',
    fontSize: '14px',
    cursor: 'pointer',
    color: '#333',
  },
  authSection: {
    display: 'flex',
    alignItems: 'center',
  },
  userEmail: {
    fontSize: '14px',
    color: '#555',
  },
  loginBtn: {
    padding: '6px 16px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  logoutBtn: {
    padding: '6px 12px',
    backgroundColor: '#dc3545',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  mainContent: {
    padding: '20px',
  },
};

export default App;