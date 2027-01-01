import React from 'react';
import { Pencil } from 'lucide-react';
import type { SpawnEntry } from '../../types';
import type { Translations } from '../../i18n/translations';
import type { Evaluated } from '../../utils/evaluateMember';
import { useTeamDetails } from '../../utils/pokemonDetails';
import { getSpecialForms, getTransforms } from '../../utils/specialForms';
import type { TeamMember } from '../../utils/team';
import type { BuildOption } from '../../utils/teamAdvisor';
import { BigSprite } from '../BigSprite';
import { FormChoices, SetButtons } from '../builds/SetChoices';
import { PokemonPicker } from '../builds/PokemonPicker';
import { TYPE_LOOKS } from '../cardLooks';
import { ClearButton } from '../ClearButton';
import { LoadError } from '../LoadError';
import { Panel } from '../Panel';
import { TypeBadge } from '../TypeBadge';

interface SetPickerProps {
  spawns: SpawnEntry[];
  team: TeamMember[];
  pokemon: SpawnEntry | undefined;
  form?: string;
  /** Null while loading. */
  evaluated: Evaluated | null;
  failed: boolean;
  onRetry: () => void;
  onPick: (member: TeamMember) => void;
  onForm: (form: string | undefined) => void;
  onSet: (option: BuildOption) => void;
  onClear: () => void;
  /** Editing the set adds this Pokémon to the team. */
  joins: boolean;
  onEditSet: () => void;
  onEditTeam: () => void;
  t: Translations;
}

/** The player's Pokémon and the set it should match. */
export const SetPicker: React.FC<SetPickerProps> = ({ spawns, team, pokemon, form, evaluated, failed, onRetry, onPick, onForm, onSet, onClear, joins, onEditSet, onEditTeam, t }) => {
  const x = t.upgrade;
  const details = useTeamDetails(team.filter((m) => m.form).map((m) => m.dexId));
  const members = team.flatMap((m) => {
    const entry = spawns.find((s) => s.dexId === m.dexId);
    const own = m.form && (getTransforms(getSpecialForms(m.dexId)).find((f) => f.label === m.form) ?? details.found.get(m.dexId)?.forms.find((f) => f.label === m.form));
    return entry ? [{ ...m, name: m.form ? `${entry.name} (${m.form.replace(/-/g, ' ')})` : entry.name, sprite: (own && own.sprite) || entry.sprite }] : [];
  });
  const types = evaluated?.form.types ?? pokemon?.types ?? [];
  const look = TYPE_LOOKS[types[0] ?? 'normal'];
  const Mark = look.icon;

  const edit = (label: string, onClick: () => void, className = '') => (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-teal-300 px-4 text-sm font-bold text-slate-950 hover:bg-teal-200 cursor-pointer ${className}`}
    >
      <Pencil aria-hidden className="h-4 w-4 shrink-0" />
      {label}
    </button>
  );

  return (
    <Panel as="section" aria-label={x.pickTitle} raised border={pokemon ? `border-2 ${look.frame}` : undefined} className="mb-6">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="w-full sm:w-80">
          <PokemonPicker spawns={spawns} label={x.pickTitle} selected={pokemon} onSelect={(dexId) => onPick({ dexId })} t={t} />
        </div>
        {members.length > 0 && (
          <div className="min-w-0">
            <p className="mb-1 text-[12px] font-medium text-slate-400">{t.builds.team}</p>
            <div className="flex flex-wrap gap-1.5">
              {members.map(({ name, sprite, ...member }, i) => {
                const active = pokemon?.dexId === member.dexId && form === member.form;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={name}
                    aria-pressed={active}
                    title={name}
                    onClick={() => onPick(member)}
                    className={`rounded-xl border-2 p-1 cursor-pointer ${active ? 'border-white bg-slate-700' : 'border-slate-700 bg-slate-800/80 hover:border-blue-300'}`}
                  >
                    <BigSprite src={sprite} className="h-10 w-10" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {!pokemon && edit(members.length ? x.editTeam : x.startTeam, onEditTeam, 'sm:ml-auto')}
        {pokemon && (
          <ClearButton onClick={onClear} className="sm:ml-auto">
            {t.clearChoice}
          </ClearButton>
        )}
      </div>

      {!pokemon ? (
        <p className="mt-3 text-sm text-slate-300">{x.pickHint}</p>
      ) : failed ? (
        <LoadError onRetry={onRetry} t={t} className="mt-4" />
      ) : (
        <div className="mt-4">
          <div className={`relative mb-4 flex flex-wrap items-center gap-4 overflow-hidden rounded-xl bg-gradient-to-r p-3 ${look.band}`}>
            <Mark aria-hidden className={`pointer-events-none absolute -bottom-8 -right-6 h-32 w-32 opacity-15 ${look.mark}`} />
            <div className="relative shrink-0 rounded-xl bg-slate-950/50 p-1.5">
              <BigSprite src={evaluated?.form.sprite ?? pokemon.sprite} className="h-20 w-20" />
            </div>
            <div className="relative min-w-0 flex-1 basis-36">
              <h2 className="text-xl font-extrabold text-white">{pokemon.name}</h2>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {types.map((type) => (
                  <span key={type} className="inline-flex rounded-md bg-slate-950/70">
                    <TypeBadge type={type} label={t.typeNames[type]} />
                  </span>
                ))}
              </div>
            </div>
            {evaluated?.chosen && edit(joins ? x.addAndEdit : x.editSet, onEditSet, 'relative w-full sm:w-auto')}
          </div>
          {!evaluated ? (
            <div role="status" aria-label={t.detailsLoading} className="h-9 w-64 max-w-full animate-pulse rounded-lg bg-slate-800/60" />
          ) : (
            <>
              <FormChoices evaluated={evaluated} onChange={onForm} t={t} />
              {evaluated.chosen ? (
                <>
                  <p className="mb-2 text-sm font-semibold text-slate-200">{t.builds.setLabel}</p>
                  <div className="-mb-3">
                    <SetButtons options={evaluated.options} current={evaluated.chosen} onChange={onSet} spawns={spawns} t={t} />
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-300">{t.builds.none}</p>
              )}
            </>
          )}
        </div>
      )}
    </Panel>
  );
};
