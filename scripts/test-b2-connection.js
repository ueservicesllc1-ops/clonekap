#!/usr/bin/env node

const { S3Client, ListObjectsV2Command } = require('@aws-sdk/client-s3');
require('dotenv').config();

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

async function testB2Connection() {
  console.log('🔍 Testing Backblaze B2 connection...');
  console.log(`Endpoint: ${B2_CONFIG.endpoint}`);
  console.log(`Region: ${B2_CONFIG.region}`);
  console.log(`Bucket: ${B2_CONFIG.bucket}`);
  console.log(`Access Key: ${B2_CONFIG.accessKeyId.substring(0, 8)}...`);
  console.log('');

  try {
    // Test listing objects in the bucket
    const command = new ListObjectsV2Command({
      Bucket: B2_CONFIG.bucket,
      MaxKeys: 5
    });

    const response = await s3.send(command);
    
    console.log('✅ Connection successful!');
    console.log(`📁 Bucket contains ${response.KeyCount || 0} objects`);
    
    if (response.Contents && response.Contents.length > 0) {
      console.log('📄 Recent files:');
      response.Contents.forEach((obj, index) => {
        console.log(`  ${index + 1}. ${obj.Key} (${obj.Size} bytes)`);
      });
    } else {
      console.log('📄 Bucket is empty');
    }
    
    console.log('');
    console.log('🎉 Backblaze B2 is ready to use!');
    
  } catch (error) {
    console.error('❌ Connection failed:');
    console.error(error.message);
    
    if (error.name === 'NoSuchBucket') {
      console.log('');
      console.log('💡 Make sure the bucket name is correct and exists in your Backblaze B2 account.');
    } else if (error.name === 'InvalidAccessKeyId') {
      console.log('');
      console.log('💡 Check your B2_ACCESS_KEY_ID and B2_SECRET_ACCESS_KEY in your .env file.');
    } else if (error.name === 'SignatureDoesNotMatch') {
      console.log('');
      console.log('💡 Check your B2_SECRET_ACCESS_KEY in your .env file.');
    }
    
    process.exit(1);
  }
}

testB2Connection();
