import '@fontsource-variable/asap';
import '@fontsource/sansita/700.css';
import '@fontsource/sansita/800.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
