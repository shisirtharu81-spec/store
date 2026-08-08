import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ShoppingCart, Globe, ChevronDown, Coins, Shield } from 'lucide-react';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../lib/i18n';

const NAV_LINKS = [
  { key: 'nav.home', path: '/' },
  { key: 'nav.shop', path: '/shop' },
  { key: 'nav.rules', path: '/rules' },
  { key: 'nav.vote', path: '/vote' },
  { key: 'nav.staff', path: '/staff', fallback: 'Staff' },
];

const OTHER_LINKS = [
  { key: 'nav.support', path: '/support' },
  { key: 'nav.discord', path: '/discord' },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showOther, setShowOther] = useState(false);
  const [showLang, setShowLang] = useState(false);
  const [showCurr, setShowCurr] = useState(false);
  const location = useLocation();
  const { cart, currency, language, settings, siteSettings, setCurrency, setLanguage } = useStore();
  const { t } = useTranslation();

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <nav className="relative w-full">
      <div className="glass-panel rounded-2xl px-6 py-3 flex items-center justify-between">
          
        {/* Left: Logo & Desktop Links */}
        <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-3">
              {settings.logoUrl ? (
                <img onError={(e) => { e.currentTarget.src = "https://via.placeholder.com/150?text=No+Image"; }} src={settings.logoUrl} alt={siteSettings?.websiteName} className="h-8 w-auto" />
              ) : (
                <span className="text-2xl font-bold tracking-wider text-white glow-text uppercase">{siteSettings?.websiteName || 'VOLEXMC'}</span>
              )}
            </Link>
            
            <div className="hidden md:flex items-center gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.key}
                  to={link.path}
                  className={cn(
                    "relative px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ease-out hover:-translate-y-0.5 group",
                    location.pathname === link.path 
                      ? "bg-purple-500/20 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.2)]" 
                      : "text-zinc-300 hover:bg-purple-500/10 hover:text-white"
                  )}
                >
                  <span className="relative z-10 transition-transform duration-200 group-hover:scale-[1.03] inline-block">{link.fallback || t(link.key)}</span>
                </Link>
              ))}
              
              <div 
                className="relative group"
                onMouseEnter={() => setShowOther(true)}
                onMouseLeave={() => setShowOther(false)}
              >
                <button className="relative px-4 py-2 rounded-xl text-sm font-medium text-zinc-300 hover:bg-purple-500/10 hover:text-white flex items-center gap-1 transition-all duration-200 ease-out hover:-translate-y-0.5">
                  <span className="transition-transform duration-200 group-hover:scale-[1.03] inline-block">{t('nav.other')}</span> 
                  <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180" />
                </button>
                
                <AnimatePresence>
                  {showOther && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10, visibility: 'hidden' }}
                      animate={{ opacity: 1, y: 0, visibility: 'visible' }}
                      exit={{ opacity: 0, y: 10, visibility: 'hidden' }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                      className="absolute top-full left-0 mt-2 w-48 glass-panel rounded-xl overflow-hidden py-2 shadow-[0_4px_20px_rgba(168,85,247,0.15)]"
                    >
                      {OTHER_LINKS.map(link => (
                        <Link 
                          key={link.key} 
                          to={link.path}
                          className="block px-4 py-2 text-sm text-zinc-300 transition-colors duration-200 hover:bg-purple-500/20 hover:text-purple-200"
                        >
                          {t(link.key)}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="hidden md:flex items-center gap-4">
            <Link 
              to="/how-to-play" 
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:shadow-[0_0_25px_rgba(168,85,247,0.6)]"
            >
              {t('nav.howToPlay')}
            </Link>
            
            <div className="h-6 w-[1px] bg-white/10" />
            
            <div className="flex items-center gap-3">
              {/* Admin Panel Link */}
              <Link to="/admin" className="p-2 text-zinc-400 hover:text-purple-400 transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 drop-shadow-[0_0_8px_rgba(168,85,247,0)] hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" title="Admin Panel">
                <Shield className="w-5 h-5" />
              </Link>

              {/* Language Selector */}
              <div 
                className="relative"
                onMouseEnter={() => setShowLang(true)}
                onMouseLeave={() => setShowLang(false)}
              >
                <button className="p-2 text-zinc-400 hover:text-purple-400 transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 drop-shadow-[0_0_8px_rgba(168,85,247,0)] hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" title="Language">
                  <Globe className="w-5 h-5" />
                </button>
                <AnimatePresence>
                  {showLang && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full right-0 mt-2 w-32 glass-panel rounded-xl overflow-hidden py-2 shadow-xl"
                    >
                      {['English', 'Nepali', 'Hindi'].map(lang => (
                        <button 
                          key={lang} 
                          onClick={() => setLanguage(lang.toLowerCase())}
                          className={cn(
                            "w-full text-left px-4 py-2 text-sm hover:bg-purple-500/20 hover:text-purple-200",
                            language === lang.toLowerCase() ? "text-purple-400 font-bold" : "text-zinc-300"
                          )}
                        >
                          {lang}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Currency Selector */}
              <div 
                className="relative"
                onMouseEnter={() => setShowCurr(true)}
                onMouseLeave={() => setShowCurr(false)}
              >
                <button className="p-2 text-zinc-400 hover:text-purple-400 transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 drop-shadow-[0_0_8px_rgba(168,85,247,0)] hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]" title="Currency">
                  <Coins className="w-5 h-5" />
                </button>
                <AnimatePresence>
                  {showCurr && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full right-0 mt-2 w-32 glass-panel rounded-xl overflow-hidden py-2 shadow-xl"
                    >
                      {['USD', 'NPR', 'INR', 'EUR', 'GBP'].map(curr => (
                        <button 
                          key={curr}
                          onClick={() => setCurrency(curr)}
                          className={cn(
                            "w-full text-left px-4 py-2 text-sm hover:bg-purple-500/20 hover:text-purple-200",
                            currency === curr ? "text-purple-400 font-bold" : "text-zinc-300"
                          )}
                        >
                          {curr}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              
              <Link to="/cart" className="relative p-2 text-zinc-400 hover:text-purple-400 transition-all duration-200 hover:scale-110 hover:-translate-y-0.5 drop-shadow-[0_0_8px_rgba(168,85,247,0)] hover:drop-shadow-[0_0_8px_rgba(168,85,247,0.5)]">
                <ShoppingCart className="w-5 h-5" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-purple-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-zinc-300"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X /> : <Menu />}
          </button>
        </div>
      
      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden mt-4 overflow-hidden"
          >
            <div className="glass-panel rounded-2xl p-4 flex flex-col gap-2">
              {[...NAV_LINKS, { key: 'nav.howToPlay', path: '/how-to-play' }].map((link) => (
                <Link
                  key={link.key}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "px-4 py-3 rounded-xl text-sm font-medium",
                    location.pathname === link.path 
                      ? "bg-purple-500/20 text-purple-200" 
                      : "text-zinc-300 hover:bg-white/5"
                  )}
                >
                  {t(link.key)}
                </Link>
              ))}
              <Link
                to="/admin"
                onClick={() => setIsOpen(false)}
                className="px-4 py-3 rounded-xl text-sm font-medium text-zinc-300 hover:bg-white/5 flex items-center gap-2"
              >
                <Shield className="w-4 h-4" /> Admin Panel
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
