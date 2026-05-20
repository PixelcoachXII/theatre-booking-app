const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

exports.registerUser = async ({ name, email, password }) => {
  // 🔒 Robust SELECT handling for any mariadb driver version
  const queryResult = await pool.query('SELECT user_id FROM users WHERE email = ?', [email]);
  
  // Extract rows safely: handles [rows, meta], direct array, or edge cases
  const existingRows = Array.isArray(queryResult) 
    ? (Array.isArray(queryResult[0]) ? queryResult[0] : queryResult) 
    : [];
  
  if (!Array.isArray(existingRows)) {
    console.error('⚠️ Unexpected DB result format:', typeof queryResult, queryResult);
    throw new Error('Database query error');
  }
  
  if (existingRows.length > 0) throw new Error('Email already registered');

  const hashedPassword = await bcrypt.hash(password, 10);
  
  // 🔒 Robust INSERT handling (ResultSetHeader with BigInt insertId)
  const insertResult = await pool.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, hashedPassword]
  );
  
  // 🔧 Convert BigInt to Number for JSON serialization
  const userId = typeof insertResult?.insertId === 'bigint' 
    ? Number(insertResult.insertId) 
    : insertResult?.insertId;

  return { userId, name, email };
};

exports.loginUser = async ({ email, password }) => {
  const queryResult = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  const rows = Array.isArray(queryResult) 
    ? (Array.isArray(queryResult[0]) ? queryResult[0] : queryResult) 
    : [];
  
  const user = rows[0];
  if (!user) throw new Error('Invalid credentials');

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) throw new Error('Invalid credentials');

  const token = jwt.sign(
    { userId: user.user_id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );

  return { 
    token, 
    user: { 
      userId: typeof user.user_id === 'bigint' ? Number(user.user_id) : user.user_id,
      name: user.name, 
      email: user.email 
    } 
  };
};

// Add this new function alongside registerUser/loginUser
exports.loginWithOIDC = async ({ external_id, email, name, provider }) => {
  // Try to find existing user by external_id OR email
  const [rows] = await pool.query(
    'SELECT * FROM users WHERE external_id = ? OR email = ?',
    [external_id, email]
  );
  
  let user = rows[0];
  
  if (!user) {
    // First-time OIDC user: auto-register
    const result = await pool.query(
      'INSERT INTO users (name, email, external_id) VALUES (?, ?, ?)',
      [name, email, external_id]
    );
    user = { 
      user_id: result.insertId, 
      name, 
      email, 
      external_id 
    };
  } else if (!user.external_id) {
    // Existing simple-auth user linking OIDC
    await pool.query(
      'UPDATE users SET external_id = ? WHERE user_id = ?',
      [external_id, user.user_id]
    );
    user.external_id = external_id;
  }
  
  // Issue JWT same as simple auth
  const token = jwt.sign(
    { userId: user.user_id, email: user.email, authMethod: 'oidc' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '2h' }
  );
  
  return { token, user: { userId: user.user_id, name: user.name, email: user.email } };
};