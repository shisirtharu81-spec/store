import React from 'react';
import { useStore } from '../store/useStore';
import { Settings } from 'lucide-react';
import { Background } from './Background';

export function Maintenance() {
  const { siteSettings } = useStore();
  
  return (
    <div className="min-h-screen flex items-center justify-center relative z-10 px-4">
      <Background />
      <div className="glass-panel p-10 md:p-16 rounded-[2rem] max-w-2xl text-center border border-purple-500/30 shadow-[0_0_50px_rgba(168,85,247,0.15)] flex flex-col items-center">
        <div className="w-20 h-20 bg-purple-600/20 rounded-full flex items-center justify-center mb-8 border border-purple-500/50">
          <Settings className="w-10 h-10 text-purple-400 animate-spin-slow" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white mb-6 uppercase tracking-tight glow-text">
          Under Maintenance
        </h1>
        <p className="text-lg md:text-xl text-zinc-300 mb-8 leading-relaxed">
          {siteSettings.maintenanceMessage || 'We are currently performing scheduled maintenance. We will be back online shortly.'}
        </p>
        {siteSettings.maintenanceEndTime && (
          <div className="mb-8 px-6 py-3 bg-purple-600/20 border border-purple-500/30 rounded-xl inline-block">
            <div className="text-purple-300 text-sm font-bold uppercase tracking-wider mb-1">Expected Return</div>
            <div className="text-white font-mono text-xl">{new Date(siteSettings.maintenanceEndTime).toLocaleString()}</div>
          </div>
        )}
        <div className="text-sm text-zinc-500 font-bold uppercase tracking-widest">
          {siteSettings.websiteName || 'VOLEXMC'}
        </div>
      </div>
    </div>
  );
}
