export const B2_CONFIG = {
  endpoint: process.env.B2_ENDPOINT || 'https://s3.us-east-005.backblazeb2.com',
  region: process.env.B2_REGION || 'us-east-005',
  bucket: process.env.B2_BUCKET || 'clonekap',
  accessKeyId: process.env.B2_ACCESS_KEY_ID || '005c2b526be0baa000000001e',
  secretAccessKey: process.env.B2_SECRET_ACCESS_KEY || 'K005XGle8aqHtbey2+8O4hMmEbPPqLA',
};

export const CORS_CONFIG = {
  allowedOrigins: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:3000',
    'https://localhost:3000',
  ],
  allowedMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
  ],
  maxAge: 86400, // 24 hours
};
