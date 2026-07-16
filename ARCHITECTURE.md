# Hotel Booking System - Architecture Documentation

## Project Overview
Sistem booking hotel dengan fitur payment gateway Midtrans, terdiri dari backend (Node.js/Express) dan frontend (React/Vite).

## Tech Stack
- **Backend**: Node.js, Express.js, MySQL, JWT Auth, Midtrans Payment
- **Frontend**: React 19, Vite, Tailwind CSS, React Router
- **Database**: MySQL

## Project Structure

```
ukk/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app configuration
│   │   ├── server.js           # Server entry point
│   │   ├── config/
│   │   │   ├── database.js     # MySQL connection pool
│   │   │   ├── env.js          # Environment variables
│   │   │   └── midtrans.js     # Midtrans Snap client
│   │   ├── controllers/        # Request handlers
│   │   ├── middlewares/        # Auth & role middleware
│   │   ├── models/             # Database queries
│   │   ├── routes/             # API routes
│   │   ├── services/           # Business logic
│   │   ├── seeders/            # Database seeders
│   │   └── utils/              # Helper functions
│   └── .env                    # Environment config
├── frontend/
│   ├── src/
│   │   ├── pages/              # Page components
│   │   ├── services/           # API services
│   │   └── utils/              # Helper functions
│   └── .env
└── database/                   # SQL schema
```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify/:token` - Verify email

### Profile
- `GET /api/profile` - Get user profile

### Room Types
- `GET /api/room-types` - List room types
- `GET /api/room-types/:id` - Get room type detail

### Rooms
- `GET /api/rooms` - List rooms
- `GET /api/rooms/:id` - Get room detail

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - Get user bookings

### Payments
- `POST /api/payments` - Create payment
- `GET /api/payments/my` - Get user payments
- `GET /api/payments` - Get all payments (admin)
- `POST /api/payments/notification` - Midtrans webhook
- `PUT /api/payments/:id/approve` - Approve payment (admin)
- `PUT /api/payments/:id/reject` - Reject payment (admin)

## Database Tables
- `users` - User accounts
- `guests` - Guest profiles
- `room_types` - Room type definitions
- `rooms` - Room inventory
- `bookings` - Booking records
- `payments` - Payment records
- `facilities` - Hotel facilities
- `hotel_contents` - Hotel content/pages
- `restaurant_menus` - Restaurant menu items

## Authentication Flow
1. User registers/login with captcha
2. JWT token issued on login
3. Token stored in frontend, sent via Authorization header
4. Middleware validates token and extracts user

## Payment Flow
1. User creates booking
2. User initiates payment via `/api/payments`
3. System creates Midtrans transaction
4. User pays via Snap
5. Midtrans sends webhook to `/api/payments/notification`
6. Payment status updated automatically

## Known Issues to Fix
1. **server.js**: Import `bookingRoutes` tidak digunakan (line 6)
2. **app.js**: Import `bookingRoutes` tidak digunakan (line 10)
3. **app.js**: Import `authRoutes` & `paymentRoutes` duplikat dengan server.js
4. **server.js**: Route `/api/room-types` didefinisikan dua kali (line 18 & 24)

## Environment Variables (backend/.env)
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=hotel
DB_USER=root
DB_PASSWORD=
JWT_SECRET=<secret>
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=<email>
MAIL_PASS=<password>
MAIL_FROM_NAME=Aurevia Grand Palace
MIDTRANS_SERVER_KEY=<key>
MIDTRANS_CLIENT_KEY=<key>
MIDTRANS_IS_PRODUCTION=false
FRONTEND_URL=http://localhost:5173
```

## How to Run
```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev