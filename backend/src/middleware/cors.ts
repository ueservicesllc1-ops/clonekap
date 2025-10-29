import { Request, Response, NextFunction } from 'express';
import { CORS_CONFIG } from '../config/b2';

export function corsMiddleware(req: Request, res: Response, next: NextFunction) {
  const origin = req.headers.origin;
  
  // Check if origin is allowed
  if (origin && CORS_CONFIG.allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  } else if (CORS_CONFIG.allowedOrigins.includes('*')) {
    res.header('Access-Control-Allow-Origin', '*');
  }

  res.header('Access-Control-Allow-Methods', CORS_CONFIG.allowedMethods.join(', '));
  res.header('Access-Control-Allow-Headers', CORS_CONFIG.allowedHeaders.join(', '));
  res.header('Access-Control-Max-Age', CORS_CONFIG.maxAge.toString());

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  next();
}
