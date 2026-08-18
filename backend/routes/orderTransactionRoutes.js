const express = require('express');
const router = express.Router();
const store = require('../dataStore');
const sendSMS = require('../smsService');

// Get all orders in FIFO order
router.get('/', async (req, res) => {
  try {
    const orders = await store.getAllTransactions();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Save new order
router.post('/', async (req, res) => {
  try {
    console.log('Received body:', req.body);
    const orderId = await store.generateOrderId();
    const orderData = {
      ...req.body,
      transactionId: orderId,
      orderId: orderId,
      isCleared: false,
      status: req.body.status || 'Pending',
      mode: req.body.mode || 'Online',
    };
    const order = await store.createTransaction(orderData);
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
    await store.clearTransactions();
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
    const order = await store.updateTransaction(req.params.id, updateFields);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const smsMessage = `Dear ${order.name}, your order ${order.transactionId} status has been updated to: ${order.status}. Thank you for shopping with ORDERS.`;
    await sendSMS(order.phone, smsMessage);
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;