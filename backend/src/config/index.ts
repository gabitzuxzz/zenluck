import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '4000', 10),
  jwtSecret: process.env.JWT_SECRET || 'zenluck-dev-secret-change-in-production',
  databaseUrl: process.env.DATABASE_URL || 'postgresql://localhost:5432/zenluck',
  nowpayments: {
    apiKey: process.env.NOWPAYMENTS_API_KEY || '',
    ipnSecret: process.env.NOWPAYMENTS_IPN_SECRET || '',
    apiUrl: 'https://api.nowpayments.io/v1',
  },
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  environment: process.env.NODE_ENV || 'development',
  adminToken: process.env.ADMIN_TOKEN || 'c4b3aca1de205b962f910c62477692b0c41d4efbe50cf76984230023bf56ef4c',
};
