import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth';
import { generatePresignedUploadUrl } from '../services/storage';

export async function generateUploadUrl(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { fileName, contentType, fileType } = req.body;

    if (!fileName || !contentType) {
      return res.status(400).json({ error: 'fileName and contentType are required' });
    }

    // Generate unique key for the file
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substring(2, 15);
    const key = `uploads/${req.user.id}/${fileType || 'media'}/${timestamp}-${randomId}-${fileName}`;

    // Use CORS proxy for upload
    const uploadUrl = `${process.env.BACKEND_URL || 'http://localhost:4000'}/api/proxy/upload/${encodeURIComponent(key)}`;

    res.json({
      uploadUrl,
      key,
      expiresIn: 900 // 15 minutes
    });
  } catch (error) {
    console.error('Generate upload URL error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function confirmUpload(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { key, fileName, fileSize, contentType } = req.body;

    if (!key) {
      return res.status(400).json({ error: 'key is required' });
    }

    // Generate download URL for the uploaded file
    const { getSignedDownloadUrl } = await import('../services/storage');
    const downloadUrl = await getSignedDownloadUrl(key);

    res.json({
      key,
      fileName,
      fileSize,
      contentType,
      downloadUrl
    });
  } catch (error) {
    console.error('Confirm upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
