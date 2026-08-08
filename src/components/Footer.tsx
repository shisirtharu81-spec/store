import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';

export function Footer() {
  const { settings, siteSettings } = useStore();

  return (
    <footer className="mt-24 border-t border-white/5 bg-zinc-950/80 backdrop-blur-md relative z-10">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="md:col-span-1 space-y-4">
            <Link to="/" className="inline-block">
              {settings.logoUrl ? (
                <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={settings.logoUrl} alt={siteSettings.websiteName} className="h-8 w-auto" />
              ) : (
                <span className="text-2xl font-bold tracking-wider text-white glow-text uppercase">{siteSettings.websiteName || 'VOLEXMC'}</span>
              )}
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Experience the ultimate dark fantasy Minecraft server. Join thousands of players in an immersive world.
            </p>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/" className="hover:text-purple-400 transition">Home</Link></li>
              <li><Link to="/shop" className="hover:text-purple-400 transition">Store</Link></li>
              <li><Link to="/rules" className="hover:text-purple-400 transition">Rules</Link></li>
              <li><Link to="/ranking" className="hover:text-purple-400 transition">Ranking</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-zinc-400">
              <li><Link to="/how-to-play" className="hover:text-purple-400 transition">How To Play</Link></li>
              <li><a href={siteSettings.discordUrl} target="_blank" rel="noopener noreferrer" className="hover:text-purple-400 transition">Discord Server</a></li>
              <li><a href="#" className="hover:text-purple-400 transition">Contact Us</a></li>
              <li><a href="#" className="hover:text-purple-400 transition">Terms of Service</a></li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="bg-purple-900/20 border border-purple-500/20 rounded-xl p-4 text-center">
              <p className="text-zinc-300 text-sm mb-2">Join the server now</p>
              <div className="font-mono text-purple-300 font-bold tracking-wider select-all">
                {settings.serverIp}
              </div>
            </div>
          </div>
          
        </div>
        
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-zinc-500 text-sm">
            {siteSettings.footerText || `© ${new Date().getFullYear()} ${siteSettings.websiteName}. Not affiliated with Mojang AB.`}
          </p>
          <div className="flex gap-4 text-sm text-zinc-500">
            <a href="#" className="hover:text-white transition">Privacy</a>
            <a href="#" className="hover:text-white transition">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
