import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { NotFoundPage } from './pages/NotFoundPage';
import { isUnknownAddress } from './utils/address';
import { openBackupLink } from './utils/backup';
import { readLanguage } from './utils/language';
import { expandLink } from './utils/shareLink';
import { loadTexts } from './utils/texts';

// Before anything reads the address, so that the rest of the site only knows full ones.
const full = expandLink(window.location);
if (full) window.history.replaceState(window.history.state, '', window.location.pathname + full);
openBackupLink();
// Decided once: the site itself only makes addresses that exist.
const unknown = isUnknownAddress(window.location);

const root = createRoot(document.getElementById('root')!);
loadTexts(readLanguage()).then(
  (texts) =>
    root.render(
      <StrictMode>
        {unknown ? <NotFoundPage {...texts} /> : <App firstTexts={texts} />}
      </StrictMode>
    ),
  // There are no texts to show this with.
  () =>
    root.render(
      <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-bold">
          The site could not be loaded.
          <br />
          โหลดเว็บไม่สำเร็จ
        </p>
        <button type="button" onClick={() => window.location.reload()} className="min-h-11 rounded-xl bg-emerald-500 px-5 font-bold text-slate-950 hover:bg-emerald-400 cursor-pointer">
          Try again / ลองใหม่
        </button>
      </div>
    ),
);
