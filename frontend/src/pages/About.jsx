export default function About() {
  return (
    <div className="wrap narrow">
      <h1>About CineBook</h1>
      <p>CineBook is an online movie ticket booking platform built to make discovering films, comparing showtimes, and reserving theater seats effortless.</p>

      <h2>What makes it different</h2>
      <p>A built-in recommendation engine learns from your browsing activity (searches, genres, trailers, showtimes, and seat picks) to surface films and schedules tailored to your taste.</p>

      <h2>Technology</h2>
      <p>Built on the MERN stack (MongoDB, Express, React.js, and Node.js) with JWT authentication, bcrypt password hashing, and atomic seat-conflict protection in MongoDB.</p>

      <h2 id="privacy">Privacy Policy</h2>
      <p>We store only your account credentials (with hashed passwords), ticket reservations, and viewing preferences to power your personal recommendations. Your data is never sold to third parties.</p>

      <h2 id="terms">Terms of Use</h2>
      <p>Tickets booked through CineBook are valid solely for the selected cinema, date, showtime, and seat numbers displayed on your digital boarding pass.</p>

      <h2 id="refunds">Cancellation &amp; Refund Policy</h2>
      <p>Confirmed tickets can be cancelled directly from the My Tickets page prior to showtime, immediately releasing the reserved seats back into live availability.</p>

      <h2>Contact</h2>
      <p>support@cinebook.example — Ajmer, Rajasthan, India</p>
    </div>
  )
}
