const theatreService = require('../services/theatreService');

exports.getTheatres = async (req, res) => {
  try {
    const data = await theatreService.getAllTheatres();
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Failed to fetch theatres' });
  }
};