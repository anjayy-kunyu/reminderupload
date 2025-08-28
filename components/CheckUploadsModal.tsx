import React, { useState, useMemo } from 'react';
import { Task, StoreRoster, Platform, TaskStatus } from '../types';
import { XIcon, ListChecksIcon } from './Icons';
// Fix: Import STORES to get store names for tasks in manual search.
import { STORES, PLATFORMS, REQUIRED_UPLOADS_PER_DAY } from '../constants';

interface CheckUploadsModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
  allTasks: Task[]; // All tasks for the current day for manual search
  roster?: StoreRoster;
}

type PicProgress = {
    name: string;
    progressByPlatform: { platform: Platform; uploaded: number }[];
    statusMessage: string;
    isComplete: boolean;
};

type ManualCheckResult = {
    name: string;
    tasks: Task[];
};

const CheckUploadsModal: React.FC<CheckUploadsModalProps> = ({ isOpen, onClose, tasks, roster, allTasks }) => {
  const [activeTab, setActiveTab] = useState<'pic' | 'manual'>('pic');
  const [manualInput, setManualInput] = useState('');
  const [manualResults, setManualResults] = useState<ManualCheckResult[]>([]);

  const handleManualCheck = () => {
    const names = manualInput.split(/,|\n/).map(n => n.trim().toLowerCase()).filter(Boolean);
    const results: ManualCheckResult[] = names.map(name => {
        const picTasks = allTasks.filter(t => t.assignee?.toLowerCase() === name && t.status !== TaskStatus.Uploaded);
        return { name, tasks: picTasks };
    });
    setManualResults(results);
  };
  
  const picRosterResults = useMemo<PicProgress[]>(() => {
    if (!roster) return [];
    return roster.names.map(name => {
        const lowerCaseName = name.toLowerCase();
        const picTasks = tasks.filter(t => t.assignee?.toLowerCase() === lowerCaseName);
        
        const progressByPlatform = PLATFORMS.map(p => {
            const uploaded = picTasks.filter(t => t.platform === p && t.status === TaskStatus.Uploaded).length;
            return { platform: p, uploaded };
        });

        const incompletePlatforms = progressByPlatform
            .filter(p => p.uploaded < REQUIRED_UPLOADS_PER_DAY)
            .map(p => p.platform);
        
        const isComplete = incompletePlatforms.length === 0;
        const statusMessage = isComplete ? 'Lengkap semua ✅' : `Belum: ${incompletePlatforms.join(', ')}`;

        return { name, progressByPlatform, statusMessage, isComplete };
    });
  }, [roster, tasks]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold flex items-center gap-2"><ListChecksIcon className="w-5 h-5 text-indigo-600"/> Cek Siapa Belum Upload</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200"><XIcon className="w-5 h-5" /></button>
        </header>
        
        <div className="border-b border-slate-200">
            <nav className="flex gap-4 px-6">
                <button onClick={() => setActiveTab('pic')} className={`py-3 font-semibold border-b-2 ${activeTab === 'pic' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}>Berdasarkan Roster</button>
                <button onClick={() => setActiveTab('manual')} className={`py-3 font-semibold border-b-2 ${activeTab === 'manual' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500'}`}>Input Manual (Lintas Toko)</button>
            </nav>
        </div>

        <div className="flex-grow overflow-y-auto">
            {activeTab === 'pic' && (
                <div className="p-1 sm:p-6">
                    {!roster || roster.names.length === 0 ? <p className="text-slate-500 text-center p-6">Daftar PIC belum diatur untuk toko ini.</p> :
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">PIC</th>
                                    {PLATFORMS.map(p => <th key={p} className="px-3 py-2 text-center text-xs font-medium text-slate-500 uppercase">{p}</th>)}
                                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                            {picRosterResults.map(res => (
                                <tr key={res.name} className={res.isComplete ? '' : 'bg-orange-50'}>
                                    <td className="px-3 py-3 font-medium whitespace-nowrap">{res.name}</td>
                                    {res.progressByPlatform.map(p => (
                                        <td key={p.platform} className={`px-3 py-3 text-center text-sm font-semibold ${p.uploaded >= REQUIRED_UPLOADS_PER_DAY ? 'text-green-600' : 'text-slate-500'}`}>
                                            {p.uploaded}/{REQUIRED_UPLOADS_PER_DAY}
                                        </td>
                                    ))}
                                    <td className="px-3 py-3 text-xs font-semibold">
                                        <span className={`px-2 py-1 rounded-full ${res.isComplete ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>{res.statusMessage}</span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>}
                </div>
            )}
            {activeTab === 'manual' && (
                <div className="p-6 space-y-4">
                    <textarea value={manualInput} onChange={e => setManualInput(e.target.value)} rows={4} placeholder="Tempel nama dipisah koma atau baris baru untuk cek tugas lintas toko..." className="w-full p-2 border border-slate-300 rounded-md" />
                    <button onClick={handleManualCheck} className="w-full py-2 bg-indigo-600 text-white font-semibold rounded-md">Cek Nama</button>
                    <div className="space-y-4 pt-4 border-t">
                        {manualResults.map((res, i) => (
                            <div key={`${res.name}-${i}`}>
                                <h4 className="font-semibold">{res.name}</h4>
                                {res.tasks.length > 0 ? (
                                    <ul className="text-sm text-slate-600 list-disc list-inside mt-1 space-y-1">
                                        {res.tasks.map(t => <li key={t.id}>{t.title} ({STORES.find(s=>s.id === t.storeId)?.name || 'N/A'})</li>)}    
                                    </ul>
                                ) : (
                                    <p className="text-sm text-green-600">Tidak ada tugas terbuka yang ditemukan untuk {res.name}.</p>
                                )}
                            </div>
                        ))}
                         {manualResults.length > 0 && manualResults.every(r => r.tasks.length === 0) && <p className="text-center text-slate-500 py-4">Semua nama yang dicek tidak memiliki tugas terbuka.</p>}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CheckUploadsModal;