const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true },
  isLoggedIn: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  permissions: {
    products: { type: Boolean, default: false },
    orders: { type: Boolean, default: false },
    shipments: { type: Boolean, default: false },
    orderStatus: { type: Boolean, default: false },
    offlineEntry: { type: Boolean, default: false },
    systemMaintenance: { type: Boolean, default: false },
    dataCharts: { type: Boolean, default: false },
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);