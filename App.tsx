import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, Store, Platform, TaskStatus, Toast, StoreRoster } from './types';
import { STORES, REQUIRED_UPLOADS_PER_DAY, PLATFORMS } from './constants';
import { getCurrentWIBDate, formatDateToYYYYMMDD } from './utils/dateUtils';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import ToastContainer from './components/Toast';
import PICRosterModal from './components/PICRosterModal';
import CheckUploadsModal from './components/CheckUploadsModal';
import GenerateCaptionPanel from './components/GenerateCaptionPanel';
import { SparklesIcon, ListChecksIcon, CalendarIcon, HomeIcon } from './components/Icons';

type Page = 'home' | 'dashboard';
type ModalType = 'checkUpload' | 'picRoster' | null;

function App() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [storeRosters, setStoreRosters] = useState<StoreRoster[]>([]);
    const [currentDate, setCurrentDate] = useState(new Date());
    
    // Navigation and selection state
    const [page, setPage] = useState<Page>('home');
    const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);

    // Modal & Panel visibility state
    const [activeModal, setActiveModal] = useState<ModalType>(null);
    const [checkUploadsContext, setCheckUploadsContext] = useState<{storeId: string | null}>({ storeId: null });
    const [captionPanelTaskId, setCaptionPanelTaskId] = useState<string | null>(null);

    const [toasts, setToasts] = useState<Toast[]>([]);
    const [undoTask, setUndoTask] = useState<Task | null>(null);
    const lastCheckedTime = React.useRef(getCurrentWIBDate());

    const addToast = useCallback((message: string, type: Toast['type'] = 'info', onUndo?: () => void) => {
        const newToast: Toast = { id: Date.now(), message, type, onUndo };
        setToasts(prev => [...prev, newToast]);
    }, []);

    useEffect(() => {
        try {
            const savedTasks = localStorage.getItem('tasks');
            if (savedTasks) setTasks(JSON.parse(savedTasks));
            const savedRosters = localStorage.getItem('storeRosters');
            if (savedRosters) setStoreRosters(JSON.parse(savedRosters));
        } catch (e) { console.error("Failed to load data from localStorage", e); }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('tasks', JSON.stringify(tasks));
            localStorage.setItem('storeRosters', JSON.stringify(storeRosters));
        } catch (e) { console.error("Failed to save data to localStorage", e); }
    }, [tasks, storeRosters]);
    
    useEffect(() => {
        const timer = setInterval(() => {
            const now = getCurrentWIBDate();
            if (now.getDate() !== lastCheckedTime.current.getDate()) {
                 setTasks(prevTasks => {
                    const yesterdayStr = formatDateToYYYYMMDD(lastCheckedTime.current);
                    const updated = prevTasks.map(task => 
                        (task.date === yesterdayStr && task.status !== TaskStatus.Uploaded) 
                        ? { ...task, status: TaskStatus.Skipped, skipped_at: Date.now() } : task
                    );
                    if (updated.some(t => t.date === yesterdayStr && t.status === TaskStatus.Skipped)) {
                         addToast(`Tugas kemarin yang belum selesai ditandai 'Skipped'.`, 'warning');
                    }
                    return updated;
                });
            }
            lastCheckedTime.current = now;
        }, 60000 * 5); // Check every 5 minutes
        return () => clearInterval(timer);
    }, [addToast]);

    const navigateToHome = () => {
        setPage('home');
        setSelectedStoreId(null);
    };

    const navigateToDashboard = (storeId: string) => {
        setSelectedStoreId(storeId);
        setPage('dashboard');
        const rosterExists = storeRosters.some(r => r.storeId === storeId);
        if (!rosterExists) {
            setActiveModal('picRoster');
        }
    };

    const handleSaveRoster = (storeId: string, names: string[]) => {
        setStoreRosters(prev => {
            const existing = prev.find(r => r.storeId === storeId);
            if (existing) return prev.map(r => r.storeId === storeId ? { ...r, names } : r);
            return [...prev, { storeId, names }];
        });
        setActiveModal(null);
        addToast(`Daftar PIC berhasil disimpan.`, 'success');
    };
    
    const handleAddTask = useCallback((storeId: string, platform: Platform) => {
        const dateStr = formatDateToYYYYMMDD(currentDate);
        
        const openTasksForPlatform = tasks.filter(t => 
            t.storeId === storeId && 
            t.date === dateStr && 
            t.platform === platform &&
            t.status !== TaskStatus.Uploaded
        );

        const needed = REQUIRED_UPLOADS_PER_DAY - openTasksForPlatform.length;
        if (needed <= 0) {
            addToast(`Kuota tugas terbuka untuk ${platform} sudah penuh (3).`, 'info');
            return;
        }
        
        const newTasks: Task[] = Array.from({ length: needed }, (_, i) => ({
            id: `task-${Date.now()}-${platform}-${i}`, date: dateStr, storeId, platform, contentType: null, status: TaskStatus.NotPlanned, assignee: null, title: `${platform} Konten #${openTasksForPlatform.length + i + 1}`, caption: '', hashtag: '', scheduledTime: null, uploadedTime: null, proofLink: null, notes: '', content_outline: '', content_template: null, content_ready: false, marked_up_at: null, skipped_at: null
        }));
        
        setTasks(prev => [...prev, ...newTasks]);
        addToast(`Berhasil menambahkan ${newTasks.length} tugas baru untuk ${platform}.`, 'success');
    }, [tasks, currentDate, addToast]);
    
    const generateMatrix = (storeId: string) => {
        PLATFORMS.forEach(platform => {
            const dateStr = formatDateToYYYYMMDD(currentDate);
            const openTasks = tasks.filter(t => t.storeId === storeId && t.date === dateStr && t.platform === platform && t.status !== TaskStatus.Uploaded);
            const needed = REQUIRED_UPLOADS_PER_DAY - openTasks.length;
            if (needed > 0) {
                 const newTasks: Task[] = Array.from({ length: needed }, (_, i) => ({
                    id: `task-${Date.now()}-matrix-${platform}-${i}`, date: dateStr, storeId, platform, contentType: null, status: TaskStatus.NotPlanned, assignee: null, title: `${platform} Konten #${openTasks.length + i + 1}`, caption: '', hashtag: '', scheduledTime: null, uploadedTime: null, proofLink: null, notes: '', content_outline: '', content_template: null, content_ready: false, marked_up_at: null, skipped_at: null
                }));
                setTasks(prev => [...prev, ...newTasks]);
            }
        });
        addToast(`Matrix tugas untuk hari ini berhasil dibuat untuk toko ${storeId}.`, 'success');
    };

    const handleUpdateTask = useCallback((taskId: string, updates: Partial<Task>) => {
        if (updates.content_outline !== undefined) {
            updates.content_ready = updates.content_outline.trim() !== '';
        }
        setTasks(prev => prev.map(task => task.id === taskId ? { ...task, ...updates } : task));
    }, []);

    const handleMarkUp = useCallback((taskId: string) => {
        setTasks(prev => prev.map(task => {
            if (task.id === taskId) {
                if (!task.proofLink) {
                    addToast("Di-mark up tanpa bukti. Tambah link bukti kapan saja.", 'warning');
                }
                addToast(`Slot ditandai Uploaded ✅`, 'success');
                return { ...task, status: TaskStatus.Uploaded, uploadedTime: Date.now(), marked_up_at: Date.now() };
            }
            return task;
        }));
    }, [addToast]);

    const handleSkipTask = useCallback((taskId: string) => {
        setTasks(prev => prev.map(task =>
            task.id === taskId ? { ...task, status: TaskStatus.Skipped, skipped_at: Date.now() } : task
        ));
        addToast(`Slot di-Skip untuk hari ini ⛔`, 'info');
    }, [addToast]);

    const handleUndoReset = useCallback(() => {
        if (undoTask) {
            setTasks(prev => prev.map(t => t.id === undoTask.id ? undoTask : t));
            setUndoTask(null);
            addToast('Dibatalkan—slot dipulihkan.', 'success');
        }
    }, [undoTask, addToast]);
    
    const handleResetTask = useCallback((taskId: string) => {
        const taskToReset = tasks.find(t => t.id === taskId);
        if (!taskToReset) return;

        if (window.confirm("Reset slot ini? Caption, outline, bukti akan dikosongkan.")) {
            setUndoTask({ ...taskToReset }); // Save snapshot for undo
            setTasks(prev => prev.map(task =>
                task.id === taskId ? {
                    ...task,
                    status: TaskStatus.NotPlanned,
                    caption: '',
                    hashtag: '',
                    proofLink: null,
                    notes: '',
                    content_outline: '',
                    content_ready: false,
                    marked_up_at: null,
                    skipped_at: null,
                    uploadedTime: null,
                    assignee: null,
                    content_template: null,
                    contentType: null,
                } : task
            ));
            addToast(`Slot di-reset ◌`, 'info', handleUndoReset);
        }
    }, [tasks, addToast, handleUndoReset]);

    const openCheckUploadsModal = (storeId: string | null = null) => {
        setCheckUploadsContext({ storeId: storeId || selectedStoreId });
        setActiveModal('checkUpload');
    };
    
    const openCaptionPanel = (taskId: string | null) => {
        if (taskId) {
            setCaptionPanelTaskId(taskId);
        } else if (page === 'dashboard') {
            const firstOpenTask = tasksForSelectedStore.find(t => t.status !== TaskStatus.Uploaded);
            if(firstOpenTask) setCaptionPanelTaskId(firstOpenTask.id);
            else addToast('Tidak ada tugas terbuka untuk generate caption.', 'info');
        }
    };

    const handleInjectCaption = (taskId: string, caption: string, hashtags: string[]) => {
        const taskToUpdate = tasks.find(t => t.id === taskId);
        if (taskToUpdate) {
            const updates: Partial<Task> = { caption, hashtag: hashtags.join(' ') };
            if (!taskToUpdate.content_outline) {
                updates.content_outline = caption.substring(0, 70) + (caption.length > 70 ? '...' : '');
            }
            handleUpdateTask(taskId, updates);
            addToast('Caption & hashtag berhasil disisipkan!', 'success');
        }
        setCaptionPanelTaskId(null);
    };

    const selectedStore = useMemo(() => STORES.find(s => s.id === selectedStoreId), [selectedStoreId]);
    const dateFilteredTasks = useMemo(() => {
        const dateStr = formatDateToYYYYMMDD(currentDate);
        return tasks.filter(t => t.date === dateStr);
    }, [tasks, currentDate]);

    const tasksForSelectedStore = useMemo(() => {
        return dateFilteredTasks.filter(t => t.storeId === selectedStoreId);
    }, [dateFilteredTasks, selectedStoreId]);

    const modalStoreRoster = useMemo(() => {
       const storeIdForModal = checkUploadsContext.storeId;
       if (!storeIdForModal) return undefined;
       return storeRosters.find(r => r.storeId === storeIdForModal);
    }, [checkUploadsContext.storeId, storeRosters]);
    
    const tasksForModal = useMemo(() => {
       const storeIdForModal = checkUploadsContext.storeId;
       if (!storeIdForModal) return [];
       return dateFilteredTasks.filter(t => t.storeId === storeIdForModal);
    }, [checkUploadsContext.storeId, dateFilteredTasks]);

    return (
        <div className="min-h-screen flex flex-col font-sans pb-16 md:pb-0">
            <header className="bg-white shadow-sm sticky top-0 z-30">
                <div className="container mx-auto px-4 py-3">
                    <div className="flex justify-between items-center gap-4">
                        <div className="flex items-center gap-2">
                           <button onClick={navigateToHome} className="font-bold text-lg text-slate-800 flex items-center gap-2 hover:text-indigo-600 transition-colors">
                            <HomeIcon className="w-5 h-5"/>
                            <span className="hidden sm:inline">Konten Planner</span>
                           </button>
                        </div>
                        <div className="flex items-center justify-center">
                            <div className="relative">
                                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none"/>
                                <input
                                    type="date"
                                    value={formatDateToYYYYMMDD(currentDate)}
                                    onChange={e => setCurrentDate(new Date(e.target.value))}
                                    className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </div>
                         <div className="flex items-center gap-2">
                            {/* Placeholder for user avatar/menu */}
                        </div>
                    </div>
                </div>
            </header>
            
            <main className="flex-grow container mx-auto p-4 lg:p-6">
                {page === 'home' && (
                    <Home 
                        stores={STORES}
                        tasks={dateFilteredTasks}
                        onSelectStore={navigateToDashboard}
                        onCheckUploads={openCheckUploadsModal}
                        onGenerateMatrix={generateMatrix}
                    />
                )}
                {page === 'dashboard' && selectedStore && (
                    <Dashboard
                        store={selectedStore}
                        roster={storeRosters.find(r => r.storeId === selectedStoreId)}
                        tasks={tasksForSelectedStore}
                        onAddTask={handleAddTask}
                        onUpdateTask={handleUpdateTask}
                        onMarkUp={handleMarkUp}
                        onSkipTask={handleSkipTask}
                        onResetTask={handleResetTask}
                        onEditRoster={() => setActiveModal('picRoster')}
                        onNavigateHome={navigateToHome}
                        onOpenCaptionPanel={openCaptionPanel}
                    />
                )}
            </main>

            {activeModal === 'picRoster' && selectedStore && (
                <PICRosterModal
                    store={selectedStore}
                    existingRoster={storeRosters.find(r => r.storeId === selectedStoreId)}
                    onClose={() => { if(storeRosters.some(r => r.storeId === selectedStoreId)) setActiveModal(null) }}
                    onSave={handleSaveRoster}
                />
            )}
            
            {activeModal === 'checkUpload' && (
                <CheckUploadsModal
                    isOpen={true}
                    onClose={() => setActiveModal(null)}
                    tasks={tasksForModal}
                    roster={modalStoreRoster}
                    allTasks={dateFilteredTasks}
                />
            )}

            {captionPanelTaskId && selectedStore && (
                 <GenerateCaptionPanel
                    isOpen={!!captionPanelTaskId}
                    onClose={() => setCaptionPanelTaskId(null)}
                    store={selectedStore}
                    tasks={tasksForSelectedStore.filter(t => t.status !== TaskStatus.Uploaded)}
                    onInject={handleInjectCaption}
                    addToast={addToast}
                    targetTaskId={captionPanelTaskId}
                />
            )}

            <ToastContainer toasts={toasts} removeToast={(id) => setToasts(p => p.filter(t => t.id !== id))} />

            {/* Sticky Bottom Nav for Mobile */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-center p-2 z-30">
                 <button onClick={navigateToHome} className={`flex flex-col items-center gap-1 p-2 rounded-md ${page === 'home' ? 'text-indigo-600' : 'text-slate-500'}`}>
                    <HomeIcon className="w-6 h-6"/>
                    <span className="text-xs font-medium">Home</span>
                 </button>
                 <button onClick={() => openCaptionPanel(null)} disabled={page !== 'dashboard'} className="flex flex-col items-center gap-1 p-2 rounded-md text-slate-500 disabled:text-slate-300">
                    <SparklesIcon className="w-6 h-6"/>
                    <span className="text-xs font-medium">Generate</span>
                 </button>
                 <button onClick={() => openCheckUploadsModal()} disabled={page !== 'dashboard'} className="flex flex-col items-center gap-1 p-2 rounded-md text-slate-500 disabled:text-slate-300">
                    <ListChecksIcon className="w-6 h-6"/>
                    <span className="text-xs font-medium">Cek Upload</span>
                 </button>
            </nav>
        </div>
    );
}

export default App;