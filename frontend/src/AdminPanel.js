import React, { useState, useEffect } from 'react';
import './AdminPanel.css';

function AdminPanel() {
  const [activeControl, setActiveControl] = useState('');
  const [activeDashboardTab, setActiveDashboardTab] = useState('logging');
  const [reportFilter, setReportFilter] = useState('daily');
  const [userForm, setUserForm] = useState({ name: '', phone: '', email: '', password: '', role: '' });
  const [userErrors, setUserErrors] = useState({});
  const [userCreated, setUserCreated] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [visitors, setVisitors] = useState({ today: 0, week: 0, month: 0 });
  const [statusFilter, setStatusFilter] = useState('All');
  const [microdotInputs, setMicrodotInputs] = useState({});
  const [products, setProducts] = useState([]);
const [showAddProduct, setShowAddProduct] = useState(false);
const [productForm, setProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });
const [productErrors, setProductErrors] = useState({});
const [editProduct, setEditProduct] = useState(null);
const [editProductForm, setEditProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });
  const [editPermUser, setEditPermUser] = useState(null);
const [editPerms, setEditPerms] = useState({});
  const [companyUsers, setCompanyUsers] = useState([]);
  const [permissions, setPermissions] = useState({
    products: false, orders: false, shipments: false,
    orderStatus: false, offlineEntry: false, systemMaintenance: false, dataCharts: false,
  });

  const adminName = localStorage.getItem('adminName') || 'Admin';

  useEffect(() => {
    const fetchData = () => {
      fetch('http://localhost:5000/api/transactions')
        .then(res => res.json())
        .then(data => setTransactions(Array.isArray(data) ? data : []))
        .catch(err => console.log(err));
      fetch('http://localhost:5000/api/auth/users')
        .then(res => res.json())
        .then(data => setCompanyUsers(Array.isArray(data) ? data : []))
        .catch(err => console.log(err));
        fetch('http://localhost:5000/api/visitors')
  .then(res => res.json())
  .then(data => setVisitors(data))
  .catch(err => console.log(err));
  fetch('http://localhost:5000/api/products')
  .then(res => res.json())
  .then(data => setProducts(Array.isArray(data) ? data : []))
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
  const barMax = Math.max(delivered, shipped, pending, 1);

  const filteredTransactions = statusFilter === 'All' ? transactions : transactions.filter(t => t.status === statusFilter);

  const updateStatus = async (transactionId, newStatus) => {
    const order = transactions.find(t => t.transactionId === transactionId);
    if (order) {
      await fetch(`http://localhost:5000/api/transactions/${order._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      setTransactions(transactions.map(t =>
        t.transactionId === transactionId ? { ...t, status: newStatus } : t
      ));
    }
  };

  const getReportData = () => {
    const now = new Date();
    return transactions.filter(t => {
      const date = new Date(t.createdAt);
      if (reportFilter === 'daily') {
        return date.toDateString() === now.toDateString();
      } else if (reportFilter === 'monthly') {
        return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      } else {
        return date.getFullYear() === now.getFullYear();
      }
    });
  };

  const reportData = getReportData();
  const reportRevenue = reportData.reduce((sum, t) => sum + (t.totalAmount || 0), 0);

  const dashboardTabs = [
    { key: 'logging', label: 'Logging Sheet' },
    { key: 'charts', label: 'Charts' },
    { key: 'visitors', label: 'Visitors' },
    { key: 'reports', label: 'Reports' },
    { key: 'users', label: 'Company Users' },
    { key: 'products', label: 'Products' },
  ];

  return (
    <div className="admin-app">
      <div className="admin-header">
        <h1 className="admin-title">ORDERS</h1>
        <span className="admin-badge"> {adminName}</span>
      </div>

      <div className="admin-body">
        <div className="admin-welcome">
          <h2>Welcome, {adminName}!</h2>
          <p>What would you like to do today?</p>
        </div>

        <div className="admin-controls">
          <div className={activeControl === 'createuser' ? 'control-card active' : 'control-card'} onClick={() => setActiveControl('createuser')}>
            <div className="control-icon"></div>
            <h3 className="control-title">Create User</h3>
            <p className="control-sub">Add a new member to your company</p>
          </div>
          <div className={activeControl === 'dashboard' ? 'control-card active' : 'control-card'} onClick={() => setActiveControl('dashboard')}>
            <div className="control-icon"></div>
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
                  const res = await fetch('http://localhost:5000/api/auth/user/register', {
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
              Create User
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
                  }}>
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Admin Dashboard */}
        {activeControl === 'dashboard' && (
          <div>
            {/* Stats Cards */}
            <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
              <div className="dash-card blue"><p className="dash-label">Total Orders</p><p className="dash-value">{totalOrders}</p></div>
              <div className="dash-card green"><p className="dash-label">Delivered</p><p className="dash-value">{delivered}</p></div>
              <div className="dash-card orange"><p className="dash-label">Shipped</p><p className="dash-value">{shipped}</p></div>
              <div className="dash-card red"><p className="dash-label">Pending</p><p className="dash-value">{pending}</p></div>
            </div>

            {/* Dashboard Navigation Tabs */}
            <div className="dashboard-nav">
              {dashboardTabs.map(tab => (
                <button
                  key={tab.key}
                  className={activeDashboardTab === tab.key ? 'dashboard-nav-btn active' : 'dashboard-nav-btn'}
                  onClick={() => setActiveDashboardTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Logging Sheet */}
            {activeDashboardTab === 'logging' && (
              <div className="admin-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
  <h3 className="section-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Transaction Log</h3>
  <button className="clear-btn" onClick={async () => {
    if (window.confirm('Clear all logs from display? Data will still be saved in database.')) {
      await fetch('http://localhost:5000/api/transactions/clear', { method: 'PUT' });
      setTransactions([]);
    }
  }}>
    Clear
  </button>
</div>
                  <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                    <option>All</option>
                    <option>Delivered</option>
                    <option>Shipped</option>
                    <option>Pending</option>
                  </select>
                </div>
                {transactions.length === 0 ? (
                  <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No transactions yet.</p>
                ) : (
                  <div className="log-table-wrapper">
                    <table className="log-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Mode</th>
                          <th>Name</th>
                          <th>Phone</th>
                          <th>Address</th>
                          <th>Pincode</th>
                          <th>Unique ID Type</th>
                          <th>Unique ID No.</th>
                          <th>Payment Method</th>
                          <th>Order ID</th>
                          <th>Microdot ID</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredTransactions.map((t, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td>{t.createdAt ? new Date(t.createdAt).toLocaleDateString() : ''}</td>
                            <td>{t.createdAt ? new Date(t.createdAt).toLocaleTimeString() : ''}</td>
                            <td>
                              <span style={{
  fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px',
  background: t.mode === 'Offline' ? '#fff3e0' : '#e8f0fe',
  color: t.mode === 'Offline' ? '#b45309' : '#1a73e8',
  position: 'relative', cursor: t.mode === 'Offline' ? 'pointer' : 'default'
}}
  title={t.mode === 'Offline' && t.enteredBy ? (() => {
    try {
      const e = JSON.parse(t.enteredBy);
      return `Entered by: ${e.name}\nEmail: ${e.email}\nDate: ${new Date(e.time).toLocaleDateString()}\nTime: ${new Date(e.time).toLocaleTimeString()}`;
    } catch { return ''; }
  })() : ''}
>
  {t.mode || 'Online'}
</span>
                            </td>
                            <td>{t.name}</td>
                            <td>{t.phone}</td>
                            <td>{t.address}</td>
                            <td>{t.pincode}</td>
                            <td>{t.uniqueidType || (() => {
  const id = t.uniqueid || '';
  if (/^\d{12}$/.test(id)) return 'Aadhar Card';
  if (/^[A-Z]{1}\d{7}$/.test(id)) return 'Passport ID';
  if (/^[A-Z]{3}\d{7}$/.test(id)) return 'Voter ID';
  if (/^[A-Z]{2}\d{13}$/.test(id)) return 'Driving License';
  if (['Aadhar Card','Passport ID','Voter ID','Driving License'].includes(id)) return id;
  return '';
})()}</td>
<td>{t.uniqueidNumber || (() => {
  const id = t.uniqueid || '';
  if (['Aadhar Card','Passport ID','Voter ID','Driving License'].includes(id)) return '';
  return id;
})()}</td>
                            <td>{t.paymentMethod}</td>
                            
                            <td>{t.orderId || t.transactionId}</td>
<td>
  {t.microdotId ? (
    <span style={{
      fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px',
      background: '#e8f0fe', color: '#1a73e8'
    }}>{t.microdotId}</span>
  ) : (
    <div style={{ display: 'flex', gap: '4px' }}>
      <input
        type="text"
        placeholder="Assign ID"
        value={microdotInputs[t._id] || ''}
        onChange={e => setMicrodotInputs({ ...microdotInputs, [t._id]: e.target.value })}
        style={{ width: '90px', padding: '4px 8px', fontSize: '12px', borderRadius: '6px', border: '1px solid #ddd' }}
        onKeyDown={async e => {
          if (e.key === 'Enter' && microdotInputs[t._id]) {
            await fetch(`http://localhost:5000/api/transactions/${t._id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ microdotId: microdotInputs[t._id], status: 'Shipped' })
            });
            setTransactions(transactions.map(tx =>
              tx._id === t._id ? { ...tx, microdotId: microdotInputs[t._id], status: 'Shipped' } : tx
            ));
            setMicrodotInputs({ ...microdotInputs, [t._id]: '' });
          }
        }}
      />
      <button
        style={{ fontSize: '11px', padding: '4px 8px', borderRadius: '6px', background: '#1a73e8', color: '#fff', border: 'none', cursor: 'pointer' }}
        onClick={async () => {
          if (microdotInputs[t._id]) {
            await fetch(`http://localhost:5000/api/transactions/${t._id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ microdotId: microdotInputs[t._id], status: 'Shipped' })
            });
            setTransactions(transactions.map(tx =>
              tx._id === t._id ? { ...tx, microdotId: microdotInputs[t._id], status: 'Shipped' } : tx
            ));
            setMicrodotInputs({ ...microdotInputs, [t._id]: '' });
          }
        }}
      >Save</button>
    </div>
  )}
</td>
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
            )}

            {/* Charts */}
            {activeDashboardTab === 'charts' && (
              <div>
                <div className="admin-section" style={{ marginBottom: '24px' }}>
                  <h3 className="section-title">Order Status Overview</h3>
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

                <div className="admin-section">
                  <h3 className="section-title">Order Distribution</h3>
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
              </div>
            )}

            {/* Visitors */}
            {activeDashboardTab === 'visitors' && (
              <div className="admin-section">
                <h3 className="section-title">Website Visitors</h3>
                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                  <div className="dash-card blue" style={{ flex: 1 }}><p className="dash-label">Today</p><p className="dash-value">{visitors.today}</p></div>
<div className="dash-card green" style={{ flex: 1 }}><p className="dash-label">This Week</p><p className="dash-value">{visitors.week}</p></div>
<div className="dash-card orange" style={{ flex: 1 }}><p className="dash-label">This Month</p><p className="dash-value">{visitors.month}</p></div>
                </div>
              </div>
            )}

            {/* Reports */}
            {activeDashboardTab === 'reports' && (
              <div className="admin-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 className="section-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Reports</h3>
                  <div className="report-filter-group">
                    {['daily', 'monthly', 'yearly'].map(f => (
                      <button
                        key={f}
                        className={reportFilter === f ? 'report-filter-btn active' : 'report-filter-btn'}
                        onClick={() => setReportFilter(f)}
                      >
                        {f.charAt(0).toUpperCase() + f.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="dashboard-grid" style={{ marginBottom: '20px' }}>
                  <div className="dash-card blue"><p className="dash-label">Total Orders</p><p className="dash-value">{reportData.length}</p></div>
                  <div className="dash-card green"><p className="dash-label">Delivered</p><p className="dash-value">{reportData.filter(t => t.status === 'Delivered').length}</p></div>
                  <div className="dash-card orange"><p className="dash-label">Shipped</p><p className="dash-value">{reportData.filter(t => t.status === 'Shipped').length}</p></div>
                  <div className="dash-card red"><p className="dash-label">Pending</p><p className="dash-value">{reportData.filter(t => t.status === 'Pending').length}</p></div>
                </div>

                <div className="dash-card green" style={{ marginBottom: '20px', textAlign: 'center' }}>
                  <p className="dash-label">Total Revenue</p>
                  <p className="dash-value">₹{reportRevenue.toLocaleString()}</p>
                </div>

                {reportData.length === 0 ? (
                  <p style={{ color: '#888', fontSize: '14px' }}>No data for selected period.</p>
                ) : (
                  <div className="log-table-wrapper">
                    <table className="log-table">
                      <thead>
                        <tr><th>#</th><th>Date</th><th>Name</th><th>Product</th><th>Amount</th><th>Payment</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {reportData.map((t, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td>{new Date(t.createdAt).toLocaleDateString()}</td>
                            <td>{t.name}</td>
                            <td>{t.items ? t.items.map(item => item.name).join(', ') : ''}</td>
                            <td>₹{t.totalAmount}</td>
                            <td>{t.paymentMethod}</td>
                            <td>
                              <span style={{
                                fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px',
                                background: t.status === 'Delivered' ? '#e6f4ea' : t.status === 'Shipped' ? '#fff3e0' : '#fdecea',
                                color: t.status === 'Delivered' ? '#2d7a3a' : t.status === 'Shipped' ? '#b45309' : '#c0392b'
                              }}>{t.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <button className="admin-btn" style={{ marginTop: '16px' }} onClick={() => {
                  const rows = [['Date', 'Name', 'Product', 'Amount', 'Payment', 'Status'],
                    ...reportData.map(t => [
                      new Date(t.createdAt).toLocaleDateString(),
                      t.name, t.items ? t.items.map(i => i.name).join(', ') : '',
                      t.totalAmount, t.paymentMethod, t.status
                    ])];
                  const csv = rows.map(r => r.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${reportFilter}_report.csv`;
                  a.click();
                }}>
                  Download {reportFilter.charAt(0).toUpperCase() + reportFilter.slice(1)} Report (CSV)
                </button>
              </div>
            )}

            {/* Products */}
            {activeDashboardTab === 'products' && (
              <div className="admin-section">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <h3 className="section-title" style={{ borderBottom: 'none', paddingBottom: 0 }}>Products</h3>
                  <button
                    onClick={() => setShowAddProduct(true)}
                    style={{ fontSize: '13px', fontWeight: '600', padding: '8px 18px', borderRadius: '8px', background: '#1a73e8', color: '#fff', border: 'none', cursor: 'pointer' }}
                  >
                    + Add Product
                  </button>
                </div>

                {products.length === 0 ? (
                  <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No products added yet.</p>
                ) : (
                  <div className="log-table-wrapper">
                    <table className="log-table">
                      <thead>
                        <tr><th>#</th><th>Name</th><th>Category</th><th>Description</th><th>Price</th><th>Stock</th><th>Added On</th><th>Action</th></tr>
                      </thead>
                      <tbody>
                        {products.map((p, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td>{p.name}</td>
                            <td>{p.category}</td>
                            <td>{p.description}</td>
                            <td>₹{p.price}</td>
                            <td>{p.stock}</td>
                            <td>{p.createdAt ? new Date(p.createdAt).toLocaleDateString() : ''}</td>
                            <td>
                              <button
                                onClick={() => { setEditProduct(p); setEditProductForm({ name: p.name, category: p.category, description: p.description, price: p.price, stock: p.stock }); }}
                                style={{ fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', background: '#e8f0fe', color: '#1a73e8' }}
                              >
                                Edit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Edit Product Popup */}
                {editProduct && (
                  <div className="popup-overlay">
                    <div className="popup-box" style={{ maxWidth: '440px', width: '90%' }}>
                      <h3 className="popup-title" style={{ marginBottom: '4px' }}>Edit Product</h3>
                      <p className="popup-sub" style={{ marginBottom: '20px' }}>Update details for <strong>{editProduct.name}</strong></p>

                      {[
                        { label: 'Product Name', key: 'name', placeholder: 'Enter product name' },
                        { label: 'Category', key: 'category', placeholder: 'e.g. Electronics, Clothing' },
                        { label: 'Description', key: 'description', placeholder: 'Short product description' },
                        { label: 'Price (₹)', key: 'price', placeholder: 'Enter price' },
                        { label: 'Stock Quantity', key: 'stock', placeholder: 'Enter available stock' },
                      ].map(field => (
                        <div className="form-group" key={field.key}>
                          <label>{field.label}</label>
                          <input
                            type="text"
                            placeholder={field.placeholder}
                            value={editProductForm[field.key]}
                            onChange={e => setEditProductForm({ ...editProductForm, [field.key]: e.target.value })}
                          />
                        </div>
                      ))}

                      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                        <button className="admin-btn" onClick={async () => {
                          const res = await fetch(`http://localhost:5000/api/products/${editProduct._id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(editProductForm)
                          });
                          const updated = await res.json();
                          setProducts(products.map(p => p._id === editProduct._id ? updated : p));
                          setEditProduct(null);
                        }}>Save Changes</button>
                        <button className="admin-btn" style={{ background: '#f1f3f4', color: '#333' }}
                          onClick={() => setEditProduct(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Add Product Popup */}
                {showAddProduct && (
                  <div className="popup-overlay">
                    <div className="popup-box" style={{ maxWidth: '440px', width: '90%' }}>
                      <h3 className="popup-title" style={{ marginBottom: '4px' }}>Add New Product</h3>
                      <p className="popup-sub" style={{ marginBottom: '20px' }}>Fill in the product details</p>

                      {[
                        { label: 'Product Name', key: 'name', placeholder: 'Enter product name' },
                        { label: 'Category', key: 'category', placeholder: 'e.g. Electronics, Clothing' },
                        { label: 'Description', key: 'description', placeholder: 'Short product description' },
                        { label: 'Price (₹)', key: 'price', placeholder: 'Enter price' },
                        { label: 'Stock Quantity', key: 'stock', placeholder: 'Enter available stock' },
                      ].map(field => (
                        <div className="form-group" key={field.key}>
                          <label>{field.label}</label>
                          <input
                            type="text"
                            placeholder={field.placeholder}
                            value={productForm[field.key]}
                            onChange={e => setProductForm({ ...productForm, [field.key]: e.target.value })}
                          />
                          {productErrors[field.key] && <span className="error">{productErrors[field.key]}</span>}
                        </div>
                      ))}

                      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                        <button className="admin-btn" onClick={async () => {
                          let errs = {};
                          if (!productForm.name) errs.name = 'Product name is required';
                          if (!productForm.price || isNaN(productForm.price)) errs.price = 'Enter valid price';
                          if (!productForm.stock || isNaN(productForm.stock)) errs.stock = 'Enter valid stock quantity';
                          setProductErrors(errs);
                          if (Object.keys(errs).length === 0) {
                            const res = await fetch('http://localhost:5000/api/products', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(productForm)
                            });
                            const saved = await res.json();
                            setProducts([...products, saved]);
                            setShowAddProduct(false);
                            setProductForm({ name: '', description: '', price: '', stock: '', category: '' });
                            setProductErrors({});
                          }
                        }}>Save Product</button>
                        <button className="admin-btn" style={{ background: '#f1f3f4', color: '#333' }}
                          onClick={() => { setShowAddProduct(false); setProductErrors({}); }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Company Users */}
            {activeDashboardTab === 'users' && (
              <div className="admin-section">
                <h3 className="section-title">Company Users</h3>
                {companyUsers.length === 0 ? (
                  <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No users created yet.</p>
                ) : (
                  <div className="log-table-wrapper">
                    <table className="log-table">
                      <thead>
                        <tr><th>#</th><th>Name</th><th>Role</th><th>Email</th><th>Phone</th><th>Last Login</th><th>Status</th><th>Permissions</th><th>Action</th></tr>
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
                                {u.isLoggedIn ? 'Online' : 'Offline'}
                              </span>
                            </td>
                            <td>
                              <button
                                onClick={() => { setEditPermUser(u); setEditPerms(u.permissions || {}); }}
                                style={{
                                  fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px',
                                  border: 'none', cursor: 'pointer', background: '#e8f0fe', color: '#1a73e8'
                                }}
                              >
                                Edit
                              </button>
                            </td>
                            <td>
                              <button
                                onClick={async () => {
                                  await fetch(`http://localhost:5000/api/auth/users/${u._id}/toggle`, { method: 'PUT' });
                                  setCompanyUsers(companyUsers.map(user =>
                                    user._id === u._id ? { ...user, isActive: !user.isActive } : user
                                  ));
                                }}
                                style={{
                                  fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer',
                                  background: u.isActive === false ? '#e6f4ea' : '#fdecea',
                                  color: u.isActive === false ? '#2d7a3a' : '#c0392b'
                                }}
                              >
                                {u.isActive === false ? 'Activate' : 'Deactivate'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Step 5 — Permissions Popup */}
                {editPermUser && (
                  <div className="popup-overlay">
                    <div className="popup-box" style={{ maxWidth: '420px', width: '90%' }}>
                      <h3 className="popup-title" style={{ marginBottom: '4px' }}>Edit Permissions</h3>
                      <p className="popup-sub" style={{ marginBottom: '20px' }}>
                        Updating access for <strong>{editPermUser.name}</strong>
                      </p>
                      {permissionList.map(p => (
                        <div key={p.key} className="permission-item" onClick={() => setEditPerms({ ...editPerms, [p.key]: !editPerms[p.key] })}>
                          <div className="permission-left">
                            <span className="permission-icon">{p.icon}</span>
                            <span className="permission-label">{p.label}</span>
                          </div>
                          <div className={editPerms[p.key] ? 'toggle on' : 'toggle off'}>
                            <div className="toggle-circle"></div>
                          </div>
                        </div>
                      ))}
                      <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                        <button className="admin-btn" onClick={async () => {
                          await fetch(`http://localhost:5000/api/auth/users/${editPermUser._id}/permissions`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ permissions: editPerms })
                          });
                          setCompanyUsers(companyUsers.map(u =>
                            u._id === editPermUser._id ? { ...u, permissions: editPerms } : u
                          ));
                          setEditPermUser(null);
                        }}>Save</button>
                        <button className="admin-btn" style={{ background: '#f1f3f4', color: '#333' }}
                          onClick={() => setEditPermUser(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
