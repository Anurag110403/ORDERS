import React, { useState } from 'react';

function AdminPanel({ 
  activeDashboardTab, 
  companyUsers, 
  setCompanyUsers, 
  products, 
  setProducts, 
  permissionList 
}) {
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });
  const [productErrors, setProductErrors] = useState({});

  const [editProduct, setEditProduct] = useState(null);
  const [editProductForm, setEditProductForm] = useState({ name: '', description: '', price: '', stock: '', category: '' });

  const [editPermUser, setEditPermUser] = useState(null);
  const [editPerms, setEditPerms] = useState({});

  // Dynamic Real-Time Calculations straight from live products state
  const totalProducts = products ? products.length : 0;
  const inStockCount = products ? products.filter(p => Number(p.stock) > 0).length : 0;
  const outOfStockCount = products ? products.filter(p => Number(p.stock) <= 0).length : 0;

  return (
    <div className="admin-panel">
      <div className="admin-content">
        {/* Products Management Tab */}
        {activeDashboardTab === 'products' && (
          <div className="admin-section">
            
            {/* Real-Time Metrics Cards Header */}
            <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
              <div style={{ flex: 1, padding: '16px', borderRadius: '12px', background: '#f8f9fa', border: '1px solid #e0e0e0', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#666', fontWeight: '500' }}>Total Products</p>
                <h2 style={{ margin: '8px 0 0', fontSize: '28px', color: '#202124' }}>{totalProducts}</h2>
              </div>

              <div style={{ flex: 1, padding: '16px', borderRadius: '12px', background: '#e6f4ea', border: '1px solid #ceead6', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#137333', fontWeight: '500' }}>In Stock</p>
                <h2 style={{ margin: '8px 0 0', fontSize: '28px', color: '#137333' }}>{inStockCount}</h2>
              </div>

              <div style={{ flex: 1, padding: '16px', borderRadius: '12px', background: '#fce8e6', border: '1px solid #fad2cf', textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: '13px', color: '#c5221f', fontWeight: '500' }}>Out of Stock</p>
                <h2 style={{ margin: '8px 0 0', fontSize: '28px', color: '#c5221f' }}>{outOfStockCount}</h2>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 className="section-title">Product Inventory</h3>
              <button className="admin-btn" onClick={() => setShowAddProduct(true)}>
                + Add Product
              </button>
            </div>

            {products.length === 0 ? (
              <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No products found in inventory.</p>
            ) : (
              <div className="log-table-wrapper">
                <table className="log-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => (
                      <tr key={p._id || i}>
                        <td>{i + 1}</td>
                        <td>{p.name}</td>
                        <td>{p.category || 'N/A'}</td>
                        <td>₹{p.price}</td>
                        <td>{p.stock}</td>
                        <td>
                          <button
                            onClick={() => {
                              setEditProduct(p);
                              setEditProductForm({ name: p.name, category: p.category, description: p.description, price: p.price, stock: p.stock });
                            }}
                            style={{ fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px', border: 'none', background: '#e8f0fe', color: '#1a73e8', cursor: 'pointer', marginRight: '8px' }}
                          >
                            Edit
                          </button>
                          <button
                            onClick={async () => {
                              if (window.confirm(`Are you sure you want to delete ${p.name}?`)) {
                                await fetch(`/api/products/${p._id}`, { method: 'DELETE' });
                                setProducts(products.filter(item => item._id !== p._id));
                              }
                            }}
                            style={{ fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px', border: 'none', background: '#fdecea', color: '#c0392b', cursor: 'pointer' }}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Add Product Modal */}
            {showAddProduct && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <h3 className="popup-title">Add New Product</h3>
                  <div className="form-group">
                    <label>Product Name</label>
                    <input type="text" placeholder="Enter product name" value={productForm.name}
                      onChange={e => setProductForm({ ...productForm, name: e.target.value })} />
                    {productErrors.name && <span className="error">{productErrors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <input type="text" placeholder="Enter category" value={productForm.category}
                      onChange={e => setProductForm({ ...productForm, category: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" placeholder="Enter description" value={productForm.description}
                      onChange={e => setProductForm({ ...productForm, description: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input type="number" placeholder="Enter price" value={productForm.price}
                      onChange={e => setProductForm({ ...productForm, price: e.target.value })} />
                    {productErrors.price && <span className="error">{productErrors.price}</span>}
                  </div>
                  <div className="form-group">
                    <label>Stock Quantity</label>
                    <input type="number" placeholder="Enter stock quantity" value={productForm.stock}
                      onChange={e => setProductForm({ ...productForm, stock: e.target.value })} />
                    {productErrors.stock && <span className="error">{productErrors.stock}</span>}
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button className="admin-btn" onClick={async () => {
                      let errors = {};
                      if (!productForm.name) errors.name = 'Product name is required';
                      if (!productForm.price || isNaN(productForm.price)) errors.price = 'Valid price is required';
                      if (!productForm.stock || isNaN(productForm.stock)) errors.stock = 'Valid stock is required';
                      setProductErrors(errors);

                      if (Object.keys(errors).length === 0) {
                        try {
                          const res = await fetch('/api/products', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(productForm)
                          });
                          const data = await res.json();
                          if (res.ok) {
                            setProducts([...products, data]);
                            setShowAddProduct(false);
                            setProductForm({ name: '', description: '', price: '', stock: '', category: '' });
                          }
                        } catch (err) {
                          console.error(err);
                        }
                      }
                    }}>
                      Add Product
                    </button>
                    <button className="admin-btn" style={{ background: '#757575' }} onClick={() => setShowAddProduct(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Edit Product Modal */}
            {editProduct && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <h3 className="popup-title">Edit Product</h3>
                  <div className="form-group">
                    <label>Product Name</label>
                    <input type="text" value={editProductForm.name}
                      onChange={e => setEditProductForm({ ...editProductForm, name: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Category</label>
                    <input type="text" value={editProductForm.category}
                      onChange={e => setEditProductForm({ ...editProductForm, category: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <input type="text" value={editProductForm.description}
                      onChange={e => setEditProductForm({ ...editProductForm, description: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Price (₹)</label>
                    <input type="number" value={editProductForm.price}
                      onChange={e => setEditProductForm({ ...editProductForm, price: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Stock Quantity</label>
                    <input type="number" value={editProductForm.stock}
                      onChange={e => setEditProductForm({ ...editProductForm, stock: e.target.value })} />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button className="admin-btn" onClick={async () => {
                      try {
                        const res = await fetch(`/api/products/${editProduct._id}`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(editProductForm)
                        });
                        const updated = await res.json();
                        if (res.ok) {
                          setProducts(products.map(p => p._id === editProduct._id ? updated : p));
                          setEditProduct(null);
                        }
                      } catch (err) {
                        console.error(err);
                      }
                    }}>
                      Update Product
                    </button>
                    <button className="admin-btn" style={{ background: '#757575' }} onClick={() => setEditProduct(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Company Users Tab */}
        {activeDashboardTab === 'users' && (
          <div className="admin-section">
            <h3 className="section-title">Company Users</h3>
            {companyUsers.length === 0 ? (
              <p style={{ color: '#888', fontSize: '14px', padding: '20px 0' }}>No registered company users found.</p>
            ) : (
              <div className="log-table-wrapper">
                <table className="log-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {companyUsers.map((u, i) => (
                      <tr key={u._id || i}>
                        <td>{i + 1}</td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td>{u.role}</td>
                        <td>
                          <button
                            onClick={() => { setEditPermUser(u); setEditPerms(u.permissions || {}); }}
                            style={{ fontSize: '12px', fontWeight: '600', padding: '5px 14px', borderRadius: '8px', border: 'none', background: '#e8f0fe', color: '#1a73e8', cursor: 'pointer' }}
                          >
                            Edit Permissions
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Edit Permissions Modal */}
            {editPermUser && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <h3 className="popup-title">Permissions for {editPermUser.name}</h3>
                  <div className="permissions-section" style={{ marginTop: '16px' }}>
                    {(permissionList || []).map(p => (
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
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                    <button className="admin-btn" onClick={async () => {
                      try {
                        const res = await fetch(`/api/auth/users/${editPermUser._id}/permissions`, {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ permissions: editPerms })
                        });
                        if (res.ok) {
                          setCompanyUsers(companyUsers.map(u => u._id === editPermUser._id ? { ...u, permissions: editPerms } : u));
                          setEditPermUser(null);
                        }
                      } catch (err) {
                        console.error(err);
                      }
                    }}>
                      Save Changes
                    </button>
                    <button className="admin-btn" style={{ background: '#757575' }} onClick={() => setEditPermUser(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;