const express = require('express');
const path = require('path');
const mongoose = require('mongoose');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static React build files
app.use(express.static(path.join(__dirname, '../frontend/build')));

// In-Memory Storage (used if DB connection fails)
let activeTransactions = [];
let sseClients = [];

// Default fallback product data
const defaultProducts = [
  { id: '1', name: 'Sample Item 1', price: 499, description: 'Basic functional item' },
  { id: '2', name: 'Sample Item 2', price: 999, description: 'Standard functional item' },
];

// MongoDB Schemas
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
});

const transactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  pincode: { type: String, required: true },
  aadhar: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const Product = mongoose.model('Product', productSchema);
const Transaction = mongoose.model('Transaction', transactionSchema);

let isDbConnected = false;

// Database Connection & Startup Reset
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/amazon_transactions')
.then(async () => {
  isDbConnected = true;
  console.log('MongoDB connected successfully');

  // Clear existing past data on fresh deployment startup
  try {
    await Transaction.deleteMany({});
    await Product.deleteMany({});
    await Product.insertMany(defaultProducts);
    console.log('Database reset: Old transactions cleared and default products initialized.');
  } catch (err) {
    console.error('Error resetting database collections:', err.message);
  }
})
.catch((err) => {
  isDbConnected = false;
  activeTransactions = []; // Reset local storage on restart
  console.warn('MongoDB connection failed. Operating in fresh fallback mode:', err.message);
});

// Helper function to stream new transactions to connected admin clients
const broadcastTransaction = (data) => {
  sseClients.forEach((client) => {
    client.res.write(`data: ${JSON.stringify(data)}\n\n`);
  });
};

// SSE Endpoint for Real-time Admin Dashboard Updates
app.get('/api/admin/live-stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  // Send current session transactions immediately upon connection
  if (isDbConnected) {
    Transaction.find().sort({ timestamp: -1 }).then((docs) => {
      res.write(`data: ${JSON.stringify({ type: 'INIT', data: docs })}\n\n`);
    });
  } else {
    res.write(`data: ${JSON.stringify({ type: 'INIT', data: activeTransactions })}\n\n`);
  }

  const clientId = Date.now();
  const newClient = { id: clientId, res };
  sseClients.push(newClient);

  req.on('close', () => {
    sseClients = sseClients.filter((client) => client.id !== clientId);
  });
});

// POST /api/login Endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Invalid email or password' });
  }

  if (email.trim().toLowerCase() === 'admin@gmail.com') {
    return res.status(200).json({
      success: true,
      token: 'mock-auth-token-12345',
      user: { email, role: 'admin' },
    });
  }

  return res.status(401).json({ success: false, message: 'Invalid email or password' });
});

// GET /api/products Endpoint
app.get('/api/products', async (req, res) => {
  if (isDbConnected) {
    try {
      let products = await Product.find();
      if (products.length === 0) {
        products = await Product.insertMany(defaultProducts);
      }
      return res.status(200).json(products);
    } catch (err) {
      return res.status(200).json(defaultProducts);
    }
  }
  return res.status(200).json(defaultProducts);
});

// GET /api/admin/transactions Endpoint (Admin view)
app.get('/api/admin/transactions', async (req, res) => {
  if (isDbConnected) {
    try {
      const records = await Transaction.find().sort({ timestamp: -1 });
      return res.status(200).json(records);
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Failed to fetch logs' });
    }
  }
  return res.status(200).json(activeTransactions);
});

// POST /api/checkout Endpoint with Digit Validations & Real-Time Broadcasting
app.post('/api/checkout', async (req, res) => {
  const { amount, pincode, aadhar } = req.body;
  const errors = {};

  // Pincode validation (6 digits)
  if (!pincode || !/^\d{6}$/.test(pincode.toString().trim())) {
    errors.pincode = 'Pincode must be exactly 6 digits';
  }

  // Aadhar validation (12 digits)
  if (!aadhar || !/^\d{12}$/.test(aadhar.toString().trim())) {
    errors.aadhar = 'Aadhar number must be exactly 12 digits';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  const recordData = {
    amount: Number(amount),
    pincode: pincode.toString().trim(),
    aadhar: aadhar.toString().trim(),
    timestamp: new Date(),
  };

  if (isDbConnected) {
    try {
      const newTransaction = new Transaction(recordData);
      await newTransaction.save();
      
      // Push event to Admin SSE
      broadcastTransaction({ type: 'NEW_TRANSACTION', data: newTransaction });

      return res.status(200).json({
        success: true,
        message: 'Transaction completed successfully',
        data: newTransaction,
      });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Database error processing transaction' });
    }
  }

  // Fallback mode: save in memory array and broadcast
  activeTransactions.unshift(recordData);
  broadcastTransaction({ type: 'NEW_TRANSACTION', data: recordData });

  return res.status(200).json({ success: true, message: 'Transaction processed', data: recordData });
});

// Catch-all route to serve React app
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});