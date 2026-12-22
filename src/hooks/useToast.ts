import { useCallback, useEffect, useState } from 'react';

export interface ToastMessage {
  text: string;
  isError: boolean;
}

const VISIBLE_MS = 4000;

export function useToast() {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((text: string) => setToast({ text, isError: false }), []);
  const showError = useCallback((text: string) => setToast({ text, isError: true }), []);

  return { toast, showToast, showError };
}
