import mongoose from 'mongoose'

const bookingSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  movieId: Number, title: String,
  cinemaId: Number, cinema: String, city: String,
  date: String, time: String, fmt: String,
  seats: [String],
  // "movie|cinema|date|time|seat" -> unique index stops two people booking the same seat, even at the same instant
  seatKeys: { type: [String], index: { unique: true } },
  subtotal: Number, coupon: String, total: Number, pay: String,
}, { timestamps: true })

export default mongoose.model('Booking', bookingSchema)
