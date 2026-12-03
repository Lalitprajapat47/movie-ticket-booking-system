export default function About() {
  return (
    <div className="wrap narrow"><h1 className="metal">About CineBook</h1>
      <p>CineBook is an online movie ticket booking system. It lets you discover movies, compare cinemas and showtimes, pick seats and keep your tickets in one place.</p>
      <h2>What makes it different</h2>
      <p>A built-in behavior analysis feature watches how you browse (searches, genres, trailers, showtimes, seats) and turns that into personal movie recommendations and viewing insights.</p>
      <h2>Tech</h2><p>MERN stack: MongoDB, Express, React.js and Node.js. Accounts use JWT login with hashed passwords, bookings and viewing activity are stored in MongoDB, and the movie catalogue is simulated demo data.</p>
      <h2>Contact</h2><p>support@cinebook.example · Ajmer, Rajasthan</p>
    </div>
  )
}
