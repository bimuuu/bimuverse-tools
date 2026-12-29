// Shared readers for the installed modpack (Minecraft instance folder).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';

/** Minimal zip reader: returns [{ name, data }] for the entries accepted by `filter`. */
function readZip(buf, filter) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const total = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);
  const out = [];
  for (let i = 0; i < total; i++) {
    const method = buf.readUInt16LE(pos + 10);
    const size = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const local = buf.readUInt32LE(pos + 42);
    const name = buf.toString('utf8', pos + 46, pos + 46 + nameLen);
    pos += 46 + nameLen + extraLen + commentLen;
    if (!filter(name)) continue;
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const raw = buf.subarray(start, start + size);
    out.push({ name, data: method === 8 ? zlib.inflateRawSync(raw) : raw });
  }
  return out;
}

export function readZipJson(file, filter) {
  return readZip(fs.readFileSync(file), (n) => n.endsWith('.json') && filter(n)).map(({ name, data }) => ({
    name,
    json: JSON.parse(data.toString('utf8').replace(/^\uFEFF/, '')),
  }));
}

export function findFile(mcDir, dir, pattern) {
  const full = path.join(mcDir, dir);
  const hits = fs.readdirSync(full).filter((f) => pattern.test(f));
  if (hits.length !== 1) throw new Error(`Expected one file matching ${pattern} in ${full}, found ${hits.length}`);
  return path.join(full, hits[0]);
}

export const norm = (s) => String(s || '').toLowerCase().replace(/^\w+:/, '').replace(/[^a-z0-9]/g, '');
export const slugify = (s) => s.toLowerCase().replace(/['’.%!?]/g, '').replace(/[\s_]+/g, '-');

/** Packs that define species, highest priority first: datapacks override mods. */
export const findPacks = (mcDir) => [
  findFile(mcDir, 'datapacks', /^COBBLEVERSE-DP-.*\.zip$/),
  findFile(mcDir, 'mods', /^mega_showdown-.*\.jar$/),
  findFile(mcDir, 'mods', /^zamega-.*\.jar$/),
  findFile(mcDir, 'mods', /^Cobblemon-fabric-.*\.jar$/),
];

async function requestSprite(slug) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${slug}`);
  if (!res.ok && res.status !== 404) throw new Error(`PokéAPI HTTP ${res.status} for ${slug}`);
  const sprites = res.ok ? (await res.json()).sprites : null;
  return sprites?.front_default || sprites?.other?.['official-artwork']?.front_default || '';
}

export const spriteCache = new Map(); // slug -> Promise<url>, so parallel lookups share one request
/** First sprite PokéAPI has among `slugs`, or an empty string. */
export async function fetchSprite(slugs) {
  for (const slug of slugs) {
    if (!spriteCache.has(slug)) spriteCache.set(slug, requestSprite(slug));
    const url = await spriteCache.get(slug);
    if (url) return url;
  }
  return '';
}

/** Battle rules bundled with Cobblemon (Showdown), e.g. loadShowdownTable(mcDir, 'data/moves.js', 'Moves'). */
export function loadShowdownTable(mcDir, file, exportName) {
  const [showdown] = readZip(
    fs.readFileSync(findFile(mcDir, 'mods', /^Cobblemon-fabric-.*\.jar$/)),
    (n) => n === 'data/cobblemon/showdown.zip'
  );
  const [entry] = readZip(showdown.data, (n) => n === file);
  const module = { exports: {} };
  vm.runInNewContext(entry.data.toString('utf8'), { module }, { filename: file });
  return module.exports[exportName];
}
