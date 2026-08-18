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

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/amazon_transactions', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB connected successfully'))
.catch((err) => console.error('MongoDB connection error:', err));

// Transaction Schema & Model
const transactionSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  pincode: { type: String, required: true },
  aadhar: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const Transaction = mongoose.model('Transaction', transactionSchema);

// API Endpoint with Backend Validation Checks
app.post('/api/checkout', async (req, res) => {
  const { amount, pincode, aadhar } = req.body;
  const errors = {};

  // Verify pincode length (exactly 6 digits)
  if (!pincode || !/^\d{6}$/.test(pincode.toString().trim())) {
    errors.pincode = 'Pincode must be exactly 6 digits';
  }

  // Verify Aadhar length (exactly 12 digits)
  if (!aadhar || !/^\d{12}$/.test(aadhar.toString().trim())) {
    errors.aadhar = 'Aadhar number must be exactly 12 digits';
  }

  // Return errors if validation fails
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  try {
    // Save transaction to database log
    const newTransaction = new Transaction({ amount, pincode, aadhar });
    await newTransaction.save();

    return res.status(200).json({
      success: true,
      message: 'Transaction completed successfully',
      data: newTransaction,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error during transaction' });
  }
});

// Catch-all route to serve React app (compatible with path-to-regexp v8+)
app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});