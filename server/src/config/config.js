import dotenv from 'dotenv';

// Load env file based on NODE_ENV
const envFile = process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : '.env';
dotenv.config({ path: envFile });

export const PORT = process.env.PORT || 5000;
export const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer_crm';
export const JWT_SECRET = process.env.JWT_SECRET || 'default-secret-change-in-production';
export const JWT_EXPIRE = process.env.JWT_EXPIRE || '7d';
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || '';
export const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN || '';
