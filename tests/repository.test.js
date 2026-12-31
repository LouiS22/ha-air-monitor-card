import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { sensorsFor } from '../src/standards.js';

const SENSORS = sensorsFor();

const root = resolve(__dirname, '..');
const read = p => readFileSync(resolve(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const hacs = JSON.parse(read('hacs.json'));

describe('what HACS installs', () => {
  it('is a file named after the repository, and it is in dist', () => {
    expect(hacs.filename).toBe('ha-air-monitor-card.js');
    expect(pkg.main).toBe(`dist/${hacs.filename}`);
    expect(existsSync(resolve(root, pkg.main))).toBe(true);
  });

  it('is built from the version in package.json, which the changelog describes', () => {
    expect(read(pkg.main)).toContain(`"${pkg.version}"`);
    expect(read('CHANGELOG.md')).toContain(`## [${pkg.version}]`);
  });
});

describe('the documented defaults are the ones in the code', () => {
  for (const [key, preset] of Object.entries(SENSORS)) {
    it(key, () => {
      const defaults = preset.limits ? preset.limits.join(' / ') : String(preset.setpoint);
      expect(read('README.md')).toContain(`| \`${key}\` | ${preset.unit || '–'} | ${defaults} |`);
      const section = read('docs/sensors.md').split(`(\`${key}\`)`)[1];
      expect(section.split('###')[0]).toContain(`- **Defaults**: ${defaults}\n`);
    });
  }
});

describe('the recipes carry the bands of the card', () => {
  const banded = Object.entries(SENSORS).filter(([, p]) => p.limits);
  it.each(banded)('%s', (key, preset) => {
    const recipe = read('docs/recipes.md').split(`(\`${key}\`)`)[1].split('###')[0];
    const bounds = [...recipe.matchAll(/v < ([\d.]+)/g)].map(m => Number(m[1]));
    expect(bounds).toEqual(preset.limits);
  });
});
