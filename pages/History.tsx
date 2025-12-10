import React from 'react';
import { useVideo } from '../contexts/VideoContext';
import { VideoStatus } from '../types';
import { Button } from '../components/Button';

export const History: React.FC = () => {
  const { history, deleteVideo, retryVideo } = useVideo();

  if (history.length === 0) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-bold text-brand-300 mb-2">No videos yet</h2>
        <p className="text-brand-500">Go to the Create tab to generate your first video.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white">Your Creations</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {history.map((video) => (
          <div key={video.id} className="bg-brand-800 rounded-xl overflow-hidden border border-brand-700 hover:border-brand-500 transition-colors flex flex-col h-full">
            <div className="aspect-video bg-black relative flex items-center justify-center">
              {video.status === VideoStatus.COMPLETED && (
                <video 
                  src={video.url} 
                  controls 
                  className="w-full h-full object-contain" 
                  loop 
                  playsInline 
                />
              )}
              {video.status === VideoStatus.GENERATING && (
                <div className="text-center">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-accent mx-auto mb-2"></div>
                  <span className="text-brand-300 text-sm animate-pulse">Rendering...</span>
                </div>
              )}
              {video.status === VideoStatus.FAILED && (
                 <div className="text-red-400 flex flex-col items-center p-4 text-center">
                    <svg className="w-8 h-8 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span className="text-xs">{video.error || "Generation Failed"}</span>
                 </div>
              )}
            </div>
            
            <div className="p-4 flex flex-col flex-1">
              <div className="flex-1">
                  <p className="text-white text-sm line-clamp-2 mb-2" title={video.config.prompt}>
                    {video.config.prompt}
                  </p>
                  <div className="flex gap-2 mb-3">
                      <span className="text-xs bg-brand-900 text-brand-400 px-2 py-1 rounded border border-brand-700">{video.config.resolution}</span>
                      <span className="text-xs bg-brand-900 text-brand-400 px-2 py-1 rounded border border-brand-700">{video.config.aspectRatio}</span>
                  </div>
              </div>

              <div className="flex gap-2 mt-auto pt-3 border-t border-brand-700">
                {video.status === VideoStatus.COMPLETED && (
                  <a 
                    href={video.url} 
                    download={video.downloadFilename} 
                    className="flex-1 bg-brand-700 hover:bg-brand-600 text-white text-xs py-2 rounded text-center transition-colors"
                  >
                    Download MP4
                  </a>
                )}
                {video.status === VideoStatus.FAILED && (
                    <Button variant="ghost" className="flex-1 text-xs py-1" onClick={() => retryVideo(video.id)}>
                        Retry
                    </Button>
                )}
                <button 
                    onClick={() => deleteVideo(video.id)}
                    className="p-2 text-brand-500 hover:text-red-500 transition-colors"
                    title="Delete"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};