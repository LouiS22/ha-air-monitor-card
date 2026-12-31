import { describe, it, expect, beforeAll } from 'vitest';

// wilsto/air-quality-card#3 and #8: `air-quality-card` is defined by several
// HACS cards, and a browser accepts an element name once. Until 0.23.0 this
// card kept it as an alias, which kept the collision alive.

const CANONICAL = 'air-monitor-card';
const DISPUTED = 'air-quality-card';

beforeAll(async () => {
  globalThis.__BUILD_TIMESTAMP__ = 'test';
  await import('../src/air-quality-card.js');
});

const cardEntry = () => (globalThis.window?.customCards ?? []).find(c => c.type === CANONICAL);

describe('the card leaves the disputed name alone', () => {
  it('registers its own name', () => {
    expect(customElements.get(CANONICAL)).toBeTruthy();
  });

  it('does not register the disputed one', () => {
    expect(customElements.get(DISPUTED)).toBeUndefined();
  });

  it('lets another card define it afterwards', () => {
    class OtherCard extends HTMLElement {}
    expect(() => customElements.define(DISPUTED, OtherCard)).not.toThrow();
  });
});

describe('what new users are pointed at', () => {
  it('the card picker and the entity suggestion use the registered name', () => {
    const hass = {
      states: { 'sensor.hall': { state: '3', attributes: { device_class: 'carbon_monoxide' } } },
    };
    expect(cardEntry()?.type).toBe(CANONICAL);
    expect(cardEntry()?.getEntitySuggestion?.(hass, 'sensor.hall')?.config?.type).toBe(
      `custom:${CANONICAL}`,
    );
  });
});
