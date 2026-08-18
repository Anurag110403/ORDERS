const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../dataStore');

const JWT_SECRET = process.env.JWT_SECRET || 'secret123';
const DEFAULT_ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gmail.com';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASSWORD || '123456';

// Admin Register
router.post('/admin/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email address format.' });
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
    }

    const exists = await store.findAdminByEmail(email);
    if (exists) return res.status(400).json({ message: 'Admin already registered' });

    const hashed = await bcrypt.hash(password, 10);
    await store.createAdmin({ name, phone, email, password: hashed });
    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Default admin fallback via env
    if (email === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASS) {
      const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
      return res.json({ message: 'Login successful', token, name: 'Admin' });
    }

    const admin = await store.findAdminByEmail(email);
    if (!admin) return res.status(400).json({ message: 'Invalid email or password' });

    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ message: 'Invalid email or password' });

    const token = jwt.sign({ email, role: 'admin' }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ message: 'Login successful', token, name: admin.name });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Register
router.post('/user/register', async (req, res) => {
  try {
    const { name, phone, email, password, role, permissions } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Invalid email address format.' });
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      return res.status(400).json({ message: 'Phone number must be exactly 10 digits.' });
    }

    const exists = await store.findUserByEmail(email);
    if (exists) return res.status(400).json({ message: 'User already exists' });

    const hashed = await bcrypt.hash(password, 10);
    await store.createUser({ name, phone, email, password: hashed, role, permissions });
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Permission Update
router.put('/users/:id/permissions', async (req, res) => {
  try {
    const user = await store.updateUserById(req.params.id, { permissions: req.body.permissions });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Permissions updated', permissions: user.permissions });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// User Login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await store.findUserByEmail(email);
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid email or password' });

    if (user.isActive === false) {
      return res.status(403).json({ message: 'Your account has been deactivated. Contact Admin.' });
    }

    await store.updateUserById(user._id || user.id, { isLoggedIn: true, lastLogin: new Date() });

    const token = jwt.sign({ email, role: 'user' }, JWT_SECRET, { expiresIn: '1d' });
    res.json({
      message: 'Login successful',
      token,
      name: user.name,
      permissions: user.permissions,
      role: user.role
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users (sanitized)
router.get('/users', async (req, res) => {
  try {
    const users = await store.getAllUsers();
    const safeUsers = Array.isArray(users)
      ? users.map(u => {
          const raw = u.toObject ? u.toObject() : u;
          const { password, ...safe } = raw;
          return safe;
        })
      : [];
    res.json(safeUsers);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', async (req, res) => {
  try {
    await store.deleteUserById(req.params.id);
    res.json({ message: 'User removed' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Logout
router.post('/user/logout', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required.' });

    const user = await store.findUserByEmail(email);
    if (!user) return res.status(400).json({ message: 'User not found' });

    await store.updateUserByEmail(email, { isLoggedIn: false });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Toggle User Active Status
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await store.findUserById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const updated = await store.updateUserById(req.params.id, { isActive: !user.isActive });
    res.json({ message: 'Updated', isActive: updated.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;