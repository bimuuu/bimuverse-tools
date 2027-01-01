import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { openBackupLink } from './utils/backup';
import { expandLink } from './utils/shareLink';

// Before anything reads the address, so that the rest of the site only knows full ones.
const full = expandLink(window.location.search);
if (full) window.history.replaceState(window.history.state, '', window.location.pathname + full);
openBackupLink();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
