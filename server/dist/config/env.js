import dotenv from 'dotenv';
dotenv.config();
export const ENV = {
    PORT: process.env.PORT ? Number(process.env.PORT) : 4000,
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/ssn',
    JWT_SECRET: process.env.JWT_SECRET || 'devsecret',
    NODE_ENV: process.env.NODE_ENV || 'development'
};
