import React from 'react';
import { useTranslation } from '../lib/i18n';

export function Support() {
  const { t } = useTranslation();
  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-4xl mx-auto relative z-10 text-center">
      <h1 className="text-4xl font-black text-white glow-text mb-6">{t('nav.support')}</h1>
      <div className="glass-panel p-8 rounded-2xl">
        <p className="text-zinc-300 text-lg mb-6">
          Need help? Join our community or open a ticket.
        </p>
        <a 
          href="/discord" 
          className="inline-block px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold transition-all shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:scale-105"
        >
          Open Support Ticket
        </a>
      </div>
    </div>
  );
}
