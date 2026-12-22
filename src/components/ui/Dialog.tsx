import { useEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  label: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}

/** O <dialog> nativo já cuida do foco, da tecla Esc e de bloquear o resto da página. */
export function Dialog({ label, onClose, children, className = 'max-w-md p-6' }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => event.target === ref.current && onClose()}
      className="m-0 mt-auto w-full max-w-none bg-transparent text-petroleo backdrop:bg-petroleo/60 sm:m-auto sm:w-fit"
    >
      <div
        className={`mx-auto max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl bg-white sm:w-[90vw] sm:rounded-2xl ${className}`}
      >
        {children}
      </div>
    </dialog>
  );
}
