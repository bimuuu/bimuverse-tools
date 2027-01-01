import React, { useContext } from 'react';
import { Zap } from 'lucide-react';
import type { Translations } from '../../i18n/translations';
import { OpenPowerContext } from '../../utils/openItem';
import type { PowerId } from '../../utils/powers';

/** Link to the steps for using a power, next to what it needs. */
export const HowToButton: React.FC<{ power: PowerId; className?: string; t: Translations }> = ({ power, className = '', t }) => {
  const openPower = useContext(OpenPowerContext);
  return (
    <button
      type="button"
      onClick={() => openPower(power)}
      className={`inline-flex min-h-10 items-center gap-1.5 text-left text-xs font-semibold text-amber-200 underline-offset-2 hover:text-amber-100 hover:underline cursor-pointer sm:min-h-7 ${className}`}
    >
      <Zap aria-hidden className="h-3.5 w-3.5 shrink-0" />
      {t.powers.howTo(t.powers.powers[power].button)}
    </button>
  );
};
