import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { B2_CONFIG } from '../config/b2';

const s3 = new S3Client({
  region: B2_CONFIG.region,
  endpoint: B2_CONFIG.endpoint,
  credentials: {
    accessKeyId: B2_CONFIG.accessKeyId,
    secretAccessKey: B2_CONFIG.secretAccessKey,
  },
  forcePathStyle: false,
});

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
}

export interface PresignedUploadResult {
  uploadUrl: string;
  key: string;
  expiresIn: number;
}

/**
 * Upload a buffer to B2 storage
 */
export async function uploadBuffer(
  key: string, 
  buffer: Buffer, 
  contentType = 'application/octet-stream'
): Promise<UploadResult> {
  try {
    await s3.send(new PutObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    }));

    const url = await getSignedDownloadUrl(key);
    
    return {
      key,
      url,
      size: buffer.length,
      contentType
    };
  } catch (error) {
    console.error('Error uploading to B2:', error);
    throw new Error(`Failed to upload file: ${error}`);
  }
}

/**
 * Upload a file from local path to B2 storage
 */
export async function uploadFile(
  key: string, 
  filePath: string, 
  contentType = 'application/octet-stream'
): Promise<UploadResult> {
  const fs = await import('fs');
  const buffer = fs.readFileSync(filePath);
  return uploadBuffer(key, buffer, contentType);
}

/**
 * Get a signed URL for downloading a file
 */
export async function getSignedDownloadUrl(
  key: string, 
  expiresIn = 60 * 60 // 1 hour default
): Promise<string> {
  try {
    // Use CORS proxy for better compatibility
    const proxyUrl = `${process.env.BACKEND_URL || 'http://localhost:4000'}/api/proxy/file/${encodeURIComponent(key)}`;
    return proxyUrl;
  } catch (error) {
    console.error('Error generating download URL:', error);
    throw new Error(`Failed to generate download URL: ${error}`);
  }
}

/**
 * Generate a presigned URL for direct upload from frontend
 */
export async function generatePresignedUploadUrl(
  key: string,
  contentType: string,
  expiresIn = 60 * 15 // 15 minutes default
): Promise<PresignedUploadResult> {
  try {
    const cmd = new PutObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
      ContentType: contentType,
    });
    
    const uploadUrl = await getSignedUrl(s3, cmd, { expiresIn });
    
    return {
      uploadUrl,
      key,
      expiresIn
    };
  } catch (error) {
    console.error('Error generating presigned upload URL:', error);
    throw new Error(`Failed to generate upload URL: ${error}`);
  }
}

/**
 * Delete a file from B2 storage
 */
export async function deleteFile(key: string): Promise<void> {
  try {
    await s3.send(new DeleteObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
    }));
  } catch (error) {
    console.error('Error deleting file from B2:', error);
    throw new Error(`Failed to delete file: ${error}`);
  }
}

/**
 * Check if a file exists in B2 storage
 */
export async function fileExists(key: string): Promise<boolean> {
  try {
    await s3.send(new HeadObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
    }));
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Get file metadata
 */
export async function getFileMetadata(key: string) {
  try {
    const response = await s3.send(new HeadObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
    }));
    
    return {
      size: response.ContentLength,
      contentType: response.ContentType,
      lastModified: response.LastModified,
      etag: response.ETag,
    };
  } catch (error) {
    console.error('Error getting file metadata:', error);
    throw new Error(`Failed to get file metadata: ${error}`);
  }
}
