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

// Initial dummy products data
const defaultProducts = [
  { id: '1', name: 'Sample Item 1', price: 499, description: 'Basic functional item' },
  { id: '2', name: 'Sample Item 2', price: 999, description: 'Standard functional item' },
];

// MongoDB Schema & Models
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

// Database Connection with graceful fallback
let isDbConnected = false;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/amazon_transactions', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  isDbConnected = true;
  console.log('MongoDB connected successfully');
})
.catch((err) => {
  isDbConnected = false;
  console.warn('MongoDB connection failed. Operating in fallback mode:', err.message);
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
  // Return mock products directly if DB is offline
  return res.status(200).json(defaultProducts);
});

// POST /api/checkout Endpoint
app.post('/api/checkout', async (req, res) => {
  const { amount, pincode, aadhar } = req.body;
  const errors = {};

  if (!pincode || !/^\d{6}$/.test(pincode.toString().trim())) {
    errors.pincode = 'Pincode must be exactly 6 digits';
  }

  if (!aadhar || !/^\d{12}$/.test(aadhar.toString().trim())) {
    errors.aadhar = 'Aadhar number must be exactly 12 digits';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  if (isDbConnected) {
    try {
      const newTransaction = new Transaction({ amount, pincode, aadhar });
      await newTransaction.save();
      return res.status(200).json({ success: true, message: 'Transaction completed successfully', data: newTransaction });
    } catch (err) {
      return res.status(500).json({ success: false, message: 'Database error processing transaction' });
    }
  }

  return res.status(200).json({ success: true, message: 'Transaction processed (fallback mode)' });
});

// Catch-all route to serve React app
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});