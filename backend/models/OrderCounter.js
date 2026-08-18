const mongoose = require('mongoose');

const OrderCounterSchema = new mongoose.Schema(
  {
    period: { 
      type: String, 
      required: [true, 'Period key (e.g. YYMM) is required'],
      unique: true,
      trim: true 
    },
    count: { 
      type: Number, 
      default: 0,
      min: [0, 'Count cannot be negative']
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('OrderCounter', OrderCounterSchema);