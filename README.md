Persona — Theatre Seat Reservation App

A mobile application for booking theatre seats, built as part of the CN6035 Mobile & Distributed Systems course.

Mia efarmogi gia kinita gia kratisi theseon theatrou, pou dimiourgithike sto plaisio tou mathimatos CN6035 Mobile & Distributed Systems.

Description

Persona is a React Native mobile app that allows users to browse theatrical shows, select showtimes, and reserve seats. The app features user authentication with JWT tokens, a real-time seat map, and a full booking management system.

To Persona einai mia efarmogi React Native gia kinita pou epitrepiei stous hristes na perigountai se theatrikes parastaseis, na epilegoun ores provolis kai na kanoun kratiseis theseon. I efarmogi diathetei elegho tautotitas hristi me JWT tokens, harti theseon se pragmatiko hrono kai ena plires sustima diaheirisis kratisewn.

Technologies Used

Frontend: React Native (Expo), React Navigation, Axios, expo-secure-store
Backend: Node.js, Express.js, JWT, bcrypt, express-validator
Database: MariaDB (Transactions, FOR UPDATE locking, Parameterized queries)
Authentication: JWT (JSON Web Tokens) with secure storage
API Testing: Thunder Client / Postman

Project Structure

theatre-booking-app/
├── backend/                 # Node.js REST API
│   ├── config/
│   │   └── db.js            # Database connection pool
│   ├── controllers/         # Business logic handlers
│   ├── middleware/          # JWT authentication middleware
│   ├── routes/              # API endpoint definitions
│   ├── services/            # Database service layer (transactions)
│   ├── app.js               # Express app entry point
│   ├── package.json
│   └── .env.example         # Environment template (DO NOT commit .env)
│
└── frontend/                # React Native (Expo) app
    ├── api/
    │   └── client.js        # Axios client with JWT interceptor
    ├── screens/
    │   ├── LoginScreen.js
    │   ├── RegisterScreen.js
    │   ├── HomeScreen.js
    │   ├── ShowDetailsScreen.js
    │   ├── BookingScreen.js
    │   └── ProfileScreen.js
    ├── utils/
    │   ├── auth.js          # Mobile: expo-secure-store
    │   └── auth.web.js      # Web: localStorage fallback
    ├── App.js               # Navigation: AuthStack <-> MainStack
    ├── app.json             # Expo configuration
    └── package.json

Installation

Prerequisites
- Node.js v18 or higher
- MariaDB v10.5 or higher
- Expo Go app on your mobile device (for testing)

Database Setup
1. Open your MariaDB client
2. Create the database:
   CREATE DATABASE theatre_booking;
3. Run your schema/seed SQL files to create tables and insert sample data:
   USE theatre_booking;
   SOURCE /path/to/your/schema.sql;
   SOURCE /path/to/your/seed_data.sql;

Backend Setup
1. Clone the repository
   git clone https://github.com/PixelcoachXII/theatre-booking-app.git
   cd theatre-booking-app
2. Navigate to backend and install dependencies
   cd backend
   npm install
3. Create .env file with your credentials
   Copy .env.example and fill in your values:
   cp .env.example .env
   Edit .env with your DB password and JWT_SECRET
4. Start the backend server
   npm run dev
   Success: Server running on http://localhost:5000

Frontend Setup
1. Navigate to frontend folder
   cd ../frontend
2. Install dependencies
   npm install
3. Update API URL if testing on physical device
   Edit api/client.js:
   - Web/Emulator: http://localhost:5000/api
   - Physical Device: http://YOUR_PC_IP:5000/api
4. Start the Expo development server
   npx expo start
   - Press w to open in web browser

Features

- User Registration and Login: Secure authentication with bcrypt-hashed passwords and JWT tokens
- Browse Shows: View all available theatrical shows with search and filter by title
- Show Details: View show information, theatre location, and select available showtimes
- Seat Booking: Interactive booking flow with seat count selection and availability validation
- Booking History: View upcoming and past reservations in your profile screen
- Cancel Bookings: Cancel upcoming reservations with confirmation dialog
- Dark Mode UI: Modern dark theme with red accent buttons and responsive layouts
- Concurrency Safety: Pessimistic row locking (FOR UPDATE) prevents double-booking

API Endpoints

Method    Endpoint                        Description                              Auth Required
POST      /api/auth/register              Register new user                        No
POST      /api/auth/login                 Login and receive JWT token              No
GET       /api/shows                      List all shows (supports ?title= filter) No
GET       /api/showtimes/:showId          Get available showtimes for a show       No
POST      /api/reservations               Book seats (concurrency-safe)            Yes
GET       /api/reservations/user          View authenticated user's bookings       Yes
PUT       /api/reservations/:id/cancel    Cancel an upcoming reservation           Yes

Environment Variables

backend/.env (DO NOT COMMIT)
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_database_password
DB_NAME=theatre_booking
JWT_SECRET=generate_a_long_random_string_here
PORT=5000

frontend/api/client.js
// For web browser testing:
const API_BASE = 'http://localhost:5000/api';
// For Android emulator:
// const API_BASE = 'http://10.0.2.2:5000/api';
// For physical device (replace with your PC's local IP):
// const API_BASE = 'http://192.168.1.XX:5000/api';

Troubleshooting

- ECONNREFUSED on API calls: Ensure backend is running (npm run dev) and API URL matches your testing platform
- 401 Unauthorized: Log out and log back in to refresh your JWT token
- Expo web shows blank screen: Run npx expo start --clear --web to clear cache
- Booking fails with "Not enough seats": The showtime may have limited availability; try a different time or reduce seat count
- frontend/.git errors: Delete frontend/.git folder if it exists (nested repo conflict)

Security Notes

- Passwords are hashed with bcrypt before storage
- JWT tokens expire and are stored securely (expo-secure-store on mobile, localStorage fallback for web demos)
- All SQL queries use parameterized statements to prevent injection
- CORS is enabled for frontend-backend communication
- Never commit backend/.env — use backend/.env.example as a template

License

Educational project for CN6035 Mobile & Distributed Systems. Not intended for commercial use.

Copyright 2026 PixelcoachXII