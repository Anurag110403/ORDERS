import React, { useState, useEffect } from 'react';

const UserPanel = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);

  // Form input state
  const [formData, setFormData] = useState({
    pincode: '',
    aadhar: '',
  });

  // Dynamic validation error state
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  // Fetch product list on initial render
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        } else {
          setStatusMessage('Failed to load products from server.');
        }
      } catch (err) {
        setStatusMessage('Network error. Unable to load products.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  const removeFromCart = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + Number(item.price), 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error dynamically when user types
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // Frontend digit validation checks
  const validateInputs = () => {
    const validationErrors = {};
    const pincodeRegex = /^\d{6}$/;
    const aadharRegex = /^\d{12}$/;

    if (!formData.pincode || !pincodeRegex.test(formData.pincode.trim())) {
      validationErrors.pincode = 'Pincode must be exactly 6 digits';
    }

    if (!formData.aadhar || !aadharRegex.test(formData.aadhar.trim())) {
      validationErrors.aadhar = 'Aadhar number must be exactly 12 digits';
    }

    return validationErrors;
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setStatusMessage('');

    if (cart.length === 0) {
      setStatusMessage('Your cart is empty. Add products to proceed.');
      return;
    }

    // Client-side digit count check
    const clientErrors = validateInputs();
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    const payload = {
      amount: calculateTotal(),
      pincode: formData.pincode.trim(),
      aadhar: formData.aadhar.trim(),
    };

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        // Backend validation errors returned
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setStatusMessage(data.message || 'Transaction failed');
        }
      } else {
        setStatusMessage('Transaction completed successfully!');
        setCart([]);
        setFormData({ pincode: '', aadhar: '' });
        setErrors({});
      }
    } catch (err) {
      setStatusMessage('Network error. Unable to process transaction.');
    }
  };

  return (
    <div style={styles.container}>
      <h2>Store Products</h2>

      {statusMessage && (
        <div style={{ ...styles.statusBox, color: statusMessage.includes('successfully') ? 'green' : 'red' }}>
          {statusMessage}
        </div>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div style={styles.productGrid}>
          {products.map((prod) => (
            <div key={prod._id || prod.id} style={styles.card}>
              <h3>{prod.name}</h3>
              <p>{prod.description}</p>
              <p style={styles.price}>₹{prod.price}</p>
              <button style={styles.addBtn} onClick={() => addToCart(prod)}>
                Add to Cart
              </button>
            </div>
          ))}
        </div>
      )}

      <hr style={{ margin: '30px 0' }} />

      <h2>Checkout Cart</h2>
      {cart.length === 0 ? (
        <p style={{ color: '#666' }}>No items added yet.</p>
      ) : (
        <div>
          <ul style={styles.cartList}>
            {cart.map((item, idx) => (
              <li key={idx} style={styles.cartItem}>
                <span>{item.name} - ₹{item.price}</span>
                <button style={styles.removeBtn} onClick={() => removeFromCart(idx)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <h3>Total Amount: ₹{calculateTotal()}</h3>

          <form onSubmit={handleCheckoutSubmit} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label>Pincode (6 digits):</label>
              <input
                type="text"
                name="pincode"
                maxLength="6"
                value={formData.pincode}
                onChange={handleInputChange}
                style={{
                  ...styles.input,
                  borderColor: errors.pincode ? 'red' : '#ccc',
                }}
              />
              {errors.pincode && <span style={styles.errorText}>{errors.pincode}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label>Aadhar Number (12 digits):</label>
              <input
                type="text"
                name="aadhar"
                maxLength="12"
                value={formData.aadhar}
                onChange={handleInputChange}
                style={{
                  ...styles.input,
                  borderColor: errors.aadhar ? 'red' : '#ccc',
                }}
              />
              {errors.aadhar && <span style={styles.errorText}>{errors.aadhar}</span>}
            </div>

            <button type="submit" style={styles.submitBtn}>
              Complete Order
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

// Simple functional layout styles
const styles = {
  container: {
    maxWidth: '900px',
    margin: '20px auto',
    padding: '20px',
    fontFamily: 'Arial, sans-serif',
  },
  statusBox: {
    padding: '10px',
    border: '1px solid',
    borderRadius: '4px',
    marginBottom: '15px',
    fontWeight: 'bold',
  },
  productGrid: {
    display: 'flex',
    gap: '20px',
    flexWrap: 'wrap',
  },
  card: {
    border: '1px solid #ccc',
    borderRadius: '6px',
    padding: '15px',
    width: '220px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  price: {
    fontWeight: 'bold',
    fontSize: '16px',
    color: '#007bff',
  },
  addBtn: {
    width: '100%',
    padding: '8px',
    backgroundColor: '#28a745',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  cartList: {
    listStyleType: 'none',
    padding: 0,
  },
  cartItem: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    borderBottom: '1px solid #eee',
  },
  removeBtn: {
    backgroundColor: '#dc3545',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    padding: '4px 8px',
    cursor: 'pointer',
  },
  form: {
    maxWidth: '400px',
    marginTop: '20px',
  },
  fieldGroup: {
    marginBottom: '15px',
    display: 'flex',
    flexDirection: 'column',
  },
  input: {
    padding: '8px',
    fontSize: '14px',
    marginTop: '5px',
    border: '1px solid',
    borderRadius: '4px',
  },
  errorText: {
    color: 'red',
    fontSize: '12px',
    marginTop: '4px',
  },
  submitBtn: {
    width: '100%',
    padding: '10px',
    backgroundColor: '#007bff',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer',
  },
};

export default UserPanel;