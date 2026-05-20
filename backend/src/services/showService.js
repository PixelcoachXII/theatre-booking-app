const pool = require('../config/db');

exports.getShows = async (filters = {}) => {
  let query = `
    SELECT s.show_id, s.title, s.description, s.duration_minutes, s.age_rating, 
           t.name AS theatre_name, t.location 
    FROM shows s 
    JOIN theatres t ON s.theatre_id = t.theatre_id 
    WHERE 1=1
  `;
  const params = [];

  if (filters.theatreId) {
    query += ' AND s.theatre_id = ?';
    params.push(filters.theatreId);
  }
  if (filters.title) {
    query += ' AND s.title LIKE ?';
    params.push(`%${filters.title}%`);
  }
  if (filters.date) {
    query += ` AND EXISTS (
      SELECT 1 FROM showtimes st 
      WHERE st.show_id = s.show_id AND DATE(st.start_time) = ?
    )`;
    params.push(filters.date);
  }

  query += ' ORDER BY s.title';
  
  // 🔒 Robust query handling for any mariadb driver version
  const queryResult = await pool.query(query, params);
  const rows = Array.isArray(queryResult) 
    ? (Array.isArray(queryResult[0]) ? queryResult[0] : queryResult) 
    : [];
  
  return rows;
};

exports.getShowtimes = async (showId) => {
  const queryResult = await pool.query(
    `SELECT showtime_id, start_time, price_category, available_seats, total_seats 
     FROM showtimes WHERE show_id = ? ORDER BY start_time`,
    [showId]
  );
  const rows = Array.isArray(queryResult) 
    ? (Array.isArray(queryResult[0]) ? queryResult[0] : queryResult) 
    : [];
  return rows;
};

exports.getSeatAvailability = async (showtimeId) => {
  // 🔒 Robust query handling for any mariadb driver version
  const queryResult = await pool.query(
    `SELECT available_seats, total_seats, price_category FROM showtimes WHERE showtime_id = ?`,
    [showtimeId]
  );
  
  // Extract rows safely: handles [rows, meta], direct array, or edge cases
  const rows = Array.isArray(queryResult) 
    ? (Array.isArray(queryResult[0]) ? queryResult[0] : queryResult) 
    : [];
  
  // Return first row or null if not found
  return rows[0] || null;
};