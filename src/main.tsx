import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import NavegacaoAplicacao from './NavegacaoAplicacao';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <NavegacaoAplicacao />
  </StrictMode>,
);
