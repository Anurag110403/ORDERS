import React, { useState, useEffect } from 'react';
import './AdminPanel.css';
import './UserPanel.css';

function UserPanel() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loggedIn, setLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');
  const [userPermissions, setUserPermissions] = useState({});
  const [activePage, setActivePage] = useState('');

  const [offlineForm, setOfflineForm] = useState({ name: '', phone: '', address: '', pincode: '', uniqueid: '', product: '', amount: '', paymentMode: '' });
  const [offlineErrors, setOfflineErrors] = useState({});
  const [offlineSuccess, setOfflineSuccess] = useState(false);

 const [orders, setOrders] = useState([]);

useEffect(() => {
  const fetchOrders = () => {
    fetch('https://orders-zic7onrender.com/api/transactions')
      .then(res => res.json())
      .then(data => {
        const formatted = data.map(t => ({
          id: t.transactionId,
          _id: t._id,
          customer: t.name,
          product: t.items ? t.items.map(i => i.name).join(', ') : '',
          amount: t.totalAmount,
          status: t.status,
          phone: t.phone,
          address: t.address,
          createdAt: t.createdAt
        }));
        setOrders(formatted);
      })
      .catch(err => console.log(err));
  };
  fetchOrders();
  const interval = setInterval(fetchOrders, 5000);
  return () => clearInterval(interval);
}, []);
 

  const permissionList = [
    { key: 'products', label: 'Products', icon: '📦', desc: 'View product inventory' },
    { key: 'orders', label: 'Orders', icon: '🧾', desc: 'View all orders' },
    { key: 'shipments', label: 'Shipments', icon: '🚚', desc: 'Manage shipments' },
    { key: 'orderStatus', label: 'Order Status', icon: '🔄', desc: 'Update order status' },
    { key: 'offlineEntry', label: 'Offline Entry', icon: '📝', desc: 'Enter offline customer data' },
    { key: 'systemMaintenance', label: 'Reports', icon: '⚙️', desc: 'Generate system reports' },
    { key: 'dataCharts', label: 'Charts', icon: '📊', desc: 'View data charts' },
  ];

  const allowedPermissions = permissionList.filter(p => userPermissions[p.key]);

  return (
    <div className="admin-app">
      <div className="admin-header">
        <h1 className="admin-title">ORDERS</h1>
        <span className="admin-badge" style={{ background: '#34a853' }}>
          👤 {loggedIn ? `${userName} — ${userRole}` : 'User Panel'}
        </span>
      </div>

      {!loggedIn ? (
        <div className="admin-body">
          <div className="login-container">
            <div className="login-card">
              <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>👤</div>
                <h2 style={{ fontSize: '22px', fontWeight: 'bold', color: '#111' }}>User Login</h2>
                <p style={{ fontSize: '13px', color: '#888', marginTop: '6px' }}>Enter credentials provided by Admin</p>
              </div>

              <div className="form-group">
                <label>Email ID</label>
                <input type="email" placeholder="Enter your email" value={email}
                  onChange={e => setEmail(e.target.value)} />
                {errors.email && <span className="error">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label>Password</label>
                <input type="password" placeholder="Enter your password" value={password}
                  onChange={e => setPassword(e.target.value)} />
                {errors.password && <span className="error">{errors.password}</span>}
              </div>

              <button className="admin-btn" onClick={async () => {
                let newErrors = {};
                if (!email) newErrors.email = 'Email is required';
                if (!password) newErrors.password = 'Password is required';
                setErrors(newErrors);
                if (Object.keys(newErrors).length === 0) {
                  try {
                    const res = await fetch('https://orders-zic7onrender.com/api/auth/user/login', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ email, password })
                    });
                    const data = await res.json();
                    if (res.ok) {
                      localStorage.setItem('userToken', data.token);
                      localStorage.setItem('userPermissions', JSON.stringify(data.permissions));
                      setUserName(data.name);
                      setUserRole(data.role || 'User');
                      setUserPermissions(data.permissions);
                      setLoggedIn(true);
                    } else {
                      setErrors({ email: data.message });
                    }
                  } catch (err) {
                    setErrors({ email: 'Server error. Make sure backend is running.' });
                  }
                }
              }}>
                Login →
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="admin-body">

          {!activePage && (
            <div>
              <div className="admin-welcome">
                <h2>Welcome, {userName}! 👋</h2>
                <p>Select a control below to get started</p>
              </div>

              {allowedPermissions.length === 0 ? (
                <div className="admin-section" style={{ textAlign: 'center', padding: '40px' }}>
                  <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔒</div>
                  <h3 style={{ color: '#111', marginBottom: '8px' }}>No Permissions Assigned</h3>
                  <p style={{ color: '#888', fontSize: '14px' }}>Contact your Admin to get access.</p>
                </div>
              ) : (
                <div className="user-permission-grid">
                  {allowedPermissions.map(p => (
                    <div key={p.key} className="user-permission-card" onClick={() => setActivePage(p.key)}>
                      <div className="user-perm-icon">{p.icon}</div>
                      <div>
                        <h3 className="user-perm-title">{p.label}</h3>
                        <p className="user-perm-desc">{p.desc}</p>
                      </div>
                      <span className="user-perm-arrow">→</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activePage && (
            <button className="back-btn" onClick={() => { setActivePage(''); setOfflineSuccess(false); }}>
              ← Back to Dashboard
            </button>
          )}

          {/* Products */}
          {activePage === 'products' && (
            <div className="admin-section">
              <h3 className="section-title">📦 Products</h3>
              <div className="dashboard-grid" style={{ marginTop: '16px' }}>
                <div className="dash-card blue"><p className="dash-label">Total Products</p><p className="dash-value">5</p></div>
                <div className="dash-card green"><p className="dash-label">In Stock</p><p className="dash-value">4</p></div>
                <div className="dash-card red"><p className="dash-label">Out of Stock</p><p className="dash-value">1</p></div>
              </div>
            </div>
          )}

          {/* Orders */}
          {activePage === 'orders' && (
            <div className="admin-section">
              <h3 className="section-title">🧾 Orders</h3>
              <div className="dashboard-grid" style={{ marginTop: '16px', marginBottom: '20px' }}>
                <div className="dash-card blue"><p className="dash-label">Total</p><p className="dash-value">{orders.length}</p></div>
                <div className="dash-card green"><p className="dash-label">Delivered</p><p className="dash-value">{orders.filter(o => o.status === 'Delivered').length}</p></div>
                <div className="dash-card orange"><p className="dash-label">Shipped</p><p className="dash-value">{orders.filter(o => o.status === 'Shipped').length}</p></div>
                <div className="dash-card red"><p className="dash-label">Pending</p><p className="dash-value">{orders.filter(o => o.status === 'Pending').length}</p></div>
              </div>
              <div className="log-table-wrapper">
                <table className="log-table">
                  <thead>
                    <tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Amount</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td><td>{o.id}</td><td>{o.customer}</td><td>{o.product}</td><td>₹{o.amount}</td>
                        <td><span style={{
                          fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px',
                          background: o.status === 'Delivered' ? '#e6f4ea' : o.status === 'Shipped' ? '#fff3e0' : '#fdecea',
                          color: o.status === 'Delivered' ? '#2d7a3a' : o.status === 'Shipped' ? '#b45309' : '#c0392b'
                        }}>{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Shipments */}
          {activePage === 'shipments' && (
            <div className="admin-section">
              <h3 className="section-title">🚚 Manage Shipments</h3>
              <div className="log-table-wrapper" style={{ marginTop: '16px' }}>
                <table className="log-table">
                  <thead>
                    <tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td><td>{o.id}</td><td>{o.customer}</td><td>{o.product}</td>
                        <td><span style={{
                          fontSize: '12px', fontWeight: '600', padding: '3px 10px', borderRadius: '12px',
                          background: o.status === 'Delivered' ? '#e6f4ea' : o.status === 'Shipped' ? '#fff3e0' : '#fdecea',
                          color: o.status === 'Delivered' ? '#2d7a3a' : o.status === 'Shipped' ? '#b45309' : '#c0392b'
                        }}>{o.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Order Status */}
          {activePage === 'orderStatus' && (
            <div className="admin-section">
              <h3 className="section-title">🔄 Update Order Status</h3>
              <div className="log-table-wrapper" style={{ marginTop: '16px' }}>
                <table className="log-table">
                  <thead>
                    <tr><th>#</th><th>Order ID</th><th>Customer</th><th>Product</th><th>Update Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={i}>
                        <td>{i + 1}</td><td>{o.id}</td><td>{o.customer}</td><td>{o.product}</td>
                        <td>
                          <select className="status-select"
                            value={o.status}
                            onChange={e => setOrders(orders.map(ord => ord.id === o.id ? { ...ord, status: e.target.value } : ord))}
                            style={{
                              background: o.status === 'Delivered' ? '#e6f4ea' : o.status === 'Shipped' ? '#fff3e0' : '#fdecea',
                              color: o.status === 'Delivered' ? '#2d7a3a' : o.status === 'Shipped' ? '#b45309' : '#c0392b',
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
            </div>
          )}

          {/* Offline Entry */}
          {activePage === 'offlineEntry' && (
            <div className="admin-section">
              <h3 className="section-title">📝 Offline Data Entry</h3>
              <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>Enter details for offline customers manually</p>
              <div className="form-group">
                <label>Customer Name</label>
                <input type="text" placeholder="Enter customer name" value={offlineForm.name}
                  onChange={e => setOfflineForm({ ...offlineForm, name: e.target.value })} />
                {offlineErrors.name && <span className="error">{offlineErrors.name}</span>}
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input type="text" placeholder="Enter 10 digit phone" maxLength={10} value={offlineForm.phone}
                  onChange={e => setOfflineForm({ ...offlineForm, phone: e.target.value })} />
                {offlineErrors.phone && <span className="error">{offlineErrors.phone}</span>}
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea placeholder="Enter address" rows={2} value={offlineForm.address}
                  onChange={e => setOfflineForm({ ...offlineForm, address: e.target.value })} />
                {offlineErrors.address && <span className="error">{offlineErrors.address}</span>}
              </div>
              <div className="form-group">
                <label>Pincode</label>
                <input type="text" placeholder="Enter 6 digit pincode" maxLength={6} value={offlineForm.pincode}
                  onChange={e => setOfflineForm({ ...offlineForm, pincode: e.target.value })} />
                {offlineErrors.pincode && <span className="error">{offlineErrors.pincode}</span>}
              </div>
              <div className="form-group">
                <label>Unique ID (Aadhar / PAN)</label>
                <input type="text" placeholder="12 digit Aadhar or 10 char PAN" maxLength={12} value={offlineForm.uniqueid}
                  onChange={e => setOfflineForm({ ...offlineForm, uniqueid: e.target.value })} />
                {offlineErrors.uniqueid && <span className="error">{offlineErrors.uniqueid}</span>}
              </div>
              <div className="form-group">
                <label>Product Name</label>
                <input type="text" placeholder="Enter product name" value={offlineForm.product}
                  onChange={e => setOfflineForm({ ...offlineForm, product: e.target.value })} />
                {offlineErrors.product && <span className="error">{offlineErrors.product}</span>}
              </div>
              <div className="form-group">
                <label>Amount Paid (₹)</label>
                <input type="text" placeholder="Enter amount" value={offlineForm.amount}
                  onChange={e => setOfflineForm({ ...offlineForm, amount: e.target.value })} />
                {offlineErrors.amount && <span className="error">{offlineErrors.amount}</span>}
              </div>
              <div className="form-group">
                <label>Payment Mode</label>
                <select value={offlineForm.paymentMode} onChange={e => setOfflineForm({ ...offlineForm, paymentMode: e.target.value })}>
                  <option value="">Select Payment Mode</option>
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Cheque</option>
                </select>
                {offlineErrors.paymentMode && <span className="error">{offlineErrors.paymentMode}</span>}
              </div>
              <button className="admin-btn" onClick={() => {
                let newErrors = {};
                if (!offlineForm.name) newErrors.name = 'Name is required';
                if (!offlineForm.phone || offlineForm.phone.length !== 10 || isNaN(offlineForm.phone))
                  newErrors.phone = 'Enter valid 10 digit phone';
                if (!offlineForm.address) newErrors.address = 'Address is required';
                if (!offlineForm.pincode || offlineForm.pincode.length !== 6 || isNaN(offlineForm.pincode))
                  newErrors.pincode = 'Enter valid 6 digit pincode';
                if (!offlineForm.uniqueid) newErrors.uniqueid = 'Unique ID is required';
                if (!offlineForm.product) newErrors.product = 'Product name is required';
                if (!offlineForm.amount) newErrors.amount = 'Amount is required';
                if (!offlineForm.paymentMode) newErrors.paymentMode = 'Payment mode is required';
                setOfflineErrors(newErrors);
                if (Object.keys(newErrors).length === 0) {
                  setOfflineSuccess(true);
                  setOfflineForm({ name: '', phone: '', address: '', pincode: '', uniqueid: '', product: '', amount: '', paymentMode: '' });
                }
              }}>
                Submit Entry 📝
              </button>
              {offlineSuccess && (
                <div className="popup-overlay">
                  <div className="popup-box">
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
                    <h3 className="popup-title">Entry Submitted!</h3>
                    <p className="popup-sub">Offline customer data recorded successfully.</p>
                    <button className="admin-btn" style={{ marginTop: '16px' }} onClick={() => setOfflineSuccess(false)}>OK</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* System Maintenance */}
          {activePage === 'systemMaintenance' && (
            <div className="admin-section">
              <h3 className="section-title">⚙️ System Maintenance & Reports</h3>
              <div className="dashboard-grid" style={{ marginTop: '16px', marginBottom: '20px' }}>
                <div className="dash-card blue"><p className="dash-label">Total Transactions</p><p className="dash-value">{orders.length}</p></div>
                <div className="dash-card green"><p className="dash-label">Total Revenue</p><p className="dash-value">₹{orders.reduce((s, o) => s + o.amount, 0)}</p></div>
              </div>
              <button className="admin-btn" onClick={() => {
                const rows = [['Order ID', 'Customer', 'Product', 'Amount', 'Status'],
                  ...orders.map(o => [o.id, o.customer, o.product, o.amount, o.status])];
                const csv = rows.map(r => r.join(',')).join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'orders_report.csv';
                a.click();
              }}>
                Download Report (CSV) ⬇️
              </button>
            </div>
          )}

          {/* Data Charts */}
          {activePage === 'dataCharts' && (
            <div className="admin-section">
              <h3 className="section-title">📊 Data Graphs & Charts</h3>
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '12px' }}>Order Status Bar Chart</p>
                <div className="bar-chart">
                  {['Delivered', 'Shipped', 'Pending'].map((s, i) => {
                    const count = orders.filter(o => o.status === s).length;
                    const colors = ['#34a853', '#ff9900', '#e53935'];
                    return (
                      <div key={s} className="bar-group">
                        <div className="bar-fill" style={{ height: `${(count / orders.length) * 150}px`, background: colors[i] }}></div>
                        <p className="bar-label">{s}</p>
                        <p className="bar-val">{count}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}

export default UserPanel;