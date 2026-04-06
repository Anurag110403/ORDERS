import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import AdminPanel from './AdminPanel';
import UserPanel from './UserPanel';

const path = window.location.pathname;
const root = ReactDOM.createRoot(document.getElementById('root'));

if (path === '/admin-dashboard') {
  root.render(<AdminPanel />);
} else if (path === '/user-login') {
  root.render(<UserPanel />);
} else {
  root.render(<App />);
}