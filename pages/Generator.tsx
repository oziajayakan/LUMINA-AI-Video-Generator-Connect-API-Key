import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useVideo } from '../contexts/VideoContext';
import { Button } from '../components/Button';
import { GenerationConfig, Resolution, AspectRatio } from '../types';

export const Generator: React.FC = () => {
  const { hasApiKey, selectApiKey, user } = useAuth();
  const { addToQueue, queue } = useVideo();
  
  const [prompt, setPrompt] = useState('');
  const [resolution, setResolution] = useState<Resolution>('720p');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    
    const config: GenerationConfig = {
      prompt,
      resolution,
      aspectRatio,
    };
    
    addToQueue(config);
    setPrompt(''); // Clear prompt
  };

  const isQueueFull = queue.length >= 3;

  if (!hasApiKey) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
        <div className="p-4 bg-brand-800 rounded-full">
            <svg className="w-12 h-12 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
        </div>
        <h2 className="text-3xl font-bold text-white">Connect to Gemini Veo</h2>
        <p className="text-brand-400 max-w-md">
          To generate high-quality AI videos, you need to connect your Google Cloud Project with a paid billing account.
        </p>
        <Button onClick={selectApiKey} className="px-8 py-3 text-lg">
          Connect API Key
        </Button>
        <p className="text-xs text-brand-500">
            See billing docs at <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-brand-300">ai.google.dev</a>
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Input */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-brand-800 rounded-xl p-6 shadow-xl border border-brand-700">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-semibold text-white">New Generation</h2>
             <span className="text-xs font-mono text-brand-400 bg-brand-900 px-2 py-1 rounded border border-brand-700">
                Model: veo-3.1-fast-generate-preview
             </span>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-brand-300 mb-1">Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="A futuristic cyberpunk city with neon lights in the rain..."
                className="w-full h-32 bg-brand-900 border border-brand-700 rounded-lg p-3 text-white placeholder-brand-600 focus:ring-2 focus:ring-brand-accent focus:border-transparent resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-brand-300 mb-1">Resolution</label>
                 <div className="flex space-x-2 bg-brand-900 p-1 rounded-lg border border-brand-700">
                    {(['720p', '1080p'] as Resolution[]).map(res => (
                        <button
                            key={res}
                            onClick={() => setResolution(res)}
                            className={`flex-1 py-2 text-sm rounded-md transition-colors ${resolution === res ? 'bg-brand-700 text-white shadow' : 'text-brand-400 hover:text-white'}`}
                        >
                            {res}
                        </button>
                    ))}
                 </div>
               </div>

               <div>
                 <label className="block text-sm font-medium text-brand-300 mb-1">Aspect Ratio</label>
                 <div className="flex space-x-2 bg-brand-900 p-1 rounded-lg border border-brand-700">
                    {(['16:9', '9:16'] as AspectRatio[]).map(ratio => (
                        <button
                            key={ratio}
                            onClick={() => setAspectRatio(ratio)}
                            className={`flex-1 py-2 text-sm rounded-md transition-colors ${aspectRatio === ratio ? 'bg-brand-700 text-white shadow' : 'text-brand-400 hover:text-white'}`}
                        >
                            {ratio}
                        </button>
                    ))}
                 </div>
               </div>
            </div>

            <div className="pt-4 border-t border-brand-700 flex justify-between items-center">
               <div className="text-sm text-brand-400">
                 Cost: <span className="text-brand-accent font-bold">5 Credits</span>
               </div>
               <Button 
                 onClick={handleGenerate} 
                 disabled={!prompt || isQueueFull || (user?.credits || 0) < 5}
                 isLoading={isQueueFull}
                 className="w-full md:w-auto min-w-[150px]"
               >
                 {isQueueFull ? 'Queue Full' : 'Generate Video'}
               </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Tips & Status */}
      <div className="space-y-6">
        <div className="bg-brand-800 rounded-xl p-6 border border-brand-700">
            <h3 className="text-lg font-medium text-white mb-3">Tips for Great Results</h3>
            <ul className="space-y-2 text-sm text-brand-400">
                <li className="flex gap-2">
                    <span className="text-brand-accent">•</span>
                    <span>Be specific about lighting (e.g., "cinematic lighting", "golden hour").</span>
                </li>
                <li className="flex gap-2">
                    <span className="text-brand-accent">•</span>
                    <span>Describe camera movement (e.g., "pan right", "zoom in").</span>
                </li>
                <li className="flex gap-2">
                    <span className="text-brand-accent">•</span>
                    <span>Mention style (e.g., "photorealistic", "anime", "3D render").</span>
                </li>
            </ul>
        </div>
        
        {queue.length > 0 && (
            <div className="bg-brand-800 rounded-xl p-6 border border-brand-700">
                <h3 className="text-lg font-medium text-white mb-3">Queue Status</h3>
                <div className="space-y-3">
                    {queue.map((item, idx) => (
                        <div key={item.id} className="bg-brand-900 p-3 rounded-lg border border-brand-700 flex items-center justify-between">
                            <span className="text-xs text-brand-400 truncate max-w-[70%]">{item.config.prompt}</span>
                            <span className="text-xs bg-brand-700 text-brand-200 px-2 py-1 rounded">#{idx + 1}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};