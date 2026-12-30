import React from 'react';

const ACCENTS = {
  violet: { focus: 'focus:border-violet-500', active: 'border-violet-500/60 bg-violet-500/10' },
  fuchsia: { focus: 'focus:border-fuchsia-400', active: 'border-fuchsia-400/60 bg-fuchsia-400/10' },
  lime: { focus: 'focus:border-lime-500', active: 'border-lime-500/60 bg-lime-500/10' },
  pink: { focus: 'focus:border-pink-400', active: 'border-pink-400/60 bg-pink-400/10' },
  rose: { focus: 'focus:border-rose-400', active: 'border-rose-400/60 bg-rose-400/10' },
  orange: { focus: 'focus:border-orange-400', active: 'border-orange-400/60 bg-orange-400/10' },
  emerald: { focus: 'focus:border-emerald-400', active: 'border-emerald-400/60 bg-emerald-400/10' },
  teal: { focus: 'focus:border-teal-500', active: 'border-teal-500/60 bg-teal-500/10' },
};

export const FilterSelect: React.FC<{
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; group?: string }[];
  /** Label of the empty choice; leave out when a value is always set. */
  allLabel?: string;
  accent?: keyof typeof ACCENTS;
}> = ({ id, label, value, onChange, options, allLabel, accent = 'violet' }) => (
  <div>
    <label htmlFor={id} className="mb-1 block text-[11px] font-medium text-slate-400">
      {label}
    </label>
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full rounded-xl border px-3 py-2 text-sm text-white outline-none transition-colors cursor-pointer ${ACCENTS[accent].focus} ${
        value ? ACCENTS[accent].active : 'border-slate-700/80 bg-slate-950/90'
      }`}
    >
      {allLabel !== undefined && <option value="" className="bg-slate-900">{allLabel}</option>}
      {[...new Set(options.map((o) => o.group))].map((group) => {
        const list = options
          .filter((o) => o.group === group)
          .map((o) => (
            <option key={o.value} value={o.value} className="bg-slate-900">
              {o.label}
            </option>
          ));
        return group ? (
          <optgroup key={group} label={group} className="bg-slate-900">
            {list}
          </optgroup>
        ) : (
          list
        );
      })}
    </select>
  </div>
);
