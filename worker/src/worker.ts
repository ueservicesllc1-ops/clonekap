import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import dotenv from 'dotenv';
import { processRender } from './renderJob';
import { processTranscribe } from './transcribeJob';
import { processTTS, processTTSWithElevenLabs } from './ttsJob';

// Load environment variables
dotenv.config();

const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379', {
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
});

// Create workers for each queue
const renderWorker = new Worker('render', async (job) => {
  console.log(`Processing render job ${job.id}:`, job.data);
  return await processRender(job.data, job);
}, { 
  connection,
  concurrency: 1 // Only one render at a time due to resource constraints
});

const transcribeWorker = new Worker('transcribe', async (job) => {
  console.log(`Processing transcribe job ${job.id}:`, job.data);
  return await processTranscribe(job.data, job);
}, { 
  connection,
  concurrency: 3 // Allow multiple transcriptions
});

const ttsWorker = new Worker('tts', async (job) => {
  console.log(`Processing TTS job ${job.id}:`, job.data);
  
  // Use ElevenLabs if API key is available, otherwise use OpenAI
  if (process.env.ELEVENLABS_API_KEY) {
    return await processTTSWithElevenLabs(job.data, job);
  } else {
    return await processTTS(job.data, job);
  }
}, { 
  connection,
  concurrency: 2 // Allow multiple TTS jobs
});

// Event handlers for render worker
renderWorker.on('completed', (job, result) => {
  console.log(`Render job ${job.id} completed:`, result);
});

renderWorker.on('failed', (job, err) => {
  console.error(`Render job ${job.id} failed:`, err);
});

renderWorker.on('progress', (job, progress) => {
  console.log(`Render job ${job.id} progress: ${progress}%`);
});

// Event handlers for transcribe worker
transcribeWorker.on('completed', (job, result) => {
  console.log(`Transcribe job ${job.id} completed:`, result);
});

transcribeWorker.on('failed', (job, err) => {
  console.error(`Transcribe job ${job.id} failed:`, err);
});

transcribeWorker.on('progress', (job, progress) => {
  console.log(`Transcribe job ${job.id} progress: ${progress}%`);
});

// Event handlers for TTS worker
ttsWorker.on('completed', (job, result) => {
  console.log(`TTS job ${job.id} completed:`, result);
});

ttsWorker.on('failed', (job, err) => {
  console.error(`TTS job ${job.id} failed:`, err);
});

ttsWorker.on('progress', (job, progress) => {
  console.log(`TTS job ${job.id} progress: ${progress}%`);
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down workers gracefully...');
  await renderWorker.close();
  await transcribeWorker.close();
  await ttsWorker.close();
  await connection.quit();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down workers gracefully...');
  await renderWorker.close();
  await transcribeWorker.close();
  await ttsWorker.close();
  await connection.quit();
  process.exit(0);
});

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

console.log('Workers started successfully');
console.log('Render worker: processing render jobs');
console.log('Transcribe worker: processing transcription jobs');
console.log('TTS worker: processing text-to-speech jobs');
console.log('Press Ctrl+C to stop workers');
