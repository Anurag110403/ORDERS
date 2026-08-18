const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema(
  {
    orderId: { 
      type: String, 
      required: [true, 'Order ID is required'], 
      unique: true, 
      trim: true 
    },
    customerName: { 
      type: String, 
      required: [true, 'Customer name is required'], 
      trim: true 
    },
    customerPhone: { 
      type: String, 
      required: [true, 'Phone number is required'], 
      trim: true 
    },
    totalAmount: { 
      type: Number, 
      required: [true, 'Total amount is required'], 
      min: [0, 'Amount cannot be negative'] 
    },
    status: { 
      type: String, 
      default: 'Pending' 
    },
    items: { 
      type: Array, 
      default: [] 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', OrderSchema);