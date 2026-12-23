import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dayPeriod, defaultAppearance, normalizeAppearance, revealRadius } from './appearance.js';

test('appearance defaults and invalid values are handled', () => {
  assert.deepEqual(normalizeAppearance(null), defaultAppearance);
  assert.deepEqual(normalizeAppearance({ theme: 'dark', accent: 'plum', backgroundMotion: false }),
    { theme: 'dark', accent: 'plum', backgroundMotion: false });
  assert.deepEqual(normalizeAppearance({ theme: 'unknown', accent: 'unknown' }), defaultAppearance);
});

test('time washes and reveal radius cover their boundaries', () => {
  assert.deepEqual([4, 5, 10, 11, 16, 17, 20, 21].map(dayPeriod),
    ['night', 'morning', 'morning', 'day', 'day', 'evening', 'evening', 'night']);
  assert.equal(revealRadius(0, 0, 300, 400), 500);
  assert.equal(revealRadius(150, 200, 300, 400), 250);
});

function block(css, selector) {
  const start = css.indexOf(selector + ' {');
  assert.notEqual(start, -1, 'Missing ' + selector);
  const content = css.slice(start, css.indexOf('}', start));
  return Object.fromEntries([...content.matchAll(/--([\w-]+):\s*(#[\da-f]{6})\b/gi)].map(match => [match[1], match[2]]));
}
function contrast(a, b) {
  const luminance = hex => {
    const rgb = hex.slice(1).match(/../g).map(x => parseInt(x, 16) / 255)
      .map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
  };
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
}

test('theme text and primary buttons maintain contrast across accents', () => {
  const baseCss = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
  const themeCss = readFileSync(new URL('./appearance.css', import.meta.url), 'utf8');
  const base = { ...block(baseCss, ':root'), ...block(themeCss, ':root') };
  for (const accent of ['mint', 'ocean', 'plum']) {
    const accentValues = accent === 'mint' ? {} : block(themeCss, ':root[data-accent="' + accent + '"]');
    for (const theme of ['light', 'dark']) {
      const dark = theme === 'dark' ? block(themeCss, ':root[data-theme="dark"]') : {};
      const darkAccent = theme === 'dark' && accent !== 'mint'
        ? block(themeCss, ':root[data-theme="dark"][data-accent="' + accent + '"]') : {};
      const colors = { ...base, ...accentValues, ...dark, ...darkAccent };
      for (const [foreground, background] of [
        [colors.ink, colors.surface], [colors.muted, colors.surface],
        [colors.muted, colors['page-bg']], [colors.green, colors.surface],
        ['#ffffff', colors['button-bg']]
      ]) {
        assert.ok(contrast(foreground, background) >= 4.5, theme + ' ' + accent + ' ' + foreground + ' on ' + background);
      }
    }
  }
});
