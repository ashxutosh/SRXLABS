import mongoose from 'mongoose'


const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured ,please check the URI .")
}



interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

let cached = (global as unknown as { mongoose: MongooseCache | undefined }).mongoose

if (!cached) {
  cached = (global as unknown as { mongoose: MongooseCache }).mongoose = { conn: null, promise: null }
}

async function connectDB() {
    if (cached.conn) {
        return cached.conn
    }
    if (!cached.promise) {
        const opts = {
            bufferCommands: false,
        }

        cached.promise = mongoose.connect(MONGODB_URI!, opts).then((mongooseInstance) => {
            console.log("Connection Succesfull with MongoDB via mongoose ")
            return mongooseInstance
        })
    }
    try {
        cached.conn = await cached.promise
    }
    catch (e) {
        cached.promise = null
        throw e
    }

    return cached.conn
}

export default connectDB