# CineBook – Online Movie Ticket Booking System (MERN)

React.js (Vite) + Node/Express + MongoDB (Mongoose) + JWT login.

```
movie-booking/
  frontend/   React + Vite        -> http://localhost:5173
  backend/    Express + MongoDB   -> http://localhost:4000
```

## Features
- Pages: Home, Movie Listing & Search, Movie Details, Cinema & Showtimes, Seat Selection & Booking,
  AI Viewer Behaviour Dashboard ("For You"), My Tickets, About Us, News list + News detail
- Sign up / Sign in / Sign out (JWT token, bcrypt-hashed passwords, stored in MongoDB)
- Booking and My Tickets need login; tickets are saved per user in MongoDB
- The same seat can never be double-booked (unique index in MongoDB)
- AI behaviour analysis: events (search, genre, view, trailer, cinema, showtime, seat, intent, booking) are saved in MongoDB
  and turned into recommendations, preferred genres/languages/formats, cinemas, showtime pattern and a booking-intent meter

## Setup
1. Install and start MongoDB (local), or create a free MongoDB Atlas cluster.
2. Check `backend/.env` (copy of `.env.example`):
   ```
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/cinebook      # or your Atlas connection string
   JWT_SECRET=any_long_random_string
   ```
3. From this folder:
   ```
   npm run install:all
   npm run dev
   ```
   or in 2 terminals: `cd backend && npm install && npm start` and `cd frontend && npm install && npm run dev`

Open http://localhost:5173 -> Sign up -> pick a movie -> showtime -> seats -> pay.

## API
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | no |
| GET | /api/auth/me | token |
| GET | /api/movies, /api/movies/:id, /api/cinemas, /api/shows, /api/seats, /api/offers, /api/news | no |
| POST, GET, DELETE | /api/bookings, /api/bookings/:id | token |
| GET, POST, PUT | /api/events, GET /api/insights | optional (guest id if signed out) |

MongoDB database `cinebook`, collections: `users`, `bookings`, `events`.
