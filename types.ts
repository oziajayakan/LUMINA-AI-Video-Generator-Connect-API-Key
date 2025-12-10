export enum VideoStatus {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}

export type AspectRatio = '16:9' | '9:16';
export type Resolution = '720p' | '1080p';

export interface GenerationConfig {
  prompt: string;
  negativePrompt?: string;
  resolution: Resolution;
  aspectRatio: AspectRatio;
  seed?: number;
}

export interface GeneratedVideo {
  id: string;
  url: string; // Blob URL
  thumbnailUrl?: string; // Placeholder or first frame
  config: GenerationConfig;
  status: VideoStatus;
  createdAt: number;
  duration?: number;
  error?: string;
  downloadFilename?: string;
}

export interface User {
  id: string;
  username: string;
  credits: number;
  isAdmin: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: number;
  level: 'INFO' | 'WARN' | 'ERROR';
  message: string;
  details?: any;
}

export interface AppState {
  queue: GeneratedVideo[];
  history: GeneratedVideo[];
  user: User;
  systemLogs: SystemLog[];
}