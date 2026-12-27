// node --test opening/gate.test.mjs
import test from 'node:test'; import assert from 'node:assert/strict'; import { gate, isPage, isZone, LAST, opensAt } from './gate.js';
const at = (iso) => Date.parse(iso);
test('midnight comes to each place in its turn', () => {
  for (const [zone, iso] of [['Pacific/Kiritimati', '2026-12-31T10:00:00Z'], ['Pacific/Auckland', '2026-12-31T11:00:00Z'], ['Asia/Kolkata', '2026-12-31T18:30:00Z'], ['Asia/Kathmandu', '2026-12-31T18:15:00Z'], ['Europe/Rome', '2026-12-31T23:00:00Z'], ['Europe/London', '2027-01-01T00:00:00Z'], ['America/New_York', '2027-01-01T05:00:00Z'], ['America/Los_Angeles', '2027-01-01T08:00:00Z'], ['Etc/GMT+12', '2027-01-01T12:00:00Z']])
    assert.equal(opensAt(zone), at(iso), zone);
  assert.equal(LAST, opensAt('Etc/GMT+12'));
});
test('every page is closed until then, and opens on the second', () => {
  for (const path of ['/', '/landing.html', '/it/', '/verse/', '/verse/you/', '/app/', '/t/abc', '/nope']) {
    assert.equal(gate({ path, zone: 'Europe/Rome', now: at('2026-12-31T22:59:59Z') }).open, false, path);
    assert.equal(gate({ path, zone: 'Europe/Rome', now: at('2026-12-31T23:00:00Z') }).open, true, path);
  }
});
test('New Zealand is in while Italy waits', () => {
  const now = at('2026-12-31T12:00:00Z');
  assert.deepEqual([gate({ path: '/', zone: 'Pacific/Auckland', now }).open, gate({ path: '/', zone: 'Europe/Rome', now }).open], [true, false]);
});
test('installed apps, the law and files keep working', () => {
  for (const path of ['/catalogue/index.json', '/library/index.json', '/privacy/', '/terms/', '/opening/say', '/opening/', '/app/assets/index-1.js', '/robots.txt', '/.netlify/functions/theme', '/assets/a.webp']) assert.equal(isPage(path), false, path);
});
test('an unknown place waits for Italy, and a made-up one breaks nothing', () => {
  for (const zone of [undefined, '', 'Mars/Base', 5]) { assert.equal(isZone(zone), false); assert.equal(gate({ path: '/', zone, now: 0 }).at, at('2026-12-31T23:00:00Z')); }
});
