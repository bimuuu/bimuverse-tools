/** Lets "mr mime", "Mr. Mime" and "nidoran♀" / "nidoranf" match each other. */
export const normalizeName = (s: string) =>
  s
    .toLowerCase()
    .replace(/é/g, 'e')
    .replace(/♀/g, 'f')
    .replace(/♂/g, 'm')
    .replace(/[\s.:'’-]/g, '');
