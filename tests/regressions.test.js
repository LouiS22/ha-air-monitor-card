import { describe, it, expect, beforeEach } from 'vitest';
import { render } from 'lit';
import { AirQualityCard } from '../src/air-quality-card.js';
import { resolveLanguage } from '../src/locales/translations.js';

// The faults fixed in 0.1.0, each one from the side of whoever met it.

const hassWith = (state, extra = {}) => ({
  language: 'hu',
  entities: {},
  states: { 'sensor.x': { state: String(state), attributes: {} } },
  ...extra,
});

// On the WHO scale unless a test is about the default one.
const cardWith = (key, state, options = {}, display = { language: 'en' }, hass = {}) => {
  const card = new AirQualityCard();
  card.setConfig({ air_quality_standard: 'who', display, sensors: { [key]: { entity: 'sensor.x', ...options } } });
  card.hass = hassWith(state, hass);
  return card;
};
const read = (...args) => Object.values(cardWith(...args).processData())[0];
const paint = card => {
  const host = document.createElement('div');
  render(card.render(), host);
  return host;
};

describe('a good reading is announced as good', () => {
  it.each([
    ['aqi', 10, 'Good'],
    ['aqi', 50, 'Good'],
    ['aqi', 60, 'Fair'],
    ['aqi', 250, 'Very Poor'],
    ['noise', 15, 'Good'],
    ['noise', 70, 'Very Poor'],
    ['humidity', 41, 'Ideal'],
    ['humidity', 56, 'Ideal'],
    ['humidity', 25, 'Too Low'],
    ['humidity', 75, 'Too High'],
  ])('%s at %s is %s', (key, value, state) => {
    expect(read(key, value).state).toBe(state);
  });
});

describe('a setpoint the user wrote is used', () => {
  it('replaces the limits of the preset', () => {
    const data = read('co2', 700, { setpoint: 700, step: 100 });
    expect(data.setpoint_class.map(Number)).toEqual([500, 600, 700, 800, 900]);
    expect(data.state).toBe('Ideal');
    expect(data.monotonic_stops).toBeUndefined();
  });

  it('takes the second band of the preset as its step when none is given', () => {
    expect(read('co2', 700, { setpoint: 700 }).setpoint_class.map(Number)).toEqual([
      100, 400, 700, 1000, 1300,
    ]);
  });

  it('gives way to limits the user wrote', () => {
    const data = read('co2', 700, { setpoint: 700, step: 100, limits: [1, 2, 3, 4] });
    expect(data.setpoint_class.map(Number)).toEqual([0, 1, 2, 3, 4]);
  });

  it('may come from an entity, and the preset judges until that entity has a value', () => {
    const at = goal => {
      const card = cardWith('co2', 700, { setpoint_entity: 'sensor.goal' });
      card.hass.states['sensor.goal'] = { state: goal, attributes: {} };
      return Object.values(card.processData())[0];
    };
    expect(at('800').setpoint_class.map(Number)).toEqual([200, 500, 800, 1100, 1400]);
    expect(at('unavailable').setpoint_class.map(Number)).toEqual([0, 500, 800, 1000, 2000]);
  });
});

describe('the language', () => {
  it('is Hungarian when nothing is configured, bands included', () => {
    const data = read('co2', 700, {}, {});
    expect(data.state).toBe('Megfelelő');
    expect(read('humidity', 50, {}, {}).title).toBe('Páratartalom');
  });

  it('is English when English is picked', () => {
    expect(read('co2', 700).state).toBe('Fair');
  });

  it('follows Home Assistant on auto, region or not', () => {
    expect(resolveLanguage('auto', { language: 'de' })).toBe('de');
    expect(resolveLanguage('auto', { language: 'en-GB' })).toBe('en');
    expect(resolveLanguage('auto', { language: 'pt-BR' })).toBe('pt-br');
    expect(resolveLanguage('auto', { language: 'ja' })).toBe('en');
    expect(read('co2', 700, {}, { language: 'auto' }).state).toBe('Megfelelő');
  });
});

describe('a new card', () => {
  const hass = {
    states: {
      'light.a': { state: 'on', attributes: {} },
      'sensor.a': { state: '700', attributes: { device_class: 'carbon_dioxide' } },
      'sensor.b': { state: '800', attributes: { device_class: 'carbon_dioxide' } },
      'sensor.c': { state: '9', attributes: { device_class: 'pm25' } },
    },
  };

  it('starts from sensors that exist, one per measurement', () => {
    const config = AirQualityCard.getStubConfig(hass, Object.keys(hass.states), []);
    expect(config.sensors).toEqual({ co2: { entity: 'sensor.a' }, pm25: { entity: 'sensor.c' } });
  });

  it('loads even in a house with no air sensor', () => {
    const card = new AirQualityCard();
    expect(() => card.setConfig(AirQualityCard.getStubConfig({ states: {} }, [], []))).not.toThrow();
    expect(paint(card).querySelector('.warning-message')).toBeTruthy();
  });
});

describe('the bar', () => {
  const bar = card => paint(card).querySelector('.progress-bar-child').getAttribute('style');

  it.each([false, true])('without gradient starts on green for a pollutant (compact: %s)', compact => {
    const style = bar(cardWith('co2', 450, {}, { gradient: false, compact }));
    expect(style).toMatch(/linear-gradient\(to right, #00b894 0%/);
  });

  it('without gradient changes colour where the verdict of a centric scale does', () => {
    const style = bar(cardWith('humidity', 50, {}, { gradient: false }));
    const [p0, p1, , p3, p4] = read('humidity', 50).label_positions;
    expect(style).toContain(`#00b894 ${p1}%, #00b894 ${p3}%`);
    expect(style).toContain(`#e17055 0%, #e17055 ${p0}%`);
    expect(style).toContain(`#e17055 ${p4}%, #e17055 100%`);
  });

  it.each([false, true])('is grey and says why when there is no reading (compact: %s)', compact => {
    const words = { formatEntityState: () => 'Nem elérhető' };
    const card = cardWith('co2', 'unavailable', {}, { compact }, words);
    expect(bar(card)).toContain('--disabled-text-color');
    expect(paint(card).querySelector('bdi').textContent).toBe('Nem elérhető');
  });

  it('shows a dash when Home Assistant has no word for it', () => {
    expect(paint(cardWith('co2', 'garbage')).querySelector('bdi').textContent).toBe('–');
  });
});

describe('the editor', () => {
  beforeEach(() => document.body.replaceChildren());

  const open = async config => {
    const editor = await AirQualityCard.getConfigElement();
    editor.hass = hassWith(1);
    editor.setConfig({ type: 'custom:air-monitor-card', ...config });
    editor.saved = [];
    // Home Assistant hands every change straight back to the editor.
    editor.addEventListener('config-changed', e => {
      editor.saved.push(e.detail.config);
      editor.setConfig(e.detail.config);
    });
    document.body.append(editor);
    await editor.updateComplete;
    const sensors = editor.shadowRoot.querySelector('monitor-sensor-editor');
    await sensors.updateComplete;
    sensors.shadowRoot.querySelector('.sensor-row-header')?.click();
    await sensors.updateComplete;
    return { editor, sensors };
  };
  const pick = (sensors, value) => {
    const select = [...sensors.shadowRoot.querySelectorAll('select')].find(s =>
      [...s.options].some(o => o.value === 'limits'),
    );
    select.value = value;
    select.dispatchEvent(new Event('change'));
  };

  it('leaves explicit thresholds when asked to', async () => {
    const { editor, sensors } = await open({
      sensors: {
        humidity: { entity: 'sensor.x', limits: [1, 2, 3, 4], direction: 'higher_is_better' },
      },
    });
    pick(sensors, 'setpoint');
    expect(editor.saved.at(-1).sensors.humidity).toEqual({ entity: 'sensor.x' });
  });

  it('shows the thresholds of the preset, and swaps them for a setpoint', async () => {
    const { editor, sensors } = await open({ air_quality_standard: 'who', sensors: { co2: { entity: 'sensor.x' } } });
    const numbers = [...sensors.shadowRoot.querySelectorAll('input[type=number]')].map(i => i.value);
    expect(numbers).toEqual(['500', '800', '1000', '2000']);
    pick(sensors, 'setpoint');
    expect(editor.saved.at(-1).sensors.co2).toEqual({ entity: 'sensor.x', setpoint: 500, step: 300 });
  });

  it('starts thresholds from the scale in force, not from four zeros', async () => {
    const { editor, sensors } = await open({ sensors: { humidity: { entity: 'sensor.x' } } });
    pick(sensors, 'limits');
    expect(editor.saved.at(-1).sensors.humidity.limits).toEqual([20, 30, 55, 70]);
  });

  it('is in Hungarian by default, preset names included', async () => {
    const { editor, sensors } = await open({ sensors: { humidity: { entity: 'sensor.x' } } });
    expect(editor.shadowRoot.querySelector('.section-header').textContent).toBe('Érzékelők');
    expect(sensors.shadowRoot.textContent).toContain('Páratartalom');
    const names = [...sensors.shadowRoot.querySelectorAll('option')].map(o => o.textContent.trim());
    expect(names).toContain('Légnyomás');
  });

  it('writes what was changed and no other default', async () => {
    const { editor } = await open({ sensors: { co2: { entity: 'sensor.x' } } });
    const form = editor.shadowRoot.querySelectorAll('ha-form')[1];
    form.dispatchEvent(new CustomEvent('value-changed', { detail: { value: { ...form.data, compact: true } } }));
    expect(editor.saved.at(-1).display).toEqual({ compact: true });
    expect(editor.saved.at(-1).colors).toBeUndefined();
  });
});
