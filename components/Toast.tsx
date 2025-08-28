import React from 'react';
import { Toast } from '../types';
import { XIcon, CheckCircleIcon, BellIcon } from './Icons';

interface ToastContainerProps {
  toasts: Toast[];
  removeToast: (id: number) => void;
}

const toastConfig = {
    success: { icon: CheckCircleIcon, bg: 'bg-green-500' },
    info: { icon: BellIcon, bg: 'bg-blue-500' },
    warning: { icon: BellIcon, bg: 'bg-yellow-500' },
    error: { icon: XIcon, bg: 'bg-red-500' },
}

const ToastMessage: React.FC<{ toast: Toast; onDismiss: (id: number) => void }> = ({ toast, onDismiss }) => {
  const { id, message, type, onUndo } = toast;
  const config = toastConfig[type];
  const Icon = config.icon;

  React.useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, 5000);

    return () => {
      clearTimeout(timer);
    };
  }, [id, onDismiss]);

  const handleUndo = () => {
    if (onUndo) {
        onUndo();
        onDismiss(id);
    }
  }

  return (
    <div className={`flex items-center text-white p-3 rounded-md shadow-lg ${config.bg} animate-fade-in-up`}>
      <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
      <p className="flex-grow text-sm font-medium">{message}</p>
      {onUndo && (
        <button onClick={handleUndo} className="ml-2 mr-2 px-2 py-1 text-sm font-bold uppercase rounded hover:bg-white/20 transition-colors">
            Undo
        </button>
      )}
      <button onClick={() => onDismiss(id)} className="p-1 rounded-full hover:bg-white/20 transition-colors">
        <XIcon className="w-4 h-4" />
      </button>
    </div>
  );
};


const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-3 w-80">
      {toasts.map((toast) => (
        <ToastMessage key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>
  );
};

export default ToastContainer;