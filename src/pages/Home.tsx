import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Play, Copy, Check, ChevronDown, MessageSquare, Link2, ExternalLink, ArrowRight, Zap, Shield, Users, Calendar } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';
import { useTranslation } from '../lib/i18n';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export function Home() {
  const { settings, siteSettings } = useStore();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Section Refs
  const heroRef = useRef<HTMLElement>(null);
  const gamemodesRef = useRef<HTMLElement>(null);
  const rankingRef = useRef<HTMLElement>(null);
  const shopRef = useRef<HTMLElement>(null);
  const faqRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  
  // Character/View Refs
  const char1Ref = useRef<HTMLDivElement>(null);
  const char2Ref = useRef<HTMLDivElement>(null);
  const char3Ref = useRef<HTMLDivElement>(null);
  const char4Ref = useRef<HTMLDivElement>(null);
  const char5Ref = useRef<HTMLDivElement>(null);
  const char6Ref = useRef<HTMLDivElement>(null);
  const smokeRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  
  
  const [staff, setStaff] = useState<any[]>([]);
  const [voteSites, setVoteSites] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/staff').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setStaff(data.filter(s => s.enabled !== false).sort((a,b) => (a.displayOrder || 0) - (b.displayOrder || 0)));
    }).catch(console.error);

    fetch('/api/voteSites').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setVoteSites(data.filter(v => v.enabled !== false).sort((a,b) => (a.displayOrder || 0) - (b.displayOrder || 0)));
    }).catch(console.error);
  }, []);

  const [serverStatus, setServerStatus] = useState<any>({ online: false, players: 0, max: 0, version: '' });
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [statusError, setStatusError] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/server/status');
        if (res.ok) {
          const data = await res.json();
          setServerStatus(data);
          setStatusError(false);
        }
      } catch (e) {
        // console.error('Failed to fetch server status');
        setStatusError(true);
      } finally {
        setLoadingStatus(false);
      }
    };
    fetchStatus();
    const interval = setInterval(fetchStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  useGSAP(() => {
    // 1. Hero flies from right
    if (char1Ref.current && heroRef.current) gsap.fromTo(char1Ref.current, 
      { x: '100vw', y: 100, rotation: 45, opacity: 0, scale: 0.5 },
      { 
        x: 0, y: 0, rotation: -10, opacity: 1, scale: 1,
        duration: 1.5,
        ease: "power4.out",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top center",
          end: "bottom top",
          scrub: 1
        }
      }
    );

    // 2. Knight jumps
    if (char2Ref.current && gamemodesRef.current) gsap.fromTo(char2Ref.current,
      { y: 300, scale: 0.8, opacity: 0, rotation: -15 },
      {
        y: -50, scale: 1.2, opacity: 1, rotation: 5,
        scrollTrigger: {
          trigger: gamemodesRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5
        }
      }
    );

    // 3. PvP player attacks
    if (char3Ref.current && rankingRef.current) gsap.fromTo(char3Ref.current,
      { x: '-50vw', rotation: -45, opacity: 0 },
      {
        x: 0, rotation: 10, opacity: 1,
        scrollTrigger: {
          trigger: rankingRef.current,
          start: "top 80%",
          end: "bottom top",
          scrub: 2
        }
      }
    );

    // 4. Merchant walks
    if (char4Ref.current && shopRef.current) gsap.fromTo(char4Ref.current,
      { x: '50vw', opacity: 0 },
      {
        x: 0, opacity: 1,
        scrollTrigger: {
          trigger: shopRef.current,
          start: "top 70%",
          end: "center center",
          scrub: 1
        }
      }
    );

    // 5. Wizard teleports
    if (char5Ref.current && faqRef.current) gsap.fromTo(char5Ref.current,
      { scale: 0, opacity: 0, rotation: 180 },
      {
        scale: 1, opacity: 1, rotation: 0,
        scrollTrigger: {
          trigger: faqRef.current,
          start: "top 70%",
          end: "center center",
          scrub: 1
        }
      }
    );

    // 6. Dragon rider flies
    if (char6Ref.current && footerRef.current) gsap.fromTo(char6Ref.current,
      { y: 300, x: -300, opacity: 0 },
      {
        y: -100, x: 0, opacity: 1,
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top bottom",
          end: "bottom bottom",
          scrub: 1
        }
      }
    );

    if (smokeRef.current && footerRef.current) gsap.fromTo(smokeRef.current,
      { scale: 0, opacity: 0 },
      {
        scale: 3, opacity: 0.8,
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top center",
          end: "bottom bottom",
          scrub: 1
        }
      }
    );
  }, { scope: containerRef });

  const copyIp = () => {
    navigator.clipboard.writeText(settings.serverIp);
    alert('IP Copied to clipboard!');
  };

  return (
    <div ref={containerRef} className="relative w-full overflow-hidden pt-24 pb-20">
            
      {/* --- CINEMATIC BACKGROUND ELEMENTS --- */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="bg-layer-1 absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[150px] mix-blend-screen" />
        <div className="bg-layer-2 absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-indigo-900/20 blur-[150px] mix-blend-screen" />
      </div>
      
      {/* HERO SECTION */}
      <section ref={heroRef} className="relative min-h-[85vh] flex items-center px-4 md:px-8 max-w-7xl mx-auto z-10 overflow-visible">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
          
          <div className="space-y-8 z-20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="inline-block px-4 py-2 rounded-full glass-panel border-purple-500/30 text-purple-300 text-sm font-semibold tracking-wide"
            >
              🔥 {t('home.newSeason', { default: 'NEW SEASON RELEASED' })}
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[1.1] tracking-tight"
            >
              {t('home.welcome')} <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-fuchsia-500 to-purple-600 glow-text inline-block uppercase">
                {siteSettings.websiteName || 'VOLEXMC'}
              </span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="text-lg md:text-xl text-zinc-300 max-w-lg leading-relaxed font-medium"
            >
              {t('home.desc')}
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="flex flex-wrap gap-4 pt-4"
            >
              <button 
                onClick={copyIp}
                className="group relative px-8 py-4 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold text-white transition-all shadow-[0_0_30px_rgba(168,85,247,0.3)] hover:shadow-[0_0_40px_rgba(168,85,247,0.5)] flex items-center gap-3 overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out" />
                <span className="relative flex items-center gap-2">
                  <Play className="w-5 h-5" fill="currentColor" />
                  {t('home.playNow')}
                </span>
              </button>
              
              <button 
                onClick={copyIp}
                className="px-6 py-4 glass-panel rounded-xl font-mono text-purple-300 hover:text-white transition-colors flex items-center gap-3 border border-purple-500/20 hover:border-purple-500/50"
              >
                {settings.serverIp} <Copy className="w-4 h-4" />
              </button>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="flex items-center gap-3 pt-6"
            >
              {loadingStatus ? (
                 <div className="h-10 flex items-center gap-3">
                   <div className="w-4 h-4 rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
                   <span className="text-zinc-500 text-sm">Pinging server...</span>
                 </div>
              ) : statusError ? (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" />
                  <span className="text-sm text-red-400 font-bold tracking-wide uppercase">Unable to fetch server status</span>
                </div>
              ) : serverStatus.online ? (
                <div className="flex flex-col gap-1 text-left">
                  <p className="text-sm text-zinc-400 font-medium">
                    <span className="text-green-400 font-bold">{serverStatus.players?.toLocaleString() || 0}</span> / {serverStatus.max?.toLocaleString() || 0} PLAYERS ONLINE
                  </p>
                  {serverStatus.version && (
                    <p className="text-xs text-purple-400/80 font-bold uppercase tracking-wider">Version: {serverStatus.version}</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444]" />
                  <span className="text-sm text-red-400 font-bold tracking-wide">SERVER OFFLINE</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section ref={gamemodesRef} className="py-20 relative z-20 overflow-visible">
        
        
        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0, duration: 0.5 }}
              className="glass-panel p-6 md:p-8 rounded-[2rem] flex flex-col items-center justify-center border border-white/5 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-colors bg-black/20 backdrop-blur-md"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg relative z-10">
                {loadingStatus ? '...' : (serverStatus.online ? serverStatus.players.toLocaleString() : 'Offline')}
              </div>
              <div className="text-sm text-zinc-400 font-bold uppercase tracking-[0.2em]">Players Online</div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="glass-panel p-6 md:p-8 rounded-[2rem] flex flex-col items-center justify-center border border-white/5 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-colors bg-black/20 backdrop-blur-md"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg relative z-10">
                {loadingStatus ? '...' : (serverStatus.online ? (serverStatus.max > 0 ? serverStatus.max.toLocaleString() : 'N/A') : 'N/A')}
              </div>
              <div className="text-sm text-zinc-400 font-bold uppercase tracking-[0.2em]">Max Players</div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="glass-panel p-6 md:p-8 rounded-[2rem] flex flex-col items-center justify-center border border-white/5 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-colors bg-black/20 backdrop-blur-md"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg relative z-10">
                {loadingStatus ? '...' : (serverStatus.online ? (serverStatus.version || 'Latest') : 'Offline')}
              </div>
              <div className="text-sm text-zinc-400 font-bold uppercase tracking-[0.2em]">Version</div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="glass-panel p-6 md:p-8 rounded-[2rem] flex flex-col items-center justify-center border border-white/5 shadow-xl relative overflow-hidden group hover:border-purple-500/30 transition-colors bg-black/20 backdrop-blur-md"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter drop-shadow-lg relative z-10">
                {siteSettings.discordUrl ? 'Join' : 'N/A'}
              </div>
              <div className="text-sm text-zinc-400 font-bold uppercase tracking-[0.2em]">Discord</div>
            </motion.div>
          </div>
        </div>
      </section>
      
      {/* FEATURES SECTION */}
      <section ref={rankingRef} className="py-32 relative z-20 overflow-visible">
        <div className="absolute right-0 top-1/4 pointer-events-none z-30 hidden md:block">
            
        </div>
        
        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-3xl mx-auto mb-20"
          >
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">WHY CHOOSE <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-purple-600">VOLEXMC</span>?</h2>
            <p className="text-zinc-400 text-xl font-medium leading-relaxed">We provide a premium, lag-free experience with custom features you won't find anywhere else. Built by players, for players.</p>
          </motion.div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: 'Lag-Free Experience', desc: 'Optimized server core ensuring smooth gameplay even with hundreds of players online.' },
              { icon: Shield, title: 'Active Moderation', desc: 'Our dedicated staff team is online 24/7 to ensure a fair and safe environment.' },
              { icon: Users, title: 'Amazing Community', desc: 'Join thousands of friendly players. Participate in community events and build together.' },
              { icon: Calendar, title: 'Weekly Updates', desc: 'We constantly release new content, bug fixes, and seasonal events.' },
              { icon: Play, title: 'Custom Game Modes', desc: 'From custom enchantments to unique dungeons, our game modes are built from scratch.' },
              { icon: Copy, title: 'Balanced Economy', desc: 'A carefully crafted player-driven economy where every item has true value.' },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="glass-panel p-8 rounded-[2rem] group hover:bg-white/[0.04] border border-white/5 hover:border-purple-500/30 transition-all duration-500 relative overflow-hidden backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.3)]"
              >
                {/* Hover gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-center mb-6 text-purple-400 group-hover:scale-110 group-hover:bg-purple-500 group-hover:text-white group-hover:border-purple-400 transition-all duration-500 shadow-lg">
                    <feature.icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4 tracking-tight">{feature.title}</h3>
                  <p className="text-zinc-400 leading-relaxed font-medium text-lg">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      
      {/* CTA SECTION (SHOP / MERCHANT) */}
      <section ref={shopRef} className="py-32 relative z-20 overflow-visible">
        
        <div className="absolute left-1/2 -translate-x-1/2 top-0 pointer-events-none z-30 flex items-center justify-center">
            
        </div>

        <div className="max-w-6xl mx-auto px-4 md:px-8 mt-40">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="glass-panel rounded-[3rem] p-12 md:p-24 text-center relative overflow-hidden border border-purple-500/30 shadow-[0_0_100px_rgba(168,85,247,0.15)] backdrop-blur-xl"
          >
            {/* Background glow for CTA */}
            <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 to-transparent pointer-events-none" />
            <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-600/40 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay pointer-events-none" />
            
            <div className="relative z-10">
              <h2 className="text-5xl md:text-7xl font-black text-white mb-8 tracking-tight">READY TO START YOUR <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-500">ADVENTURE?</span></h2>
              <p className="text-xl md:text-2xl text-zinc-300 mb-12 max-w-3xl mx-auto font-medium">Join our community today and experience Minecraft like never before. The portal is open.</p>
              
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <button onClick={copyIp} className="px-12 py-6 bg-purple-600 hover:bg-purple-500 rounded-2xl font-black text-white text-xl transition-all shadow-[0_0_40px_rgba(168,85,247,0.5)] hover:shadow-[0_0_60px_rgba(168,85,247,0.7)] hover:scale-105 flex items-center gap-4">
                  <Play className="w-7 h-7" fill="currentColor" />
                  JOIN {settings.serverIp}
                </button>
                <Link to="/shop" className="px-12 py-6 glass-panel border border-white/10 hover:border-white/30 hover:bg-white/5 rounded-2xl font-bold text-white text-xl transition-all hover:scale-105 flex items-center gap-4">
                  Visit Store <ArrowRight className="w-6 h-6" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FAQ SECTION (WIZARD) */}
      
      {/* Staff Section */}
      {staff.length > 0 && (
        <section className="py-20 relative z-20 overflow-visible max-w-7xl mx-auto px-4">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">OUR STAFF</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto"></div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {staff.map((member, i) => (
              <motion.div 
                key={member.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel p-6 rounded-2xl flex flex-col items-center border border-white/5 hover:border-purple-500/30 transition-colors bg-black/40 text-center group"
              >
                <div className="w-24 h-24 rounded-2xl overflow-hidden mb-4 border-2 border-purple-500/30 group-hover:border-purple-500 transition-colors shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                  {member.avatarUrl ? (
                    <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={member.avatarUrl} alt={member.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-4xl">👤</div>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{member.name}</h3>
                <span className="text-xs font-bold px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full uppercase tracking-wider mb-3">{member.role}</span>
                
                {member.discordUsername && (
                  <div className="text-sm text-zinc-400 mt-2 flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-indigo-400" />
                    {member.discordUsername}
                  </div>
                )}
                {member.discordProfileUrl && (
                  <a href={member.discordProfileUrl} target="_blank" rel="noreferrer" className="mt-3 text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1">
                    <Link2 className="w-3 h-3" /> Profile
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Vote Section */}
      <section className="py-20 relative z-20 overflow-visible max-w-7xl mx-auto px-4" id="vote">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]">VOTE FOR US</h2>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent mx-auto"></div>
          <p className="text-zinc-400 mt-4 max-w-2xl mx-auto">Vote daily to support the server and earn amazing in-game rewards!</p>
        </motion.div>

        {voteSites.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {voteSites.map((site, i) => (
              <motion.div 
                key={site.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-panel p-6 rounded-2xl flex flex-col border border-white/5 hover:border-purple-500/30 transition-colors bg-black/40 group"
              >
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center shrink-0">
                    {site.image ? <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={site.image} alt="" className="w-full h-full object-cover" /> : <ExternalLink className="w-6 h-6 text-zinc-500" />}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{site.name}</h3>
                    {site.reward && <div className="text-sm text-green-400 font-bold">Reward: {site.reward}</div>}
                  </div>
                </div>
                {site.description && <p className="text-sm text-zinc-400 mb-6 flex-grow">{site.description}</p>}
                
                <a 
                  href={site.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="mt-auto w-full py-3 bg-purple-600/20 hover:bg-purple-600 border border-purple-500/30 hover:border-purple-500 rounded-xl text-center text-white font-bold transition-all flex items-center justify-center gap-2"
                >
                  Vote Now <ExternalLink className="w-4 h-4" />
                </a>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 glass-panel rounded-2xl border border-white/5 text-zinc-500">
            No vote sites available at the moment.
          </div>
        )}
      </section>

      <section ref={faqRef}
 className="py-20 relative z-20 overflow-visible text-center">
        <div className="absolute right-10 md:right-32 top-10 pointer-events-none z-30">
            
        </div>
        <div className="max-w-4xl mx-auto px-4 relative z-10">
           <h2 className="text-4xl md:text-5xl font-black text-white mb-6">HAVE QUESTIONS?</h2>
           <p className="text-zinc-400 text-lg mb-8">Our wizards have compiled the most common questions here.</p>
        </div>
      </section>

      {/* FOOTER SECTION (DRAGON RIDER & SMOKE) */}
      <section ref={footerRef} className="pt-20 pb-40 relative z-20 overflow-visible text-center border-t border-purple-500/20 mt-20">
        <div className="absolute left-1/2 -translate-x-1/2 -top-40 pointer-events-none z-30 flex items-center justify-center">
            <div ref={smokeRef} className="absolute w-[400px] h-[400px] bg-purple-600/30 blur-[80px] rounded-full mix-blend-screen" />
            
        </div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 mt-32">
           <h2 className="text-4xl font-black text-white mb-6 glow-text">SEE YOU IN THE GAME!</h2>
        </div>
      </section>
      
    </div>
  );
}

