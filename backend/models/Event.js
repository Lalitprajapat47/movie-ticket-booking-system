import mongoose from 'mongoose'

// One row per tracked behaviour event (search, genre, view, trailer, cinema, showtime, seat, intent, booking)
const eventSchema = new mongoose.Schema({
  owner: { type: String, required: true, index: true }, // user id when signed in, otherwise guest client id
  type: { type: String, required: true },
  q: String, genre: String, movieId: Number, cinema: String, time: String, fmt: String,
  ts: { type: Number, default: () => Date.now() },
})

export default mongoose.model('Event', eventSchema)
