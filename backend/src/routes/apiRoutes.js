const express = require('express');
const router = express.Router();
const theatreCtrl = require('../controllers/theatreController');
const showCtrl = require('../controllers/showController');
const { verifyToken } = require('../middleware/auth');

// Public endpoints
router.get('/theatres', theatreCtrl.getTheatres);
router.get('/shows', showCtrl.getShows);
router.get('/showtimes/:showId', showCtrl.getShowtimes);

// Protected endpoint (requires JWT)
router.get('/seats/:showtimeId', verifyToken, showCtrl.getSeatAvailability);

module.exports = router; // ← CRITICAL: must export the router