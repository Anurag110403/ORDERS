const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Require routes using absolute paths
const backendDir = __dirname;
const authRoutes = require(path.join(backendDir, './routes/authRoutes'));
const orderTransactionRoutes = require(path.join(backendDir, './routes/orderTransactionRoutes'));
const visitorRoutes = require(path.join(backendDir, './routes/visitorRoutes'));
const paymentRoutes = require(path.join(backendDir, './routes/paymentRoutes'));
const productRoutes = require(path.join(backendDir, './routes/productRoutes'));

// API routes MUST come before static files and catch-all routes
app.use('/api/auth', authRoutes);
app.use('/api/transactions', orderTransactionRoutes);
app.use('/api/visitors', visitorRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/products', productRoutes);

// Serve static files from the React frontend build directory
const frontendBuildPath = process.env.FRONTEND_BUILD_PATH || path.join(__dirname, '../frontend/build');
app.use(express.static(frontendBuildPath));

// Catch-all route to serve React app for client-side routing
app.get('*', (req, res) => {
  const indexPath = path.join(frontendBuildPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error(`[Catch-all] Error sending file: ${err}`);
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

// Connect to MongoDB or fall back gracefully
const mongooseOptions = { serverSelectionTimeoutMS: 5000 };
async function tryConnectMongo() {
  if (!process.env.MONGO_URI) {
    console.warn('MONGO_URI is missing from environment. Using file-backed datastore fallback.');
    startExpress();
    return;
  }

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