import React, { useState } from 'react';
import './App.css';

const products = [
  { id: 1, name: 'Wireless Headphones', price: 1299, brand: 'Sony', rating: 4.5, stock: 'In Stock', description: 'Premium sound quality with noise cancellation.' },
  { id: 2, name: 'Mechanical Keyboard', price: 2499, brand: 'Logitech', rating: 4.3, stock: 'In Stock', description: 'RGB backlit keys with tactile feedback.' },
  { id: 3, name: 'USB-C Hub', price: 899, brand: 'Anker', rating: 4.1, stock: 'In Stock', description: '7-in-1 hub with HDMI, USB 3.0 and PD charging.' },
  { id: 4, name: 'Webcam HD', price: 1799, brand: 'Logitech', rating: 4.4, stock: 'Out of Stock', description: '1080p full HD with auto light correction.' },
  { id: 5, name: 'Mouse Pad XL', price: 399, brand: 'Corsair', rating: 4.2, stock: 'In Stock', description: 'Extra large surface with anti-slip base.' },
];

function App() {
  const [activeTab, setActiveTab] = useState('');
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);
  const [hovered, setHovered] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderId, setOrderId] = useState('');
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name: '', address: '', pincode: '', phone: '', uniqueid: '' });
  const [showMenu, setShowMenu] = useState(false);
  const [showAdminSubMenu, setShowAdminSubMenu] = useState(false);
  const [showAdminRegister, setShowAdminRegister] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminForm, setAdminForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [adminErrors, setAdminErrors] = useState({});
  const [adminRegistered, setAdminRegistered] = useState(false);
  const [adminData, setAdminData] = useState(null);

  const addToCart = (product) => {
    const exists = cart.find(item => item.id === product.id);
    if (!exists) {
      setCart([...cart, { ...product, quantity: 1 }]);
      alert(`${product.name} added to cart!`);
    } else {
      alert(`${product.name} is already in cart!`);
    }
  };

  const increaseQty = (id) => {
    setCart(cart.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item));
  };

  const decreaseQty = (id) => {
    setCart(cart.map(item => item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="app">
      <div className="header">
        <h1 className="title">ORDERS</h1>
        <div className="header-right">
          <div className="cart-icon" onClick={() => { setShowCart(true); setShowCheckout(false); setShowPayment(false); setShowConfirmation(false); setSelected(null); setActiveTab(''); setShowAdminRegister(false); setShowAdminLogin(false); }}>
            🛒 <span className="cart-count">{cart.length}</span>
          </div>
          <div className="dots-menu">
            <button className="dots-btn" onClick={() => { setShowMenu(!showMenu); setShowAdminSubMenu(false); }}>⋮</button>
            {showMenu && (
              <div className="dropdown">
                <div className="dropdown-item" onClick={() => setShowAdminSubMenu(!showAdminSubMenu)}>
                  👤 Admin
                  <span style={{ fontSize: '11px', color: '#aaa', marginLeft: '6px' }}>▶</span>
                </div>
                {showAdminSubMenu && (
                  <>
                    <div className="dropdown-item submenu-item" onClick={() => { setShowMenu(false); setShowAdminSubMenu(false); setShowAdminRegister(true); setShowAdminLogin(false); setActiveTab(''); setShowCart(false); setShowCheckout(false); setShowPayment(false); setShowConfirmation(false); setSelected(null); }}>
                      📝 Admin Register
                    </div>
                    <div className="dropdown-item submenu-item" onClick={() => { setShowMenu(false); setShowAdminSubMenu(false); setShowAdminLogin(true); setShowAdminRegister(false); setActiveTab(''); setShowCart(false); setShowCheckout(false); setShowPayment(false); setShowConfirmation(false); setSelected(null); }}>
                      🔑 Admin Login
                    </div>
                  </>
                )}
                <div className="dropdown-divider"></div>
                <div className="dropdown-item" onClick={() => { setShowMenu(false); window.open('/user-login', '_blank'); }}>
  👤 User
</div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="tabs">
        <button
          className={activeTab === 'products' ? 'tab active' : 'tab'}
          onClick={() => { setActiveTab('products'); setSelected(null); setShowCart(false); setShowCheckout(false); setShowPayment(false); setShowConfirmation(false); setShowAdminRegister(false); setShowAdminLogin(false); }}
        >
          PRODUCTS
        </button>
      </div>

      <div className="content">

        {/* Product List */}
        {activeTab === 'products' && !selected && !showCart && !showCheckout && !showPayment && !showConfirmation && !showAdminRegister && !showAdminLogin && (
          <div className="product-list">
            {products.map((product) => (
              <div
                key={product.id}
                className={hovered === product.id ? 'product-card hovered' : 'product-card'}
                onMouseEnter={() => setHovered(product.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(product)}
              >
                <span className="serial">{product.id}</span>
                <div className="product-info">
                  <p className="product-name">{product.name}</p>
                  <p className="product-price">₹{product.price}</p>
                </div>
                <span className={product.stock === 'In Stock' ? 'stock in' : 'stock out'}>
                  {product.stock}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Product Detail */}
        {selected && !showCart && !showCheckout && !showPayment && !showConfirmation && !showAdminRegister && !showAdminLogin && (
          <div className="product-detail">
            <button className="back-btn" onClick={() => setSelected(null)}>← Back</button>
            <h2 className="detail-name">{selected.name}</h2>
            <p className="detail-brand">Brand: <strong>{selected.brand}</strong></p>
            <p className="detail-price">₹{selected.price}</p>
            <p className="detail-rating">⭐ {selected.rating} / 5</p>
            <p className="detail-stock" style={{ color: selected.stock === 'In Stock' ? 'green' : 'red' }}>
              {selected.stock}
            </p>
            <p className="detail-desc">{selected.description}</p>
            {cart.find(item => item.id === selected.id) ? (
              <div className="qty-control">
                <button className="qty-btn" onClick={() => decreaseQty(selected.id)}>−</button>
                <span className="qty-num">{cart.find(item => item.id === selected.id).quantity}</span>
                <button className="qty-btn" onClick={() => increaseQty(selected.id)}>+</button>
              </div>
            ) : (
              <button className="cart-btn" onClick={() => addToCart(selected)} disabled={selected.stock === 'Out of Stock'}>
                Add to Cart 🛒
              </button>
            )}
          </div>
        )}

        {/* Cart Page */}
        {showCart && !showCheckout && !showPayment && !showConfirmation && (
          <div className="cart-page">
            <h2 className="cart-title">Your Cart</h2>
            {cart.length === 0 ? (
              <p className="empty-cart">Your cart is empty!</p>
            ) : (
              <>
                {cart.map(item => (
                  <div key={item.id} className="cart-item">
                    <div className="cart-item-info">
                      <p className="cart-item-name">{item.name}</p>
                      <p className="cart-item-price">₹{item.price} x {item.quantity} = <strong>₹{item.price * item.quantity}</strong></p>
                    </div>
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => decreaseQty(item.id)}>−</button>
                      <span className="qty-num">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => increaseQty(item.id)}>+</button>
                    </div>
                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>🗑</button>
                  </div>
                ))}
                <div className="cart-total">
                  <p>Total Items: <strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong></p>
                  <p>Total Amount: <strong>₹{totalPrice}</strong></p>
                  <button className="checkout-btn" onClick={() => { setShowCheckout(true); setShowCart(false); }}>
                    Buy Now ✅
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Checkout Page */}
        {showCheckout && !showPayment && !showConfirmation && (
          <div className="checkout-page">
            <button className="back-btn" onClick={() => { setShowCheckout(false); setShowCart(true); }}>← Back to Cart</button>
            <h2 className="cart-title">Enter Your Details</h2>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Enter your full name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} />
              {errors.name && <span className="error">{errors.name}</span>}
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" placeholder="Enter 10 digit phone number" value={form.phone} maxLength={10}
                onChange={e => setForm({ ...form, phone: e.target.value })} />
              {errors.phone && <span className="error">{errors.phone}</span>}
            </div>
            <div className="form-group">
              <label>Delivery Address</label>
              <textarea placeholder="Enter your full address" value={form.address}
                onChange={e => setForm({ ...form, address: e.target.value })} rows={3} />
              {errors.address && <span className="error">{errors.address}</span>}
            </div>
            <div className="form-group">
              <label>Pincode</label>
              <input type="text" placeholder="Enter 6 digit pincode" value={form.pincode} maxLength={6}
                onChange={e => setForm({ ...form, pincode: e.target.value })} />
              {errors.pincode && <span className="error">{errors.pincode}</span>}
            </div>
            <div className="form-group">
              <label>Unique ID (Aadhar / PAN)</label>
              <input type="text" placeholder="12 digit Aadhar or 10 char PAN" value={form.uniqueid} maxLength={12}
                onChange={e => setForm({ ...form, uniqueid: e.target.value })} />
              {errors.uniqueid && <span className="error">{errors.uniqueid}</span>}
            </div>
            <div className="order-summary">
              <p>Total Items: <strong>{cart.reduce((sum, item) => sum + item.quantity, 0)}</strong></p>
              <p>Total Amount: <strong>₹{totalPrice}</strong></p>
            </div>
            <button className="place-order-btn"
              onClick={() => {
                let newErrors = {};
                if (!form.name) newErrors.name = 'Name is required';
                if (!form.phone || form.phone.length !== 10 || isNaN(form.phone))
                  newErrors.phone = 'Enter valid 10 digit phone number';
                if (!form.address) newErrors.address = 'Address is required';
                if (!form.pincode || form.pincode.length !== 6 || isNaN(form.pincode))
                  newErrors.pincode = 'Enter valid 6 digit pincode';
                if (!form.uniqueid) {
                  newErrors.uniqueid = 'Aadhar or PAN is required';
                } else if (form.uniqueid.length === 12 && !isNaN(form.uniqueid)) {
                } else if (form.uniqueid.length === 10 && /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.uniqueid.toUpperCase())) {
                } else {
                  newErrors.uniqueid = 'Enter valid 12 digit Aadhar or 10 character PAN';
                }
                setErrors(newErrors);
                if (Object.keys(newErrors).length === 0) {
                  setShowCheckout(false);
                  setShowPayment(true);
                }
              }}
            >
              Continue to Payment 💳
            </button>
          </div>
        )}

        {/* Payment Page */}
        {showPayment && !showConfirmation && (
          <div className="checkout-page">
            <button className="back-btn" onClick={() => { setShowPayment(false); setShowCheckout(true); }}>← Back</button>
            <h2 className="cart-title">Choose Payment Method</h2>
            <div className="payment-options">
              <div className={paymentMethod === 'upi' ? 'payment-card selected' : 'payment-card'} onClick={() => setPaymentMethod('upi')}>
                <span className="pay-icon">📱</span>
                <div><p className="pay-title">UPI</p><p className="pay-sub">Google Pay, PhonePe, Paytm</p></div>
              </div>
              <div className={paymentMethod === 'netbanking' ? 'payment-card selected' : 'payment-card'} onClick={() => setPaymentMethod('netbanking')}>
                <span className="pay-icon">🏦</span>
                <div><p className="pay-title">Net Banking</p><p className="pay-sub">All major banks supported</p></div>
              </div>
              <div className={paymentMethod === 'card' ? 'payment-card selected' : 'payment-card'} onClick={() => setPaymentMethod('card')}>
                <span className="pay-icon">💳</span>
                <div><p className="pay-title">Credit / Debit Card</p><p className="pay-sub">Visa, Mastercard, Rupay</p></div>
              </div>
              <div className={paymentMethod === 'razorpay' ? 'payment-card selected' : 'payment-card'} onClick={() => setPaymentMethod('razorpay')}>
                <span className="pay-icon">⚡</span>
                <div><p className="pay-title">Razorpay</p><p className="pay-sub">Fast & secure payments</p></div>
              </div>
              <div className={paymentMethod === 'cod' ? 'payment-card selected' : 'payment-card'} onClick={() => setPaymentMethod('cod')}>
                <span className="pay-icon">💵</span>
                <div><p className="pay-title">Cash on Delivery</p><p className="pay-sub">Pay when you receive</p></div>
              </div>
            </div>
            {paymentMethod === 'upi' && (
              <div className="pay-input-section">
                <p className="pay-label">Enter UPI ID</p>
                <input type="text" placeholder="example@upi" className="pay-input" />
                <div className="upi-apps">
                  <div className="upi-app">GPay</div>
                  <div className="upi-app">PhonePe</div>
                  <div className="upi-app">Paytm</div>
                </div>
              </div>
            )}
            {paymentMethod === 'netbanking' && (
              <div className="pay-input-section">
                <p className="pay-label">Select Your Bank</p>
                <select className="pay-input">
                  <option>State Bank of India</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                  <option>Axis Bank</option>
                  <option>Kotak Bank</option>
                  <option>Punjab National Bank</option>
                </select>
              </div>
            )}
            {paymentMethod === 'card' && (
              <div className="pay-input-section">
                <p className="pay-label">Card Details</p>
                <input type="text" placeholder="Card Number" className="pay-input" maxLength={16} />
                <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
                  <input type="text" placeholder="MM/YY" className="pay-input" style={{ flex: 1 }} />
                  <input type="text" placeholder="CVV" className="pay-input" style={{ flex: 1 }} maxLength={3} />
                </div>
                <input type="text" placeholder="Name on Card" className="pay-input" style={{ marginTop: '10px' }} />
              </div>
            )}
            {paymentMethod === 'razorpay' && (
              <div className="pay-input-section">
                <p className="pay-label">You will be redirected to Razorpay secure gateway</p>
                <div className="razorpay-box">⚡ Razorpay — Safe & Encrypted Payment</div>
              </div>
            )}
            {paymentMethod === 'cod' && (
              <div className="pay-input-section">
                <p className="pay-label">Pay ₹{totalPrice} at the time of delivery</p>
                <div className="razorpay-box">💵 Cash on Delivery Selected</div>
              </div>
            )}
            <div className="order-summary" style={{ marginTop: '20px' }}>
              <p>Total Amount</p>
              <p><strong>₹{totalPrice}</strong></p>
            </div>
            <button className="place-order-btn" style={{ marginTop: '16px' }}
              onClick={async () => {
  if (!paymentMethod) {
    alert('Please select a payment method!');
  } else {
    const id = 'ORD' + Math.floor(100000 + Math.random() * 900000);
    try {
      await fetch('https://orders-zic7onrender.com/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          address: form.address,
          pincode: form.pincode,
          uniqueid: form.uniqueid,
          transactionId: id,
          paymentMethod: paymentMethod,
          totalAmount: totalPrice,
          items: cart,
          status: 'Pending',
          location: 'Online'
        })
      });
      console.log('Order saved to database!');
    } catch (err) {
      console.log('Could not save order:', err);
    }
    setOrderId(id);
    setShowPayment(false);
    setShowConfirmation(true);
  }
}}
            >
              Pay ₹{totalPrice} 🚀
            </button>
          </div>
        )}

        {/* Order Confirmation Page */}
        {showConfirmation && (
          <div className="confirmation-page">
            <div className="confirm-icon">✅</div>
            <h2 className="confirm-title">Order Confirmed!</h2>
            <p className="confirm-sub">Thank you, <strong>{form.name}</strong>! Your order has been placed successfully.</p>
            <div className="confirm-card">
              <div className="confirm-row"><span>Order ID</span><strong>{orderId}</strong></div>
              <div className="confirm-row"><span>Name</span><strong>{form.name}</strong></div>
              <div className="confirm-row"><span>Phone</span><strong>{form.phone}</strong></div>
              <div className="confirm-row"><span>Address</span><strong>{form.address}</strong></div>
              <div className="confirm-row"><span>Pincode</span><strong>{form.pincode}</strong></div>
              <div className="confirm-row"><span>Payment</span><strong>{paymentMethod.toUpperCase()}</strong></div>
              <div className="confirm-row"><span>Total Paid</span><strong style={{ color: '#1a73e8' }}>₹{totalPrice}</strong></div>
            </div>
            <div className="sms-box">
              📱 SMS confirmation will be sent to <strong>{form.phone}</strong>
            </div>
            <button className="place-order-btn" onClick={() => {
              setShowConfirmation(false);
              setCart([]);
              setForm({ name: '', address: '', pincode: '', phone: '', uniqueid: '' });
              setPaymentMethod('');
              setOrderId('');
              setActiveTab('');
            }}>
              Back to Home 🏠
            </button>
          </div>
        )}

        {/* Admin Register Page */}
        {showAdminRegister && !showAdminLogin && (
          <div className="checkout-page">
            <h2 className="cart-title">👤 Admin Registration</h2>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>Register as the head of the company</p>
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" placeholder="Enter your full name" value={adminForm.name}
                onChange={e => setAdminForm({ ...adminForm, name: e.target.value })} />
              {adminErrors.name && <span className="error">{adminErrors.name}</span>}
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" placeholder="Enter 10 digit phone number" value={adminForm.phone} maxLength={10}
                onChange={e => setAdminForm({ ...adminForm, phone: e.target.value })} />
              {adminErrors.phone && <span className="error">{adminErrors.phone}</span>}
            </div>
            <div className="form-group">
              <label>Email ID</label>
              <input type="email" placeholder="Enter your email" value={adminForm.email}
                onChange={e => setAdminForm({ ...adminForm, email: e.target.value })} />
              {adminErrors.email && <span className="error">{adminErrors.email}</span>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Create a password" value={adminForm.password}
                onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} />
              {adminErrors.password && <span className="error">{adminErrors.password}</span>}
            </div>
            <button className="place-order-btn" onClick={async () => {
              let newErrors = {};
              if (!adminForm.name) newErrors.name = 'Name is required';
              if (!adminForm.phone || adminForm.phone.length !== 10 || isNaN(adminForm.phone))
                newErrors.phone = 'Enter valid 10 digit phone number';
              if (!adminForm.email || !/\S+@\S+\.\S+/.test(adminForm.email))
                newErrors.email = 'Enter valid email address';
              if (!adminForm.password || adminForm.password.length < 6)
                newErrors.password = 'Password must be at least 6 characters';
              setAdminErrors(newErrors);
              if (Object.keys(newErrors).length === 0) {
                try {
                  const res = await fetch('https://orders-zic7onrender.com/api/auth/admin/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(adminForm)
                  });
                  const data = await res.json();
                  if (res.ok) {
                    setAdminData(adminForm);
                    setAdminRegistered(true);
                  } else {
                    setAdminErrors({ email: data.message });
                  }
                } catch (err) {
                  setAdminErrors({ email: 'Server error. Make sure backend is running.' });
                }
              }
            }}>
              Register 👤
            </button>

            {adminRegistered && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                  <h3 className="popup-title">Registration Successful!</h3>
                  <p className="popup-sub">Welcome, <strong>{adminData.name}</strong>! You are now registered as Admin.</p>
                  <button className="place-order-btn" style={{ marginTop: '16px' }} onClick={() => {
                    setAdminRegistered(false);
                    setShowAdminRegister(false);
                    setShowAdminLogin(true);
                    setAdminForm({ ...adminForm, password: '' });
                  }}>
                    Proceed to Login →
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Admin Login Page */}
        {showAdminLogin && (
          <div className="checkout-page">
            <h2 className="cart-title">👤 Admin Login</h2>
            <p style={{ fontSize: '13px', color: '#888', marginBottom: '20px' }}>Enter your credentials to continue</p>
            <div className="form-group">
              <label>Email ID</label>
              <input type="email" placeholder="Enter your email" value={adminForm.email}
                onChange={e => setAdminForm({ ...adminForm, email: e.target.value })} />
              {adminErrors.loginEmail && <span className="error">{adminErrors.loginEmail}</span>}
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" placeholder="Enter your password" value={adminForm.password}
                onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} />
              {adminErrors.loginPassword && <span className="error">{adminErrors.loginPassword}</span>}
            </div>
            <button className="place-order-btn" onClick={async () => {
              let newErrors = {};
              if (!adminForm.email) newErrors.loginEmail = 'Email is required';
              if (!adminForm.password) newErrors.loginPassword = 'Password is required';
              setAdminErrors(newErrors);
              if (Object.keys(newErrors).length === 0) {
                try {
                  const res = await fetch('https://orders-zic7onrender.com/api/auth/admin/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: adminForm.email, password: adminForm.password })
                  });
                  const data = await res.json();
                  if (res.ok) {
                    localStorage.setItem('adminToken', data.token);
                    localStorage.setItem('adminName', data.name);
                    window.open('/admin-dashboard', '_blank');
                  } else {
                    setAdminErrors({ loginEmail: data.message });
                  }
                } catch (err) {
                  setAdminErrors({ loginEmail: 'Server error. Make sure backend is running.' });
                }
              }
            }}>
              Login →
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;