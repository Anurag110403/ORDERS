const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const orderTransactionRoutes = require('./routes/orderTransactionRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const productRoutes = require('./routes/productRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/transactions', orderTransactionRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/products', productRoutes);

// Helper to start Express server
function startExpress() {
  const port = process.env.PORT || 5000;
  app.get('/', (req, res) => {
    res.send('Orders API is running');
  });
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

// Try to connect to real MongoDB. If unavailable, continue without DB
// so `dataStore` can use the file-backed fallback.
const mongooseOptions = { serverSelectionTimeoutMS: 5000 };
async function tryConnectMongo() {
  try {
    await mongoose.connect(process.env.MONGO_URI, mongooseOptions);
    console.log('MongoDB Connected (real)');
  } catch (err) {
    console.error('MongoDB connection error:', err && err.message ? err.message : err);
    console.warn('Proceeding without MongoDB; using file-backed datastore fallback.');
  } finally {
    startExpress();
  }
}

tryConnectMongo();