import React from 'react';
import { useChef } from '../../context/ChefContext';
import { CheckCircle2, Info } from 'lucide-react';

export const Toast: React.FC = () => {
  const { toast } = useChef();

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-8 right-4 left-4 md:left-auto md:max-w-md z-50 pointer-events-none transition-all duration-300 ease-out"
    >
      <div className="bg-stone-900/95 text-stone-50 px-4 py-3 rounded-xl shadow-xl backdrop-blur flex items-center gap-3 border border-stone-800 text-sm font-medium">
        {toast.type === 'info' ? (
          <Info className="w-5 h-5 text-amber-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        )}
        <span className="flex-1">{toast.message}</span>
      </div>
    </div>
  );
};
