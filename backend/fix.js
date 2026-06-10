const mongoose = require('mongoose');
const OrderTransaction = require('./models/OrderTransaction');

mongoose.connect('mongodb://localhost:27017/ordersdb')
  .then(async () => {
    console.log('Connected to MongoDB...');

    // Find all old orders that have uniqueid but no uniqueidType
    const oldOrders = await OrderTransaction.find({
      uniqueid: { $exists: true },
      uniqueidType: { $exists: false }
    });

    console.log('Found old orders:', oldOrders.length);

    for (const order of oldOrders) {
      await OrderTransaction.updateOne(
        { _id: order._id },
        { $set: {
          uniqueidType: 'N/A',
          uniqueidNumber: order.uniqueid
        }}
      );
    }

    console.log('Fixed! Total updated:', oldOrders.length);
    mongoose.disconnect();
  })
  .catch((err) => {
    console.error('Connection error:', err);
  });