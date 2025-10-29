import { Queue, QueueScheduler, Worker } from 'bullmq';
import IORedis from 'ioredis';

const connection = new IORedis(process.env.REDIS_URL || 'redis://redis:6379', {
  maxRetriesPerRequest: 3,
  retryDelayOnFailover: 100,
});

// Create queues
export const renderQueue = new Queue('render', { connection });
export const transcribeQueue = new Queue('transcribe', { connection });
export const ttsQueue = new Queue('tts', { connection });

// Create queue schedulers
export const renderScheduler = new QueueScheduler('render', { connection });
export const transcribeScheduler = new QueueScheduler('transcribe', { connection });
export const ttsScheduler = new QueueScheduler('tts', { connection });

// Job types
export interface RenderJobData {
  renderId: string;
  projectId: string;
  compositionId: string;
  fps: number;
  width: number;
  height: number;
  quality: number;
  scale: number;
  userId: string;
}

export interface TranscribeJobData {
  transcriptionId: string;
  projectId: string;
  audioKey: string;
  language: string;
}

export interface TTSJobData {
  ttsJobId: string;
  projectId: string;
  text: string;
  language: string;
  voice: string;
}

// Job options
export const jobOptions = {
  removeOnComplete: 10,
  removeOnFail: 5,
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 2000,
  },
};

// Add jobs
export async function addRenderJob(data: RenderJobData) {
  return await renderQueue.add('render', data, {
    ...jobOptions,
    priority: 1, // High priority for renders
  });
}

export async function addTranscribeJob(data: TranscribeJobData) {
  return await transcribeQueue.add('transcribe', data, {
    ...jobOptions,
    priority: 2, // Medium priority for transcription
  });
}

export async function addTTSJob(data: TTSJobData) {
  return await ttsQueue.add('tts', data, {
    ...jobOptions,
    priority: 3, // Lower priority for TTS
  });
}

// Get job status
export async function getJobStatus(queueName: string, jobId: string) {
  const queue = getQueueByName(queueName);
  const job = await queue.getJob(jobId);
  
  if (!job) {
    return null;
  }
  
  return {
    id: job.id,
    name: job.name,
    data: job.data,
    progress: job.progress,
    state: await job.getState(),
    returnvalue: job.returnvalue,
    failedReason: job.failedReason,
    processedOn: job.processedOn,
    finishedOn: job.finishedOn,
  };
}

// Get queue by name
function getQueueByName(queueName: string): Queue {
  switch (queueName) {
    case 'render':
      return renderQueue;
    case 'transcribe':
      return transcribeQueue;
    case 'tts':
      return ttsQueue;
    default:
      throw new Error(`Unknown queue: ${queueName}`);
  }
}

// Clean up old jobs
export async function cleanOldJobs() {
  await renderQueue.clean(24 * 60 * 60 * 1000, 100, 'completed'); // 24 hours
  await renderQueue.clean(7 * 24 * 60 * 60 * 1000, 50, 'failed'); // 7 days
  await transcribeQueue.clean(24 * 60 * 60 * 1000, 100, 'completed');
  await transcribeQueue.clean(7 * 24 * 60 * 60 * 1000, 50, 'failed');
  await ttsQueue.clean(24 * 60 * 60 * 1000, 100, 'completed');
  await ttsQueue.clean(7 * 24 * 60 * 60 * 1000, 50, 'failed');
}

// Graceful shutdown
export async function closeQueues() {
  await renderQueue.close();
  await transcribeQueue.close();
  await ttsQueue.close();
  await renderScheduler.close();
  await transcribeScheduler.close();
  await ttsScheduler.close();
  await connection.quit();
}
