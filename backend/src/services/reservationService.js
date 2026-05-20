const pool = require('../config/db');

// 🔒 Helper: Safely extract rows from any mariadb driver return format
const extractRows = (queryResult) => {
  if (Array.isArray(queryResult)) {
    // Driver returned [rows, metadata] → take first element
    return Array.isArray(queryResult[0]) ? queryResult[0] : queryResult;
  }
  // Driver returned direct array or object
  return queryResult || [];
};

exports.createReservation = async (userId, showtimeId, seatCount) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 🔒 Pessimistic lock + robust row extraction
    const lockResult = await conn.query(
      'SELECT available_seats FROM showtimes WHERE showtime_id = ? FOR UPDATE',
      [showtimeId]
    );
    const lockRows = extractRows(lockResult);
    const showtime = lockRows[0];
    
    if (!showtime || showtime.available_seats < seatCount) {
      throw new Error('Not enough seats available');
    }

    // Create reservation
    const insertResult = await conn.query(
      'INSERT INTO reservations (user_id, showtime_id, seat_count, status) VALUES (?, ?, ?, "confirmed")',
      [userId, showtimeId, seatCount]
    );
    
    // 🔧 Convert BigInt insertId to Number
    const reservationId = typeof insertResult?.insertId === 'bigint' 
      ? Number(insertResult.insertId) 
      : insertResult?.insertId;

    // Update available seats
    await conn.query(
      'UPDATE showtimes SET available_seats = available_seats - ? WHERE showtime_id = ?',
      [seatCount, showtimeId]
    );

    await conn.commit();
    return { reservation_id: reservationId, status: 'confirmed' };
  } catch (err) {
    await conn.rollback();
    console.error('❌ Create reservation error:', err.message);
    throw err;
  } finally {
    conn.release();
  }
};

exports.getUserReservations = async (userId) => {
  const queryResult = await pool.query(`
    SELECT 
      r.reservation_id, r.seat_count, r.status, r.created_at,
      s.title, t.name AS theatre_name, st.start_time, st.price_category
    FROM reservations r
    JOIN showtimes st ON r.showtime_id = st.showtime_id
    JOIN shows s ON st.show_id = s.show_id
    JOIN theatres t ON s.theatre_id = t.theatre_id
    WHERE r.user_id = ?
    ORDER BY st.start_time ASC
  `, [userId]);
  
  const rows = extractRows(queryResult);
  return rows;
};

exports.cancelReservation = async (userId, reservationId) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const checkResult = await conn.query(
      'SELECT showtime_id, seat_count, status FROM reservations WHERE reservation_id = ? AND user_id = ?',
      [reservationId, userId]
    );
    const checkRows = extractRows(checkResult);
    const res = checkRows[0];
    
    if (!res) throw new Error('Reservation not found');
    if (res.status === 'cancelled') throw new Error('Already cancelled');

    await conn.query(
      'UPDATE reservations SET status = "cancelled" WHERE reservation_id = ?',
      [reservationId]
    );
    await conn.query(
      'UPDATE showtimes SET available_seats = available_seats + ? WHERE showtime_id = ?',
      [res.seat_count, res.showtime_id]
    );

    await conn.commit();
    return { message: 'Reservation cancelled successfully' };
  } catch (err) {
    await conn.rollback();
    console.error('❌ Cancel reservation error:', err.message);
    throw err;
  } finally {
    conn.release();
  }
};