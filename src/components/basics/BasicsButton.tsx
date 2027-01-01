import React, { useContext } from 'react';
import type { Translations } from '../../i18n/translations';
import { getBasicsTopic, type BasicsTopic } from '../../utils/basics';
import { OpenBasicsContext } from '../../utils/openItem';
import { HintButton } from '../HintButton';
import { TOPIC_LOOKS } from './basicsLooks';

/** Opens what the statuses, weather, terrains or hazards do. */
export const BasicsTopicButton: React.FC<{ topic: BasicsTopic; /** Left out: the name of the topic's page. */ text?: string; className?: string; t: Translations }> = ({ topic, text, className = 'self-start', t }) => {
  const openBasics = useContext(OpenBasicsContext);
  return <HintButton icon={TOPIC_LOOKS[topic].icon} text={text ?? t.basics.topics[topic].open} onClick={() => openBasics(topic)} className={className} />;
};

/** Under the text of a move or ability that speaks of one of those. */
export const BasicsButton: React.FC<{ id: string; /** In English. */ desc: string; t: Translations }> = ({ id, desc, t }) => {
  const topic = getBasicsTopic(id, desc);
  return topic ? <BasicsTopicButton topic={topic} t={t} /> : null;
};
