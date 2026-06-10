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
  const [userEmail, setUserEmail] = useState('');
  const [userPermissions, setUserPermissions] = useState({});
  const [activePage, setActivePage] = useState('');
  useEffect(() => {
  const token = localStorage.getItem('userToken');
  const name = localStorage.getItem('userName');
  const permissions = localStorage.getItem('userPermissions');
  const email = localStorage.getItem('userEmail');
  if (token && name && permissions) {
    setUserName(name);
    setUserEmail(email);
    setUserPermissions(JSON.parse(permissions));
    setLoggedIn(true);
  }
}, []);

  const [offlineForm, setOfflineForm] = useState({ name: '', phone: '', address: '', pincode: '', uniqueid: '', uniqueidNumber: '', product: '', amount: '', paymentMode: '', upiTransactionId: '', chequeNumber: '' });
  const [offlineErrors, setOfflineErrors] = useState({});
  const [offlineSuccess, setOfflineSuccess] = useState(false);

  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = () => {
      fetch('http://localhost:5000/api/transactions')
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
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
    <span className="admin-badge" style={{ background: '#34a853' }}>
      {loggedIn ? `${userName} — ${userRole}` : 'User Panel'}
    </span>
    {loggedIn && (
      <button className="logout-btn" onClick={async () => {
        if (window.confirm('Are you sure you want to logout?')) {
          try {
            await fetch('http://localhost:5000/api/auth/user/logout', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: userEmail })
            });
          } catch (err) {
            console.log(err);
          }
          localStorage.removeItem('userToken');
          localStorage.removeItem('userPermissions');
          localStorage.removeItem('userName');
localStorage.removeItem('userEmail');
window.location.href = '/login';
          setLoggedIn(false);
          setUserName('');
          setUserRole('');
          setUserEmail('');
          setUserPermissions({});
          setActivePage('');
        }
      }}>
        Logout
      </button>
    )}
  </div>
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
                    const res = await fetch('http://localhost:5000/api/auth/user/login', {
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
setUserEmail(email);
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
                <h2>Welcome, {userName}!</h2>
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
              <h3 className="section-title">Products</h3>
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
              <h3 className="section-title">Orders</h3>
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
              <h3 className="section-title">Manage Shipments</h3>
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
              <h3 className="section-title">Update Order Status</h3>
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
                            onChange={async e => {
                              const newStatus = e.target.value;
                              try {
                                await fetch(`http://localhost:5000/api/transactions/${o._id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ status: newStatus })
                                });
                                setOrders(orders.map(ord => ord.id === o.id ? { ...ord, status: newStatus } : ord));
                              } catch (err) {
                                console.log(err);
                              }
                            }}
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
              <h3 className="section-title">Offline Data Entry</h3>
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
                <label>Unique ID — Select one</label>
                <div className="uniqueid-options">
                  {['Aadhar Card', 'Voter ID', 'Driving License', 'Passport ID'].map(option => (
                    <label key={option} className="uniqueid-option">
                      <input
                        type="radio"
                        name="offlineUniqueid"
                        value={option}
                        checked={offlineForm.uniqueid === option}
                        onChange={e => setOfflineForm({ ...offlineForm, uniqueid: option, uniqueidNumber: '' })}
                      />
                      {option}
                    </label>
                  ))}
                </div>
                {offlineForm.uniqueid && (
                  <input
                    type="text"
                    placeholder={
                      offlineForm.uniqueid === 'Aadhar Card' ? 'Enter 12 digit Aadhar number' :
                      offlineForm.uniqueid === 'Voter ID' ? 'Enter Voter ID (e.g. ABC1234567)' :
                      offlineForm.uniqueid === 'Driving License' ? 'Enter Driving License (e.g. MH0120150012345)' :
                      'Enter Passport ID (e.g. A1234567)'
                    }
                    value={offlineForm.uniqueidNumber || ''}
                    maxLength={
                      offlineForm.uniqueid === 'Aadhar Card' ? 12 :
                      offlineForm.uniqueid === 'Voter ID' ? 10 :
                      offlineForm.uniqueid === 'Driving License' ? 16 : 8
                    }
                    onChange={e => setOfflineForm({ ...offlineForm, uniqueidNumber: e.target.value.toUpperCase() })}
                    style={{ marginTop: '10px' }}
                  />
                )}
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
                <select value={offlineForm.paymentMode} onChange={e => setOfflineForm({ ...offlineForm, paymentMode: e.target.value, upiTransactionId: '', chequeNumber: '' })}>
                  <option value="">Select Payment Mode</option>
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Cheque</option>
                </select>
                {offlineErrors.paymentMode && <span className="error">{offlineErrors.paymentMode}</span>}
              </div>
              {offlineForm.paymentMode === 'UPI' && (
                <div className="form-group">
                  <label>UPI Transaction ID</label>
                  <input type="text" placeholder="Enter UPI Transaction ID" value={offlineForm.upiTransactionId}
                    onChange={e => setOfflineForm({ ...offlineForm, upiTransactionId: e.target.value.toUpperCase() })} />
                  {offlineErrors.upiTransactionId && <span className="error">{offlineErrors.upiTransactionId}</span>}
                </div>
              )}
              {offlineForm.paymentMode === 'Cheque' && (
                <div className="form-group">
                  <label>Cheque Number</label>
                  <input type="text" placeholder="Enter 6 digit Cheque Number" maxLength={6} value={offlineForm.chequeNumber}
                    onChange={e => setOfflineForm({ ...offlineForm, chequeNumber: e.target.value })} />
                  {offlineErrors.chequeNumber && <span className="error">{offlineErrors.chequeNumber}</span>}
                </div>
              )}
              <button className="admin-btn" onClick={async () => {
                let newErrors = {};
                if (!offlineForm.name) newErrors.name = 'Name is required';
                if (!offlineForm.phone || offlineForm.phone.length !== 10 || isNaN(offlineForm.phone))
                  newErrors.phone = 'Enter valid 10 digit phone';
                if (!offlineForm.address) newErrors.address = 'Address is required';
                if (!offlineForm.pincode || offlineForm.pincode.length !== 6 || isNaN(offlineForm.pincode))
                  newErrors.pincode = 'Enter valid 6 digit pincode';
                if (!offlineForm.uniqueid) {
                  newErrors.uniqueid = 'Please select a valid ID type';
                } else if (!offlineForm.uniqueidNumber) {
                  newErrors.uniqueid = 'Please enter your ID number';
                } else if (offlineForm.uniqueid === 'Aadhar Card' && !/^\d{12}$/.test(offlineForm.uniqueidNumber)) {
                  newErrors.uniqueid = 'Aadhar must be exactly 12 digits';
                } else if (offlineForm.uniqueid === 'Voter ID' && !/^[A-Z]{3}\d{7}$/.test(offlineForm.uniqueidNumber)) {
                  newErrors.uniqueid = 'Voter ID format: 3 letters + 7 numbers (e.g. ABC1234567)';
                } else if (offlineForm.uniqueid === 'Driving License' && !/^[A-Z]{2}\d{11,13}$/.test(offlineForm.uniqueidNumber)) {
                  newErrors.uniqueid = 'Driving License: 2 letters followed by 11-13 numbers';
                } else if (offlineForm.uniqueid === 'Passport ID' && !/^[A-Z]{1}\d{7}$/.test(offlineForm.uniqueidNumber)) {
                  newErrors.uniqueid = 'Passport format: 1 letter + 7 numbers (e.g. A1234567)';
                }
                if (!offlineForm.product) newErrors.product = 'Product name is required';
                if (!offlineForm.amount) newErrors.amount = 'Amount is required';
                if (!offlineForm.paymentMode) newErrors.paymentMode = 'Payment mode is required';
                if (offlineForm.paymentMode === 'UPI' && !offlineForm.upiTransactionId)
                  newErrors.upiTransactionId = 'UPI Transaction ID is required';
                if (offlineForm.paymentMode === 'Cheque' && (!offlineForm.chequeNumber || offlineForm.chequeNumber.length !== 6 || isNaN(offlineForm.chequeNumber)))
                  newErrors.chequeNumber = 'Enter valid 6 digit cheque number';
                setOfflineErrors(newErrors);
                

                if (Object.keys(newErrors).length === 0) {
  try {
    const transactionId = 'ORD' + Math.floor(100000 + Math.random() * 900000);
    await fetch('http://localhost:5000/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: offlineForm.name,
        phone: offlineForm.phone,
        address: offlineForm.address,
        pincode: offlineForm.pincode,
        uniqueidType: offlineForm.uniqueid,
        uniqueidNumber: offlineForm.uniqueidNumber,
        transactionId: transactionId,
        paymentMethod: offlineForm.paymentMode,
        upiTransactionId: offlineForm.upiTransactionId || '',
        chequeNumber: offlineForm.chequeNumber || '',
        totalAmount: Number(offlineForm.amount),
        items: [{ name: offlineForm.product, price: Number(offlineForm.amount), quantity: 1 }],
        status: 'Pending',
        mode: 'Offline',
        enteredBy: JSON.stringify({ name: userName, email: userEmail, time: new Date().toISOString() })
      })
    });
    setOfflineSuccess(true);
    setOfflineForm({ name: '', phone: '', address: '', pincode: '', uniqueid: '', uniqueidNumber: '', product: '', amount: '', paymentMode: '', upiTransactionId: '', chequeNumber: '' });
  } catch (err) {
    console.log('Error saving offline entry:', err);
  }
}
              }}>
                Submit Entry
              </button>
              {offlineSuccess && (
                <div className="popup-overlay">
                  <div className="popup-box">
                    <div style={{ fontSize: '48px', marginBottom: '12px' }}></div>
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
              <h3 className="section-title">System Maintenance & Reports</h3>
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
                Download Report (CSV)
              </button>
            </div>
          )}

          {/* Data Charts */}
          {activePage === 'dataCharts' && (
            <div className="admin-section">
              <h3 className="section-title">Data Graphs & Charts</h3>
              <div style={{ marginTop: '20px' }}>
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#444', marginBottom: '12px' }}>Order Status Bar Chart</p>
                <div className="bar-chart">
                  {['Delivered', 'Shipped', 'Pending'].map((s, i) => {
                    const count = orders.filter(o => o.status === s).length;
                    const colors = ['#34a853', '#ff9900', '#e53935'];
                    return (
                      <div key={s} className="bar-group">
                        <div className="bar-fill" style={{ height: `${orders.length ? (count / orders.length) * 150 : 0}px`, background: colors[i] }}></div>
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