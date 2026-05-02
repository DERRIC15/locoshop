require('dotenv').config();

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  apiVersion: process.env.API_VERSION || 'v1',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/localmarket',
  useMemoryDb: process.env.USE_MEMORY_DB === 'true',
  autoSeed: process.env.AUTO_SEED === 'true',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-localmarket-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  otpFixedCode: process.env.OTP_FIXED_CODE || '123456',
  showDevOtp: process.env.SHOW_DEV_OTP === 'true',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  commissionRate: Number(process.env.COMMISSION_RATE || 0.08),
  stripeEnabled: process.env.STRIPE_ENABLED === 'true',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  storageDriver: process.env.STORAGE_DRIVER || 'local',
  publicBaseUrl: process.env.PUBLIC_BASE_URL || 'http://localhost:5000',
  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
    bucket: process.env.AWS_S3_BUCKET || '',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
  }
};

module.exports = { env };
