
const { body, param, validationResult } = require('express-validator');
const reservationService = require('../services/reservationService');

// Validation rules
exports.createValidation = [
  body('showtime_id').isInt({ min: 1 }).withMessage('Valid showtime_id required'),
  body('seat_count').isInt({ min: 1, max: 10 }).withMessage('Seat count must be 1-10')
];

exports.cancelValidation = [
  param('id').isInt({ min: 1 }).withMessage('Valid reservation ID required')
];

// Controller handlers
exports.createReservation = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const result = await reservationService.createReservation(
      req.user.userId,
      req.body.showtime_id,
      req.body.seat_count
    );
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    console.error('❌ Create reservation error:', err.message);
    res.status(400).json({ success: false, error: err.message });
  }
};

exports.getUserReservations = async (req, res) => {
  try {
    const data = await reservationService.getUserReservations(req.user.userId);
    res.json({ success: true, data });
  } catch (err) {
    console.error('❌ Get reservations error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch reservations' });
  }
};

exports.cancelReservation = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const result = await reservationService.cancelReservation(
      req.user.userId,
      req.params.id
    );
    res.json({ success: true, data: result });
  } catch (err) {
    console.error('❌ Cancel reservation error:', err.message);
    res.status(400).json({ success: false, error: err.message });
  }
};