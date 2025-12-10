import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useVideo } from '../contexts/VideoContext';
import { Button } from '../components/Button';

export const Admin: React.FC = () => {
  const { user } = useAuth();
  const { logs, clearLogs, queue } = useVideo();

  if (!user?.isAdmin) {
    return <div className="text-white text-center mt-20">Access Denied</div>;
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-800 p-6 rounded-xl border border-brand-700">
           <h3 className="text-brand-400 text-sm font-medium uppercase tracking-wider mb-2">System Status</h3>
           <div className="flex items-center gap-2">
               <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
               <span className="text-2xl font-bold text-white">Operational</span>
           </div>
        </div>
        <div className="bg-brand-800 p-6 rounded-xl border border-brand-700">
           <h3 className="text-brand-400 text-sm font-medium uppercase tracking-wider mb-2">Active Queue</h3>
           <div className="text-2xl font-bold text-white">{queue.length} <span className="text-sm font-normal text-brand-500">jobs</span></div>
        </div>
        <div className="bg-brand-800 p-6 rounded-xl border border-brand-700">
           <h3 className="text-brand-400 text-sm font-medium uppercase tracking-wider mb-2">Total Users</h3>
           <div className="text-2xl font-bold text-white">1,248 <span className="text-sm font-normal text-brand-500">(Mock)</span></div>
        </div>
      </div>

      <div className="bg-brand-950 border border-brand-800 rounded-xl overflow-hidden">
        <div className="p-4 bg-brand-900 border-b border-brand-800 flex justify-between items-center">
            <h3 className="font-mono text-sm text-brand-300">System Logs</h3>
            <Button variant="ghost" onClick={clearLogs} className="text-xs">Clear Console</Button>
        </div>
        <div className="p-4 h-96 overflow-y-auto font-mono text-xs space-y-1">
            {logs.length === 0 && <span className="text-brand-700">No logs available...</span>}
            {logs.map(log => (
                <div key={log.id} className="flex gap-3">
                    <span className="text-brand-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={`${log.level === 'ERROR' ? 'text-red-500' : log.level === 'WARN' ? 'text-yellow-500' : 'text-green-400'} font-bold w-12`}>{log.level}</span>
                    <span className="text-brand-300">{log.message}</span>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};