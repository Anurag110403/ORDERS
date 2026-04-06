const mongoose = require('mongoose');

const orderTransactionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  pincode: { type: String, required: true },
  uniqueid: { type: String, required: true },
  transactionId: { type: String, required: true },
  paymentMethod: { type: String, required: true },
  totalAmount: { type: Number, required: true },
  items: { type: Array, required: true },
  status: { type: String, default: 'Pending' },
  location: { type: String, default: 'Unknown' },
}, { timestamps: true });

module.exports = mongoose.model('OrderTransaction', orderTransactionSchema);