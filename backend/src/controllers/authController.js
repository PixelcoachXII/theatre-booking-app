const { body, validationResult } = require('express-validator');
const authService = require('../services/authService');

exports.registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars')
];

exports.loginValidation = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
];

exports.register = async (req, res) => {
  // Debug log: verify Postman is sending data correctly
  console.log('📥 POST /register Body:', req.body);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.warn('⚠️ Validation failed:', errors.array());
    return res.status(400).json({ error: 'Validation failed', details: errors.array() });
  }

  try {
    const user = await authService.registerUser(req.body);
    res.status(201).json({ message: 'User registered successfully', user });
  } catch (err) {
    console.error('❌ Register Error:', err.message);
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  console.log('📥 POST /login Body:', req.body);
  
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Validation failed', details: errors.array() });
  }

  try {
    const { token, user } = await authService.loginUser(req.body);
    res.json({ message: 'Login successful', token, user });
  } catch (err) {
    console.error('❌ Login Error:', err.message);
    res.status(401).json({ error: err.message });
  }
};
