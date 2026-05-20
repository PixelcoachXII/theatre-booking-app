require('dotenv').config();
const express = require('express');
const cors = require('cors');

// ✅ IMPORT ALL ROUTES (CRITICAL)
const authRoutes = require('./routes/authRoutes');           // /api/auth/*
const apiRoutes = require('./routes/apiRoutes');             // /api/theatres, /shows, etc.
const reservationRoutes = require('./routes/reservationRoutes'); // /api/reservations/*

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ✅ MOUNT ROUTES (order matters!)
app.use('/api/auth', authRoutes);              // POST /api/auth/register, /login
app.use('/api', apiRoutes);                    // GET /api/theatres, /shows, /showtimes, /seats
app.use('/api/reservations', reservationRoutes); // POST/GET/PUT /api/reservations/*

// Health check
app.get('/', (req, res) => res.json({ status: 'OK', message: 'Theatre Booking API' }));

// ✅ Global error handler (MUST be last)
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});