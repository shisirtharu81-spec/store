import React from 'react';
import { useTranslation } from '../lib/i18n';
import { useStore } from '../store/useStore';

export function Discord() {
  const { t } = useTranslation();
  const { siteSettings } = useStore();
  
  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-4xl mx-auto relative z-10 text-center">
      <h1 className="text-4xl font-black text-white glow-text mb-6">{t('nav.discord')}</h1>
      <div className="glass-panel p-8 rounded-2xl">
        <p className="text-zinc-300 text-lg mb-6">
          Join our official Discord server to chat with the community and stay updated!
        </p>
        <a 
          href={siteSettings.discordUrl || '#'} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-block px-8 py-4 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(88,101,242,0.4)] hover:scale-105"
        >
          Join Discord
        </a>
      </div>
    </div>
  );
}
