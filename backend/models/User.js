const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Name is required'], 
      trim: true 
    },
    phone: { 
      type: String, 
      required: [true, 'Phone number is required'], 
      trim: true 
    },
    email: { 
      type: String, 
      required: [true, 'Email is required'], 
      unique: true, 
      lowercase: true, 
      trim: true 
    },
    password: { 
      type: String, 
      required: [true, 'Password is required'] 
    },
    role: { 
      type: String, 
      required: [true, 'Role is required'], 
      default: 'Operator' 
    },
    isLoggedIn: { 
      type: Boolean, 
      default: false 
    },
    isActive: { 
      type: Boolean, 
      default: true 
    },
    lastLogin: { 
      type: Date 
    },
    permissions: {
      products: { type: Boolean, default: false },
      orders: { type: Boolean, default: false },
      shipments: { type: Boolean, default: false },
      orderStatus: { type: Boolean, default: false },
      offlineEntry: { type: Boolean, default: false },
      systemMaintenance: { type: Boolean, default: false },
      dataCharts: { type: Boolean, default: false },
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);