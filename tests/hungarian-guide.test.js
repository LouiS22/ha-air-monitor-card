import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEFAULT_COLORS, DEFAULT_DISPLAY } from '../src/configs/config.js';
import { STANDARDS, sensorsFor } from '../src/standards.js';

// Hungarian is the default language of the card, so its guide has to keep up
// with the code as the English one does.
const root = resolve(__dirname, '..');
const read = p => readFileSync(resolve(root, p), 'utf8');
const guide = read('README.hu.md');

/** The keys of an interface, read off the source. */
const keysOf = name => {
  const src = read('src/ha/types.ts');
  const body = src.slice(src.indexOf(`interface ${name} `));
  return [...body.slice(0, body.indexOf('\n}')).matchAll(/^ {2}(\w+)\??:/gm)].map(m => m[1]);
};

describe('the Hungarian guide', () => {
  it('names every sensor, display option and colour', () => {
    const wanted = [
      ...Object.keys(sensorsFor()),
      ...Object.keys(DEFAULT_DISPLAY).map(k => `display.${k}`),
      ...Object.keys(DEFAULT_COLORS),
    ];
    expect(wanted.length).toBeGreaterThan(30);
    expect(wanted.filter(k => !guide.includes(`\`${k}\``))).toEqual([]);
  });

  it('names every option of a sensor', () => {
    // Written by the card for itself, see options-doc.test.js.
    const internal = ['override_value', 'override', 'invalid', 'nameDefinedByUser'];
    const wanted = keysOf('SensorUserConfig').filter(k => !internal.includes(k));
    expect(wanted).toContain('derivative_entity');
    expect(wanted.filter(k => !guide.includes(`\`${k}\``))).toEqual([]);
  });

  it.each([
    ['PM2,5, PM1, PM4 (µg/m³)', 'pm25'],
    ['PM10 (µg/m³)', 'pm10'],
    ['AQI', 'aqi'],
  ])('gives the bounds of each scale: %s', (label, key) => {
    const row = guide.split('\n').find(l => l.startsWith(`| ${label} |`) && /\d \/ \d/.test(l));
    const cells = row.split('|').slice(2, 2 + STANDARDS.length).map(c => c.trim());
    expect(cells).toEqual(
      STANDARDS.map(s => sensorsFor(s)[key].limits.map(l => String(l).replace('.', ',')).join(' / ')),
    );
  });
});

describe('links', () => {
  const slug = h => h.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');
  const anchors = p =>
    [...read(p).matchAll(/^#{1,6} (.+)$/gm)].map(m => slug(m[1].replace(/`/g, '')));

  it.each(['README.md', 'README.hu.md', 'docs/sensors.md', 'docs/recipes.md', 'example/screenshots.md'])(
    '%s points only at files and headings that exist',
    page => {
      const broken = [...read(page).matchAll(/\]\((?!https?:)([^)\s]+)\)/g)]
        .map(m => m[1])
        .filter(link => {
          const [file, anchor] = link.split('#');
          const target = file ? resolve(root, page, '..', file) : resolve(root, page);
          if (!existsSync(target)) return true;
          return anchor && !anchors(target).includes(decodeURIComponent(anchor));
        });
      expect(broken).toEqual([]);
    },
  );
});
