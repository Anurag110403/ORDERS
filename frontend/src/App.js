import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('store');
  const [activeTab, setActiveTab] = useState('all');
  const [activeAdminTab, setActiveAdminTab] = useState('products');

  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [hoveredCard, setHoveredCard] = useState(null);

  const [checkoutForm, setCheckoutForm] = useState({
    name: '',
    phone: '',
    pincode: '',
    identificationNumber: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [lastOrderDetails, setLastOrderDetails] = useState(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: '', category: '' });

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Failed to fetch real-time products:', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    const interval = setInterval(fetchProducts, 5000);
    return () => clearInterval(interval);
  }, []);

  const addToCart = (product, quantity = 1) => {
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item => item._id === product._id ? { ...item, qty: item.qty + quantity } : item));
    } else {
      setCart([...cart, { ...product, qty: quantity }]);
    }
  };

  const updateCartQty = (id, delta) => {
    setCart(cart.map(item => {
      if (item._id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item._id !== id));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + (Number(item.price) * item.qty), 0);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setFormErrors({});

    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: checkoutForm.name,
          phone: checkoutForm.phone,
          pincode: checkoutForm.pincode,
          identificationNumber: checkoutForm.identificationNumber,
          items: cart,
          totalAmount: calculateTotal(),
          paymentMethod
        })
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.errors) {
          setFormErrors(data.errors);
        } else {
          alert(data.message || 'Error executing transaction.');
        }
      } else {
        setLastOrderDetails({
          orderId: data.orderId || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
          total: calculateTotal(),
          phone: checkoutForm.phone
        });
        setCart([]);
        setCurrentView('confirmation');
      }
    } catch (err) {
      console.error('Order submission error:', err);
      alert('Network error during checkout.');
    }
  };

  const handleAddProduct = async () => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct)
      });
      if (res.ok) {
        setShowAddModal(false);
        setNewProduct({ name: '', price: '', stock: '', category: '' });
        fetchProducts();
      }
    } catch (err) {
      console.error('Failed to create new product:', err);
    }
  };

  const filteredProducts = activeTab === 'all' 
    ? products 
    : products.filter(p => (p.category || '').toLowerCase() === activeTab.toLowerCase());

  const totalProductsCount = products.length;
  const inStockCount = products.filter(p => Number(p.stock) > 0).length;
  const outOfStockCount = products.filter(p => Number(p.stock) <= 0).length;

  return (
    <div className="app">
      <div className="header">
        <div className="title" style={{ cursor: 'pointer' }} onClick={() => { setCurrentView('store'); setSelectedProduct(null); }}>
          STORE
        </div>
        <div className="header-right">
          <button 
            className="cart-btn" 
            style={{ background: currentView === 'admin' ? '#333' : '#1a73e8' }}
            onClick={() => setCurrentView(currentView === 'admin' ? 'store' : 'admin')}
          >
            {currentView === 'admin' ? 'Exit Admin' : 'Admin Panel'}
          </button>

          <div className="cart-icon" onClick={() => { setCurrentView('cart'); setSelectedProduct(null); }}>
            🛒 <span className="cart-count">{totalCartCount}</span>
          </div>
        </div>
      </div>

      {currentView === 'store' && !selectedProduct && (
        <>
          <div className="tabs">
            <button className={`tab ${activeTab === 'all' ? 'active' : ''}`} onClick={() => setActiveTab('all')}>ALL</button>
            <button className={`tab ${activeTab === 'electronics' ? 'active' : ''}`} onClick={() => setActiveTab('electronics')}>ELECTRONICS</button>
            <button className={`tab ${activeTab === 'fashion' ? 'active' : ''}`} onClick={() => setActiveTab('fashion')}>FASHION</button>
          </div>

          <div className="product-list">
            {filteredProducts.length === 0 ? (
              <p className="empty-cart">No products available in this section.</p>
            ) : (
              filteredProducts.map((product, idx) => (
                <div
                  key={product._id || idx}
                  className={`product-card ${hoveredCard === (product._id || idx) ? 'hovered' : ''}`}
                  onMouseEnter={() => setHoveredCard(product._id || idx)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onClick={() => setSelectedProduct(product)}
                >
                  <div className="serial">{String(idx + 1).padStart(2, '0')}</div>
                  <div className="product-info">
                    <div className="product-name">{product.name}</div>
                    <div className="product-price">₹{product.price}</div>
                  </div>
                  <div className={`stock ${Number(product.stock) > 0 ? 'in' : 'out'}`}>
                    {Number(product.stock) > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {currentView === 'store' && selectedProduct && (
        <div className="product-detail">
          <button className="back-btn" onClick={() => setSelectedProduct(null)}>← Back to Catalog</button>
          <div className="detail-name">{selectedProduct.name}</div>
          <div className="detail-brand">{selectedProduct.category || 'General'}</div>
          <div className="detail-price">₹{selectedProduct.price}</div>
          <div className="detail-desc">{selectedProduct.description || 'High quality product available for instant checkout.'}</div>

          <button
            className="cart-btn"
            disabled={Number(selectedProduct.stock) <= 0}
            onClick={() => {
              addToCart(selectedProduct, 1);
              alert(`${selectedProduct.name} added to cart!`);
            }}
          >
            {Number(selectedProduct.stock) > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      )}

      {currentView === 'cart' && (
        <div className="cart-page">
          <button className="back-btn" onClick={() => setCurrentView('store')}>← Continue Shopping</button>
          <div className="cart-title">Your Shopping Cart</div>

          {cart.length === 0 ? (
            <div className="empty-cart">Your cart is currently empty.</div>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-info">
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-price">₹{item.price} each</div>
                  </div>

                  <div className="qty-control">
                    <button className="qty-btn" onClick={() => updateCartQty(item._id, -1)}>-</button>
                    <span className="qty-num">{item.qty}</span>
                    <button className="qty-btn" onClick={() => updateCartQty(item._id, 1)}>+</button>
                  </div>

                  <button className="remove-btn" onClick={() => removeFromCart(item._id)}>✕</button>
                </div>
              ))}

              <div className="cart-total">
                <div>Total Amount: <strong>₹{calculateTotal()}</strong></div>
                <button className="checkout-btn" onClick={() => setCurrentView('checkout')}>
                  Proceed to Checkout
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {currentView === 'checkout' && (
        <div className="checkout-page">
          <button className="back-btn" onClick={() => setCurrentView('cart')}>← Back to Cart</button>
          <div className="cart-title">Shipping & Order Payment</div>

          <div className="order-summary">
            <span>Items Total ({cart.length})</span>
            <strong>₹{calculateTotal()}</strong>
          </div>

          <form onSubmit={handlePlaceOrder}>
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                required
                value={checkoutForm.name}
                onChange={e => setCheckoutForm({ ...checkoutForm, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                required
                value={checkoutForm.phone}
                onChange={e => setCheckoutForm({ ...checkoutForm, phone: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Pincode (6 Digits)</label>
              <input
                type="text"
                value={checkoutForm.pincode}
                onChange={e => setCheckoutForm({ ...checkoutForm, pincode: e.target.value })}
              />
              {formErrors.pincode && <span className="error">{formErrors.pincode}</span>}
            </div>

            <div className="form-group">
              <label>Regional Identification Number (12 Digits)</label>
              <input
                type="text"
                value={checkoutForm.identificationNumber}
                onChange={e => setCheckoutForm({ ...checkoutForm, identificationNumber: e.target.value })}
              />
              {formErrors.identificationNumber && <span className="error">{formErrors.identificationNumber}</span>}
            </div>

            <div className="form-group">
              <label>Payment Selection</label>
              <div className="payment-options">
                <div 
                  className={`payment-card ${paymentMethod === 'upi' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('upi')}
                >
                  <div className="pay-icon">📱</div>
                  <div>
                    <div className="pay-title">UPI Payment</div>
                    <div className="pay-sub">Google Pay, PhonePe, Paytm</div>
                  </div>
                </div>

                <div 
                  className={`payment-card ${paymentMethod === 'cod' ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod('cod')}
                >
                  <div className="pay-icon">💵</div>
                  <div>
                    <div className="pay-title">Cash on Delivery</div>
                    <div className="pay-sub">Pay cash upon delivery</div>
                  </div>
                </div>
              </div>
            </div>

            {paymentMethod === 'upi' && (
              <div className="pay-input-section">
                <div className="pay-label">Enter UPI ID</div>
                <input
                  type="text"
                  className="pay-input"
                  placeholder="username@upi"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                />
              </div>
            )}

            <button type="submit" className="place-order-btn">
              Place Order (₹{calculateTotal()})
            </button>
          </form>
        </div>
      )}

      {currentView === 'confirmation' && lastOrderDetails && (
        <div className="confirmation-page">
          <div className="confirm-icon">🎉</div>
          <div className="confirm-title">Order Confirmed!</div>
          <div className="confirm-sub">Your order has been logged and is being processed.</div>

          <div className="confirm-card">
            <div className="confirm-row">
              <span>Order ID</span>
              <strong>{lastOrderDetails.orderId}</strong>
            </div>
            <div className="confirm-row">
              <span>Total Paid</span>
              <strong>₹{lastOrderDetails.total}</strong>
            </div>
          </div>

          <div className="sms-box">
            ✓ Order confirmation SMS sent to +91 {lastOrderDetails.phone}
          </div>

          <button className="cart-btn" onClick={() => setCurrentView('store')}>
            Return to Store
          </button>
        </div>
      )}

      {currentView === 'admin' && (
        <div className="cart-page">
          <div className="dashboard-nav">
            <button 
              className={`dashboard-nav-btn ${activeAdminTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveAdminTab('products')}
            >
              Products Management
            </button>
          </div>

          <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
            <div style={{ flex: 1, padding: '16px', background: '#fff', border: '1px solid #e0e0e0', borderRadius: '10px' }}>
              <div style={{ fontSize: '12px', color: '#888', fontWeight: 'bold' }}>TOTAL PRODUCTS</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', marginTop: '4px' }}>{totalProductsCount}</div>
            </div>
            <div style={{ flex: 1, padding: '16px', background: '#e6f4ea', border: '1px solid #ceead6', borderRadius: '10px' }}>
              <div style={{ fontSize: '12px', color: '#2d7a3a', fontWeight: 'bold' }}>IN STOCK</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#2d7a3a', marginTop: '4px' }}>{inStockCount}</div>
            </div>
            <div style={{ flex: 1, padding: '16px', background: '#fdecea', border: '1px solid #fad2cf', borderRadius: '10px' }}>
              <div style={{ fontSize: '12px', color: '#c0392b', fontWeight: 'bold' }}>OUT OF STOCK</div>
              <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#c0392b', marginTop: '4px' }}>{outOfStockCount}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div className="cart-title" style={{ margin: 0 }}>Inventory Catalog</div>
            <button className="cart-btn" onClick={() => setShowAddModal(true)}>+ Add Product</button>
          </div>

          <div className="product-list">
            {products.map((p, idx) => (
              <div key={p._id || idx} className="product-card" style={{ cursor: 'default' }}>
                <div className="serial">{idx + 1}</div>
                <div className="product-info">
                  <div className="product-name">{p.name}</div>
                  <div className="product-price">₹{p.price}</div>
                </div>
                <div className={`stock ${Number(p.stock) > 0 ? 'in' : 'out'}`}>
                  Stock: {p.stock}
                </div>
              </div>
            ))}
          </div>

          {showAddModal && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="checkout-page" style={{ width: '400px' }}>
                <div className="cart-title">Add New Product</div>
                <div className="form-group">
                  <label>Product Name</label>
                  <input type="text" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input type="text" value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input type="number" value={newProduct.price} onChange={e => setNewProduct({ ...newProduct, price: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Stock Quantity</label>
                  <input type="number" value={newProduct.stock} onChange={e => setNewProduct({ ...newProduct, stock: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button className="cart-btn" onClick={handleAddProduct}>Save Product</button>
                  <button className="back-btn" style={{ margin: 0 }} onClick={() => setShowAddModal(false)}>Cancel</button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;