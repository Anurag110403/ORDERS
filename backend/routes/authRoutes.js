const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');

// Admin Register
router.post('/admin/register', async (req, res) => {
  try {
    const { name, phone, email, password } = req.body;
    const exists = await Admin.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Admin already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const admin = new Admin({ name, phone, email, password: hashed });
    await admin.save();
    res.json({ message: 'Admin registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });
    if (!admin) return res.status(400).json({ message: 'Invalid email or password' });
    const match = await bcrypt.compare(password, admin.password);
    if (!match) return res.status(400).json({ message: 'Invalid email or password' });
    const token = jwt.sign({ email, role: 'admin' }, 'secret123', { expiresIn: '1d' });
    res.json({ message: 'Login successful', token, name: admin.name });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Register
router.post('/user/register', async (req, res) => {
  try {
    const { name, phone, email, password, role, permissions } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'User already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, phone, email, password: hashed, role, permissions });
    await user.save();
    res.json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// User Login
router.post('/user/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid email or password' });
    user.isLoggedIn = true;
    user.lastLogin = new Date();
    await user.save();
    const token = jwt.sign({ email, role: 'user' }, 'secret123', { expiresIn: '1d' });
    res.json({ message: 'Login successful', token, name: user.name, permissions: user.permissions });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;