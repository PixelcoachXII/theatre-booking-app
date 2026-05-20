const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const {
  createReservation,
  getUserReservations,
  cancelReservation,
  createValidation,
  cancelValidation
} = require('../controllers/reservationController');

// ✅ All reservation routes require JWT authentication
// POST /api/reservations - Create new booking
router.post(
  '/',
  verifyToken,
  createValidation,
  createReservation
);

// GET /api/reservations/user - Get current user's bookings
router.get(
  '/user',
  verifyToken,
  getUserReservations
);

// PUT /api/reservations/:id/cancel - Cancel a future booking
router.put(
  '/:id/cancel',
  verifyToken,
  cancelValidation,
  cancelReservation
);

module.exports = router;