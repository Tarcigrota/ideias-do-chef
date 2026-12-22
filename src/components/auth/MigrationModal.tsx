import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CloudUpload, HardDrive, Check, X, Sparkles } from 'lucide-react';

export const MigrationModal: React.FC = () => {
  const { showMigrationPrompt, confirmMigration, dismissMigration } = useAuth();
  const [isMigrating, setIsMigrating] = useState(false);

  if (!showMigrationPrompt) return null;

  const handleConfirm = async () => {
    setIsMigrating(true);
    await confirmMigration();
    setIsMigrating(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
    >
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200/90 text-left">
        <div className="w-12 h-12 rounded-2xl bg-amber-100/80 text-amber-900 flex items-center justify-center mb-4">
          <CloudUpload className="w-6 h-6 stroke-[2]" />
        </div>

        <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
          Encontramos dados salvos neste dispositivo.
        </h3>

        <p className="text-stone-600 text-sm mt-2.5 leading-relaxed">
          Quer salvar suas receitas e informações na sua conta?
        </p>

        <p className="text-xs text-stone-500 mt-2">
          Suas receitas geradas, favoritos, cardápio semanal e lista de compras ficarão sincronizados e disponíveis em qualquer dispositivo onde você fizer login.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={isMigrating}
            onClick={dismissMigration}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm font-semibold text-stone-700 hover:bg-stone-50 transition-colors cursor-pointer"
          >
            Agora não
          </button>

          <button
            type="button"
            disabled={isMigrating}
            onClick={handleConfirm}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 active:scale-95 text-white text-xs sm:text-sm font-semibold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
          >
            {isMigrating ? (
              <span>Salvando na conta...</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Salvar na minha conta</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
