export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  json: any; // Timeline JSON data
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Render {
  id: string;
  projectId: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  compositionId: string;
  fps: number;
  width: number;
  height: number;
  quality: number;
  scale: number;
  resultKey?: string;
  resultUrl?: string;
  error?: string;
  progress: number;
  jobId?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface Transcription {
  id: string;
  projectId: string;
  audioKey: string;
  text: string;
  language: string;
  vttContent?: string;
  jsonContent?: any;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface TTSJob {
  id: string;
  projectId: string;
  text: string;
  language: string;
  voice: string;
  audioKey?: string;
  audioUrl?: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
  error?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface JWTPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface CreateProjectRequest {
  name: string;
  description?: string;
  json: any;
}

export interface CreateRenderRequest {
  compositionId: string;
  fps?: number;
  width?: number;
  height?: number;
  quality?: number;
  scale?: number;
}

export interface CreateTranscriptionRequest {
  audioKey: string;
  language?: string;
}

export interface CreateTTSRequest {
  text: string;
  language?: string;
  voice?: string;
}
