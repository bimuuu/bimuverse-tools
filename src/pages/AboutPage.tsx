import React from 'react';
import { ExternalLink, MessageSquare, PackagePlus } from 'lucide-react';
import type { Language, PageTab } from '../types';
import type { Translations } from '../i18n/translations';
import { getPageLabels } from '../utils/pages';
import {
  ADDED_SOURCES,
  FEEDBACK_URL,
  MODPACK,
  MODPACK_URL,
  OTHER_SOURCES,
  PACK_SOURCES,
  PICTURE_SOURCES,
  sourceFile,
  sourceUrl,
  type SourceText,
} from '../utils/sources';

interface AboutPageProps {
  onOpenPage: (page: PageTab) => void;
  lang: Language;
  t: Translations;
}

const Name: React.FC<{ name: string; url?: string; version?: string }> = ({ name, url, version }) => (
  <h3 className="text-sm font-bold text-white">
    {url ? (
      <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
        {name}
        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
      </a>
    ) : (
      name
    )}
    {version && <span className="ml-2 text-xs font-medium text-slate-400">{version}</span>}
  </h3>
);

export const AboutPage: React.FC<AboutPageProps> = ({ onOpenPage, lang, t }) => {
  const a = t.about;
  const pageLabels = getPageLabels(t);
  const pages = ({ pages: list }: SourceText) =>
    list.length ? (
      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3 text-xs text-slate-400">
        {a.usedIn}
        {list.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onOpenPage(page)}
            className="min-h-10 sm:min-h-8 rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 font-semibold text-slate-200 hover:border-slate-500 hover:text-white cursor-pointer"
          >
            {pageLabels[page]}
          </button>
        ))}
      </div>
    ) : (
      <p className="mt-auto pt-3 text-xs font-semibold text-slate-300">{a.notUsed}</p>
    );

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{a.title}</h1>
      <p className="mt-1 max-w-3xl text-sm text-slate-400">{a.subtitle}</p>
      <a
        href={MODPACK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 underline-offset-4 hover:underline"
      >
        {a.basedOn(MODPACK.version, MODPACK.minecraft)}
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
      </a>

      <h2 className="mt-8 flex items-center gap-2 text-lg font-bold text-amber-200">
        <PackagePlus className="h-5 w-5 shrink-0" />
        {a.addedTitle}
      </h2>
      <p className="mt-1 text-sm text-slate-300">{a.addedText}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADDED_SOURCES.map((source) => (
          <article key={source.name} className="flex flex-col rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4">
            <Name name={source.name} url={sourceUrl(source)} version={sourceFile(source.files[0]).version} />
            <p className="mt-1.5 text-sm text-slate-300">{source.text[lang]}</p>
            {!sourceUrl(source) && (
              <p className="mt-2 text-xs text-slate-400 [overflow-wrap:anywhere]">
                {a.file}: {sourceFile(source.files[0]).file}
              </p>
            )}
            {pages(source)}
          </article>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold text-white">{a.packTitle}</h2>
      <p className="mt-1 text-sm text-slate-400">{a.packText}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {PACK_SOURCES.map((source) => (
          <article key={source.name} className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <Name name={source.name} url={sourceUrl(source)} version={sourceFile(source.files[0]).version} />
            <p className="mt-1.5 text-sm text-slate-300">{source.text[lang]}</p>
            {pages(source)}
          </article>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-bold text-white">{a.picturesTitle}</h2>
      <p className="mt-1 text-sm text-slate-400">{a.picturesText}</p>
      <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {PICTURE_SOURCES.map(({ name, file, license, licenseUrl }) => {
          const { project } = sourceFile(file);
          return (
            <li key={name} className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/75 px-4 py-2">
              <Name name={name} url={project && `https://modrinth.com/project/${project}`} />
              <a href={licenseUrl} target="_blank" rel="noopener noreferrer" className="shrink-0 text-xs font-semibold text-slate-300 underline-offset-4 hover:underline">
                {license}
              </a>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-lg font-bold text-white">{a.otherTitle}</h2>
      <p className="mt-1 text-sm text-slate-400">{a.otherText}</p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {OTHER_SOURCES.map((source) => (
          <article key={source.name} className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
            <Name name={source.name} url={source.url} />
            <p className="mt-1.5 text-sm text-slate-300">{source.text[lang]}</p>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-white">{a.feedbackTitle}</h2>
          <p className="mt-1 text-sm text-slate-300">{a.feedbackText}</p>
        </div>
        <a
          href={FEEDBACK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-sm font-bold text-slate-950 hover:bg-emerald-400"
        >
          <MessageSquare className="h-4 w-4" />
          {t.feedbackLabel}
        </a>
      </div>
      <p className="mt-6 text-xs text-slate-400">{a.fanMade}</p>
    </section>
  );
};
