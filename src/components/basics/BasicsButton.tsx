import React, { useContext } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { getBasicsTopic } from '../../utils/basics';
import { OpenBasicsContext } from '../../utils/openItem';
import { TOPIC_LOOKS } from './basicsLooks';

/** Under the text of a move or ability that speaks of a status, weather, terrain or hazard: opens what those do. */
export const BasicsButton: React.FC<{ id: string; /** In English. */ desc: string; t: Translations }> = ({ id, desc, t }) => {
  const openBasics = useContext(OpenBasicsContext);
  const topic = getBasicsTopic(id, desc);
  if (!topic) return null;
  const Icon = TOPIC_LOOKS[topic].icon;
  return (
    <button
      type="button"
      onClick={() => openBasics(topic)}
      className="inline-flex min-h-10 items-center gap-1.5 self-start text-left text-sm font-semibold text-amber-200 underline-offset-2 hover:text-amber-100 hover:underline cursor-pointer"
    >
      <Icon aria-hidden className="h-4 w-4 shrink-0" />
      {t.basics.topics[topic].open}
      <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
    </button>
  );
};
