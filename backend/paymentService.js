// Payment Service - Ready for Razorpay integration
// To activate: add your Razorpay credentials in .env file
// Get credentials from: https://dashboard.razorpay.com

const PAYMENT_ENABLED = process.env.PAYMENT_ENABLED === 'true';

const createOrder = async (amount, orderId) => {
  if (!PAYMENT_ENABLED) {
    console.log(`[PAYMENT - Not Active] Order: ${orderId} | Amount: Rs.${amount}`);
    return { id: orderId, amount, currency: 'INR', status: 'created' };
  }

  try {
    // ── RAZORPAY ─────────────────────────────────────────
    // const Razorpay = require('razorpay');
    // const razorpay = new Razorpay({
    //   key_id: process.env.RAZORPAY_KEY_ID,
    //   key_secret: process.env.RAZORPAY_KEY_SECRET
    // });
    // const order = await razorpay.orders.create({
    //   amount: amount * 100, // Razorpay uses paise
    //   currency: 'INR',
    //   receipt: orderId
    // });
    // return order;

    // Remove this line when you uncomment Razorpay code above
    throw new Error('Razorpay code not uncommented yet. Please follow the integration guide.');

  } catch (err) {
    console.log('[Payment Error]', err.message);
    throw err;
  }
};

const verifyPayment = (orderId, paymentId, signature) => {
  if (!PAYMENT_ENABLED) {
    console.log(`[PAYMENT - Not Active] Verifying: ${paymentId}`);
    return true;
  }

  try {
    // ── RAZORPAY VERIFICATION ─────────────────────────────
    // const crypto = require('crypto');
    // const body = orderId + '|' + paymentId;
    // const expectedSignature = crypto
    //   .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    //   .update(body.toString())
    //   .digest('hex');
    // return expectedSignature === signature;

    // Remove this line when you uncomment Razorpay code above
    throw new Error('Razorpay verification code not uncommented yet. Please follow the integration guide.');

  } catch (err) {
    console.log('[Verification Error]', err.message);
    return false;
  }
};

module.exports = { createOrder, verifyPayment };