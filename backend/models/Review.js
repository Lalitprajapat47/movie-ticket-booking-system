import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema({
  movieId: { type: Number, required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  userName: { type: String, required: true, trim: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true, maxlength: 500 },
}, { timestamps: true })

reviewSchema.index({ movieId: 1, user: 1 }, { unique: true })

export default mongoose.model('Review', reviewSchema)
