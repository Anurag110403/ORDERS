import React, { useState } from 'react';

function UserPanel({ currentUser, products }) {
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    pincode: '',
    identificationNumber: ''
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  // Handle quantity changes for cart item processing
  const addToCart = (product) => {
    const existing = cart.find(item => item._id === product._id);
    if (existing) {
      setCart(cart.map(item =>
        item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  // Process checkout and submit transaction payload to Express backend
  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrors({});
    setStatusMessage('');

    if (cart.length === 0) {
      setStatusMessage('Your cart is empty.');
      return;
    }

    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser?._id,
          pincode: formData.pincode,
          identificationNumber: formData.identificationNumber,
          items: cart,
          totalAmount: calculateTotal()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setStatusMessage(data.message || 'Transaction failed.');
        }
      } else {
        setStatusMessage('Order completed successfully!');
        setCart([]);
        setFormData({ pincode: '', identificationNumber: '' });
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setStatusMessage('Network error occurred during checkout.');
    }
  };

  return (
    <div className="user-panel" style={{ padding: '16px' }}>
      <h2>Store Front</h2>

      {/* Available Products List */}
      <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
        {products && products.length > 0 ? (
          products.map((product) => (
            <div key={product._id} style={{ border: '1px solid #ccc', padding: '16px', borderRadius: '8px' }}>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <p style={{ fontWeight: 'bold' }}>₹{product.price}</p>
              <p style={{ fontSize: '12px', color: product.stock > 0 ? 'green' : 'red' }}>
                {product.stock > 0 ? `In Stock: ${product.stock}` : 'Out of Stock'}
              </p>
              <button
                disabled={product.stock <= 0}
                onClick={() => addToCart(product)}
                style={{ padding: '8px 12px', cursor: product.stock > 0 ? 'pointer' : 'not-allowed' }}
              >
                Add to Cart
              </button>
            </div>
          ))
        ) : (
          <p>No products available.</p>
        )}
      </div>

      {/* Transaction Checkout Form */}
      <div className="checkout-section" style={{ borderTop: '2px solid #eee', paddingTop: '20px' }}>
        <h3>Checkout & Place Order</h3>

        {cart.length === 0 ? (
          <p>No items in shopping cart.</p>
        ) : (
          <div>
            <ul>
              {cart.map((item) => (
                <li key={item._id}>
                  {item.name} x {item.quantity} - ₹{item.price * item.quantity}
                </li>
              ))}
            </ul>
            <p style={{ fontWeight: 'bold', fontSize: '18px' }}>Total: ₹{calculateTotal()}</p>
          </div>
        )}

        {statusMessage && <p style={{ fontWeight: 'bold', color: statusMessage.includes('successfully') ? 'green' : 'red' }}>{statusMessage}</p>}

        <form onSubmit={handleCheckout} style={{ maxWidth: '400px', marginTop: '16px' }}>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Pincode (6 Digits):</label>
            <input
              type="text"
              value={formData.pincode}
              onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
              style={{ width: '100%', padding: '8px', border: errors.pincode ? '2px solid red' : '1px solid #ccc' }}
            />
            {errors.pincode && <span style={{ color: 'red', fontSize: '12px' }}>{errors.pincode}</span>}
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>Regional Identification (12 Digits):</label>
            <input
              type="text"
              value={formData.identificationNumber}
              onChange={(e) => setFormData({ ...formData, identificationNumber: e.target.value })}
              style={{ width: '100%', padding: '8px', border: errors.identificationNumber ? '2px solid red' : '1px solid #ccc' }}
            />
            {errors.identificationNumber && <span style={{ color: 'red', fontSize: '12px' }}>{errors.identificationNumber}</span>}
          </div>

          <button
            type="submit"
            disabled={cart.length === 0}
            style={{ padding: '10px 20px', background: '#1a73e8', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Complete Order
          </button>
        </form>
      </div>
    </div>
  );
}

export default UserPanel;