import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const B2_CONFIG = {
  endpoint: process.env.B2_ENDPOINT || 'https://s3.us-east-005.backblazeb2.com',
  region: process.env.B2_REGION || 'us-east-005',
  bucket: process.env.B2_BUCKET || 'clonekap',
  accessKeyId: process.env.B2_ACCESS_KEY_ID || '005c2b526be0baa000000001e',
  secretAccessKey: process.env.B2_SECRET_ACCESS_KEY || 'K005XGle8aqHtbey2+8O4hMmEbPPqLA',
};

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
 * Download a file from B2 storage to local path
 */
export async function downloadFile(key: string, localPath: string): Promise<void> {
  try {
    const response = await s3.send(new GetObjectCommand({
      Bucket: B2_CONFIG.bucket,
      Key: key,
    }));

    const fs = await import('fs');
    const stream = response.Body as NodeJS.ReadableStream;
    const chunks: Buffer[] = [];
    
    for await (const chunk of stream) {
      chunks.push(chunk as Buffer);
    }
    
    const buffer = Buffer.concat(chunks);
    fs.writeFileSync(localPath, buffer);
  } catch (error) {
    console.error('Error downloading file from B2:', error);
    throw new Error(`Failed to download file: ${error}`);
  }
}

/**
 * Get a signed URL for downloading a file
 */
export async function getSignedDownloadUrl(
  key: string, 
  expiresIn = 60 * 60 // 1 hour default
): Promise<string> {
  try {
    const cmd = new GetObjectCommand({ 
      Bucket: B2_CONFIG.bucket, 
      Key: key 
    });
    return await getSignedUrl(s3, cmd, { expiresIn });
  } catch (error) {
    console.error('Error generating signed URL:', error);
    throw new Error(`Failed to generate download URL: ${error}`);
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
