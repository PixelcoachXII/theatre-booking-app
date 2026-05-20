require('dotenv').config();
const mariadb = require('mariadb');

console.log('🔍 Connecting with:', {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_NAME
});

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 1
});

(async () => {
  try {
    const conn = await pool.getConnection();
    console.log('✅ TCP Connection SUCCESS');
    const [rows] = await conn.query('SELECT 1 as test');
    console.log('✅ Query SUCCESS:', rows);
    conn.release();
  } catch (err) {
    console.error('❌ Connection FAILED:', err.message);
    console.error('💡 Tip: Run `mysql -u root -p -h 127.0.0.1` to verify manually');
  } finally {
    await pool.end();
    process.exit();
  }
})();