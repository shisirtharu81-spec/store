import React from 'react';
import { useStore } from '../store/useStore';

export function Background() {
  const { settings } = useStore();
  
  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none bg-zinc-950">
      {settings.backgroundUrl && (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${settings.backgroundUrl})` }}
        />
      )}
      
      {/* Overlay to ensure text readability */}
      <div className="absolute inset-0 bg-zinc-950/70" />
      
      {/* Deep purple base glow */}
      <div className="absolute top-0 left-0 w-full h-[80vh] bg-gradient-to-b from-purple-950/40 to-transparent opacity-80" />
    </div>
  );
}
