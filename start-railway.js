#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting CloneKap on Railway...');

// Start backend
console.log('📡 Starting backend...');
const backend = spawn('node', ['dist/index.js'], {
  cwd: path.join(__dirname, 'backend'),
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: process.env.PORT || 3000
  }
});

// Start worker
console.log('⚙️ Starting worker...');
const worker = spawn('node', ['dist/worker.js'], {
  cwd: path.join(__dirname, 'worker'),
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production'
  }
});

// Start frontend
console.log('🎨 Starting frontend...');
const frontend = spawn('npm', ['start'], {
  cwd: path.join(__dirname, 'frontend'),
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: process.env.PORT || 3000
  }
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('🛑 Shutting down...');
  backend.kill();
  worker.kill();
  frontend.kill();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('🛑 Shutting down...');
  backend.kill();
  worker.kill();
  frontend.kill();
  process.exit(0);
});

// Handle process errors
backend.on('error', (err) => {
  console.error('Backend error:', err);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

frontend.on('error', (err) => {
  console.error('Frontend error:', err);
});

console.log('✅ All services started successfully!');
