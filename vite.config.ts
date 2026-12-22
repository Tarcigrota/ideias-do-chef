import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// O editor do AI Studio liga DISABLE_HMR para a tela não piscar enquanto ele mexe nos arquivos.
const isAiStudioEditing = process.env.DISABLE_HMR === 'true';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    hmr: !isAiStudioEditing,
    watch: isAiStudioEditing ? null : {},
  },
});
