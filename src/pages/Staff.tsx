import React, { useEffect, useState } from 'react';
import { Shield, Crown, Star, Wrench, ShieldAlert } from 'lucide-react';
import { useStore } from '../store/useStore';

export function Staff() {
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await fetch('/api/staff');
        const data = await res.json();
        setStaff(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStaff();
  }, []);

  const getRoleIcon = (role: string) => {
    const r = role.toLowerCase();
    if (r.includes('owner') || r.includes('founder')) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (r.includes('admin')) return <ShieldAlert className="w-5 h-5 text-red-400" />;
    if (r.includes('mod')) return <Shield className="w-5 h-5 text-green-400" />;
    if (r.includes('dev') || r.includes('builder')) return <Wrench className="w-5 h-5 text-blue-400" />;
    return <Star className="w-5 h-5 text-purple-400" />;
  };

  const getRoleColor = (role: string) => {
    const r = role.toLowerCase();
    if (r.includes('owner') || r.includes('founder')) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    if (r.includes('admin')) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (r.includes('mod')) return 'text-green-400 bg-green-500/10 border-green-500/20';
    if (r.includes('dev') || r.includes('builder')) return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
  };

  return (
    <div className="min-h-screen pt-32 pb-20 px-4 md:px-8 max-w-7xl mx-auto relative z-10">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-black text-white glow-text mb-4 tracking-tight">Our Team</h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">Meet the dedicated staff members who keep our community safe, fun, and running smoothly.</p>
      </div>

      {loading ? (
        <div className="text-center text-zinc-400">Loading staff members...</div>
      ) : staff.length === 0 ? (
        <div className="text-center text-zinc-400">No staff members found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {staff.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)).map(member => (
            <div key={member.id} className="glass-panel p-6 rounded-3xl border border-white/10 flex flex-col items-center text-center transition-all duration-300 hover:scale-105 hover:bg-white/5 hover:border-white/20">
              <div className="w-24 h-24 rounded-full bg-black/40 border-2 border-white/10 overflow-hidden mb-4 relative">
                <img 
                  src={member.avatarUrl || `https://minotar.net/helm/${member.name || member.username || 'steve'}/100.png`} 
                  alt={member.name || member.username}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/100?text=?" }}
                />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{member.name || member.username}</h3>
              <div className={`px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5 ${getRoleColor(member.role)}`}>
                {getRoleIcon(member.role)}
                {member.role}
              </div>
              {member.description && (
                <p className="text-zinc-400 text-sm mt-4 leading-relaxed">{member.description}</p>
              )}
              {member.discordUsername && (
                <div className="mt-4 flex flex-col items-center gap-2 w-full">
                  <div className="text-sm text-zinc-300 font-medium bg-black/40 px-3 py-1.5 rounded-lg border border-white/5 w-full truncate">
                    Discord: <span className="text-white">{member.discordUsername}</span>
                  </div>
                  {member.discordProfileUrl && (
                    <a href={member.discordProfileUrl} target="_blank" rel="noopener noreferrer" className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg transition-colors w-full font-bold">
                      View Profile
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
