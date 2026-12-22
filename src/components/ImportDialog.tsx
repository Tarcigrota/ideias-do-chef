import { useState } from 'react';
import { useChef } from '../context/ChefContext';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';

/** Aparece uma vez para quem usava o app antes de existir login. */
export function ImportDialog() {
  const { importPreLoginData, dismissPreLoginData } = useChef();
  const [isSaving, setIsSaving] = useState(false);

  async function handleImport() {
    setIsSaving(true);
    await importPreLoginData();
    setIsSaving(false);
  }

  return (
    <Dialog label="Receitas salvas neste aparelho" onClose={dismissPreLoginData}>
      <h2 className="text-2xl">Tem receitas suas neste aparelho</h2>
      <p className="mt-2 mb-6 text-fumaca">
        Elas são de antes de você entrar. Quer levar os favoritos, o cardápio e os itens de compra para a sua
        conta?
      </p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleImport} disabled={isSaving}>
          {isSaving ? 'Salvando' : 'Salvar na conta'}
        </Button>
        <Button variant="secondary" onClick={dismissPreLoginData} disabled={isSaving}>
          Não salvar
        </Button>
      </div>
    </Dialog>
  );
}
