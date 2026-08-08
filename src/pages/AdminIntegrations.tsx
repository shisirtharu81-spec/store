import React, { useState, useEffect } from 'react';
import { Server, MessageSquare, Save, RefreshCw } from 'lucide-react';
import { api } from './Admin';

export function AdminIntegrations({ token }: { token: string }) {
  const [discordSettings, setDiscordSettings] = useState<any>({});
  const [minecraftSettings, setMinecraftSettings] = useState<any>({});
  
  const [testingDiscord, setTestingDiscord] = useState(false);
  const [testingMinecraft, setTestingMinecraft] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const ds = await api.fetch('/api/integrations/discord', 'GET', null, token);
      if (ds) setDiscordSettings(ds);
      const ms = await api.fetch('/api/integrations/minecraft', 'GET', null, token);
      if (ms) setMinecraftSettings(ms);
    } catch (e) { console.error(e); }
  };

  const handleSaveDiscord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.fetch('/api/integrations/discord', 'PUT', discordSettings, token);
      setDiscordSettings(res);
      alert('Discord settings saved!');
    } catch (e) { alert('Failed to save Discord settings'); }
  };

  const handleSaveMinecraft = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.fetch('/api/integrations/minecraft', 'PUT', minecraftSettings, token);
      setMinecraftSettings(res);
      alert('Minecraft settings saved!');
    } catch (e) { alert('Failed to save Minecraft settings'); }
  };

  const testDiscord = async () => {
    setTestingDiscord(true);
    try {
      const res = await api.fetch('/api/integrations/discord/test', 'POST', null, token);
      alert(res.message);
    } catch (e: any) {
      alert('Connection failed: ' + (e.message || 'Unknown error'));
    } finally { setTestingDiscord(false); }
  };

  const testMinecraft = async () => {
    setTestingMinecraft(true);
    try {
      const res = await api.fetch('/api/integrations/minecraft/test', 'POST', null, token);
      alert(res.message);
    } catch (e: any) {
      alert('Connection failed: ' + (e.message || 'Unknown error'));
    } finally { setTestingMinecraft(false); }
  };

  return (
    <div className="space-y-12">
      <div>
        <div className="flex items-center gap-3 mb-8">
          <MessageSquare className="w-8 h-8 text-[#5865F2]" />
          <h2 className="text-3xl font-bold text-white">Discord Integration</h2>
        </div>
        
        <form onSubmit={handleSaveDiscord} className="glass-panel p-6 md:p-8 rounded-2xl max-w-4xl border border-white/10 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <input type="checkbox" id="ds_enabled" checked={discordSettings.enabled || false} onChange={e => setDiscordSettings({...discordSettings, enabled: e.target.checked})} className="w-5 h-5 rounded border-white/10 bg-black/40 text-purple-600 focus:ring-purple-500 cursor-pointer" />
            <label htmlFor="ds_enabled" className="text-white font-bold cursor-pointer">Enable Discord Integration</label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-zinc-400 text-sm font-bold mb-2">Bot Token</label>
              <input type="password" value={discordSettings.botToken || ''} onChange={e => setDiscordSettings({...discordSettings, botToken: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" placeholder="Secret bot token" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Guild ID (Server ID)</label>
              <input type="text" value={discordSettings.guildId || ''} onChange={e => setDiscordSettings({...discordSettings, guildId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Admin Role ID</label>
              <input type="text" value={discordSettings.adminRoleId || ''} onChange={e => setDiscordSettings({...discordSettings, adminRoleId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Moderator Role ID</label>
              <input type="text" value={discordSettings.modRoleId || ''} onChange={e => setDiscordSettings({...discordSettings, modRoleId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Log Channel ID</label>
              <input type="text" value={discordSettings.logChannelId || ''} onChange={e => setDiscordSettings({...discordSettings, logChannelId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Ticket Category ID</label>
              <input type="text" value={discordSettings.ticketCategoryId || ''} onChange={e => setDiscordSettings({...discordSettings, ticketCategoryId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Ticket Channel ID</label>
              <input type="text" value={discordSettings.ticketChannelId || ''} onChange={e => setDiscordSettings({...discordSettings, ticketChannelId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Customer Role ID</label>
              <input type="text" value={discordSettings.customerRoleId || ''} onChange={e => setDiscordSettings({...discordSettings, customerRoleId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Support Channel ID</label>
              <input type="text" value={discordSettings.supportChannelId || ''} onChange={e => setDiscordSettings({...discordSettings, supportChannelId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>

            <div className="md:col-span-2 border-t border-white/5 pt-4 mt-2">
              <h3 className="text-white font-bold mb-4">Interactions (Buttons/Modals)</h3>
              <p className="text-sm text-zinc-400 mb-4">To enable in-Discord buttons (Accept/Reject), you must put the Interactions Endpoint URL in your Discord Developer Portal and provide the Public Key below.</p>
              <div className="bg-black/60 p-4 rounded-xl mb-4 font-mono text-sm text-purple-400 break-all">
                https://{window.location.hostname}/api/discord/interactions
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-zinc-400 text-sm font-bold mb-2">Discord App Public Key</label>
              <input type="text" value={discordSettings.publicKey || ''} onChange={e => setDiscordSettings({...discordSettings, publicKey: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white font-mono" placeholder="e.g. 1a2b3c..." />
            </div>

          </div>
          
          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-white/5">
            <button type="button" onClick={testDiscord} disabled={testingDiscord} className="bg-[#5865F2]/20 text-[#5865F2] hover:bg-[#5865F2]/30 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors">
              {testingDiscord ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />} Test Connection
            </button>
            <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors">
              <Save className="w-5 h-5" /> Save Discord Settings
            </button>
          </div>
        </form>
      </div>

      <div>
        <div className="flex items-center gap-3 mb-8">
          <Server className="w-8 h-8 text-green-500" />
          <h2 className="text-3xl font-bold text-white">Minecraft Integration</h2>
        </div>
        
        <form onSubmit={handleSaveMinecraft} className="glass-panel p-6 md:p-8 rounded-2xl max-w-4xl border border-white/10 space-y-6">
          <div className="flex items-center gap-3 mb-4">
            <input type="checkbox" id="ms_enabled" checked={minecraftSettings.enabled || false} onChange={e => setMinecraftSettings({...minecraftSettings, enabled: e.target.checked})} className="w-5 h-5 rounded border-white/10 bg-black/40 text-purple-600 focus:ring-purple-500 cursor-pointer" />
            <label htmlFor="ms_enabled" className="text-white font-bold cursor-pointer">Enable Minecraft Integration</label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Server Address (IP)</label>
              <input type="text" value={minecraftSettings.serverAddress || ''} onChange={e => setMinecraftSettings({...minecraftSettings, serverAddress: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" placeholder="play.example.com" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Server Port</label>
              <input type="number" value={minecraftSettings.serverPort || ''} onChange={e => setMinecraftSettings({...minecraftSettings, serverPort: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" placeholder="25565" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Server Version</label>
              <input type="text" value={minecraftSettings.serverVersion || ''} onChange={e => setMinecraftSettings({...minecraftSettings, serverVersion: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" placeholder="1.21.x" />
            </div>
            <div className="md:col-span-2 border-t border-white/5 pt-4 mt-2">
              <h3 className="text-white font-bold mb-4">RCON Settings (Optional)</h3>
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">RCON Host</label>
              <input type="text" value={minecraftSettings.rconHost || ''} onChange={e => setMinecraftSettings({...minecraftSettings, rconHost: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">RCON Port</label>
              <input type="number" value={minecraftSettings.rconPort || ''} onChange={e => setMinecraftSettings({...minecraftSettings, rconPort: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-zinc-400 text-sm font-bold mb-2">RCON Password</label>
              <input type="password" value={minecraftSettings.rconPassword || ''} onChange={e => setMinecraftSettings({...minecraftSettings, rconPassword: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white" />
            </div>
          </div>
          
          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-white/5">
            <button type="button" onClick={testMinecraft} disabled={testingMinecraft} className="bg-green-500/20 text-green-400 hover:bg-green-500/30 px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors">
              {testingMinecraft ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />} Test RCON Connection
            </button>
            <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-colors">
              <Save className="w-5 h-5" /> Save Minecraft Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
