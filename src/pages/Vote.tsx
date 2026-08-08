import React, { useEffect, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

export function Vote() {
  const [voteSites, setVoteSites] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchVoteSites = () => {
    setLoading(true);
    setError(false);
    fetch('/api/voteSites')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setVoteSites(data.filter(s => s.enabled !== false).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)));
        } else {
          setVoteSites([]);
        }
      })
      .catch(err => {
        console.error(err);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchVoteSites();
  }, []);

  return (
    <div className="pt-32 pb-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">VOTE FOR US</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto mb-6"></div>
          <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
            Vote for our server daily to receive amazing in-game rewards! 
            Every vote helps us grow and bring more players to the community.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-8 h-8 rounded-full border-4 border-purple-500 border-t-transparent animate-spin" />
            <span className="text-zinc-500 font-medium">Loading vote sites...</span>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <span className="text-red-400 font-bold">Failed to load vote sites.</span>
            <button onClick={fetchVoteSites} className="px-6 py-2 bg-purple-600/20 text-purple-400 rounded-xl hover:bg-purple-600/40 transition-colors">
              Retry
            </button>
          </div>
        ) : voteSites.length === 0 ? (
          <div className="text-center py-20 text-zinc-500 font-medium bg-black/20 rounded-2xl border border-white/5">
            No vote sites available.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {voteSites.map((site, index) => (
              <motion.div
                key={site.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="glass-panel p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all group flex flex-col h-full bg-black/40"
              >
                <div className="flex items-center gap-4 mb-4">
                  {site.image ? (
                    <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={site.image} alt={site.name} className="w-16 h-16 rounded-xl object-cover shadow-[0_0_15px_rgba(168,85,247,0.2)] group-hover:shadow-[0_0_20px_rgba(168,85,247,0.4)] transition-shadow" />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-purple-500/20 flex items-center justify-center text-3xl shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                      🗳️
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-purple-400 transition-colors">{site.name}</h3>
                    {site.reward && (
                      <span className="inline-block mt-1 bg-green-500/20 text-green-400 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                        Reward: {site.reward}
                      </span>
                    )}
                  </div>
                </div>
                
                {site.description && (
                  <p className="text-sm text-zinc-400 mb-6 flex-grow">{site.description}</p>
                )}
                
                <a 
                  href={site.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="mt-auto w-full py-3 px-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-colors shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                >
                  Vote Now <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
