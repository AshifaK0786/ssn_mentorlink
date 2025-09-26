import mongoose from 'mongoose';
import { ENV } from './env.js';
export async function connectDB() {
    if (mongoose.connection.readyState === 1)
        return;
    mongoose.set('strictQuery', true);
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('MongoDB connected:', ENV.MONGODB_URI);
}
