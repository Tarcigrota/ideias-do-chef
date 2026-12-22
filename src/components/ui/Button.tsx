import type { ButtonHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-tomate text-white hover:bg-tomate-escuro',
  secondary: 'bg-white text-petroleo ring-1 ring-petroleo/25 ring-inset hover:bg-gelo',
  quiet: 'text-petroleo underline decoration-petroleo/30 underline-offset-4 hover:decoration-petroleo',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof VARIANTS;
}

export function Button({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}
