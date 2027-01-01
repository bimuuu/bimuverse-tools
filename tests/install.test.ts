// @ts-expect-error The site itself has no types for Node.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

interface Icon {
  src: string;
  sizes: string;
  purpose?: string;
}
const manifest: { start_url: string; display: string; icons: Icon[] } = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));

test('the icons for the home screen are there, in the size they claim', () => {
  for (const { src, sizes } of manifest.icons) {
    const png = readFileSync(`public/${src}`);
    expect(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`).toBe(sizes);
  }
  expect(manifest.icons.map(({ sizes, purpose }) => purpose ?? sizes)).toEqual(['192x192', '512x512', 'maskable']);
});
