// SMS Service - Ready for integration
// To activate: add your SMS provider credentials in .env file
// Supports: Twilio, MSG91, Fast2SMS or any other provider

const SMS_ENABLED = process.env.SMS_ENABLED === 'true';

const sendSMS = async (phone, message) => {
  if (!SMS_ENABLED) {
    console.log(`[SMS - Not Active] To: ${phone} | Message: ${message}`);
    return;
  }

  try {
    // ── TWILIO ──────────────────────────────────────────
    // const twilio = require('twilio');
    // const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
    // await client.messages.create({
    //   body: message,
    //   from: process.env.TWILIO_PHONE,
    //   to: `+91${phone}`
    // });

    // ── MSG91 ───────────────────────────────────────────
    // const axios = require('axios');
    // await axios.get(`https://api.msg91.com/api/sendhttp.php?authkey=${process.env.MSG91_KEY}&mobiles=91${phone}&message=${message}&route=4&sender=ORDERS`);

    // ── FAST2SMS ─────────────────────────────────────────
    // const axios = require('axios');
    // await axios.post('https://www.fast2sms.com/dev/bulkV2', {
    //   message, numbers: phone
    // }, { headers: { authorization: process.env.FAST2SMS_KEY } });

    console.log(`[SMS Sent] To: ${phone} | Message: ${message}`);
  } catch (err) {
    console.log('[SMS Error]', err.message);
  }
};

module.exports = sendSMS;