import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Search, Info, ChevronDown, ChevronUp, Link as LinkIcon, Gavel, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { cn } from '../lib/utils';
import { useLocation } from 'react-router-dom';

const DynamicIcon = ({ name, className }: { name: string, className?: string }) => {
  const IconComponent = (LucideIcons as any)[name] || LucideIcons.FileText;
  return <IconComponent className={className} />;
};

export function Rules() {
  const location = useLocation();
  const [rules, setRules] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeServer, setActiveServer] = useState('all');
  const [expandedRules, setExpandedRules] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rulesRes, catRes] = await Promise.all([
          fetch('/api/rules').then(r => r.json()),
          fetch('/api/ruleCategories').then(r => r.json())
        ]);
        setRules(rulesRes.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)));
        setCategories(catRes.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (!loading && location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        // Auto expand if it's a rule
        if (id.startsWith('rule-')) {
          const ruleId = id.replace('rule-', '');
          setExpandedRules(prev => ({ ...prev, [ruleId]: true }));
          // Add a temporary highlight effect
          el.classList.add('ring-2', 'ring-purple-500', 'ring-offset-4', 'ring-offset-black');
          setTimeout(() => el.classList.remove('ring-2', 'ring-purple-500', 'ring-offset-4', 'ring-offset-black'), 2000);
        }
      }
    }
  }, [loading, location.hash]);

  const filteredCategories = useMemo(() => {
    return categories.filter(c => c.enabled && (activeServer === 'all' || c.server === 'global' || c.server === activeServer));
  }, [categories, activeServer]);

  const filteredRules = useMemo(() => {
    return rules.filter(r => {
      if (!r.enabled) return false;
      if (activeServer !== 'all' && r.server !== 'global' && r.server !== activeServer) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const cat = categories.find(c => c.id === r.categoryId)?.name || '';
        return (
          r.title?.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q) ||
          r.punishment?.toLowerCase().includes(q) ||
          cat.toLowerCase().includes(q) ||
          r.examples?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [rules, activeServer, searchQuery, categories]);

  const lastUpdated = useMemo(() => {
    if (rules.length === 0) return 'Never';
    const dates = rules.map(r => new Date(r.updatedAt || r.createdAt || 0).getTime());
    return new Date(Math.max(...dates)).toLocaleDateString();
  }, [rules]);

  const toggleExpandAll = (expand: boolean) => {
    const newExpanded: Record<string, boolean> = {};
    filteredRules.forEach(r => { newExpanded[r.id] = expand; });
    setExpandedRules(newExpanded);
  };

  const copyLink = (ruleId: string) => {
    const url = `${window.location.origin}${window.location.pathname}#rule-${ruleId}`;
    navigator.clipboard.writeText(url);
    // Optional: show a quick toast here if needed
  };

  if (loading) return (
    <div className="pt-32 pb-24 min-h-screen px-4 flex justify-center text-zinc-400">Loading Rules...</div>
  );

  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-7xl mx-auto relative z-10">
      
      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-900/40 border border-purple-500/30 text-purple-400 mb-6 shadow-[0_0_20px_rgba(168,85,247,0.3)]">
          <Gavel className="w-8 h-8" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-white glow-text mb-4 uppercase">VolexMC Server Rules</h1>
        <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
          Please read and understand all server rules before playing. Ignorance of the rules does not exempt you from punishment.
        </p>
      </div>

      {/* Info Panel */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-white">{rules.filter(r => r.enabled).length}</span>
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold mt-1 flex items-center gap-1"><Shield className="w-3 h-3" /> Total Rules</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-white">24/7</span>
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold mt-1 flex items-center gap-1"><Shield className="w-3 h-3" /> Server Protection</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-2xl font-black text-white">{categories.filter(c => c.enabled).length}</span>
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold mt-1 flex items-center gap-1"><Info className="w-3 h-3" /> Active Categories</span>
        </div>
        <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-bold text-white mt-1">{lastUpdated}</span>
          <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold mt-1 flex items-center gap-1"><Calendar className="w-3 h-3" /> Last Updated</span>
        </div>
      </div>

      {/* Important Notice */}
      <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-purple-500 border-white/10 bg-purple-500/5 mb-12">
        <div className="flex gap-4 items-start">
          <Info className="w-6 h-6 text-purple-400 shrink-0 mt-1" />
          <div>
            <h3 className="text-lg font-bold text-white mb-2">⚠️ IMPORTANT</h3>
            <p className="text-zinc-300">By playing on VOLEXMC, you agree to follow all server rules and staff instructions. Rules may be updated when necessary.</p>
            <p className="text-zinc-500 text-sm mt-2">Last Updated: {lastUpdated}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Sidebar / Controls */}
        <div className="lg:w-72 shrink-0 space-y-6">
          <div className="sticky top-28 space-y-6">
            
            {/* Server Filter */}
            <div className="glass-panel p-2 rounded-xl border border-white/10 flex p-1 bg-black/40">
              <button onClick={() => setActiveServer('all')} className={cn("flex-1 py-2 rounded-lg font-bold text-sm transition-all", activeServer === 'all' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white')}>ALL RULES</button>
              <button onClick={() => setActiveServer('survival')} className={cn("flex-1 py-2 rounded-lg font-bold text-sm transition-all", activeServer === 'survival' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white')}>SURVIVAL</button>
              <button onClick={() => setActiveServer('lifesteal')} className={cn("flex-1 py-2 rounded-lg font-bold text-sm transition-all", activeServer === 'lifesteal' ? 'bg-purple-600 text-white' : 'text-zinc-400 hover:text-white')}>LIFESTEAL</button>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search rules..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white focus:border-purple-500 transition-colors"
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button onClick={() => toggleExpandAll(true)} className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-sm font-bold transition-all">Expand All</button>
              <button onClick={() => toggleExpandAll(false)} className="flex-1 bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2 rounded-lg text-sm font-bold transition-all">Collapse All</button>
            </div>

            {/* Category Nav - Desktop */}
            <div className="hidden lg:block glass-panel p-4 rounded-2xl border border-white/10 max-h-[50vh] overflow-y-auto">
              <h3 className="text-white font-bold mb-4 uppercase tracking-wider text-sm px-2">Categories</h3>
              <div className="space-y-1">
                {filteredCategories.map(cat => (
                  <button 
                    key={cat.id}
                    onClick={() => {
                      document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors text-left"
                  >
                    <DynamicIcon name={cat.icon} className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium truncate">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Category Nav - Mobile */}
            <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
              {filteredCategories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => {
                    document.getElementById(`cat-${cat.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-zinc-400 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <DynamicIcon name={cat.icon} className="w-4 h-4 text-purple-500" />
                  <span className="text-sm font-medium">{cat.name}</span>
                </button>
              ))}
            </div>

          </div>
        </div>

        {/* Rules Content */}
        <div className="flex-1 space-y-12">
          {filteredCategories.length === 0 ? (
             <div className="text-center py-20 glass-panel rounded-2xl border border-white/10">
               <Shield className="w-16 h-16 text-zinc-600 mx-auto mb-4" />
               <h3 className="text-2xl font-bold text-white mb-2">No rules found</h3>
               <p className="text-zinc-400">Try adjusting your search or filters.</p>
             </div>
          ) : (
            filteredCategories.map(category => {
              const catRules = filteredRules.filter(r => r.categoryId === category.id);
              if (catRules.length === 0) return null;

              return (
                <div key={category.id} id={`cat-${category.id}`} className="scroll-mt-32">
                  <div className="flex items-center gap-4 mb-6 border-b border-white/10 pb-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                      <DynamicIcon name={category.icon} className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">{category.name}</h2>
                      {category.description && <p className="text-zinc-400 text-sm mt-1">{category.description}</p>}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <AnimatePresence initial={false}>
                      {catRules.map((rule, idx) => {
                        const isExpanded = expandedRules[rule.id];
                        const ruleNumber = (idx + 1).toString().padStart(2, '0');
                        
                        return (
                          <motion.div 
                            key={rule.id}
                            id={`rule-${rule.id}`}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="glass-panel rounded-xl border border-white/10 overflow-hidden hover:border-purple-500/30 transition-all hover:-translate-y-0.5 hover:shadow-[0_8px_30px_rgba(168,85,247,0.1)] group scroll-mt-32"
                          >
                            <button 
                              onClick={() => setExpandedRules(prev => ({ ...prev, [rule.id]: !isExpanded }))}
                              className="w-full p-5 flex items-start sm:items-center gap-4 text-left"
                            >
                              <div className="text-purple-500 font-mono font-bold text-lg pt-1 sm:pt-0 shrink-0">
                                #{ruleNumber}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="text-lg font-bold text-white mb-1 group-hover:text-purple-400 transition-colors">{rule.title}</h3>
                                <p className="text-zinc-400 text-sm line-clamp-1">{rule.description}</p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className={cn(
                                  "hidden sm:inline-flex px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border",
                                  rule.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                  rule.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                  rule.severity === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                )}>
                                  {rule.severity}
                                </span>
                                <div className="p-1 rounded-md bg-white/5 text-zinc-400 group-hover:bg-white/10 transition-colors">
                                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                </div>
                              </div>
                            </button>

                            <AnimatePresence>
                              {isExpanded && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2 }}
                                  className="border-t border-white/5 bg-black/20"
                                >
                                  <div className="p-5 sm:pl-14 space-y-6">
                                    
                                    <div className="prose prose-invert max-w-none text-zinc-300">
                                      <p className="whitespace-pre-wrap leading-relaxed">{rule.description}</p>
                                    </div>

                                    {rule.examples && (
                                      <div className="grid sm:grid-cols-2 gap-4">
                                        {rule.examples.includes('✓') || rule.examples.includes('Allowed') ? (
                                          // Parse out allowed/not allowed if formatted that way
                                          <div className="col-span-2 text-zinc-300 text-sm whitespace-pre-wrap bg-white/5 p-4 rounded-xl border border-white/5">
                                            {rule.examples}
                                          </div>
                                        ) : (
                                          <div className="col-span-2 text-zinc-300 text-sm whitespace-pre-wrap bg-white/5 p-4 rounded-xl border border-white/5">
                                            <h4 className="text-white font-bold mb-2">Examples:</h4>
                                            {rule.examples}
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {rule.additionalNotes && (
                                      <div className="text-zinc-400 text-sm italic">
                                        Note: {rule.additionalNotes}
                                      </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/5">
                                      {rule.punishment && (
                                        <div className="flex items-center gap-2 text-sm bg-red-500/10 text-red-200 px-3 py-1.5 rounded-lg border border-red-500/20">
                                          <Gavel className="w-4 h-4 text-red-400" />
                                          <span className="font-medium">Punishment: <span className="text-red-400 font-bold">{rule.punishment}</span></span>
                                        </div>
                                      )}
                                      
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); copyLink(rule.id); }}
                                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors ml-auto"
                                      >
                                        <LinkIcon className="w-4 h-4" />
                                        <span>Copy Link</span>
                                      </button>
                                    </div>
                                    
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                          </motion.div>
                        )
                      })}
                    </AnimatePresence>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
      
    </div>
  );
}
