import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { ImageIcon, Upload, X, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from './Admin';

export function AdminHomepage({ token }: { token: string }) {
  const { settings, setSettings } = useStore();
  const [localSettings, setLocalSettings] = useState(settings);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileDetails, setFileDetails] = useState<{ name: string, size: string, dimensions: string } | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (localSettings.backgroundUrl && !confirm('Are you sure you want to replace the current background?')) {
      e.target.value = '';
      return;
    }
    
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setToast({ type: 'error', message: 'Invalid file format. Only JPG, PNG and WEBP allowed.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setToast({ type: 'error', message: 'File size too large (max 10MB).' });
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setFileDetails({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
        dimensions: `${img.width}x${img.height}`
      });
    };
    img.src = objectUrl;

    setSelectedFile(file);
    setPreviewUrl(objectUrl);
    setUploadProgress(0);
  };

  const handleUpload = () => {
    if (!selectedFile) return;

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('image', selectedFile);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        const percentComplete = Math.round((e.loaded / e.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status === 200) {
        try {
          const data = JSON.parse(xhr.responseText);
          if (data.url) {
            setLocalSettings({ ...localSettings, backgroundUrl: data.url });
            setSelectedFile(null);
            setPreviewUrl(null);
            setToast({ type: 'success', message: 'Image uploaded successfully' });
          } else {
            setToast({ type: 'error', message: data.error || 'Upload failed' });
          }
        } catch (e) {
          setToast({ type: 'error', message: 'Invalid server response' });
        }
      } else {
        setToast({ type: 'error', message: `Upload failed: ${xhr.statusText}` });
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      setToast({ type: 'error', message: 'Network error during upload' });
    };

    xhr.send(formData);
  };

  const handleRemove = async () => {
    if (!confirm('Are you sure you want to remove the background image?')) return;
    const newSettings = { ...localSettings, backgroundUrl: '' };
    setLocalSettings(newSettings);
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileDetails(null);
    
    try {
      const updated = await api.fetch('/api/settings', 'PUT', newSettings, token);
      setSettings(updated);
      setToast({ type: 'success', message: 'Background removed successfully' });
    } catch (e) {
      setToast({ type: 'error', message: 'Failed to save removal' });
    }
  };

  const handleCancelSelection = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileDetails(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const saveSettings = async () => {
    try {
      const updated = await api.fetch('/api/settings', 'PUT', localSettings, token);
      setSettings(updated);
      setToast({ type: 'success', message: 'Homepage settings saved! Refreshing...' });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (e) {
      setToast({ type: 'error', message: 'Failed to save homepage settings' });
    }
  };

  return (
    <div>
      <h2 className="text-3xl font-bold text-white mb-8">Homepage Settings</h2>
      
      {toast && (
        <div className={`fixed top-24 right-8 z-50 px-6 py-4 rounded-xl shadow-lg border flex items-center gap-3 ${
          toast.type === 'success' ? 'bg-green-500/20 border-green-500/40 text-green-400' : 'bg-red-500/20 border-red-500/40 text-red-400'
        }`}>
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-2xl max-w-2xl border border-white/10 space-y-6">
        <div>
          <label className="block text-zinc-400 text-sm font-bold mb-4">Background Image</label>
          
          <div className="flex flex-col gap-6">
            
            {/* Display Current Background if no new selection */}
            {!previewUrl && localSettings.backgroundUrl && (
              <div className="relative group rounded-xl overflow-hidden border border-white/10">
                <img src={localSettings.backgroundUrl} alt="Current Background" className="h-48 w-full object-cover bg-black/40" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity gap-4">
                  <button onClick={() => fileInputRef.current?.click()} className="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg backdrop-blur flex items-center gap-2">
                    <RefreshCw className="w-4 h-4" /> Replace
                  </button>
                  <button onClick={handleRemove} className="bg-red-500/80 hover:bg-red-500 text-white px-4 py-2 rounded-lg backdrop-blur flex items-center gap-2">
                    <X className="w-4 h-4" /> Remove
                  </button>
                </div>
              </div>
            )}

            {/* Empty State */}
            {!previewUrl && !localSettings.backgroundUrl && (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="h-48 w-full border-2 border-dashed border-white/20 rounded-xl flex flex-col items-center justify-center text-zinc-400 hover:text-white hover:border-white/40 hover:bg-white/5 transition-all cursor-pointer"
              >
                <ImageIcon className="w-8 h-8 mb-2" />
                <span className="font-medium">Click to select background</span>
                <span className="text-xs mt-1 text-zinc-500">JPG, PNG, WEBP up to 10MB</span>
              </div>
            )}

            {/* Preview State */}
            {previewUrl && (
              <div className="space-y-4">
                <div className="relative rounded-xl overflow-hidden border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                  <img src={previewUrl} alt="Preview" className="h-48 w-full object-cover bg-black/40" />
                  {!uploading && (
                    <button onClick={handleCancelSelection} className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white p-2 rounded-lg backdrop-blur transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center">
                      <div className="text-white font-bold mb-2 text-xl">{uploadProgress}%</div>
                      <div className="w-3/4 bg-white/20 rounded-full h-2 overflow-hidden">
                        <div className="bg-purple-500 h-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                      </div>
                    </div>
                  )}
                </div>
                
                {fileDetails && !uploading && (
                  <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-sm flex flex-wrap gap-x-8 gap-y-2 text-zinc-300">
                    <div><span className="text-zinc-500">File:</span> {fileDetails.name}</div>
                    <div><span className="text-zinc-500">Size:</span> {fileDetails.size}</div>
                    <div><span className="text-zinc-500">Dimensions:</span> {fileDetails.dimensions}</div>
                  </div>
                )}

                {!uploading && (
                  <button 
                    onClick={handleUpload}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                  >
                    <Upload className="w-5 h-5" /> Upload Image
                  </button>
                )}
              </div>
            )}

            <input 
              ref={fileInputRef} 
              type="file" 
              accept="image/jpeg, image/png, image/webp" 
              className="hidden" 
              onChange={handleFileSelect} 
            />
          </div>
        </div>

        <button 
          onClick={saveSettings}
          className="mt-6 w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-4 rounded-xl transition-colors shadow-[0_0_15px_rgba(168,85,247,0.3)]"
        >
          Save Homepage
        </button>
      </div>
    </div>
  );
}