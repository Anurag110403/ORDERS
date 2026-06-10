const mongoose = require('mongoose');

const orderTransactionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  pincode: { type: String, required: true },
  uniqueid: { type: String },
  uniqueidType: { type: String },
  uniqueidNumber: { type: String },
  transactionId: { type: String, required: true },
  paymentMethod: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  items: { type: Array, required: true },
  status: { type: String, default: 'Pending' },
  mode: { type: String, default: 'Online' },
  enteredBy: { type: String, default: '' },
  upiTransactionId: { type: String, default: '' },
  chequeNumber: { type: String, default: '' },
  microdotId: { type: String, default: '' },
  isCleared: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('OrderTransaction', orderTransactionSchema);