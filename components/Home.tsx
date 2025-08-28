import React, { useState, useMemo } from 'react';
import { Store, Task, Platform, TaskStatus } from '../types';
import { PLATFORMS, REQUIRED_UPLOADS_PER_DAY } from '../constants';

interface HomeProps {
    stores: Store[];
    tasks: Task[];
    onSelectStore: (storeId: string) => void;
    onCheckUploads: (storeId: string) => void;
    onGenerateMatrix: (storeId: string) => void;
}

const PlatformProgress: React.FC<{
    platform: Platform;
    uploaded: number;
}> = ({ platform, uploaded }) => {
    const progress = uploaded / REQUIRED_UPLOADS_PER_DAY;
    let color = 'bg-red-200 text-red-800';
    if (progress >= 1) {
        color = 'bg-green-200 text-green-800';
    } else if (progress > 0) {
        color = 'bg-yellow-200 text-yellow-800';
    }
    return (
        <div className={`text-xs font-semibold px-2 py-1 rounded-full flex-shrink-0 ${color}`}>
            {platform.substring(0, 2)}: {uploaded}/{REQUIRED_UPLOADS_PER_DAY}
        </div>
    );
};

const StoreCard: React.FC<{
    store: Store;
    tasks: Task[];
    onSelectStore: (storeId: string) => void;
    onCheckUploads: (storeId: string) => void;
    onGenerateMatrix: (storeId: string) => void;
}> = ({ store, tasks, onSelectStore, onCheckUploads, onGenerateMatrix }) => {
    
    const progressByPlatform = useMemo(() => {
        return PLATFORMS.map(p => {
            const uploadedCount = tasks.filter(t => t.platform === p && t.status === TaskStatus.Uploaded).length;
            return { platform: p, uploaded: uploadedCount };
        });
    }, [tasks]);

    const needsAction = progressByPlatform.some(p => p.uploaded < REQUIRED_UPLOADS_PER_DAY);

    return (
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 flex flex-col justify-between hover:shadow-md transition-shadow">
            <div>
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-lg text-slate-800">{store.name}</h3>
                    {needsAction && <span className="text-xs font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded-full">Perlu Aksi</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                    {progressByPlatform.map(p => <PlatformProgress key={p.platform} {...p} />)}
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                <button onClick={() => onSelectStore(store.id)} className="w-full text-center px-4 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors">
                    Buka Dashboard
                </button>
                <button onClick={() => onGenerateMatrix(store.id)} title="Buat semua task yang kurang untuk hari ini" className="w-full sm:w-auto px-3 py-2 text-sm font-semibold text-indigo-700 bg-indigo-100 rounded-md hover:bg-indigo-200 transition-colors">
                    Generate Matrix
                </button>
            </div>
        </div>
    );
};

const Home: React.FC<HomeProps> = ({ stores, tasks, onSelectStore, onCheckUploads, onGenerateMatrix }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filteredStores = useMemo(() => {
        return stores.filter(store => store.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [stores, searchTerm]);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-slate-800">Ringkasan Toko</h1>
                <p className="text-slate-500 mt-1">Lihat progres upload konten harian untuk semua toko.</p>
            </header>
            
            <div className="sticky top-[65px] bg-slate-50/80 backdrop-blur-sm py-3 z-20">
                 <input 
                    type="text"
                    placeholder="Cari toko..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full max-w-sm px-4 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredStores.map(store => {
                    const tasksForStore = tasks.filter(t => t.storeId === store.id);
                    return <StoreCard 
                        key={store.id} 
                        store={store} 
                        tasks={tasksForStore}
                        onSelectStore={onSelectStore}
                        onCheckUploads={onCheckUploads}
                        onGenerateMatrix={onGenerateMatrix}
                    />
                })}
            </div>
            {filteredStores.length === 0 && <p className="text-center text-slate-500 py-10">Tidak ada toko yang cocok dengan pencarian.</p>}
        </div>
    );
};

export default Home;