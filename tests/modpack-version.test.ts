import { expect, test } from 'vitest';
// @ts-expect-error A plain script that GitHub runs.
import { findNewer } from '../.github/check-modpack.mjs';

const version = (version_number: string, date: string, version_type = 'release') => ({ version_number, date_published: `${date}T00:00:00Z`, version_type });
const old = version('1.8.0', '2026-11-17');
const now = version('1.8.1', '2026-11-27');

test('tells of a newer release only', () => {
  const next = version('1.8.2', '2026-12-30');
  expect(findNewer([old, now], '1.8.1')).toBeNull();
  expect(findNewer([old, next, now], '1.8.1')).toBe(next);
  expect(findNewer([version('1.9.0', '2026-12-30', 'beta'), now], '1.8.1')).toBeNull();
});

test('a site on a beta is not told to go back to the last release', () => {
  expect(findNewer([version('1.9.0', '2026-12-30', 'beta'), now], '1.9.0')).toBeNull();
});

test('an answer without releases is an error, not "up to date"', () => {
  expect(() => findNewer([], '1.8.1')).toThrow();
});
