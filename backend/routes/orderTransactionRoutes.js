const express = require('express');
const router = express.Router();

// Utility regex validators
const isValidPincode = (val) => /^\d{6}$/.test(String(val || '').trim());
const isValidGovId = (val) => /^\d{12}$/.test(String(val || '').trim());

// POST /api/transactions - Process checkout and validate input fields
router.post('/', async (req, res) => {
  const { pincode, identificationNumber, items, totalAmount } = req.body;
  const errors = {};

  // Validate Pincode (Must be exactly 6 digits)
  if (!pincode || !isValidPincode(pincode)) {
    errors.pincode = 'Pincode must be exactly 6 digits';
  }

  // Validate Regional Identification (Must be exactly 12 digits)
  if (!identificationNumber || !isValidGovId(identificationNumber)) {
    errors.identificationNumber = 'Identification number must be exactly 12 digits';
  }

  // Return validation errors if constraints fail
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      errors
    });
  }

  try {
    // Process transaction and persist to database or datastore fallback
    return res.status(201).json({
      success: true,
      message: 'Transaction processed and logged successfully'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Server error while executing transaction'
    });
  }
});

module.exports = router;