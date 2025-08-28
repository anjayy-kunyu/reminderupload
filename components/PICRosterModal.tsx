
import React, { useState, useEffect, KeyboardEvent } from 'react';
import { Store, StoreRoster } from '../types';
import { XIcon, UsersIcon } from './Icons';

interface PICRosterModalProps {
  store: Store;
  existingRoster?: StoreRoster;
  onClose: () => void;
  onSave: (storeId: string, names: string[]) => void;
}

const PICRosterModal: React.FC<PICRosterModalProps> = ({ store, existingRoster, onClose, onSave }) => {
  const [names, setNames] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    if (existingRoster) {
      setNames(existingRoster.names);
    }
  }, [existingRoster]);

  const addName = () => {
    const newName = inputValue.trim();
    if (newName && !names.includes(newName)) {
      setNames([...names, newName]);
      setInputValue('');
    }
  };

  const removeName = (nameToRemove: string) => {
    setNames(names.filter(name => name !== nameToRemove));
  };
  
  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addName();
    }
  };

  const handleSave = () => {
    if (names.length > 0) {
      onSave(store.id, names);
    }
  };
  
  const canClose = !!existingRoster;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold flex items-center gap-2"><UsersIcon className="w-5 h-5 text-indigo-600"/> Daftar PIC untuk <span className="text-indigo-700">{store.name}</span></h2>
          {canClose && (
            <button onClick={onClose} className="p-1 rounded-full hover:bg-slate-200">
              <XIcon className="w-5 h-5" />
            </button>
          )}
        </header>
        <div className="p-6 space-y-4">
            <p className="text-sm text-slate-600">
                {canClose ? 'Konfirmasi atau edit daftar PIC untuk toko ini.' : 'Masukkan nama PIC untuk toko ini. Minimal 1 nama untuk melanjutkan.'}
            </p>
            <div className="p-2 border border-slate-300 rounded-md flex flex-wrap gap-2">
                {names.map(name => (
                    <span key={name} className="flex items-center gap-1.5 bg-indigo-100 text-indigo-800 text-sm font-medium px-2 py-1 rounded">
                        {name}
                        <button onClick={() => removeName(name)} className="text-indigo-500 hover:text-indigo-700">
                            <XIcon className="w-3 h-3" />
                        </button>
                    </span>
                ))}
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Tambah nama..."
                    className="flex-grow p-1 outline-none bg-transparent"
                />
            </div>
            <p className="text-xs text-slate-400">Tekan Enter atau koma (,) untuk menambahkan nama.</p>
        </div>
        <footer className="p-4 bg-slate-50 rounded-b-lg">
             <button
                onClick={handleSave}
                disabled={names.length === 0}
                className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed"
             >
                Simpan & Lanjut
             </button>
        </footer>
      </div>
    </div>
  );
};

export default PICRosterModal;
