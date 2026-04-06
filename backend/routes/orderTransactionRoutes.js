const express = require('express');
const router = express.Router();
const OrderTransaction = require('../models/OrderTransaction');

// Save new order — called when customer places order
router.post('/', async (req, res) => {
  try {
    const order = new OrderTransaction(req.body);
    await order.save();
    res.json({ message: 'Order saved', order });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all orders in FIFO order (oldest first)
router.get('/', async (req, res) => {
  try {
    const orders = await OrderTransaction.find().sort({ createdAt: 1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update order status
router.put('/:id', async (req, res) => {
  try {
    const order = await OrderTransaction.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;