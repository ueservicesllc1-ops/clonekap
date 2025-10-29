export interface TimelineData {
  tracks: Track[];
  duration: number; // in seconds
  fps: number;
  width: number;
  height: number;
}

export interface Track {
  id: string;
  name: string;
  type: 'video' | 'audio' | 'text' | 'image';
  items: TrackItem[];
  visible: boolean;
  locked: boolean;
  volume: number; // 0-1
}

export interface TrackItem {
  id: string;
  type: 'video' | 'audio' | 'text' | 'image';
  startTime: number; // in seconds
  duration: number; // in seconds
  src?: string; // URL for media files
  text?: string; // for text items
  alt?: string; // for image items
  
  // Position and size
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  zIndex?: number;
  
  // Visual properties
  opacity?: number;
  scale?: number;
  rotation?: number;
  
  // Text properties
  color?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right';
  
  // Audio properties
  volume?: number;
  loop?: boolean;
  
  // Animation properties
  animations?: Animation[];
  
  // Metadata
  metadata?: {
    [key: string]: any;
  };
}

export interface Animation {
  id: string;
  type: 'fadeIn' | 'fadeOut' | 'slideIn' | 'slideOut' | 'scale' | 'rotate';
  startTime: number; // relative to item start time
  duration: number;
  properties: {
    [key: string]: any;
  };
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  timelineData: TimelineData;
  createdAt: string;
  updatedAt: string;
  ownerId: string;
}

export interface RenderSettings {
  compositionId: string;
  fps: number;
  width: number;
  height: number;
  quality: number;
  scale: number;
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
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}
