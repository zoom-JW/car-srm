import mongoose from 'mongoose';
import { dbConfig } from './dbconfig.mjs';



const { uri } = dbConfig;
const connectDB = async () => {
    if (!uri) {
        throw new Error('MONGODB_URI is not defined in environment variables');
    }

    await mongoose.connect(uri);
    console.log('MongoDB Atlas connected');
};

export { connectDB };