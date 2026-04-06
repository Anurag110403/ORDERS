import React, { useState, useEffect } from 'react';
import './AdminPanel.css';

const mockUsers = [
  { name: 'Rahul Mehta', role: 'Manager', email: 'rahul@orders.com', phone: '9876541230', status: 'Active' },
  { name: 'Anjali Patel', role: 'Sales Executive', email: 'anjali@orders.com', phone: '9123456789', status: 'Active' },
  { name: 'Suresh Kumar', role: 'Delivery Agent', email: 'suresh@orders.com', phone: '9988001122', status: 'Inactive' },
];

function AdminPanel() {
  const [activeControl, setActiveControl] = useState('');
  const [userForm, setUserForm] = useState({ name: '', phone: '', email: '', password: '', role: '' });
  const [userErrors, setUserErrors] = useState({});
  const [userCreated, setUserCreated] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [permissions, setPermissions] = useState({
    products: false, orders: false, shipments: false,
    orderStatus: false, offlineEntry: false, systemMaintenance: false, dataCharts: false,
  });

  const adminName = localStorage.getItem('adminName') || 'Admin';

  const [companyUsers, setCompanyUsers] = useState([]);

useEffect(() => {
  const fetchData = () => {
    fetch('https://orders-zic7onrender.com/api/transactions')
      .then(res => res.json())
      .then(data => setTransactions(data))
      .catch(err => console.log(err));

    fetch('https://orders-zic7onrender.com/api/auth/users')
      .then(res => res.json())
      .then(data => setCompanyUsers(data))
      .catch(err => console.log(err));
  };
  fetchData();
  const interval = setInterval(fetchData, 5000);
  return () => clearInterval(interval);
}, []);

  const togglePermission = (key) => setPermissions({ ...permissions, [key]: !permissions[key] });

  const permissionList = [
    { key: 'products', label: 'Number of Products', icon: '📦' },
    { key: 'orders', label: 'Number of Orders', icon: '🧾' },
    { key: 'shipments', label: 'Manage Shipments', icon: '🚚' },
    { key: 'orderStatus', label: 'Update Order Status', icon: '🔄' },
    { key: 'offlineEntry', label: 'Offline Data Entry', icon: '📝' },
    { key: 'systemMaintenance', label: 'System Maintenance & Reports', icon: '⚙️' },
    { key: 'dataCharts', label: 'Data Graphs & Charts', icon: '📊' },
  ];

  const totalOrders = transactions.length;
  const delivered = transactions.filter(t => t.status === 'Delivered').length;
  const shipped = transactions.filter(t => t.status === 'Shipped').length;
  const pending = transactions.filter(t => t.status === 'Pending').length;
  const filteredTransactions = statusFilter === 'All' ? transactions : transactions.filter(t => t.status === statusFilter);
  const barMax = Math.max(delivered, shipped, pending, 1);

  const updateStatus = async (transactionId, newStatus) => {
    const order = transactions.find(t => t.transactionId === transactionId);
    if (order) {
      await fetch(`https://orders-zic7onrender.com/api/transactions/${order._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      setTransactions(transactions.map(t =>
        t.transactionId === transactionId ? { ...t, status: newStatus } : t
      ));
    }
  };

  return (
    <div className="admin-app">
      <div className="admin-header">
        <h1 className="admin-title">ORDERS</h1>
        <span className="admin-badge">👤 {adminName}</span>
      </div>

      <div className="admin-body">
        <div className="admin-welcome">
          <h2>Welcome, {adminName}!</h2>
          <p>What would you like to do today?</p>
        </div>

        <div className="admin-controls">
          <div className={activeControl === 'createuser' ? 'control-card active' : 'control-card'} onClick={() => setActiveControl('createuser')}>
            <div className="control-icon">👤</div>
            <h3 className="control-title">Create User</h3>
            <p className="control-sub">Add a new member to your company</p>
          </div>
          <div className={activeControl === 'dashboard' ? 'control-card active' : 'control-card'} onClick={() => setActiveControl('dashboard')}>
            <div className="control-icon">📊</div>
            <h3 className="control-title">Admin Dashboard</h3>
            <p className="control-sub">View data and analytics</p>
          </div>
        </div>

        {/* Create User */}
        {activeControl === 'createuser' && (
          <div className="admin-section">
            <h3 className="section-title">Create New User</h3>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>Fill in details and assign permissions</p>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Enter user's full name" value={userForm.name}
                onChange={e => setUserForm({ ...userForm, name: e.target.value })} />
              {userErrors.name && <span className="error">{userErrors.name}</span>}
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" placeholder="Enter 10 digit phone number" maxLength={10} value={userForm.phone}
                onChange={e => setUserForm({ ...userForm, phone: e.target.value })} />
              {userErrors.phone && <span className="error">{userErrors.phone}</span>}
            </div>
            <div className="form-group">
              <label>Email ID</label>
              <input type="email" placeholder="Enter user's email" value={userForm.email}
                onChange={e => setUserForm({ ...userForm, email: e.target.value })} />
              {userErrors.email && <span className="error">{userErrors.email}</span>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Create a password for user" value={userForm.password}
                onChange={e => setUserForm({ ...userForm, password: e.target.value })} />
              {userErrors.password && <span className="error">{userErrors.password}</span>}
            </div>
            <div className="form-group">
              <label>Role</label>
              <select value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })}>
                <option value="">Select Role</option>
                <option>Manager</option>
                <option>Sales Executive</option>
                <option>Delivery Agent</option>
                <option>Support Staff</option>
              </select>
              {userErrors.role && <span className="error">{userErrors.role}</span>}
            </div>

            <div className="permissions-section">
              <h4 className="permissions-title">Assign Permissions</h4>
              <p style={{ fontSize: '12px', color: '#888', marginBottom: '14px' }}>Select what this user can access</p>
              {permissionList.map(p => (
                <div key={p.key} className="permission-item" onClick={() => togglePermission(p.key)}>
                  <div className="permission-left">
                    <span className="permission-icon">{p.icon}</span>
                    <span className="permission-label">{p.label}</span>
                  </div>
                  <div className={permissions[p.key] ? 'toggle on' : 'toggle off'}>
                    <div className="toggle-circle"></div>
                  </div>
                </div>
              ))}
            </div>

            <button className="admin-btn" style={{ marginTop: '24px' }} onClick={async () => {
              let newErrors = {};
              if (!userForm.name) newErrors.name = 'Name is required';
              if (!userForm.phone || userForm.phone.length !== 10 || isNaN(userForm.phone))
                newErrors.phone = 'Enter valid 10 digit phone number';
              if (!userForm.email || !/\S+@\S+\.\S+/.test(userForm.email))
                newErrors.email = 'Enter valid email address';
              if (!userForm.password || userForm.password.length < 6)
                newErrors.password = 'Password must be at least 6 characters';
              if (!userForm.role) newErrors.role = 'Please select a role';
              setUserErrors(newErrors);
              if (Object.keys(newErrors).length === 0) {
                try {
                  const res = await fetch('https://orders-zic7onrender.com/api/auth/user/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...userForm, permissions })
                  });
                  const data = await res.json();
                  if (res.ok) {
                    setUserCreated(true);
                  } else {
                    setUserErrors({ email: data.message });
                  }
                } catch (err) {
                  setUserErrors({ email: 'Server error. Make sure backend is running.' });
                }
              }
            }}>
              Create User 👤
            </button>

            {userCreated && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                  <h3 className="popup-title">User Created Successfully!</h3>
                  <p className="popup-sub"><strong>{userForm.name}</strong> registered as <strong>{userForm.role}</strong>.</p>
                  <div className="credentials-box">
                    <p style={{ fontSize: '13px', color: '#555', marginBottom: '8px', fontWeight: '600' }}>Login Credentials:</p>
                    <p style={{ fontSize: '13px', color: '#333' }}>Email: <strong>{userForm.email}</strong></p>
                    <p style={{ fontSize: '13px', color: '#333' }}>Password: <strong>{userForm.password}</strong></p>
                  </div>
                  <button className="admin-btn" style={{ marginTop: '16px' }} onClick={() => {
                    setUserCreated(false);
                    setUserForm({ name: '', phone: '', email: '', password: '', role: '' });
                    setPermissions({ products: false, orders: false, shipments: false, orderStatus: false, offlineEntry: false, systemMaintenance: false, dataCharts: false });
                    window.open('/user-login', '_blank');
                  }}>
                    Go to User Login →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Admin Dashboard */}
        {activeControl === 'dashboard' && (
          <div>
            <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
              <div className="dash-card blue"><p className="dash-label">Total Orders</p><p className="dash-value">{totalOrders}</p></div>
              <div className="dash-card green"><p className="dash-label">Delivered</p><p className="dash-value">{delivered}</p></div>
              <div className="dash-card orange"><p className="dash-label">Shipped</p><p className="dash-value">{shipped}</p></div>
              <div className="dash-card red"><p className="dash-label">Pending</p><p className="dash-value">{pending}</p></div>
            </div>

            <div className="admin-section" style={{ marginBottom: '24px' }}>
              <h3 className="section-title">🌐 Website Visitors</h3>
              <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <div className="dash-card blue" style={{ flex: 1 }}><p className="dash-label">Today</p><p className="dash-value">124</p></div>
                <div className="dash-card green" style={{ flex: 1 }}><p className="dash-label">This Week</p><p className="dash-value">867</p></div>
                <div className="dash-card orange" style={{ flex: 1 }}><p className="dash-label">This Month</p><p className="dash-value">3,241</p></div>
              </div>
            </div>

            <div className="admin-section" style={{ marginBottom: '24px' }}>
              <h3 className="section-title">📊 Order Status Overview</h3>
              <div className="bar-chart">
                <div className="bar-group">
                  <div className="bar-fill green-bar" style={{ height: `${(delivered / barMax) * 150}px` }}></div>
                  <p className="bar-label">Delivered</p><p className="bar-val">{delivered}</p>
                </div>
                <div className="bar-group">
                  <div className="bar-fill orange-bar" style={{ height: `${(shipped / barMax) * 150}px` }}></div>
                  <p className="bar-label">Shipped</p><p className="bar-val">{shipped}</p>
                </div>
                <div className="bar-group">
                  <div className="bar-fill red-bar" style={{ height: `${(pending / barMax) * 150}px` }}></div>
                  <p className="bar-label">Pending</p><p className="bar-val">{pending}</p>
                </div>
              </div>
            </div>

            <div className="admin-section" style={{ marginBottom: '24px' }}>
              <h3 className="section-title">🥧 Order Distribution</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginTop: '16px' }}>
                <svg width="150" height="150" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e6f4ea" strokeWidth="3.8" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#34a853" strokeWidth="3.8"
                    strokeDasharray={`${totalOrders ? (delivered / totalOrders) * 100 : 0} 100`} strokeDashoffset="25" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#ff9900" strokeWidth="3.8"
                    strokeDasharray={`${totalOrders ? (shipped / totalOrders) * 100 : 0} 100`}
                    strokeDashoffset={`${25 - (totalOrders ? (delivered / totalOrders) * 100 : 0)}`} />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e53935" strokeWidth="3.8"
                    strokeDasharray={`${totalOrders ? (pending / totalOrders) * 100 : 0} 100`}
                    strokeDashoffset={`${25 - (totalOrders ? ((delivered + shipped) / totalOrders) * 100 : 0)}`} />
                </svg>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#34a853' }}></div>
                    <span style={{ fontSize: '14px', color: '#333' }}>Delivered — {totalOrders ? Math.round((delivered / totalOrders) * 100) : 0}%</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#ff9900' }}></div>
                    <span style={{ fontSize: '14px', color: '#333' }}>Shipped — {totalOrders ? Math.round((shipped / totalOrders) * 100) : 0}%</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#e53935' }}></div>
                    <span style={{ fontSize: '14px', color: '#333' }}>Pending — {totalOrders ? Math.round((pending / totalOrders) * 100) : 0}%</span>
                  </div>
                </div>
              </div>
            </div>

           <div className="admin-section" style={{ marginBottom: '24px' }}>
  <h3 className="section-title">👥 Company Users</h3>
  {companyUsers.length === 0 ? (
    <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No users created yet.</p>
  ) : (
    <div className="log-table-wrapper">
      <table className="log-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Last Login</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {companyUsers.map((u, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              <td>{u.name}</td>
              <td>{u.role}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>{u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}</td>
              <td>
                <span style={{
                  fontSize: '12px', fontWeight: '600', padding: '4px 12px', borderRadius: '12px',
                  background: u.isLoggedIn ? '#e6f4ea' : '#fdecea',
                  color: u.isLoggedIn ? '#2d7a3a' : '#c0392b'
                }}>
                  {u.isLoggedIn ? '🟢 Online' : '🔴 Offline'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )}
</div>

            <div className="admin-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 className="section-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>📋 Transaction Log</h3>
                <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option>All</option>
                  <option>Delivered</option>
                  <option>Shipped</option>
                  <option>Pending</option>
                </select>
              </div>
              {transactions.length === 0 ? (
                <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No transactions yet. Orders will appear here automatically.</p>
              ) : (
                <div className="log-table-wrapper">
                  <table className="log-table">
                    <thead>
                      <tr>
                        <th>#</th><th>Date</th><th>Time</th><th>Location</th><th>Name</th>
                        <th>Phone</th><th>Address</th><th>Pincode</th><th>Unique ID</th>
                        <th>Transaction ID</th><th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.map((t, i) => (
                        <tr key={i}>
                          <td>{i + 1}</td>
                          <td>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}</td>
                          <td>{t.createdAt ? new Date(t.createdAt).toLocaleTimeString() : ''}</td>
                          <td>{t.location}</td>
                          <td>{t.name}</td>
                          <td>{t.phone}</td>
                          <td>{t.address}</td>
                          <td>{t.pincode}</td>
                          <td>{t.uniqueid}</td>
                          <td>{t.transactionId}</td>
                          <td>
                            <select className="status-select" value={t.status}
                              onChange={e => updateStatus(t.transactionId, e.target.value)}
                              style={{
                                background: t.status === 'Delivered' ? '#e6f4ea' : t.status === 'Shipped' ? '#fff3e0' : '#fdecea',
                                color: t.status === 'Delivered' ? '#2d7a3a' : t.status === 'Shipped' ? '#b45309' : '#c0392b',
                              }}>
                              <option>Pending</option>
                              <option>Shipped</option>
                              <option>Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;