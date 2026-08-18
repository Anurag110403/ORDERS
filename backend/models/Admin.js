const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Admin name is required'], 
      trim: true 
    },
    phone: { 
      type: String, 
      required: [true, 'Phone number is required'], 
      trim: true 
    },
    email: { 
      type: String, 
      required: [true, 'Email address is required'], 
      unique: true, 
      lowercase: true, 
      trim: true 
    },
    password: { 
      type: String, 
      required: [true, 'Password is required'] 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);