import { useId, type InputHTMLAttributes, type ReactNode } from 'react';

export const inputStyle =
  'h-12 w-full min-w-0 rounded-lg bg-white px-3.5 text-base ring-1 ring-petroleo/30 ring-inset placeholder:text-fumaca/80 focus:ring-2 focus:ring-petroleo focus:outline-none';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Ação ao lado do rótulo, como "Esqueci minha senha". */
  aside?: ReactNode;
}

export function Field({ label, aside, ...props }: FieldProps) {
  const id = useId();
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {aside}
      </div>
      <input id={id} className={inputStyle} {...props} />
    </div>
  );
}
