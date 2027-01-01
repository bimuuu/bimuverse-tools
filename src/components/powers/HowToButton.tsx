import React, { useContext } from 'react';
import { Zap } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { OpenPowerContext } from '../../utils/openItem';
import type { PowerId } from '../../utils/powers';
import { HintButton } from '../HintButton';

/** Link to the steps for using a power, next to what it needs. */
export const HowToButton: React.FC<{ power: PowerId; strong?: boolean; className?: string; t: Translations }> = ({ power, strong, className, t }) => {
  const openPower = useContext(OpenPowerContext);
  return <HintButton icon={Zap} text={t.powers.howTo(t.powers.powers[power].button)} onClick={() => openPower(power)} strong={strong} className={className} />;
};
