const mongoose = require('mongoose');

const orderTransactionSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: [true, 'Customer name is required'], 
      trim: true 
    },
    phone: { 
      type: String, 
      required: [true, 'Phone number is required'], 
      trim: true 
    },
    address: { 
      type: String, 
      required: [true, 'Shipping address is required'], 
      trim: true 
    },
    pincode: { 
      type: String, 
      required: [true, 'Pincode is required'], 
      trim: true,
      match: [/^\d{6}$/, 'Pincode must be exactly 6 digits']
    },
    uniqueid: { 
      type: String, 
      default: '' 
    },
    uniqueidType: { 
      type: String, 
      enum: ['Aadhaar', 'PAN', 'VoterID', 'Passport', 'DrivingLicense', ''], 
      default: '' 
    },
    uniqueidNumber: { 
      type: String, 
      default: '', 
      trim: true,
      validate: {
        validator: function(v) {
          if (this.uniqueidType === 'Aadhaar' && v) {
            return /^\d{12}$/.test(v);
          }
          return true;
        },
        message: 'Aadhaar number must be exactly 12 digits'
      }
    },
    transactionId: { 
      type: String, 
      required: [true, 'Transaction ID is required'], 
      unique: true, 
      trim: true 
    },
    paymentMethod: { 
      type: String, 
      required: [true, 'Payment method is required'] 
    },
    totalAmount: { 
      type: Number, 
      required: [true, 'Total amount is required'], 
      min: [0, 'Amount cannot be negative'] 
    },
    items: { 
      type: Array, 
      required: [true, 'Items list cannot be empty'] 
    },
    status: { 
      type: String, 
      default: 'Pending' 
    },
    mode: { 
      type: String, 
      default: 'Online' 
    },
    enteredBy: { 
      type: String, 
      default: '' 
    },
    upiTransactionId: { 
      type: String, 
      default: '' 
    },
    chequeNumber: { 
      type: String, 
      default: '' 
    },
    microdotId: { 
      type: String, 
      default: '' 
    },
    isCleared: { 
      type: Boolean, 
      default: false 
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('OrderTransaction', orderTransactionSchema);