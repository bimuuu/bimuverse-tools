import type { PowerId } from './powers';

const NOT_STONES = /^(eviolite|deoxysmeteorite|terapouch)/;
const RULES: [PowerId, RegExp][] = [
  ['zmove', /iumz$|zring|zpowerring|^sparklingstone|^blankz$/],
  ['tera', /^teraorb$|terashard$/],
  ['dynamax', /^(wishingstar|dynamaxband|dynamaxcandy|powerspot|maxmushroom|maxhoney|maxsoup|sweetmaxsoup)$/],
  ['mega', /^(redorb|blueorb|keystone|megastone|megaring|korrinaglove|maxieglasses|archieanchor|lysandrering|maybracelet|omniring)$|mega(bracelet|cuff|charm|tiara|anklet)|ite[xyz]?$/],
];

/** The power an item is for, if any. Takes a full id, or the bare name that battle data uses ("charizarditex"). */
export function getItemPower(id: string): PowerId | undefined {
  const [mod, rest] = id.includes(':') ? id.split(':') : ['mega_showdown', id];
  const name = rest.replace(/_/g, '');
  return mod === 'mega_showdown' && !NOT_STONES.test(name) ? RULES.find(([, rule]) => rule.test(name))?.[0] : undefined;
}
