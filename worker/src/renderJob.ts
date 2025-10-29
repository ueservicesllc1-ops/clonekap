import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { uploadFile } from './services/storage';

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

export async function processRender(data: RenderJobData, job: any) {
  const { renderId, projectId, compositionId, fps, width, height, quality, scale } = data;
  
  try {
    console.log(`Starting render for project ${projectId}, composition: ${compositionId}`);
    
    // Update job progress
    await job.updateProgress(5);
    
    // Create temp directory
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const outputPath = path.join(tempDir, `render-${renderId}.mp4`);
    
    // Ensure temp directory exists
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    await job.updateProgress(10);
    
    // Prepare Remotion render command
    const remotionArgs = [
      'remotion',
      'render',
      compositionId,
      outputPath,
      '--codec=h264',
      `--quality=${quality}`,
      `--scale=${scale}`,
      `--fps=${fps}`,
      `--width=${width}`,
      `--height=${height}`,
      '--props',
      JSON.stringify({
        projectId,
        renderId,
        fps,
        width,
        height,
        quality,
        scale
      })
    ];
    
    console.log('Running Remotion render command:', `npx ${remotionArgs.join(' ')}`);
    
    // Execute Remotion render
    await new Promise<void>((resolve, reject) => {
      const remotionProcess = spawn('npx', remotionArgs, {
        stdio: 'pipe',
        env: {
          ...process.env,
          PUPPETEER_EXECUTABLE_PATH: process.env.PUPPETEER_EXECUTABLE_PATH || '/usr/bin/chromium',
          REMOTION_TEMP_DIR: tempDir
        }
      });
      
      let progress = 10;
      
      remotionProcess.stdout?.on('data', (data) => {
        const output = data.toString();
        console.log('Remotion output:', output);
        
        // Parse progress from Remotion output
        const progressMatch = output.match(/Rendering frame (\d+)\/(\d+)/);
        if (progressMatch) {
          const currentFrame = parseInt(progressMatch[1]);
          const totalFrames = parseInt(progressMatch[2]);
          progress = Math.min(90, 10 + (currentFrame / totalFrames) * 80);
          job.updateProgress(progress);
        }
      });
      
      remotionProcess.stderr?.on('data', (data) => {
        const error = data.toString();
        console.error('Remotion error:', error);
      });
      
      remotionProcess.on('close', (code) => {
        if (code === 0) {
          console.log('Remotion render completed successfully');
          resolve();
        } else {
          reject(new Error(`Remotion render failed with exit code ${code}`));
        }
      });
      
      remotionProcess.on('error', (error) => {
        console.error('Remotion process error:', error);
        reject(error);
      });
    });
    
    await job.updateProgress(85);
    
    // Check if output file exists
    if (!fs.existsSync(outputPath)) {
      throw new Error('Render output file not found');
    }
    
    const stats = fs.statSync(outputPath);
    if (stats.size === 0) {
      throw new Error('Render output file is empty');
    }
    
    console.log(`Render completed: ${stats.size} bytes`);
    
    // Optional: Optimize with FFmpeg
    const optimizedPath = path.join(tempDir, `render-optimized-${renderId}.mp4`);
    try {
      await optimizeVideo(outputPath, optimizedPath);
      
      // Use optimized version if it's smaller
      const optimizedStats = fs.statSync(optimizedPath);
      if (optimizedStats.size < stats.size) {
        console.log(`Using optimized version: ${optimizedStats.size} bytes`);
        fs.renameSync(optimizedPath, outputPath);
      } else {
        fs.unlinkSync(optimizedPath);
      }
    } catch (optimizeError) {
      console.warn('FFmpeg optimization failed, using original:', optimizeError);
      if (fs.existsSync(optimizedPath)) {
        fs.unlinkSync(optimizedPath);
      }
    }
    
    await job.updateProgress(90);
    
    // Upload to B2
    const videoKey = `renders/${projectId}/${renderId}.mp4`;
    await uploadFile(videoKey, outputPath, 'video/mp4');
    
    await job.updateProgress(95);
    
    // Clean up temp files
    try {
      fs.unlinkSync(outputPath);
    } catch (error) {
      console.warn('Failed to delete temp render file:', error);
    }
    
    await job.updateProgress(100);
    
    console.log(`Render completed for project ${projectId}`);
    
    return {
      videoKey,
      size: fs.statSync ? fs.statSync(outputPath).size : 0,
      duration: await getVideoDuration(outputPath),
      fps,
      width,
      height,
      quality,
      scale
    };
    
  } catch (error) {
    console.error('Render error:', error);
    
    // Clean up temp files
    const tempDir = process.env.REMOTION_TEMP_DIR || '/tmp/remotion';
    const outputPath = path.join(tempDir, `render-${renderId}.mp4`);
    const optimizedPath = path.join(tempDir, `render-optimized-${renderId}.mp4`);
    
    try {
      if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
      }
      if (fs.existsSync(optimizedPath)) {
        fs.unlinkSync(optimizedPath);
      }
    } catch (cleanupError) {
      console.warn('Failed to clean up temp files:', cleanupError);
    }
    
    throw error;
  }
}

async function optimizeVideo(inputPath: string, outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const ffmpegArgs = [
      '-i', inputPath,
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-crf', '23',
      '-c:a', 'aac',
      '-b:a', '128k',
      '-movflags', '+faststart',
      '-y', // Overwrite output file
      outputPath
    ];
    
    const ffmpegProcess = spawn('ffmpeg', ffmpegArgs, {
      stdio: 'pipe'
    });
    
    ffmpegProcess.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`FFmpeg failed with exit code ${code}`));
      }
    });
    
    ffmpegProcess.on('error', (error) => {
      reject(error);
    });
  });
}

async function getVideoDuration(videoPath: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const ffprobeArgs = [
      '-v', 'quiet',
      '-print_format', 'json',
      '-show_format',
      videoPath
    ];
    
    const ffprobeProcess = spawn('ffprobe', ffprobeArgs, {
      stdio: 'pipe'
    });
    
    let output = '';
    
    ffprobeProcess.stdout?.on('data', (data) => {
      output += data.toString();
    });
    
    ffprobeProcess.on('close', (code) => {
      if (code === 0) {
        try {
          const info = JSON.parse(output);
          const duration = parseFloat(info.format.duration);
          resolve(duration);
        } catch (error) {
          reject(new Error('Failed to parse FFprobe output'));
        }
      } else {
        reject(new Error(`FFprobe failed with exit code ${code}`));
      }
    });
    
    ffprobeProcess.on('error', (error) => {
      reject(error);
    });
  });
}
