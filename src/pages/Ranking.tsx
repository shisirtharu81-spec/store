import React from 'react';
import { motion } from 'motion/react';
import { Trophy, Swords, Clock, Star } from 'lucide-react';
import { cn } from '../lib/utils';

const MOCK_RANKINGS = [
  { id: 1, name: 'Technoblade_fan', points: 15420, kills: 3402, playtime: '420h' },
  { id: 2, name: 'DreamSlayer', points: 14200, kills: 2901, playtime: '380h' },
  { id: 3, name: 'MinerMaster', points: 12500, kills: 2100, playtime: '450h' },
  { id: 4, name: 'PvPGod_99', points: 11200, kills: 2800, playtime: '200h' },
  { id: 5, name: 'SteveTheHero', points: 9800, kills: 1500, playtime: '500h' },
  { id: 6, name: 'AlexTheGreat', points: 8500, kills: 1200, playtime: '150h' },
  { id: 7, name: 'EnderDragonLover', points: 7200, kills: 800, playtime: '300h' },
  { id: 8, name: 'CreeperHugger', points: 6500, kills: 500, playtime: '250h' },
  { id: 9, name: 'DiamondPicker', points: 5400, kills: 400, playtime: '180h' },
  { id: 10, name: 'NoobMaster69', points: 4200, kills: 100, playtime: '120h' },
];

export function Ranking() {
  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-5xl mx-auto relative z-10">
      
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 mb-6 shadow-[0_0_20px_rgba(234,179,8,0.3)]">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white glow-text mb-4">TOP PLAYERS</h1>
        <p className="text-zinc-400 text-lg">The greatest warriors of VolexMC. Do you have what it takes to be here?</p>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-purple-500/20">
        
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-4 md:p-6 border-b border-white/5 text-sm font-bold text-zinc-400 uppercase tracking-wider bg-black/40">
          <div className="col-span-2 md:col-span-1 text-center">Rank</div>
          <div className="col-span-6 md:col-span-5">Player</div>
          <div className="col-span-4 md:col-span-2 text-right md:text-left flex items-center justify-end md:justify-start gap-2"><Star className="w-4 h-4 hidden md:block" /> Points</div>
          <div className="hidden md:flex col-span-2 items-center gap-2"><Swords className="w-4 h-4" /> Kills</div>
          <div className="hidden md:flex col-span-2 items-center gap-2"><Clock className="w-4 h-4" /> Playtime</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-white/5">
          {MOCK_RANKINGS.map((player, index) => (
            <motion.div 
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="grid grid-cols-12 gap-4 p-4 md:p-6 items-center hover:bg-white/5 transition-colors group"
            >
              <div className="col-span-2 md:col-span-1 text-center">
                <span className={cn(
                  "inline-flex items-center justify-center w-8 h-8 rounded-full font-bold",
                  index === 0 ? "bg-yellow-500 text-black shadow-[0_0_15px_rgba(234,179,8,0.5)]" :
                  index === 1 ? "bg-zinc-300 text-black shadow-[0_0_15px_rgba(212,212,216,0.5)]" :
                  index === 2 ? "bg-amber-700 text-white shadow-[0_0_15px_rgba(180,83,9,0.5)]" :
                  "bg-zinc-800 text-zinc-400"
                )}>
                  {index + 1}
                </span>
              </div>
              
              <div className="col-span-6 md:col-span-5 flex items-center gap-4">
                <span className="font-bold text-white text-lg">{player.name}</span>
              </div>
              
              <div className="col-span-4 md:col-span-2 text-right md:text-left font-mono font-bold text-purple-400">
                {player.points.toLocaleString()}
              </div>
              
              <div className="hidden md:block col-span-2 font-mono text-zinc-300">
                {player.kills.toLocaleString()}
              </div>
              
              <div className="hidden md:block col-span-2 font-mono text-zinc-500">
                {player.playtime}
              </div>
            </motion.div>
          ))}
        </div>
        
      </div>
      
    </div>
  );
}
