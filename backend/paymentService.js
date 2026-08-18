const crypto = require('crypto');

const PAYMENT_ENABLED = process.env.PAYMENT_ENABLED === 'true';

const createOrder = async (amount, orderId) => {
  if (!PAYMENT_ENABLED) {
    console.log(`[PAYMENT - Mock Mode Active] Order: ${orderId} | Amount: Rs.${amount}`);
    return { id: `mock_order_${orderId}`, amount: amount * 100, currency: 'INR', status: 'created' };
  }

  try {
    const Razorpay = require('razorpay');
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // Convert to paise
      currency: 'INR',
      receipt: String(orderId),
    });

    return order;
  } catch (err) {
    console.error('[Payment Error]', err.message);
    throw new Error(`Razorpay Order Creation Failed: ${err.message}`);
  }
};

const verifyPayment = (orderId, paymentId, signature) => {
  if (!PAYMENT_ENABLED) {
    console.log(`[PAYMENT - Mock Mode Active] Auto-verifying paymentId: ${paymentId}`);
    return true;
  }

  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) throw new Error('RAZORPAY_KEY_SECRET is missing in environment variables.');

    const body = `${orderId}|${paymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body.toString())
      .digest('hex');

    return expectedSignature === signature;
  } catch (err) {
    console.error('[Verification Error]', err.message);
    return false;
  }
};

module.exports = { createOrder, verifyPayment };