import { describe, it, expect, beforeEach } from 'vitest';

// wilsto/air-quality-card#3: another HACS card registers the same element name
// (KadenThomp36/air-quality-card, 101 stars against ours). Whichever loads
// second throws a DOMException from customElements.define, and because the
// decorator runs at module evaluation the whole file dies with it, the card
// does not merely fail to render.
//
// The disputed name is gone since 0.23.0. The guard stays: a name that is
// already taken must not take the module down.
// The codebase already guards `monitor-sensor-editor` this way.

describe('card registration survives a name collision', () => {
  beforeEach(() => {
    globalThis.__BUILD_TIMESTAMP__ = 'test';
  });

  it('importing the card does not throw when the name is already taken', async () => {
    class Squatter extends HTMLElement {}
    if (!customElements.get('air-monitor-card')) {
      customElements.define('air-monitor-card', Squatter);
    }
    await expect(import('../src/air-quality-card.js')).resolves.toBeDefined();
  });

  it('leaves the element that got there first in place', () => {
    expect(customElements.get('air-monitor-card')).toBeTruthy();
  });
});
