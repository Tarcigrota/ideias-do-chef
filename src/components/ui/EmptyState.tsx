import type { ReactNode } from 'react';

interface EmptyStateProps {
  title: string;
  text: string;
  /** Botão que tira a pessoa do vazio. */
  children: ReactNode;
}

export function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="rounded-2xl bg-gelo px-6 py-12 sm:px-10">
      <h2 className="text-2xl">{title}</h2>
      <p className="mt-2 mb-6 max-w-prose text-fumaca">{text}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
