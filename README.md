# CineBook – Online Movie Ticket Booking System (MERN)

React.js (Vite) + Node/Express + MongoDB (Mongoose) + JWT login.

```
movie-booking/
  api/        Vercel serverless entrypoint -> routes /api/* to Express
  frontend/   React + Vite               -> http://localhost:5173
  backend/    Express + MongoDB          -> http://localhost:4000
  vercel.json Full-stack Vercel config (Vite SPA + Serverless API)
```

## Features
- Pages: Home, Movie Listing & Search, Movie Details (with trailer preview, persistent watchlist/likes & MongoDB reviews), Cinema & Showtimes, Seat Selection & Booking, AI Viewer Behaviour Dashboard ("For You"), My Tickets (with cancel & print), About Us, News list + News detail
- Sign up / Sign in / Sign out (JWT token, bcrypt-hashed passwords, stored in MongoDB)
- Booking and My Tickets need login; tickets are saved per user in MongoDB
- The same seat can never be double-booked (unique index in MongoDB)
- AI behaviour analysis: events (search, genre, view, trailer, cinema, showtime, seat, intent, booking) are saved in MongoDB and turned into recommendations, preferred genres/languages/formats, cinemas, showtime pattern and a booking-intent meter

## Local Setup
1. Install and start MongoDB (local), or create a free MongoDB Atlas cluster (allow `0.0.0.0/0` in Network Access for cloud deployments).
2. Check `backend/.env` (copy of `backend/.env.example`):
   ```
   PORT=4000
   MONGO_URI=mongodb://127.0.0.1:27017/cinebook      # or your Atlas connection string
   JWT_SECRET=any_long_random_string
   JWT_EXPIRES=7d
   ```
3. From this folder:
   ```
   npm run install:all
   npm run dev
   ```
   or in 2 terminals: `cd backend && npm install && npm start` and `cd frontend && npm install && npm run dev`

Open http://localhost:5173 -> Sign up -> pick a movie -> showtime -> seats -> pay.

## Deploy to Vercel (Single Full-Stack Project)
1. Push this repository to GitHub / GitLab / Bitbucket.
2. Import the root `movie-booking` project in Vercel (do **not** change Root Directory away from `.`; `vercel.json` handles both `frontend` and `api`).
3. Add the following **Environment Variables** in Vercel Project Settings:
   - `MONGO_URI` = your MongoDB Atlas connection string (ensure MongoDB Atlas Network Access allows `0.0.0.0/0`)
   - `JWT_SECRET` = a long random secret string
   - `JWT_EXPIRES` = `7d` (optional)
4. Click **Deploy**. Vercel builds `frontend/dist` and deploys `api/index.js` for `/api/*`.

## API
| Method | Route | Auth |
|---|---|---|
| GET | /api/health | no |
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | no |
| GET | /api/auth/me | token |
| GET | /api/movies, /api/movies/:id, /api/cinemas, /api/shows, /api/seats, /api/offers, /api/news | no |
| GET, POST | /api/movies/:id/reviews | GET no, POST token |
| GET, PUT | /api/user/prefs | token |
| POST | /api/coupons/validate | no |
| POST, GET, DELETE | /api/bookings, /api/bookings/:id | token |
| GET, POST, PUT | /api/events, GET /api/insights | optional (guest id if signed out) |

MongoDB database `cinebook`, collections: `users`, `bookings`, `events`, `reviews`.
