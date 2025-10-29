import fs from 'fs';
import path from 'path';
import OpenAI from 'openai';
import { uploadBuffer } from './services/storage';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TTSJobData {
  ttsJobId: string;
  projectId: string;
  text: string;
  language: string;
  voice: string;
}

const VOICE_MAP: { [key: string]: string } = {
  'alloy': 'alloy',
  'echo': 'echo',
  'fable': 'fable',
  'onyx': 'onyx',
  'nova': 'nova',
  'shimmer': 'shimmer',
  'male': 'onyx',
  'female': 'nova',
  'neutral': 'alloy'
};

export async function processTTS(data: TTSJobData, job: any) {
  const { ttsJobId, projectId, text, language, voice } = data;
  
  try {
    console.log(`Starting TTS for project ${projectId}, text: ${text.substring(0, 50)}...`);
    
    // Update job progress
    await job.updateProgress(10);
    
    // Create temp directory
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `tts-${ttsJobId}.mp3`);
    
    // Ensure temp directory exists
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // Map voice to OpenAI voice
    const openaiVoice = VOICE_MAP[voice] || 'alloy';
    
    console.log(`Using voice: ${openaiVoice} for language: ${language}`);
    
    // Generate TTS with OpenAI
    console.log('Generating TTS with OpenAI...');
    const response = await openai.audio.speech.create({
      model: 'tts-1',
      voice: openaiVoice as any,
      input: text,
      response_format: 'mp3'
    });
    
    await job.updateProgress(50);
    
    // Save audio to temp file
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(audioPath, buffer);
    
    console.log(`TTS audio generated: ${buffer.length} bytes`);
    
    // Upload audio to B2
    const audioKey = `tts/${projectId}/${ttsJobId}.mp3`;
    await uploadBuffer(audioKey, buffer, 'audio/mpeg');
    
    await job.updateProgress(90);
    
    // Clean up temp file
    try {
      fs.unlinkSync(audioPath);
    } catch (error) {
      console.warn('Failed to delete temp TTS file:', error);
    }
    
    await job.updateProgress(100);
    
    console.log(`TTS completed for project ${projectId}`);
    
    return {
      audioKey,
      duration: estimateDuration(buffer.length),
      voice: openaiVoice,
      language,
      size: buffer.length
    };
    
  } catch (error) {
    console.error('TTS error:', error);
    
    // Clean up temp file if it exists
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `tts-${ttsJobId}.mp3`);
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

// Estimate audio duration based on file size (rough approximation)
function estimateDuration(fileSizeBytes: number): number {
  // Rough estimate: 128kbps MP3 = ~16KB per second
  const bytesPerSecond = 16000;
  return Math.round(fileSizeBytes / bytesPerSecond);
}

// Alternative TTS implementation using ElevenLabs (if API key is provided)
export async function processTTSWithElevenLabs(data: TTSJobData, job: any) {
  const { ttsJobId, projectId, text, language, voice } = data;
  
  if (!process.env.ELEVENLABS_API_KEY) {
    throw new Error('ElevenLabs API key not configured');
  }
  
  try {
    console.log(`Starting ElevenLabs TTS for project ${projectId}`);
    
    await job.updateProgress(10);
    
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `tts-elevenlabs-${ttsJobId}.mp3`);
    
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    // ElevenLabs API call
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}`, {
      method: 'POST',
      headers: {
        'Accept': 'audio/mpeg',
        'Content-Type': 'application/json',
        'xi-api-key': process.env.ELEVENLABS_API_KEY
      },
      body: JSON.stringify({
        text: text,
        model_id: 'eleven_monolingual_v1',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.5
        }
      })
    });
    
    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.status} ${response.statusText}`);
    }
    
    await job.updateProgress(50);
    
    // Save audio
    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(audioPath, buffer);
    
    // Upload to B2
    const audioKey = `tts/${projectId}/${ttsJobId}.mp3`;
    await uploadBuffer(audioKey, buffer, 'audio/mpeg');
    
    await job.updateProgress(90);
    
    // Clean up
    try {
      fs.unlinkSync(audioPath);
    } catch (error) {
      console.warn('Failed to delete temp TTS file:', error);
    }
    
    await job.updateProgress(100);
    
    return {
      audioKey,
      duration: estimateDuration(buffer.length),
      voice,
      language,
      size: buffer.length,
      provider: 'elevenlabs'
    };
    
  } catch (error) {
    console.error('ElevenLabs TTS error:', error);
    
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const audioPath = path.join(tempDir, `tts-elevenlabs-${ttsJobId}.mp3`);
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
