import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateParallaxOffset,
  clampScreenIndex,
  resolveSwipeTarget,
  formatClockTime,
  formatAnalogAngles,
  parseDialInput,
  filterByQuery,
  isValidUnlockPattern,
  patternsMatch,
  filterMarketApps,
  filterMarketByDeveloper,
  countUnreadEmails,
  getVisibleInboxThreads,
  formatEmailReplySubject,
  stepGalleryIndex,
} from './nexusLogic';

test('calculateParallaxOffset maps 5 home screens smoothly across Grass 960x800 wallpaper', () => {
  const p0 = calculateParallaxOffset(0, 5, 375, 623, 960, 800);
  const p2 = calculateParallaxOffset(2, 5, 375, 623, 960, 800);
  const p4 = calculateParallaxOffset(4, 5, 375, 623, 960, 800);

  assert.equal(p0.translateX, 0);
  assert.equal(p0.progress, 0);
  assert.ok(p2.translateX < p0.translateX);
  assert.equal(p2.progress, 0.5);
  assert.equal(p4.progress, 1);
  assert.equal(p4.translateX, -p4.maxScroll);
  assert.ok(p4.renderedWidth > 375);
});

test('calculateParallaxOffset clamps out-of-range offsets safely', () => {
  const below = calculateParallaxOffset(-2, 5, 375, 623, 1000, 629);
  const above = calculateParallaxOffset(9, 5, 375, 623, 1000, 629);
  assert.equal(below.progress, 0);
  assert.equal(below.translateX, 0);
  assert.equal(above.progress, 1);
  assert.equal(above.translateX, -above.maxScroll);
});

test('calculateParallaxOffset zooms portrait video wallpaper for generous horizontal parallax', () => {
  const unzoomed = calculateParallaxOffset(4, 5, 375, 623, 450, 636, 1);
  const zoomed = calculateParallaxOffset(4, 5, 375, 623, 450, 636, 1.55);

  assert.ok(zoomed.maxScroll > unzoomed.maxScroll * 3);
  assert.ok(zoomed.translateY < 0);
  assert.equal(zoomed.translateX, -zoomed.maxScroll);
  assert.ok(zoomed.viewportFraction < 0.65);
});

test('resolveSwipeTarget respects swipe threshold and screen bounds', () => {
  assert.equal(resolveSwipeTarget(2, -80, 50, 5), 3);
  assert.equal(resolveSwipeTarget(2, 80, 50, 5), 1);
  assert.equal(resolveSwipeTarget(2, -20, 50, 5), 2);
  assert.equal(resolveSwipeTarget(4, -120, 50, 5), 4);
  assert.equal(resolveSwipeTarget(0, 120, 50, 5), 0);
  assert.equal(clampScreenIndex(NaN, 5), 2);
});

test('formatClockTime handles 12h and 24h modes', () => {
  const d = new Date('2010-01-05T14:07:00');
  const h12 = formatClockTime(d, false);
  const h24 = formatClockTime(d, true);
  assert.equal(h12.full, '2:07 PM');
  assert.equal(h24.full, '14:07');
});

test('formatAnalogAngles computes exact clock hand degrees', () => {
  const d = new Date('2010-01-05T03:30:00');
  const a = formatAnalogAngles(d);
  assert.equal(a.hourDeg, 105);
  assert.equal(a.minuteDeg, 180);
  assert.equal(a.secondDeg, 0);
});

test('parseDialInput appends valid digits, backspaces, clears, and limits length', () => {
  assert.equal(parseDialInput('555', '1'), '5551');
  assert.equal(parseDialInput('5551', 'BACKSPACE'), '555');
  assert.equal(parseDialInput('5551', 'CLEAR'), '');
  assert.equal(parseDialInput('555', 'A'), '555');
  assert.equal(parseDialInput('1234567890123456', '7'), '1234567890123456');
});

test('filterByQuery matches case-insensitively and returns all items for blank query', () => {
  const items = [{ name: 'Andy Rubin' }, { name: 'Google' }, { name: 'Nexus One' }];
  assert.equal(filterByQuery(items, '', (i) => i.name).length, 3);
  assert.deepEqual(
    filterByQuery(items, 'nex', (i) => i.name),
    [{ name: 'Nexus One' }]
  );
});

test('isValidUnlockPattern and patternsMatch enforce Android 2.1 pattern rules', () => {
  assert.equal(isValidUnlockPattern([0, 1, 2]), false);
  assert.equal(isValidUnlockPattern([0, 1, 2, 4]), true);
  assert.equal(isValidUnlockPattern([0, 1, 1, 4]), false);
  assert.equal(isValidUnlockPattern([0, 9, 2, 4]), false);
  assert.equal(patternsMatch([0, 1, 2, 4, 6, 7, 8], [0, 1, 2, 4, 6, 7, 8]), true);
  assert.equal(patternsMatch([0, 1, 2, 4], [0, 1, 2, 5]), false);
  assert.equal(patternsMatch([], []), false);
});

test('filterMarketApps searches across localized name, developer, and description', () => {
  const catalog = [
    {
      id: 'browser',
      category: 'communication',
      developer: 'Android Open Source',
      name: { es: 'Navegador', en: 'Browser' },
      description: { es: 'Navegador web WVGA', en: 'Fast WVGA web browser' },
    },
    {
      id: 'maps',
      category: 'travel',
      developer: 'Google Inc.',
      name: { es: 'Maps', en: 'Maps' },
      description: { es: 'Mapas vectoriales con GPS', en: 'Street maps with GPS' },
    },
    {
      id: 'music',
      category: 'multimedia',
      developer: 'Android Open Source',
      name: { es: 'Música', en: 'Music' },
      description: { es: 'Reproductor clásico', en: 'Classic audio player' },
    },
  ];

  assert.equal(filterMarketApps(catalog, '', 'es').length, 3);
  assert.deepEqual(
    filterMarketApps(catalog, 'naveg', 'es').map((a) => a.id),
    ['browser']
  );
  assert.deepEqual(
    filterMarketApps(catalog, 'google', 'es').map((a) => a.id),
    ['maps']
  );
  assert.deepEqual(
    filterMarketApps(catalog, 'gps', 'en').map((a) => a.id),
    ['maps']
  );
  assert.deepEqual(
    filterMarketByDeveloper(catalog, 'Android Open Source').map((a) => a.id),
    ['browser', 'music']
  );
  assert.deepEqual(filterMarketApps(catalog, 'orbit hopper', 'es'), []);
});

test('email helpers count unread threads, exclude archived, and format reply subjects', () => {
  const threads = [
    { id: '1', unread: true, archived: false },
    { id: '2', unread: true, archived: true },
    { id: '3', unread: false, archived: false },
  ];
  assert.equal(countUnreadEmails(threads), 1);
  assert.deepEqual(
    getVisibleInboxThreads(threads).map((t) => t.id),
    ['1', '3']
  );
  assert.equal(formatEmailReplySubject('Welcome', 'reply'), 'Re: Welcome');
  assert.equal(formatEmailReplySubject('Re: Welcome', 'replyAll'), 'Re: Welcome');
  assert.equal(formatEmailReplySubject('Slides', 'forward'), 'Fwd: Slides');
  assert.equal(formatEmailReplySubject('Fwd: Slides', 'forward'), 'Fwd: Slides');
});

test('stepGalleryIndex wraps cleanly forward and backward across album photos', () => {
  assert.equal(stepGalleryIndex(0, -1, 2), 1);
  assert.equal(stepGalleryIndex(1, 1, 2), 0);
  assert.equal(stepGalleryIndex(0, 1, 3), 1);
  assert.equal(stepGalleryIndex(0, -1, 3), 2);
  assert.equal(stepGalleryIndex(0, 1, 0), 0);
});



