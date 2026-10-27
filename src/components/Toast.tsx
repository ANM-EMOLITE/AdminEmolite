'use client';

import { CheckCircle2, XCircle } from 'lucide-react';
import { createContext, useCallback, useContext, useState } from 'react';

interface ToastItem {
  id: number;
  type: 'success' | 'error';
  message: string;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((type: ToastItem['type'], message: string) => {
    const id = Date.now() + Math.random();
    setItems(list => [...list, { id, type, message }]);
    setTimeout(() => setItems(list => list.filter(t => t.id !== id)), 3500);
  }, []);

  const api: ToastApi = {
    success: useCallback((m: string) => push('success', m), [push]),
    error: useCallback((m: string) => push('error', m), [push]),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2">
        {items.map(t => (
          <div
            key={t.id}
            className={`animate-fade-in flex min-w-64 items-center gap-2 rounded-lg border bg-white px-4 py-3 text-sm shadow-lg ${
              t.type === 'success' ? 'border-green-200 text-green-700' : 'border-red-200 text-red-700'
            }`}
          >
            {t.type === 'success' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
