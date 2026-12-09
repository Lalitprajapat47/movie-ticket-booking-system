import mongoose from 'mongoose'

const cached = globalThis.__cinebookMongoose || (globalThis.__cinebookMongoose = { conn: null, promise: null })

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) return cached.conn
  const uri = process.env.MONGO_URI
  if (!uri) throw new Error('MONGO_URI is missing. Set it in backend/.env or Vercel Environment Variables.')
  mongoose.set('strictQuery', true)
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 8000, bufferCommands: false })
      .then(m => {
        console.log('MongoDB connected:', m.connection.host + '/' + m.connection.name)
        return m
      })
      .catch(err => {
        cached.promise = null
        throw err
      })
  }
  cached.conn = await cached.promise
  return cached.conn
}
