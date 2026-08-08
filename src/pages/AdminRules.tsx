import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Settings, ArrowUp, ArrowDown, Copy, Eye, EyeOff } from 'lucide-react';
import { api } from './Admin';
import { cn } from '../lib/utils';
import { useStore } from '../store/useStore';
import { Link } from 'react-router-dom';

export function AdminRules({ token }: { token: string }) {
  const [activeTab, setActiveTab] = useState<'rules' | 'categories'>('rules');

  return (
    <div>
      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('rules')}
          className={cn("px-6 py-2 rounded-lg font-bold transition-all", activeTab === 'rules' ? 'bg-purple-600 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10')}
        >
          Rules
        </button>
        <button 
          onClick={() => setActiveTab('categories')}
          className={cn("px-6 py-2 rounded-lg font-bold transition-all", activeTab === 'categories' ? 'bg-purple-600 text-white' : 'bg-white/5 text-zinc-400 hover:bg-white/10')}
        >
          Categories
        </button>
      </div>

      {activeTab === 'rules' ? <RulesManager token={token} /> : <CategoriesManager token={token} />}
    </div>
  );
}

function RulesManager({ token }: { token: string }) {
  const { servers } = useStore();
  const [rules, setRules] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [r, c] = await Promise.all([
        api.fetch('/api/rules'),
        api.fetch('/api/ruleCategories')
      ]);
      setRules(r.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)));
      setCategories(c.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (rule?: any) => {
    if (rule) {
      setFormData(rule);
    } else {
      setFormData({
        title: '',
        description: '',
        categoryId: categories[0]?.id || '',
        server: 'global',
        severity: 'INFO',
        punishment: '',
        examples: '',
        additionalNotes: '',
        enabled: true,
        displayOrder: rules.length + 1
      });
    }
    setIsEditing(true);
    setShowPreview(false);
  };

  const handleDuplicate = (rule: any) => {
    const duplicatedRule = {
      ...rule,
      id: undefined,
      title: `${rule.title} (Copy)`,
      displayOrder: rules.length + 1
    };
    setFormData(duplicatedRule);
    setIsEditing(true);
    setShowPreview(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = formData.id ? 'PUT' : 'POST';
      const url = formData.id ? `/api/rules/${formData.id}` : '/api/rules';
      
      const payload = { ...formData, updatedAt: new Date().toISOString() };
      if (!formData.id) payload.createdAt = new Date().toISOString();

      await api.fetch(url, method, payload, token);
      await fetchData();
      setIsEditing(false);
    } catch (error) {
      alert('Failed to save rule');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return;
    try {
      await api.fetch(`/api/rules/${id}`, 'DELETE', null, token);
      await fetchData();
    } catch (error) {
      alert('Failed to delete rule');
    }
  };

  if (loading) return <div className="text-white">Loading...</div>;

  if (isEditing) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white">{formData.id ? 'Edit Rule' : 'Create Rule'}</h3>
          <button 
            type="button" 
            onClick={() => setShowPreview(!showPreview)} 
            className="bg-white/5 hover:bg-white/10 text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2 border border-white/10"
          >
            {showPreview ? <><EyeOff className="w-4 h-4" /> Edit Mode</> : <><Eye className="w-4 h-4" /> Preview Rule</>}
          </button>
        </div>

        {showPreview ? (
          <div className="p-6 border border-white/10 rounded-xl bg-black/40 mb-6">
            <h4 className="text-sm font-bold text-zinc-500 mb-4 uppercase tracking-wider">Preview</h4>
            <div className="glass-panel rounded-xl border border-white/10 overflow-hidden hover:border-purple-500/30 transition-all shadow-[0_8px_30px_rgba(168,85,247,0.1)]">
              <div className="w-full p-5 flex items-start sm:items-center gap-4 text-left">
                <div className="text-purple-500 font-mono font-bold text-lg pt-1 sm:pt-0 shrink-0">
                  #01
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-white mb-1 text-purple-400">{formData.title || 'Untitled Rule'}</h3>
                  <p className="text-zinc-400 text-sm line-clamp-1">{formData.description || 'Description will appear here.'}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={cn(
                    "px-2.5 py-1 rounded-md text-[10px] font-bold tracking-wider uppercase border",
                    formData.severity === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                    formData.severity === 'HIGH' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                    formData.severity === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                    'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  )}>
                    {formData.severity}
                  </span>
                </div>
              </div>
              <div className="border-t border-white/5 bg-black/20">
                <div className="p-5 sm:pl-14 space-y-6">
                  <div className="prose prose-invert max-w-none text-zinc-300">
                    <p className="whitespace-pre-wrap leading-relaxed">{formData.description || 'Description content'}</p>
                  </div>
                  {formData.examples && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div className="col-span-2 text-zinc-300 text-sm whitespace-pre-wrap bg-white/5 p-4 rounded-xl border border-white/5">
                        {formData.examples}
                      </div>
                    </div>
                  )}
                  {formData.additionalNotes && (
                    <div className="text-zinc-400 text-sm italic">
                      Note: {formData.additionalNotes}
                    </div>
                  )}
                  {formData.punishment && (
                    <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2 text-sm bg-red-500/10 text-red-200 px-3 py-1.5 rounded-lg border border-red-500/20">
                        <span className="font-medium">Punishment: <span className="text-red-400 font-bold">{formData.punishment}</span></span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex gap-4 mt-8">
              <button onClick={handleSave} className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded-xl">Save</button>
              <button type="button" onClick={() => setIsEditing(false)} className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-6 rounded-xl">Cancel</button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Title</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" required />
              </div>
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Category</label>
                <select value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white">
                  <option value="">No Category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Server</label>
                <select value={formData.server} onChange={e => setFormData({...formData, server: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white">
                  <option value="global">Global</option>
                  {servers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-zinc-400 text-sm font-bold mb-2">Severity</label>
                <select value={formData.severity} onChange={e => setFormData({...formData, severity: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white">
                  <option value="INFO">INFO</option>
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="CRITICAL">CRITICAL</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Description</label>
              <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white h-24" required />
            </div>

            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Punishment</label>
              <input type="text" value={formData.punishment} onChange={e => setFormData({...formData, punishment: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" placeholder="e.g. 7d Ban" />
            </div>
            
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Examples (Allowed / Not Allowed)</label>
              <textarea value={formData.examples} onChange={e => setFormData({...formData, examples: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white h-24" placeholder="✓ Allowed: ... \n✕ Not Allowed: ..." />
            </div>

            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Additional Notes</label>
              <textarea value={formData.additionalNotes || ''} onChange={e => setFormData({...formData, additionalNotes: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white h-20" placeholder="Optional notes about this rule" />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-zinc-400 text-sm font-bold mb-2">Display Order</label>
                <input type="number" value={formData.displayOrder} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
              </div>
              <div className="flex-1 flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer text-white">
                  <input type="checkbox" checked={formData.enabled} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="w-5 h-5 accent-purple-600" />
                  Enabled
                </label>
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <div className="flex gap-4">
                <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded-xl">Save</button>
                <button type="button" onClick={() => setIsEditing(false)} className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-6 rounded-xl">Cancel</button>
              </div>
              {formData.createdAt && (
                <div className="text-right text-xs text-zinc-500">
                  <div>Created: {new Date(formData.createdAt).toLocaleString()}</div>
                  {formData.updatedAt && <div>Last Updated: {new Date(formData.updatedAt).toLocaleString()}</div>}
                </div>
              )}
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Rules</h2>
        <div className="flex gap-4">
          <Link to="/rules" target="_blank" className="bg-white/5 hover:bg-white/10 text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2 border border-white/10 transition-colors">
            <Eye className="w-4 h-4" /> Public View
          </Link>
          <button onClick={() => handleEdit()} className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Rule
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {rules.map(rule => (
          <div key={rule.id} className="glass-panel p-4 rounded-xl border border-white/10 flex justify-between items-center group">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-white font-bold">{rule.title}</span>
                <span className={cn("text-xs px-2 py-1 rounded-md font-bold", 
                  rule.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400' :
                  rule.severity === 'HIGH' ? 'bg-orange-500/20 text-orange-400' :
                  rule.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-blue-500/20 text-blue-400'
                )}>{rule.severity}</span>
                {!rule.enabled && <span className="bg-red-500/20 text-red-400 text-xs px-2 py-1 rounded-md">Disabled</span>}
              </div>
              <div className="text-sm text-zinc-400 mt-1">{categories.find(c => c.id === rule.categoryId)?.name || 'Uncategorized'} • {rule.server} • Order: {rule.displayOrder}</div>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleDuplicate(rule)} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors" title="Duplicate">
                <Copy className="w-4 h-4" />
              </button>
              <button onClick={() => handleEdit(rule)} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors" title="Edit">
                <Edit className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(rule.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors" title="Delete">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {rules.length === 0 && <div className="text-zinc-500 text-center py-8">No rules found</div>}
      </div>
    </div>
  );
}

function CategoriesManager({ token }: { token: string }) {
  const { servers } = useStore();
  const [categories, setCategories] = useState<any[]>([]);
  const [rules, setRules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, rRes] = await Promise.all([
        api.fetch('/api/ruleCategories'),
        api.fetch('/api/rules')
      ]);
      setCategories(cRes.sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0)));
      setRules(rRes);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cat?: any) => {
    if (cat) {
      setFormData(cat);
    } else {
      setFormData({
        name: '',
        description: '',
        icon: 'FileText',
        server: 'global',
        enabled: true,
        displayOrder: categories.length + 1
      });
    }
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = formData.id ? 'PUT' : 'POST';
      const url = formData.id ? `/api/ruleCategories/${formData.id}` : '/api/ruleCategories';
      
      const payload = { ...formData, updatedAt: new Date().toISOString() };
      if (!formData.id) payload.createdAt = new Date().toISOString();

      await api.fetch(url, method, payload, token);
      await fetchData();
      setIsEditing(false);
    } catch (error) {
      alert('Failed to save category');
    }
  };

  const handleDelete = async (id: string) => {
    const rulesInCategory = rules.filter(r => r.categoryId === id);
    if (rulesInCategory.length > 0) {
      if (!confirm(`This category contains ${rulesInCategory.length} rules. Deleting it may affect these rules.\n\nAre you sure you want to delete it?`)) return;
    } else {
      if (!confirm('Are you sure you want to delete this category?')) return;
    }

    try {
      await api.fetch(`/api/ruleCategories/${id}`, 'DELETE', null, token);
      await fetchData();
    } catch (error) {
      alert('Failed to delete category');
    }
  };

  if (loading) return <div className="text-white">Loading...</div>;

  if (isEditing) {
    return (
      <div className="glass-panel p-6 rounded-2xl border border-white/10">
        <h3 className="text-xl font-bold text-white mb-6">{formData.id ? 'Edit Category' : 'Create Category'}</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Name</label>
              <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" required />
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Server</label>
              <select value={formData.server} onChange={e => setFormData({...formData, server: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white">
                <option value="global">Global</option>
                {servers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-zinc-400 text-sm font-bold mb-2">Icon (Lucide name)</label>
              <input type="text" value={formData.icon} onChange={e => setFormData({...formData, icon: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" placeholder="e.g. Shield" />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" checked={formData.enabled} onChange={e => setFormData({...formData, enabled: e.target.checked})} className="w-5 h-5 accent-purple-600" />
                Enabled
              </label>
            </div>
          </div>
          <div>
            <label className="block text-zinc-400 text-sm font-bold mb-2">Description</label>
            <input type="text" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white" />
          </div>
          <div>
            <label className="block text-zinc-400 text-sm font-bold mb-2">Display Order</label>
            <input type="number" value={formData.displayOrder} onChange={e => setFormData({...formData, displayOrder: parseInt(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white w-1/3" />
          </div>
          <div className="flex gap-4 pt-4">
            <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-6 rounded-xl">Save</button>
            <button type="button" onClick={() => setIsEditing(false)} className="bg-white/10 hover:bg-white/20 text-white font-bold py-2 px-6 rounded-xl">Cancel</button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Categories</h2>
        <button onClick={() => handleEdit()} className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-xl flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="space-y-4">
        {categories.map(cat => (
          <div key={cat.id} className="glass-panel p-4 rounded-xl border border-white/10 flex justify-between items-center">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-white font-bold">{cat.name}</span>
                {!cat.enabled && <span className="bg-red-500/20 text-red-400 text-xs px-2 py-1 rounded-md">Disabled</span>}
              </div>
              <div className="text-sm text-zinc-400 mt-1">Server: {cat.server} • Order: {cat.displayOrder}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(cat)} className="p-2 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors">
                <Edit className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(cat.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {categories.length === 0 && <div className="text-zinc-500 text-center py-8">No categories found</div>}
      </div>
    </div>
  );
}
