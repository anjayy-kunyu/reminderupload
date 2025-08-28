import React, { useState, useMemo } from 'react';
import { Task, Store, Platform, TaskStatus, ContentType } from '../types';
import { STORES, PLATFORMS, CONTENT_TYPES, STATUS_COLORS } from '../constants';
import { formatToDDMMYYYY, formatDateToYYYYMMDD } from '../utils/dateUtils';
import { CalendarIcon } from './Icons';

interface TaskListProps {
  tasks: Task[];
  stores: Store[];
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  handleUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  handleMarkUploaded: (taskId: string, proofLink: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, stores, currentDate, setCurrentDate, handleUpdateTask, handleMarkUploaded }) => {
  const [filters, setFilters] = useState({
    storeId: 'all',
    platform: 'all',
    status: 'all',
    assignee: '',
  });

  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };
  
  const dateStr = formatDateToYYYYMMDD(currentDate);

  const filteredTasks = useMemo(() => {
    return tasks
      .filter(task => task.date === dateStr)
      .filter(task => filters.storeId === 'all' || task.storeId === filters.storeId)
      .filter(task => filters.platform === 'all' || task.platform === filters.platform)
      .filter(task => {
        if (filters.status === 'all') return true;
        if (filters.status === 'BELUM_UPLOAD') return task.status !== TaskStatus.Uploaded;
        return task.status === filters.status;
      })
      .filter(task => filters.assignee === '' || (task.assignee && task.assignee.toLowerCase().includes(filters.assignee.toLowerCase())));
  }, [tasks, dateStr, filters]);
  
  const getStoreName = (storeId: string) => stores.find(s => s.id === storeId)?.name || 'N/A';

  return (
    <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold mb-4">Daftar Tugas</h2>
      
      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
        <div className="relative">
            <label className="text-sm font-medium text-slate-600 mb-1 block">Tanggal</label>
            <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 mt-3 w-5 h-5 text-slate-400 pointer-events-none"/>
            <input
                type="date"
                value={formatDateToYYYYMMDD(currentDate)}
                onChange={e => setCurrentDate(new Date(e.target.value))}
                className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600 mb-1 block">Toko</label>
          <select name="storeId" value={filters.storeId} onChange={handleFilterChange} className="w-full p-2 border border-slate-300 rounded-md">
            <option value="all">Semua Toko</option>
            {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600 mb-1 block">Platform</label>
          <select name="platform" value={filters.platform} onChange={handleFilterChange} className="w-full p-2 border border-slate-300 rounded-md">
            <option value="all">Semua Platform</option>
            {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600 mb-1 block">Status</label>
          <select name="status" value={filters.status} onChange={handleFilterChange} className="w-full p-2 border border-slate-300 rounded-md">
            <option value="all">Semua Status</option>
            <option value="BELUM_UPLOAD">Belum Upload</option>
            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600 mb-1 block">Assignee</label>
          <input type="text" name="assignee" value={filters.assignee} onChange={handleFilterChange} placeholder="Cari assignee..." className="w-full p-2 border border-slate-300 rounded-md" />
        </div>
      </div>

      {/* Task Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Toko</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Platform</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Konten (Outline)</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Assignee</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {filteredTasks.map(task => (
              <tr key={task.id}>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{getStoreName(task.storeId)}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">{task.platform}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500 truncate max-w-xs">{task.content_outline || '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${STATUS_COLORS[task.status]}`}>
                    {task.status}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-sm text-slate-500">{task.assignee || '-'}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                  {task.status !== TaskStatus.Uploaded && (
                    <button 
                      onClick={() => {
                        const proofLink = prompt("Masukkan link bukti upload:");
                        if (proofLink) {
                          handleMarkUploaded(task.id, proofLink);
                        }
                      }}
                      className="text-indigo-600 hover:text-indigo-900">
                      Mark Uploaded
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filteredTasks.length === 0 && (
                <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-500">
                        Tidak ada tugas yang sesuai dengan filter.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TaskList;