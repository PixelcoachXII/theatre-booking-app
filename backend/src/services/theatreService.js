const pool = require('../config/db');

exports.getAllTheatres = async () => {
  const [rows] = await pool.query('SELECT theatre_id, name, location, description FROM theatres');
  return rows;
};