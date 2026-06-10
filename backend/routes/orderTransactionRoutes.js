const express = require('express');
const router = express.Router();
const OrderTransaction = require('../models/OrderTransaction');
const OrderCounter = require('../models/OrderCounter');
const sendSMS = require('../smsService');

// ID Generator
async function generateOrderId() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const period = `${yy}${mm}`; // e.g. "2604"

  const counter = await OrderCounter.findOneAndUpdate(
    { period },
    { $inc: { count: 1 } },
    { new: true, upsert: true }
  );

  const seq = String(counter.count).padStart(6, '0');
  return `${period}${seq}`; // e.g. "2604000001"
}

// Get all orders in FIFO order
router.get('/', async (req, res) => {
  try {
    const orders = await OrderTransaction.find({ isCleared: { $ne: true } }).sort({ createdAt: 1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save new order
router.post('/', async (req, res) => {
  try {
    console.log('Received body:', req.body);
    const orderId = await generateOrderId();
    const order = new OrderTransaction({ 
      ...req.body, 
      transactionId: orderId,  // override with new format
      orderId: orderId,         // set both fields
      isCleared: false 
    });
    await order.save();
    const smsMessage = `Dear ${order.name}, your order ${order.transactionId} has been placed successfully! Total: Rs.${order.totalAmount}. Thank you for shopping with ORDERS.`;
    await sendSMS(order.phone, smsMessage);
    res.json({ message: 'Order saved', order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Clear all logs
router.put('/clear', async (req, res) => {
  try {
    await OrderTransaction.updateMany({ isCleared: { $ne: true } }, { $set: { isCleared: true } });
    res.json({ message: 'Logs cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status
router.put('/:id', async (req, res) => {
  try {
    const updateFields = { status: req.body.status };
    if (req.body.microdotId !== undefined) updateFields.microdotId = req.body.microdotId;
    const order = await OrderTransaction.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const smsMessage = `Dear ${order.name}, your order ${order.transactionId} status has been updated to: ${order.status}. Thank you for shopping with ORDERS.`;
    await sendSMS(order.phone, smsMessage);
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;