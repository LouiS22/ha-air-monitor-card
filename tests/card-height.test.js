import { describe, test, expect } from 'vitest';
import { styles } from '../src/styles/styles.js';
import { MonitorCardBase } from '../src/card-base.js';

describe('Card Height & Layout (issue #74)', () => {
  describe('CSS styles', () => {
    const cssText = styles.cssText;

    test('should NOT use float in styles', () => {
      expect(cssText).not.toMatch(/float\s*:/);
    });

    // The container moved from a bare :host to an ha-card, so that card-mod
    // and HA themes can reach it like they do on every other card (#1).
    // Clipping belongs to the container, wherever it lives.
    test('should have overflow: hidden on the card container', () => {
      const cardMatch = cssText.match(/(?:^|\s)ha-card\s*\{([^}]+)\}/);
      expect(cardMatch).not.toBeNull();
      expect(cardMatch[1]).toMatch(/overflow\s*:\s*hidden/);
    });

    test('should define section-row as flex container', () => {
      expect(cssText).toMatch(/\.section-row\s*\{[^}]*display\s*:\s*flex/);
    });
  });

  describe('getCardSize()', () => {
    // Use _config directly to bypass LitElement @property setter (requestUpdate)
    function makeCard(config) {
      const card = Object.create(MonitorCardBase.prototype);
      Object.defineProperty(card, 'config', { value: config, writable: true, configurable: true });
      return card;
    }

    test('should exist as a method on MonitorCardBase', () => {
      expect(typeof MonitorCardBase.prototype.getCardSize).toBe('function');
    });

    test('should return 3 when no sensors configured', () => {
      const card = makeCard({});
      expect(card.getCardSize()).toBe(3);
    });

    test('should count the title and one reading in normal mode', () => {
      const card = makeCard({
        title: 'Pool',
        display: { compact: false },
        sensors: { temperature: { entity: 'sensor.temp' } },
      });
      expect(card.getCardSize()).toBe(4); // 176 px
    });

    test('should scale with multiple sensors', () => {
      const card = makeCard({
        display: { compact: false },
        sensors: {
          temperature: { entity: 'sensor.temp' },
          ph: { entity: 'sensor.ph' },
          orp: { entity: 'sensor.orp' },
        },
      });
      expect(card.getCardSize()).toBe(7); // 317 px
    });

    test('should count less per reading in compact mode', () => {
      const card = makeCard({
        title: 'Pool',
        display: { compact: true },
        sensors: { temperature: { entity: 'sensor.temp' } },
      });
      expect(card.getCardSize()).toBe(3); // 126 px
    });

    test('should handle array sensors', () => {
      const card = makeCard({
        display: { compact: false },
        sensors: {
          temperature: [{ entity: 'sensor.temp1' }, { entity: 'sensor.temp2' }],
        },
      });
      expect(card.getCardSize()).toBe(5); // 229 px
    });
  });

  describe('getGridOptions()', () => {
    function makeCard(config) {
      const card = Object.create(MonitorCardBase.prototype);
      Object.defineProperty(card, 'config', { value: config, writable: true, configurable: true });
      return card;
    }

    test('should exist as a method on MonitorCardBase', () => {
      expect(typeof MonitorCardBase.prototype.getGridOptions).toBe('function');
    });

    test('takes the full width of a section', () => {
      const card = makeCard({ sensors: { temperature: { entity: 'sensor.temp' } } });
      expect(card.getGridOptions()).toMatchObject({ columns: 12, min_columns: 6 });
    });

    // Any number here is reserved by the grid, empty or not. It used to be
    // three rows per sensor, about twice what the card draws.
    test('reserves no fixed height, however many sensors there are', () => {
      for (const count of [1, 3, 10]) {
        const probes = Array.from({ length: count }, (_, i) => ({ entity: `sensor.t${i}` }));
        const options = makeCard({ title: 'X', sensors: { temperature: probes } }).getGridOptions();
        expect(options).not.toHaveProperty('rows');
        expect(options).not.toHaveProperty('min_rows');
      }
    });
  });
});
