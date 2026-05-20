require('dotenv').config(); // Load .env FIRST
const mariadb = require('mariadb');

const pool = mariadb.createPool({
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 2,
  charset: 'utf8mb4'
});

(async () => {
  let conn;
  try {
    conn = await pool.getConnection();
    console.log('✅ TCP connection established');

    // mariadb driver returns rows as a plain array
    const dbResult = await conn.query('SELECT DATABASE() as db_name');
    console.log('🗄️  Connected to database:', dbResult[0]?.db_name || 'NULL (check DB_NAME in .env)');

    const users = await conn.query('SELECT user_id, name, email FROM users LIMIT 2');
    console.log(`👥 Found ${users.length} user(s)`);
    console.log('🎉 MariaDB is fully operational!');
  } catch (err) {
    console.error('❌ DB Connection Failed:', err.message);
    console.error('💡 Tip: Run `mysql -u root -p -h 127.0.0.1` to verify credentials manually');
  } finally {
    if (conn) conn.release();
    await pool.end();
    process.exit();
  }
})();