import React, { useState, useEffect } from 'react';
import { useStore, Product, Category } from '../store/useStore';
import { Search, ShoppingCart, Info, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from '../lib/i18n';

export function Shop() {
  const { products, categories, currency, addToCart, cart, servers, siteSettings } = useStore();
  const { serverSlug, categorySlug } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { t } = useTranslation();

  const enabledServers = servers.filter(s => s.enabled);
  const activeServer = enabledServers.find(s => s.slug === serverSlug) || enabledServers[0];

  useEffect(() => {
    if (!serverSlug && enabledServers.length > 0) {
      navigate(`/shop/${enabledServers[0].slug}`, { replace: true });
    }
  }, [serverSlug, enabledServers, navigate]);

  useEffect(() => {
    if (activeServer && siteSettings) {
      document.title = `${siteSettings.websiteName} ${activeServer.name} Store`;
    }
  }, [activeServer, siteSettings]);

  if (!activeServer) {
    return <div className="pt-32 pb-24 text-center text-white">No servers configured.</div>;
  }

  const serverProducts = products.filter(p => p.active && p.serverId === activeServer.id);
  const serverCategories = categories.filter(c => c.active && (c.serverId === 'all' || !c.serverId || c.serverId === activeServer.id)).sort((a,b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  // Find category id from slug, or fallback to 'all'
  let activeCategory = 'all';
  if (categorySlug) {
    const matched = serverCategories.find(c => (c.slug || c.id) === categorySlug);
    if (matched) activeCategory = matched.id;
  }

  const handleServerClick = (slug: string) => {
    navigate(`/shop/${slug}`);
  };

  const handleCategoryClick = (catSlugOrId: string) => {
    if (catSlugOrId === 'all') {
      navigate(`/shop/${activeServer.slug}`);
    } else {
      navigate(`/shop/${activeServer.slug}/${catSlugOrId}`);
    }
  };

  const filteredProducts = serverProducts.filter(p => {
    const matchesCat = activeCategory === 'all' || p.categoryId === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  }).sort((a,b) => a.displayOrder - b.displayOrder);

  const getCurrencySymbol = (curr: string) => {
    const map: Record<string, string> = { USD: '$', EUR: '€', GBP: '£', INR: '₹', NPR: '₨' };
    return map[curr] || '$';
  };
  const getRate = (curr: string) => {
    const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, INR: 83.12, NPR: 133.4 };
    return rates[curr] || 1;
  };
  const formatPrice = (price: number) => {
    const rate = getRate(currency);
    return `${getCurrencySymbol(currency)}${(price * rate).toFixed(2)}`;
  };

  return (
    <div className="pt-32 pb-24 min-h-screen px-4 md:px-8 max-w-7xl mx-auto flex flex-col gap-8 relative z-10">
      
      {/* Server Switcher */}
      <div className="flex flex-col items-center mb-8">
        <div className="flex bg-black/40 p-2 rounded-2xl border border-white/10 overflow-x-auto max-w-full">
          {enabledServers.map(s => {
            const isActive = activeServer.id === s.id;
            return (
              <button
                key={s.id}
                onClick={() => handleServerClick(s.slug)}
                className={cn(
                  "px-8 py-3 rounded-xl font-bold transition-all duration-200 whitespace-nowrap",
                  isActive
                    ? "bg-purple-600 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] scale-105"
                    : "text-zinc-400 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className={isActive ? "glow-text" : ""}>
                  {s.slug === 'survival' ? '🟢 ' : s.slug === 'lifesteal' ? '🔴 ' : ''}
                  {s.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar / Categories */}
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="glass-panel p-6 rounded-2xl sticky top-32">
            <h2 className="text-xl font-bold text-white mb-6">{t('shop.categories')}</h2>
            
            <div className="space-y-2">
              <button
                onClick={() => handleCategoryClick('all')}
                className={cn(
                  "w-full text-left px-4 py-3 rounded-xl transition-all font-medium hover:-translate-y-[2px]",
                  activeCategory === 'all' 
                    ? "bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]" 
                    : "text-zinc-400 hover:bg-white/5 hover:text-white"
                )}
              >
                {t('shop.allItems')}
              </button>
              {serverCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.slug || cat.id)}
                  className={cn(
                    "w-full text-left px-4 py-3 rounded-xl transition-all font-medium hover:-translate-y-[2px]",
                    activeCategory === cat.id 
                      ? "bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]" 
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeServer.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <h1 className="text-4xl font-black text-white glow-text mb-2">{activeServer.name} Server</h1>
                <p className="text-zinc-400">Explore {activeServer.name} server ranks, crates, keys and other items.</p>
                <p className="text-purple-400 text-sm mt-1">{serverProducts.length} Products</p>
              </motion.div>
            </AnimatePresence>
            
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
              <input 
                type="text" 
                placeholder={t('shop.search')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full sm:w-64 bg-black/40 border border-white/10 text-white rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-purple-500/50 transition-colors placeholder:text-zinc-600"
              />
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProducts.map(product => {
                const inCart = cart.some(item => item.product.id === product.id);
                
                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -20 }}
                    transition={{ duration: 0.3, ease: "easeOut" }}
                    key={product.id}
                    className="glass-panel rounded-2xl overflow-hidden flex flex-col group border border-purple-500/10 hover:border-purple-500/40 hover:-translate-y-2 hover:shadow-[0_10px_30px_rgba(168,85,247,0.15)] transition-all duration-300 relative z-10"
                  >
                    <div className="relative aspect-square bg-zinc-900/50 p-6 flex items-center justify-center overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                      
                      {product.salePrice < product.price && (
                        <div className="absolute top-4 left-4 z-20 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-[0_0_15px_rgba(239,68,68,0.5)]">
                          SALE
                        </div>
                      )}

                      <div className="absolute top-4 right-4 z-20 text-xs font-bold px-2 py-1 rounded-lg bg-black/60 text-zinc-300 border border-white/10">
                        {activeServer.name}
                      </div>
                      
                      {product.image ? (
                        <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={product.image} alt={product.name} className="w-full h-full object-contain relative z-0 group-hover:scale-110 transition-transform duration-500" />
                      ) : (
                        <div className="w-32 h-32 bg-purple-900/40 border border-purple-500/30 rounded-xl relative z-0 group-hover:rotate-12 transition-transform duration-500 flex items-center justify-center">
                          <span className="text-4xl">💎</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="p-6 flex flex-col flex-1">
                      <div className="text-xs text-purple-400 font-semibold mb-2 uppercase tracking-wider">
                        {categories.find(c => c.id === product.categoryId)?.name || 'Misc'}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{product.name}</h3>
                      <p className="text-sm text-zinc-400 line-clamp-2 mb-6 flex-1">
                        {product.description}
                      </p>
                      
                      <div className="flex items-end justify-between mt-auto">
                        <div>
                          {product.salePrice < product.price && (
                            <div className="text-xs text-zinc-500 line-through mb-1">
                              {formatPrice(product.price)}
                            </div>
                          )}
                          <div className="text-2xl font-bold text-white glow-text">
                            {formatPrice(product.salePrice || product.price)}
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => addToCart(product)}
                          disabled={inCart}
                          className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center transition-all",
                            inCart 
                              ? "bg-green-500/20 text-green-400 border border-green-500/30" 
                              : "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:scale-105"
                          )}
                        >
                          {inCart ? <Check className="w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            
            {filteredProducts.length === 0 && (
              <div className="col-span-full py-20 text-center text-zinc-500">
                No products found matching your search.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
