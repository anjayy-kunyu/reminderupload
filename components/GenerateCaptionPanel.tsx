import React, { useState, useEffect } from 'react';
import { Store, Platform, ContentType, Task } from '../types';
import { CONTENT_TYPES, CONTENT_TEMPLATES } from '../constants';
import { XIcon, SparklesIcon } from './Icons';
import { generateCaptionAndHashtags } from '../services/geminiService';

interface GenerateCaptionPanelProps {
  isOpen: boolean;
  onClose: () => void;
  store: Store;
  tasks: Task[];
  targetTaskId: string | null;
  onInject: (taskId: string, caption: string, hashtags: string[]) => void;
  addToast: (message: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

const GenerateCaptionPanel: React.FC<GenerateCaptionPanelProps> = ({ isOpen, onClose, store, tasks, targetTaskId, onInject, addToast }) => {
  const [formData, setFormData] = useState({
    platform: Platform.Instagram,
    contentType: ContentType.SoftSelling,
    tone: 'Branding',
    cta: 'Cek link di bio!',
    keyword: '',
  });
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [generatedHashtags, setGeneratedHashtags] = useState<string[]>([]);
  const [selectedTaskId, setSelectedTaskId] = useState(targetTaskId || '');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setSelectedTaskId(targetTaskId || '');
    const targetTask = tasks.find(t => t.id === targetTaskId);
    if(targetTask) {
        setFormData(prev => ({
            ...prev,
            platform: targetTask.platform,
            contentType: targetTask.contentType || ContentType.SoftSelling,
            keyword: targetTask.content_outline,
        }));
    }
  }, [targetTaskId, tasks]);
  

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (name === 'contentType') {
        const template = CONTENT_TEMPLATES.find(t => t.contentType === value);
        if (template) {
            setGeneratedCaption(template.caption.replace('{store}', store.name));
            setGeneratedHashtags(template.hashtags.split(' '));
        } else {
            setGeneratedCaption('');
            setGeneratedHashtags([]);
        }
    }
  };
  
  const handleGenerate = async () => {
    if (!formData.keyword) {
      addToast('Keyword wajib diisi.', 'error');
      return;
    }
    setIsLoading(true);
    try {
      const result = await generateCaptionAndHashtags({
          ...formData,
          store,
      });
      setGeneratedCaption(result.caption);
      setGeneratedHashtags(result.hashtags);
      addToast('Konten berhasil digenerate!', 'success');
    } catch (error: any) {
      addToast(error.message || 'Gagal generate konten.', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleInject = () => {
      if (!selectedTaskId) {
          addToast('Pilih tugas untuk disisipkan.', 'error');
          return;
      }
      onInject(selectedTaskId, generatedCaption, generatedHashtags);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-40 transition-opacity" onClick={onClose}>
      <div
        className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col transform transition-transform duration-300 ease-in-out"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold flex items-center gap-2"><SparklesIcon className="w-5 h-5 text-indigo-600"/> Generate Caption</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200">
            <XIcon className="w-6 h-6" />
          </button>
        </header>
        
        <div className="flex-grow p-6 overflow-y-auto space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Jenis Konten</label>
              <select name="contentType" value={formData.contentType} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                {CONTENT_TYPES.map(ct => <option key={ct} value={ct}>{ct}</option>)}
              </select>
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">Keyword Utama / Outline</label>
              <input type="text" name="keyword" value={formData.keyword} onChange={handleChange} placeholder="cth: kemeja flanel diskon" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700">Tone</label>
              <select name="tone" value={formData.tone} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                <option>Branding</option>
                <option>Hard Selling</option>
                <option>Storytelling</option>
              </select>
            </div>
          </div>

          <button onClick={handleGenerate} disabled={isLoading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300">
            {isLoading ? 'Generating...' : 'Generate dengan AI'}
          </button>
          
          {(generatedCaption || generatedHashtags.length > 0) && (
            <div className="space-y-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium text-gray-700">Generated Caption</label>
                <textarea value={generatedCaption} onChange={e => setGeneratedCaption(e.target.value)} rows={5} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"/>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Generated Hashtags</label>
                <input type="text" value={generatedHashtags.join(' ')} onChange={e => setGeneratedHashtags(e.target.value.split(' '))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
              </div>
            </div>
          )}
        </div>
        
        <footer className="p-4 border-t bg-slate-50">
            <div className="flex gap-4">
                 <select value={selectedTaskId} onChange={e => setSelectedTaskId(e.target.value)} className="block w-full pl-3 pr-10 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                    <option value="">Pilih Slot/Tugas...</option>
                    {tasks.map(t => <option key={t.id} value={t.id}>{t.title} ({t.platform})</option>)}
                 </select>
                 <button onClick={handleInject} disabled={!selectedTaskId || !generatedCaption} className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-gray-300 whitespace-nowrap">
                     Sisipkan
                 </button>
            </div>
        </footer>
      </div>
    </div>
  );
};

export default GenerateCaptionPanel;