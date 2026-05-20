const showService = require('../services/showService');

exports.getShows = async (req, res) => {
  try {
    const data = await showService.getShows(req.query);
    res.json({ success: true, data });
  } catch (err) {
    console.error('❌ Get shows error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch shows' });
  }
};

exports.getShowtimes = async (req, res) => {
  try {
    const data = await showService.getShowtimes(req.params.showId);
    res.json({ success: true, data });
  } catch (err) {
    console.error('❌ Get showtimes error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch showtimes' });
  }
};

exports.getSeatAvailability = async (req, res) => {
  try {
    const data = await showService.getSeatAvailability(req.params.showtimeId);
    
    // ✅ Handle null (showtime not found) gracefully
    if (!data) {
      return res.status(404).json({ success: false, error: 'Showtime not found' });
    }
    
    res.json({ success: true, data });
  } catch (err) {
    console.error('❌ Get seat availability error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch seat availability' });
  }
};