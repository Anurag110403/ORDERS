const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Product name is required'], 
      trim: true 
    },
    category: { 
      type: String, 
      default: 'General', 
      trim: true 
    },
    description: { 
      type: String, 
      default: '', 
      trim: true 
    },
    price: { 
      type: Number, 
      required: [true, 'Product price is required'], 
      min: [0, 'Price cannot be negative'] 
    },
    stock: { 
      type: Number, 
      required: [true, 'Stock count is required'], 
      min: [0, 'Stock cannot be negative'], 
      default: 0 
    },
    inStock: { 
      type: Boolean, 
      default: true 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', ProductSchema);