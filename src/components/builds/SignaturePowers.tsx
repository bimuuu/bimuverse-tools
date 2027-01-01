import React from 'react';
import type { Learnset, PokemonDetailForm, SpecialFormEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Build } from '../../utils/buildAdvisor';
import { getSoup } from '../../utils/powers';
import { ZMoveRow } from '../pokemon/ZMoveRow';
import { HowToButton } from '../powers/HowToButton';
import { TypeBadge } from '../TypeBadge';

interface SignaturePowersProps {
  special: SpecialFormEntry;
  form: PokemonDetailForm;
  forms: PokemonDetailForm[];
  learnset: Learnset;
  build: Build;
  /** Display names by move id. */
  moveNames: Record<string, { name: string }>;
  t: Translations;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Gigantamax and signature Z-Moves this form can use, and what the set needs for them. */
export const SignaturePowers: React.FC<SignaturePowersProps> = ({ special, form, forms, learnset, build, moveNames, t }) => {
  const isOtherForm = (label: string) => forms.some((f) => f !== form && f.label && norm(f.label) === norm(label));
  const gmax = special.forms.filter((f) => {
    const variant = f.label.match(/\((.+)\)/)?.[1];
    if (f.kind !== 'gmax') return false;
    // Regional forms do not Gigantamax unless the form says so.
    return variant ? !isOtherForm(variant) && (!form.label || norm(form.label) === norm(variant)) : !form.label;
  });
  const known = new Set([...learnset.level.map(([, id]) => id), ...['tm', 'egg', 'tutor', 'legacy'].flatMap((k) => learnset[k as 'tm'] ?? [])]);
  const moveId = (name: string) => Object.keys(moveNames).find((id) => moveNames[id].name === name) ?? norm(name);
  const zMoves = special.zMoves.filter((z) => {
    if (!known.has(moveId(z.from))) return false;
    if (!z.onlyForms) return true;
    const labels = z.onlyForms.map((x) => norm(x).replace(norm(special.name), ''));
    if (form.label && labels.includes(norm(form.label))) return true;
    return !forms.some((f) => f.label && labels.includes(norm(f.label))) && !form.label; // e.g. Pikachu's caps, which are not listed
  });
  if (!gmax.length && !zMoves.length) return null;

  return (
    <section className="mt-5">
      <h3 className="mb-2 flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-slate-200">
        {t.builds.powersTitle}
        <span className="text-xs font-normal text-slate-400">{t.builds.powersHint}</span>
      </h3>
      <div className="grid grid-cols-1 items-start gap-2 lg:grid-cols-2">
        {gmax.map((f) => (
          <div key={f.label} className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-3 text-sm">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-bold text-rose-200">{f.label}</span>
              {f.gmaxMove && (
                <>
                  <span className="text-slate-300">{f.gmaxMove.name}</span>
                  <TypeBadge type={f.gmaxMove.type} label={t.typeNames[f.gmaxMove.type]} />
                </>
              )}
            </div>
            <p className="mt-1.5 text-emerald-400">{t.builds.gmaxTurns}</p>
            <p className="mt-1.5 text-xs text-slate-400">
              {t.requiresLabel}: <span className="font-semibold text-amber-200">{getSoup(special.name)}</span>
            </p>
          </div>
        ))}
        {zMoves.map((z) => (
          <ZMoveRow
            key={z.item}
            z={z}
            note={build.moves.some((m) => m.id === moveId(z.from)) ? t.builds.zReady(z.from) : t.builds.zNeeds(z.from)}
            t={t}
          />
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-x-4">
        {gmax.length > 0 && <HowToButton power="dynamax" t={t} />}
        {zMoves.length > 0 && <HowToButton power="zmove" t={t} />}
      </div>
    </section>
  );
};
