import { useEffect, useRef } from 'react';
import { useChef } from '../../context/ChefContext';

export function Toast() {
  const { toast } = useChef();
  const ref = useRef<HTMLDivElement>(null);

  // O popover fica na camada superior, visível mesmo com uma janela aberta.
  useEffect(() => {
    if (!toast) return;
    const element = ref.current;
    element?.showPopover();
    return () => element?.hidePopover();
  }, [toast]);

  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className={`pointer-events-none inset-x-4 top-auto bottom-40 mx-auto w-fit max-w-md rounded-lg px-4 py-3 font-medium text-white shadow-lg md:bottom-8 ${
        toast?.isError ? 'bg-tomate-escuro' : 'bg-petroleo'
      }`}
    >
      {toast?.text}
    </div>
  );
}
