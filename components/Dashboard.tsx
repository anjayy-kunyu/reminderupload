import React from 'react';
import { Task, Store, Platform, TaskStatus, StoreRoster, TemplateType } from '../types';
import { STATUS_LEGEND, REQUIRED_UPLOADS_PER_DAY, STATUS_COLORS, PLATFORMS, CONTENT_TEMPLATES } from '../constants';
import { PlusCircleIcon, UsersIcon, HomeIcon, SparklesIcon, CheckCircleIcon, SlashIcon, RefreshCwIcon } from './Icons';

interface DashboardProps {
  store: Store;
  roster: StoreRoster | undefined;
  tasks: Task[];
  onAddTask: (storeId: string, platform: Platform) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onMarkUp: (taskId: string) => void;
  onSkipTask: (taskId: string) => void;
  onResetTask: (taskId: string) => void;
  onEditRoster: () => void;
  onNavigateHome: () => void;
  onOpenCaptionPanel: (taskId: string) => void;
}

const ContentSlot: React.FC<{ 
    task: Task; 
    roster: StoreRoster | undefined; 
    onUpdateTask: DashboardProps['onUpdateTask'];
    onMarkUp: (taskId: string) => void;
    onSkipTask: (taskId: string) => void;
    onResetTask: (taskId: string) => void;
    onOpenCaptionPanel: DashboardProps['onOpenCaptionPanel'];
    storeName: string;
}> = ({ task, roster, onUpdateTask, onMarkUp, onSkipTask, onResetTask, onOpenCaptionPanel, storeName }) => {
    
    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const templateId = e.target.value;
        const template = CONTENT_TEMPLATES.find(t => t.id === templateId);
        if (template) {
            onUpdateTask(task.id, {
                content_template: template.type,
                contentType: template.contentType,
                caption: template.caption.replace('{store}', storeName),
                hashtag: template.hashtags,
            });
        }
    };
    
    const templateForTask = CONTENT_TEMPLATES.find(t => t.type === task.content_template);
    
    let indicatorColor = 'bg-slate-400';
    if (task.status === TaskStatus.Uploaded) {
        indicatorColor = 'bg-green-500';
    } else if (task.status === TaskStatus.Skipped) {
        indicatorColor = 'bg-red-500';
    }

    return (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-3 h-3 rounded-full flex-shrink-0 ${indicatorColor}`} title={`Status: ${task.status}`}></span>
                    <span className="font-semibold text-slate-700 truncate">{task.title}</span>
                </div>
                 <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${STATUS_COLORS[task.status]}`}>{task.status.replace('_', ' ')}</span>
            </div>
            
            <div className="space-y-2 text-sm">
                <select 
                    value={templateForTask?.id || ''}
                    onChange={handleTemplateChange}
                    className="w-full text-sm p-1.5 border border-slate-300 rounded-md bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    disabled={task.status === 'UPLOADED'}
                >
                    <option value="">Pilih Template Konten</option>
                    <optgroup label="Branding">
                        {CONTENT_TEMPLATES.filter(t => t.type === TemplateType.BRANDING).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </optgroup>
                    <optgroup label="Hard Selling">
                        {CONTENT_TEMPLATES.filter(t => t.type === TemplateType.HARD).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </optgroup>
                    <optgroup label="Storytelling">
                        {CONTENT_TEMPLATES.filter(t => t.type === TemplateType.STORY).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </optgroup>
                </select>
                <textarea 
                    value={task.content_outline}
                    onChange={(e) => onUpdateTask(task.id, { content_outline: e.target.value })}
                    placeholder="Ringkas konten yang diupload (judul/angle/CTA)"
                    rows={2}
                    className="w-full text-sm p-1.5 border border-slate-300 rounded-md placeholder-slate-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                    disabled={task.status === 'UPLOADED'}
                />
            </div>
            
            <div className="flex items-center justify-between gap-2 text-sm">
                 <select 
                    value={task.assignee || ''}
                    onChange={(e) => onUpdateTask(task.id, { assignee: e.target.value })}
                    className="w-full text-xs p-1.5 border border-slate-300 rounded-md bg-white"
                    disabled={task.status === 'UPLOADED'}
                >
                    <option value="">Assign PIC</option>
                    {roster?.names.map(name => <option key={name} value={name}>{name}</option>)}
                </select>

                <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => onOpenCaptionPanel(task.id)} className="text-indigo-600 hover:text-indigo-800 disabled:text-slate-300" title="Generate & Sisipkan Caption" disabled={task.status === 'UPLOADED'}>
                        <SparklesIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => onMarkUp(task.id)} className="text-green-600 hover:text-green-800 disabled:text-slate-300" title="Mark Up" disabled={task.status === 'UPLOADED'}>
                        <CheckCircleIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => onSkipTask(task.id)} className="text-red-500 hover:text-red-700 disabled:text-slate-300" title="Skip" disabled={task.status === 'UPLOADED' || task.status === 'SKIPPED'}>
                        <SlashIcon className="w-5 h-5"/>
                    </button>
                    <button onClick={() => onResetTask(task.id)} className="text-slate-500 hover:text-slate-700" title="Reset">
                        <RefreshCwIcon className="w-5 h-5"/>
                    </button>
                </div>
            </div>
        </div>
    );
};


const PlatformRow: React.FC<{
  platform: Platform;
  store: Store;
  roster: StoreRoster | undefined;
  tasks: Task[];
  onAddTask: () => void;
  onUpdateTask: DashboardProps['onUpdateTask'];
  onMarkUp: DashboardProps['onMarkUp'];
  onSkipTask: DashboardProps['onSkipTask'];
  onResetTask: DashboardProps['onResetTask'];
  onOpenCaptionPanel: DashboardProps['onOpenCaptionPanel'];
}> = ({ platform, store, roster, tasks, onAddTask, onUpdateTask, onMarkUp, onSkipTask, onResetTask, onOpenCaptionPanel }) => {
  const uploadedCount = tasks.filter(t => t.status === TaskStatus.Uploaded).length;
  const openTasks = tasks.filter(t => t.status !== TaskStatus.Uploaded);
  const neededCount = Math.max(0, REQUIRED_UPLOADS_PER_DAY - uploadedCount);
  const canAddMore = openTasks.length < REQUIRED_UPLOADS_PER_DAY;
  
  // Combine open tasks and placeholders for the 3 slots
  const slots = Array.from({ length: REQUIRED_UPLOADS_PER_DAY }, (_, i) => openTasks[i] || null);

  return (
    <div className="p-4 border-t border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-slate-800 text-lg">{platform}</span>
          <span className="font-bold text-indigo-600 bg-indigo-100 px-2.5 py-1 rounded-full text-sm">{uploadedCount}/{REQUIRED_UPLOADS_PER_DAY}</span>
          {neededCount > 0 ? (
            <span className="text-xs font-semibold text-orange-700 bg-orange-100 px-2 py-0.5 rounded-full">Butuh {neededCount} lagi</span>
          ) : (
            <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">Lengkap 3/3 ✅</span>
          )}
        </div>
        {canAddMore && (
             <button onClick={onAddTask} className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-800" title={`Tambah tugas hingga kuota 3 terbuka`}>
                <PlusCircleIcon className="w-5 h-5" />
                <span>Tambah Slot</span>
            </button>
        )}
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {slots.map((task, index) => 
            task ? (
              <ContentSlot key={task.id} task={task} roster={roster} onUpdateTask={onUpdateTask} onMarkUp={onMarkUp} onSkipTask={onSkipTask} onResetTask={onResetTask} onOpenCaptionPanel={onOpenCaptionPanel} storeName={store.name} />
            ) : (
              <div key={index} className="p-3 bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-lg flex items-center justify-center min-h-[190px]">
                  <p className="text-sm text-slate-400">Slot Konten Kosong</p>
              </div>
            )
          )}
       </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ store, roster, tasks, onAddTask, onUpdateTask, onMarkUp, onSkipTask, onResetTask, onEditRoster, onNavigateHome, onOpenCaptionPanel }) => {
    
    return (
        <div className="max-w-7xl mx-auto space-y-6">
            <div>
                <button onClick={onNavigateHome} className="flex items-center gap-1.5 text-sm text-indigo-600 hover:underline mb-2">
                    <HomeIcon className="w-4 h-4" />
                    <span>Kembali ke Home</span>
                </button>
                <nav className="text-sm font-medium" aria-label="Breadcrumb">
                    <ol className="list-none p-0 inline-flex items-center">
                        <li className="flex items-center">
                            <button onClick={onNavigateHome} className="text-slate-500 hover:text-indigo-600">Home</button>
                        </li>
                        <li className="flex items-center">
                            <span className="mx-2 text-slate-400">/</span>
                            <span className="text-slate-800 font-semibold">{store.name}</span>
                        </li>
                    </ol>
                </nav>
            </div>

             <header className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
                <div className="flex justify-between items-start flex-wrap gap-y-2">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">{store.name}</h1>
                        <button onClick={onEditRoster} className="mt-1 flex items-center gap-1.5 text-sm text-indigo-600 hover:underline">
                            <UsersIcon className="w-4 h-4"/>
                            <span>PICs: {roster?.names.join(', ') || 'Belum diatur'}</span>
                        </button>
                    </div>
                    <div className="flex items-center gap-x-3 gap-y-2 text-xs flex-wrap justify-end">
                        <span className="font-semibold text-slate-600">Legenda Status:</span>
                        {STATUS_LEGEND.map(item => (
                            <div key={item.label} className="flex items-center gap-1.5">
                                <span className={`w-3 h-3 rounded-full ${item.color}`}></span>
                                <span>{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
             </header>

            <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
                {PLATFORMS.map(p => {
                    const tasksForPlatform = tasks.filter(t => t.platform === p);
                    return <PlatformRow
                        key={p} platform={p} store={store} roster={roster}
                        tasks={tasksForPlatform}
                        onAddTask={() => onAddTask(store.id, p)}
                        onUpdateTask={onUpdateTask}
                        onMarkUp={onMarkUp}
                        onSkipTask={onSkipTask}
                        onResetTask={onResetTask}
                        onOpenCaptionPanel={onOpenCaptionPanel}
                    />
                })}
            </div>
        </div>
    );
};

export default Dashboard;