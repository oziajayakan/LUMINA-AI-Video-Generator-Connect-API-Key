import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GeneratedVideo, GenerationConfig, VideoStatus, SystemLog } from '../types';
import { generateVideo } from '../services/geminiService';
import { useAuth } from './AuthContext';

interface VideoContextType {
  history: GeneratedVideo[];
  queue: GeneratedVideo[];
  logs: SystemLog[];
  addToQueue: (config: GenerationConfig) => void;
  deleteVideo: (id: string) => void;
  retryVideo: (id: string) => void;
  clearLogs: () => void;
}

const VideoContext = createContext<VideoContextType | undefined>(undefined);

export const VideoProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<GeneratedVideo[]>([]);
  const [queue, setQueue] = useState<GeneratedVideo[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const { deductCredits, user, resetApiKey } = useAuth();

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('lumina_history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // Persist history
  useEffect(() => {
    localStorage.setItem('lumina_history', JSON.stringify(history));
  }, [history]);

  const addLog = useCallback((message: string, level: 'INFO' | 'WARN' | 'ERROR' = 'INFO') => {
    setLogs(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      level,
      message
    }, ...prev].slice(0, 100)); // Keep last 100 logs
  }, []);

  const processQueue = useCallback(async () => {
    if (isProcessing || queue.length === 0) return;

    setIsProcessing(true);
    const currentTask = queue[0];

    // Move from queue to history (as GENERATING)
    const activeVideo: GeneratedVideo = { ...currentTask, status: VideoStatus.GENERATING };
    setHistory(prev => [activeVideo, ...prev]);
    setQueue(prev => prev.slice(1)); // Remove from queue

    addLog(`Starting generation for: "${activeVideo.config.prompt.substring(0, 30)}..."`, 'INFO');

    try {
      const videoUrl = await generateVideo(activeVideo.config, (msg) => addLog(msg, 'INFO'));
      
      setHistory(prev => prev.map(v => 
        v.id === activeVideo.id 
          ? { ...v, status: VideoStatus.COMPLETED, url: videoUrl, downloadFilename: `lumina-${Date.now()}.mp4` } 
          : v
      ));
      addLog(`Successfully generated video ${activeVideo.id}`, 'INFO');
    } catch (error: any) {
      setHistory(prev => prev.map(v => 
        v.id === activeVideo.id 
          ? { ...v, status: VideoStatus.FAILED, error: error.message || 'Generation failed' } 
          : v
      ));
      
      const errorMessage = error.message || JSON.stringify(error);
      addLog(`Failed to generate video: ${errorMessage}`, 'ERROR');

      // Handle specific 404 error for Veo which requires API key re-selection
      if (errorMessage.includes("Requested entity was not found") || errorMessage.includes("404")) {
        addLog("API Key invalid or project access denied. Resetting key selection.", 'WARN');
        resetApiKey();
      }
    } finally {
      setIsProcessing(false);
    }
  }, [queue, isProcessing, addLog, resetApiKey]);

  // Trigger queue processing whenever queue changes
  useEffect(() => {
    if (queue.length > 0 && !isProcessing) {
        processQueue();
    }
  }, [queue, isProcessing, processQueue]);

  const addToQueue = (config: GenerationConfig) => {
    if (!deductCredits(5)) {
        alert("Insufficient credits!");
        return;
    }

    const newVideo: GeneratedVideo = {
      id: Math.random().toString(36).substr(2, 9),
      url: '',
      config,
      status: VideoStatus.QUEUED,
      createdAt: Date.now(),
    };

    setQueue(prev => [...prev, newVideo]);
    addLog(`Queued video generation. User: ${user?.username}`, 'INFO');
  };

  const deleteVideo = (id: string) => {
    setHistory(prev => prev.filter(v => v.id !== id));
    addLog(`Deleted video ${id}`, 'INFO');
  };

  const retryVideo = (id: string) => {
    const video = history.find(v => v.id === id);
    if (video) {
        addToQueue(video.config);
    }
  };

  const clearLogs = () => setLogs([]);

  return (
    <VideoContext.Provider value={{ history, queue, logs, addToQueue, deleteVideo, retryVideo, clearLogs }}>
      {children}
    </VideoContext.Provider>
  );
};

export const useVideo = () => {
  const context = useContext(VideoContext);
  if (!context) throw new Error('useVideo must be used within a VideoProvider');
  return context;
};