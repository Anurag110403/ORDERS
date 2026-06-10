const mongoose = require('mongoose');

const OrderCounterSchema = new mongoose.Schema({
  period: { type: String, unique: true }, // "YYMM" e.g. "2604"
  count: { type: Number, default: 0 }
});

module.exports = mongoose.model('OrderCounter', OrderCounterSchema);