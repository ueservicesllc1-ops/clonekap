import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import { downloadFile, uploadBuffer } from './services/storage';
import { io } from 'socket.io-client';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TranscribeJobData {
  transcriptionId: string;
  projectId: string;
  audioKey: string;
  language: string;
}

export async function processTranscribe(data: TranscribeJobData, job: any) {
  const { transcriptionId, projectId, audioKey, language } = data;
  
  try {
    console.log(`Starting transcription for project ${projectId}, audio: ${audioKey}`);
    
    // Update job progress
    await job.updateProgress(10);
    
    // Create temp directory
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `audio-${transcriptionId}.mp3`);
    
    // Ensure temp directory exists
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // Download audio file from B2
    console.log('Downloading audio file from B2...');
    await downloadFile(audioKey, audioPath);
    await job.updateProgress(30);
    
    // Check if file exists and has content
    if (!fs.existsSync(audioPath)) {
      throw new Error('Audio file not found after download');
    }
    
    const stats = fs.statSync(audioPath);
    if (stats.size === 0) {
      throw new Error('Audio file is empty');
    }
    
    console.log(`Audio file downloaded: ${stats.size} bytes`);
    
    // Transcribe with OpenAI Whisper
    console.log('Starting Whisper transcription...');
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(audioPath),
      model: 'whisper-1',
      language: language || 'en',
      response_format: 'verbose_json',
      timestamp_granularities: ['word', 'segment']
    });
    
    await job.updateProgress(70);
    
    // Generate VTT content
    const vttContent = generateVTT(transcription.segments || []);
    
    // Prepare result data
    const resultData = {
      text: transcription.text,
      language: transcription.language || language,
      duration: transcription.duration,
      segments: transcription.segments,
      words: transcription.words
    };
    
    // Upload VTT file to B2
    const vttKey = `transcriptions/${projectId}/${transcriptionId}.vtt`;
    await uploadBuffer(vttKey, Buffer.from(vttContent), 'text/vtt');
    
    // Upload JSON file to B2
    const jsonKey = `transcriptions/${projectId}/${transcriptionId}.json`;
    await uploadBuffer(jsonKey, Buffer.from(JSON.stringify(resultData, null, 2)), 'application/json');
    
    await job.updateProgress(90);
    
    // Clean up temp file
    try {
      fs.unlinkSync(audioPath);
    } catch (error) {
      console.warn('Failed to delete temp audio file:', error);
    }
    
    await job.updateProgress(100);
    
    console.log(`Transcription completed for project ${projectId}`);
    
    return {
      text: transcription.text,
      language: transcription.language || language,
      duration: transcription.duration,
      vttKey,
      jsonKey,
      segments: transcription.segments?.length || 0,
      words: transcription.words?.length || 0
    };
    
  } catch (error) {
    console.error('Transcription error:', error);
    
    // Clean up temp file if it exists
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `audio-${transcriptionId}.mp3`);
    try {
      if (fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
    } catch (cleanupError) {
      console.warn('Failed to clean up temp file:', cleanupError);
    }
    
    throw error;
  }
}

function generateVTT(segments: any[]): string {
  let vtt = 'WEBVTT\n\n';
  
  segments.forEach((segment, index) => {
    const start = formatTime(segment.start);
    const end = formatTime(segment.end);
    const text = segment.text.trim();
    
    vtt += `${index + 1}\n`;
    vtt += `${start} --> ${end}\n`;
    vtt += `${text}\n\n`;
  });
  
  return vtt;
}

function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
}
