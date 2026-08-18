const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const orderTransactionRoutes = require('./routes/orderTransactionRoutes');
const visitorRoutes = require('./routes/visitorRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const productRoutes = require('./routes/productRoutes');

// API routes MUST come before static files and catch-all routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', orderTransactionRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/products', productRoutes);

// Serve static files from the React frontend build directory
const frontendBuildPath = path.join(__dirname, '../frontend/build');
app.use(express.static(frontendBuildPath));

// Serve the React app for all non-API routes (enables client-side routing)
// This must come AFTER all other routes
app.get('*', (req, res) => {
  const indexPath = path.join(frontendBuildPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(500).send('Error loading frontend');
    }
  });
});

// Helper to start Express server
function startExpress() {
  const port = process.env.PORT || 5000;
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