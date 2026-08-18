const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema(
  {
    date: { 
      type: String, 
      required: [true, 'Date string is required'], 
      unique: true, 
      trim: true 
    },
    count: { 
      type: Number, 
      default: 0,
      min: [0, 'Visitor count cannot be negative'] 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Visitor', visitorSchema);