import { Request, Response, NextFunction } from 'express';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const s3 = new S3Client({
  region: process.env.B2_REGION,
  endpoint: process.env.B2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.B2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.B2_SECRET_ACCESS_KEY!,
  },
  forcePathStyle: false,
});

/**
 * Proxy middleware to handle CORS for B2 file access
 * This allows the frontend to access B2 files without CORS issues
 */
export async function corsProxy(req: Request, res: Response, next: NextFunction) {
  try {
    const { key } = req.params;
    
    if (!key) {
      return res.status(400).json({ error: 'File key is required' });
    }

    // Set CORS headers
    res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.header('Access-Control-Max-Age', '86400'); // 24 hours

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    // Generate signed URL for the file
    const command = new GetObjectCommand({
      Bucket: process.env.B2_BUCKET,
      Key: key,
    });

    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 }); // 1 hour

    // Redirect to the signed URL
    res.redirect(302, signedUrl);

  } catch (error) {
    console.error('CORS Proxy error:', error);
    res.status(500).json({ error: 'Failed to proxy file request' });
  }
}

/**
 * Upload proxy to handle file uploads to B2
 * This bypasses CORS issues for direct uploads
 */
export async function uploadProxy(req: Request, res: Response, next: NextFunction) {
  try {
    const { key } = req.params;
    
    if (!key) {
      return res.status(400).json({ error: 'File key is required' });
    }

    // Set CORS headers
    res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
    res.header('Access-Control-Allow-Methods', 'PUT, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Content-Length');
    res.header('Access-Control-Max-Age', '86400');

    // Handle preflight requests
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }

    // Generate presigned URL for upload
    const { PutObjectCommand } = await import('@aws-sdk/client-s3');
    const command = new PutObjectCommand({
      Bucket: process.env.B2_BUCKET,
      Key: key,
      ContentType: req.headers['content-type'] || 'application/octet-stream',
    });

    const signedUrl = await getSignedUrl(s3, command, { expiresIn: 900 }); // 15 minutes

    res.json({
      uploadUrl: signedUrl,
      key,
      expiresIn: 900
    });

  } catch (error) {
    console.error('Upload Proxy error:', error);
    res.status(500).json({ error: 'Failed to generate upload URL' });
  }
}
