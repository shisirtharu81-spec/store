import React, { useState, useEffect } from 'react';
import { api } from './Admin';
import { MessageSquare, RefreshCw, Key, Shield, ShieldAlert, Link as LinkIcon, Unlink, CheckCircle, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';

const DISCORD_SNOWFLAKE_REGEX = /^\d{17,20}$/;

export function AdminDiscord({ token }: { token: string }) {
  const [settings, setSettings] = useState<any>({});
  const [status, setStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [testing, setTesting] = useState(false);
  const [toast, setToast] = useState<{type: 'success' | 'error', message: string} | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchSettings = async () => {
    try {
      const data = await api.fetch('/api/integrations/discord', 'GET', null, token);
      setSettings(data || {});
    } catch (e) {
      console.error(e);
    }
  };

  const checkStatus = async () => {
    setTesting(true);
    setStatus(null);
    try {
      const data = await api.fetch('/api/integrations/discord/test', 'POST', null, token);
      setStatus(data);
    } catch (e: any) {
      setStatus({ success: false, error: e.message || 'Connection failed' });
    } finally {
      setTesting(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await fetchSettings();
      setLoading(false);
    };
    init();
  }, [token]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (settings.enabled) {
      if (!settings.guildId || !DISCORD_SNOWFLAKE_REGEX.test(settings.guildId)) {
        newErrors.guildId = "Enter the numeric Discord Server ID, not an invite link.";
      }
      if (settings.ticketCategoryId && !DISCORD_SNOWFLAKE_REGEX.test(settings.ticketCategoryId)) {
        newErrors.ticketCategoryId = "Must be a valid numeric Discord Category ID.";
      }
      if (settings.ticketStaffRoleId && !DISCORD_SNOWFLAKE_REGEX.test(settings.ticketStaffRoleId)) {
        newErrors.ticketStaffRoleId = "Must be a valid numeric Discord Role ID.";
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setToast({ type: 'error', message: 'Please fix the errors in the form.' });
      return;
    }
    
    try {
      await api.fetch('/api/integrations/discord', 'PUT', settings, token);
      setToast({ type: 'success', message: 'Discord settings saved successfully.' });
      await fetchSettings();
      if (settings.enabled) {
        checkStatus();
      } else {
        setStatus(null);
      }
    } catch (e: any) {
      setToast({ type: 'error', message: e.message || 'Failed to save settings' });
    }
  };

  if (loading) return <div className="text-white">Loading...</div>;

  const isConfigured = settings.enabled && settings.botToken && settings.guildId;

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Discord Integration</h2>

      {toast && (
        <div className={`fixed top-24 right-8 z-50 px-6 py-4 rounded-xl shadow-lg border flex items-center gap-3 ${
          toast.type === 'success' ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-red-500/20 border-red-500/40 text-red-400'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Status Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10 h-fit">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white flex items-center gap-2"><MessageSquare className="w-5 h-5" /> Bot Status</h3>
            <button 
              onClick={checkStatus} 
              disabled={testing || !isConfigured}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} /> Test Connection
            </button>
          </div>

          {!isConfigured ? (
            <div className="text-zinc-400 text-center py-8">Discord integration is not configured or enabled.</div>
          ) : !status ? (
            <div className="text-zinc-400 text-center py-8">Click Test Connection to verify bot</div>
          ) : status.success ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-green-400 font-bold text-lg">Connected</span>
              </div>
              <div className="bg-black/40 p-4 rounded-xl space-y-2 text-sm">
                <div className="flex flex-col gap-2">
                  <span className="text-white whitespace-pre-wrap">{status.message}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-red-400 font-bold text-lg">Disconnected / Error</span>
              </div>
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm break-all">
                {status.error || 'Connection failed'}
              </div>
            </div>
          )}
        </div>

        {/* Configuration Panel */}
        <div className="glass-panel p-6 rounded-2xl border border-white/10">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Shield className="w-5 h-5" /> Bot Configuration</h3>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-black/40 rounded-xl border border-white/5 mb-4">
              <div>
                <div className="text-white font-bold mb-1">Enable Discord Features</div>
                <div className="text-zinc-400 text-sm">Create tickets and assign roles on purchase.</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" checked={settings.enabled || false} onChange={e => setSettings({...settings, enabled: e.target.checked})} className="sr-only peer" />
                <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Bot Token</label>
              <input type="password" value={settings.botToken || ''} onChange={e => setSettings({...settings, botToken: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" placeholder={settings.botToken === '********' ? '******** (leave empty to keep current)' : 'Bot Token'} />
            </div>
            
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Guild (Server) ID</label>
              <input type="text" value={settings.guildId || ''} onChange={e => setSettings({...settings, guildId: e.target.value})} className={`w-full bg-black/40 border ${errors.guildId ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-2 text-white`} placeholder="e.g. 123456789012345678" />
              {errors.guildId && <p className="text-red-400 text-xs mt-1">{errors.guildId}</p>}
              <p className="text-zinc-500 text-xs mt-1">Enable Developer Mode in Discord → right-click your server → Copy Server ID.</p>
            </div>
            
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Discord Server Invite URL (Optional)</label>
              <input type="text" value={settings.inviteUrl || ''} onChange={e => setSettings({...settings, inviteUrl: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" placeholder="https://discord.gg/..." />
              <p className="text-zinc-500 text-xs mt-1">Used on the website for players to join your server.</p>
            </div>

            <div className="border-t border-white/10 pt-4 mt-4 space-y-4">
              <h4 className="text-white font-bold">Tickets</h4>
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Ticket Category ID</label>
                <input type="text" value={settings.ticketCategoryId || ''} onChange={e => setSettings({...settings, ticketCategoryId: e.target.value})} className={`w-full bg-black/40 border ${errors.ticketCategoryId ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-2 text-white`} placeholder="e.g. 123456789012345678" />
                {errors.ticketCategoryId && <p className="text-red-400 text-xs mt-1">{errors.ticketCategoryId}</p>}
              </div>

              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Ticket Staff Role ID</label>
                <input type="text" value={settings.ticketStaffRoleId || ''} onChange={e => setSettings({...settings, ticketStaffRoleId: e.target.value})} className={`w-full bg-black/40 border ${errors.ticketStaffRoleId ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-2 text-white`} placeholder="e.g. 123456789012345678" />
                {errors.ticketStaffRoleId && <p className="text-red-400 text-xs mt-1">{errors.ticketStaffRoleId}</p>}
              </div>
              
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Ticket Welcome Message</label>
                <textarea value={settings.ticketWelcomeMessage || ''} onChange={e => setSettings({...settings, ticketWelcomeMessage: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white h-24" placeholder="Message to ping staff when a ticket is created..." />
              </div>
            </div>

            <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl mt-4">
              Save Discord Settings
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}