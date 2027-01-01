import React, { useEffect, useRef, useState } from 'react';
import { Check, ClipboardPaste, Copy, Merge, Replace, TriangleAlert } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { countBeatenTrainers, getBackupLink, isEmptyBackup, parseBackup, type Backup } from '../../utils/backup';
import { Modal } from '../Modal';
import { WindowTabs } from '../WindowParts';

interface BackupModalProps {
  /** What is on this device. */
  own: Backup;
  /** From the link that opened the page. */
  incoming: string | null;
  onClose: () => void;
  onRestore: (backup: Backup, way: 'join' | 'replace') => void;
  t: Translations;
}

/** What Discord takes in one message. */
const CHAT_SIZE = 2000;
const TEXT = 'block w-full resize-none rounded-xl border border-slate-600 bg-slate-950 p-3 font-mono text-base leading-snug text-slate-100 [overflow-wrap:anywhere]';
const BUTTON = 'flex min-h-14 w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left cursor-pointer';

/** What a backup holds, one box for each kind there is some of. */
const Contents: React.FC<{ backup: Backup; t: Translations }> = ({ backup: { plans, stars, team, journey, steps, hunt, basket, caught, shinies }, t }) => {
  const rows: [string, number][] = [
    [t.plans.battles, plans.length],
    [t.backup.team, team.length],
    [t.stars.pokemon, stars.filter((star) => typeof star === 'number').length],
    [t.stars.items, stars.filter((star) => typeof star === 'string').length],
    [t.backup.beaten, countBeatenTrainers(journey)],
    [t.navStart, steps.length],
    [t.dex.count, caught.length],
    [t.dex.sets.shiny, shinies.length],
    [t.navHunt, hunt.list.length],
    [t.basket.title, basket.length],
  ];
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {rows.map(
        ([label, count]) =>
          count > 0 && (
            <li key={label} className="rounded-xl bg-slate-800 px-3 py-2">
              <span className="block text-2xl font-extrabold leading-tight tabular-nums text-violet-200">{count}</span>
              <span className="block text-sm font-semibold leading-tight text-white">{label}</span>
            </li>
          ),
      )}
    </ul>
  );
};

const CopyPart: React.FC<{ own: Backup; t: Translations }> = ({ own, t }) => {
  const b = t.backup;
  const [text, setText] = useState('');
  const [state, setState] = useState<'copied' | 'failed' | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    let gone = false;
    getBackupLink(own).then((next) => !gone && setText(next));
    return () => {
      gone = true;
    };
  }, [own]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      field.current?.select();
      setState('failed');
    }
  };
  return (
    <>
      <Contents backup={own} t={t} />
      <button
        type="button"
        disabled={!text}
        onClick={copy}
        className={`mt-4 flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-4 text-base font-extrabold text-slate-950 cursor-pointer disabled:opacity-60 ${state === 'copied' ? 'bg-emerald-300' : 'bg-violet-300 hover:bg-violet-200'}`}
      >
        {state === 'copied' ? <Check className="h-5 w-5 shrink-0" /> : <Copy className="h-5 w-5 shrink-0" />}
        {state === 'copied' ? b.copied : b.copy}
      </button>
      <p role="status" className={`mt-2 text-sm ${state === 'failed' ? 'font-semibold text-amber-200' : 'text-slate-200'}`}>
        {state === 'failed' ? b.copyFailed : b.copyHint}
      </p>
      {text.length > CHAT_SIZE && <p className="mt-2 rounded-xl bg-amber-300 px-3 py-2.5 text-sm font-bold text-slate-950">{b.long(text.length)}</p>}
      <textarea ref={field} readOnly rows={3} value={text} aria-label={b.text} onFocus={(e) => e.target.select()} className={`${TEXT} mt-3`} />
      <p className="mt-3 text-sm text-slate-400">{b.once}</p>
    </>
  );
};

const PastePart: React.FC<Pick<BackupModalProps, 'own' | 'incoming' | 'onRestore' | 't'>> = ({ own, incoming, onRestore, t }) => {
  const b = t.backup;
  const [text, setText] = useState(incoming ?? '');
  const [found, setFound] = useState<Backup | 'none' | 'cut' | null>(null);
  useEffect(() => {
    let gone = false;
    if (!text.trim()) setFound(null);
    else parseBackup(text).then((next) => !gone && setFound(typeof next === 'object' && isEmptyBackup(next) ? 'none' : next));
    return () => {
      gone = true;
    };
  }, [text]);
  const empty = isEmptyBackup(own);
  return (
    <>
      {(text !== incoming || typeof found === 'string') && <textarea value={incoming === text ? '' : text} onChange={(e) => setText(e.target.value)} rows={4} spellCheck={false} autoCapitalize="off" placeholder={b.placeholder} aria-label={b.placeholder} className={`${TEXT} placeholder:font-sans placeholder:text-slate-400`} />}
      <div role="status">
        {typeof found === 'string' && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-300 px-3 py-2.5 text-sm font-bold text-slate-950">
            <TriangleAlert aria-hidden className="h-5 w-5 shrink-0" />
            {b.bad[found]}
          </p>
        )}
        {found && typeof found === 'object' && (
          <>
            <h3 className="mb-2 mt-4 text-base font-extrabold text-white">{b.found}</h3>
            <Contents backup={found} t={t} />
          </>
        )}
      </div>
      {found && typeof found === 'object' && (
        <div className="mt-4 flex flex-col gap-2">
          <button type="button" onClick={() => onRestore(found, 'join')} className={`${BUTTON} bg-violet-300 text-slate-950 hover:bg-violet-200`}>
            <Merge aria-hidden className="h-5 w-5 shrink-0" />
            <span>
              <span className="block text-base font-extrabold">{empty ? b.restore : b.join}</span>
              {!empty && <span className="block text-sm font-medium">{b.joinHint}</span>}
            </span>
          </button>
          {!empty && (
            <button type="button" onClick={() => onRestore(found, 'replace')} className={`${BUTTON} border border-slate-600 bg-slate-800 text-white hover:border-violet-300`}>
              <Replace aria-hidden className="h-5 w-5 shrink-0" />
              <span>
                <span className="block text-base font-bold">{b.replace}</span>
                <span className="block text-sm text-slate-300">{b.replaceHint}</span>
              </span>
            </button>
          )}
        </div>
      )}
    </>
  );
};

/** Takes everything the player made to another device, as a link. */
export const BackupModal: React.FC<BackupModalProps> = ({ own, incoming, onClose, onRestore, t }) => {
  const b = t.backup;
  const empty = isEmptyBackup(own);
  const [part, setPart] = useState<'copy' | 'paste'>(incoming || empty ? 'paste' : 'copy');
  return (
    <Modal fit label={incoming ? b.incoming : b.title} closeLabel={t.closeModal} onClose={onClose}>
      <h2 className="pr-14 text-xl font-extrabold text-white">{incoming ? b.incoming : b.title}</h2>
      <p className="mb-4 mt-1 pr-14 text-sm text-slate-300">{incoming ? b.incomingHint : b.hint}</p>
      {!incoming && <div className="mb-4">
        <WindowTabs
          tabs={[
            { id: 'copy', icon: Copy, label: b.copyTab },
            { id: 'paste', icon: ClipboardPaste, label: b.pasteTab },
          ]}
          value={part}
          onChange={setPart}
          label={b.title}
        />
      </div>}
      {part === 'paste' ? (
        <PastePart own={own} incoming={incoming} onRestore={onRestore} t={t} />
      ) : empty ? (
        <p className="rounded-xl bg-slate-800 px-4 py-6 text-center text-base font-semibold text-white">{b.nothing}</p>
      ) : (
        <CopyPart own={own} t={t} />
      )}
    </Modal>
  );
};
