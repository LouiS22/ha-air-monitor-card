import { describe, it, expect } from 'vitest';
import { render } from 'lit';
import { AirQualityCard } from '../src/air-quality-card.js';
import { STANDARDS, sensorsFor } from '../src/standards.js';

const read = (key, state, config = {}, options = {}) => {
  const card = new AirQualityCard();
  card.setConfig({ ...config, sensors: { [key]: { entity: 'sensor.x', ...options } } });
  card.hass = { language: 'hu', entities: {}, states: { 'sensor.x': { state: String(state), attributes: {} } } };
  return Object.values(card.processData())[0];
};
const hu = { air_quality_standard: 'hu_outdoor' };
const eu = { air_quality_standard: 'eu_outdoor', display: { language: 'en' } };
const who = { air_quality_standard: 'who', display: { language: 'en' } };

describe('the published scales', () => {
  // Spelled out here as well: changing one has to be deliberate.
  it.each([
    ['hu_indoor', 'pm25', [10, 37.5]],
    ['hu_indoor', 'pm10', [20, 75]],
    ['hu_indoor', 'co2', [1200, 1500]],
    ['hu_indoor', 'formaldehyde', [30, 100]],
    ['hu_outdoor', 'pm25', [10, 20, 25, 50]],
    ['hu_outdoor', 'pm10', [20, 40, 50, 100]],
    ['hu_outdoor', 'aqi', [51, 101, 151, 201]],
    ['eu_outdoor', 'pm25', [5, 15, 50, 90]],
    ['eu_outdoor', 'pm10', [15, 45, 120, 195]],
    ['eu_outdoor', 'aqi', [20, 40, 60, 80]],
    ['who', 'pm25', [15, 37.5, 50, 75]],
    ['who', 'pm10', [45, 75, 100, 150]],
    ['who', 'aqi', [51, 101, 151, 201]],
  ])('%s %s', (standard, key, limits) => {
    expect(sensorsFor(standard)[key].limits).toEqual(limits);
  });

  it.each(STANDARDS)('%s: PM1 and PM4 follow PM2.5, what no document covers is shared', standard => {
    const sensors = sensorsFor(standard);
    expect(sensors.pm1.limits).toEqual(sensors.pm25.limits);
    expect(sensors.pm4.limits).toEqual(sensors.pm25.limits);
    expect(sensors.co).toEqual(sensorsFor('who').co);
    expect(sensors.radon).toEqual(sensorsFor('who').radon);
  });
});

describe('the standard decides the verdict', () => {
  it('uses the names of the Hungarian outdoor index', () => {
    expect([5, 15, 22, 40, 60].map(v => read('pm25', v, hu).state)).toEqual([
      'Kiváló',
      'Jó',
      'Megfelelő',
      'Szennyezett',
      'Erősen szennyezett',
    ]);
    // a gas is not in it, so it keeps the common names
    expect(read('co2', 450, hu).state).toBe('Jó');
  });

  it('judges the same air differently under each', () => {
    expect(read('pm25', 30, { ...hu, display: { language: 'en' } }).state).toBe('Poor');
    expect(read('pm25', 30, eu).state).toBe('Moderate');
    expect(read('pm25', 30, who).state).toBe('Fair');
    expect(read('aqi', 45, eu).state).toBe('Moderate');
    expect(read('aqi', 45, who).state).toBe('Good');
  });

  it('leaves room on the bar for the last band', () => {
    expect(read('pm25', 60, hu).bar_max).toBe(75);
    expect(read('pm25', 60, hu).out_of_scale).toBeNull();
    expect(read('aqi', 90, eu).bar_max).toBe(100);
  });

  it('blinks in the worst band whatever its name', () => {
    expect(read('pm25', 60, { ...hu, display: { blink: true } }).blink).toBe(true);
    expect(read('pm25', 40, { ...hu, display: { blink: true } }).blink).toBe(false);
  });

  it('refuses a name it does not know rather than judging on another scale', () => {
    expect(() => read('pm25', 1, { air_quality_standard: 'us' })).toThrow(
      'hu_indoor, hu_outdoor, eu_outdoor, who',
    );
  });
});

describe('the indoor guideline, the default', () => {
  it('has three zones: under it, above it, above the action value', () => {
    expect([900, 1300, 1600].map(v => read('co2', v).state)).toEqual([
      'Megfelelő',
      'Irányérték felett',
      'Beavatkozási szint felett',
    ]);
    expect([900, 1300, 1600].map(v => read('co2', v).color)).toEqual(['#00b894', '#fdcb6e', '#e17055']);
    expect([5, 20, 40].map(v => read('pm25', v).state)).toEqual([
      'Megfelelő',
      'Irányérték felett',
      'Beavatkozási szint felett',
    ]);
  });

  it('paints three zones on the bar, cut on the two values', () => {
    expect(read('co2', 900).monotonic_stops).toBe(
      '#00b894 0%, #00b894 60%, #fdcb6e 60%, #fdcb6e 75%, #e17055 75%, #e17055 100%',
    );
  });

  it('holds humidity ideal from 30 to 55 %', () => {
    expect([15, 25, 30, 54, 60, 75].map(v => read('humidity', v).state)).toEqual([
      'Túl alacsony',
      'Elfogadhatóan alacsony',
      'Ideális',
      'Ideális',
      'Elfogadhatóan magas',
      'Túl magas',
    ]);
  });

  it('lets a step the user wrote replace both of its own', () => {
    expect(read('humidity', 40, {}, { step: 5 }).setpoint_class).toEqual(['30', '35', '40', '45', '50']);
  });

  it('two limits work on any sensor, in the common names', () => {
    const data = read('radon', 150, { display: { language: 'en' } }, { limits: [100, 300] });
    expect([data.state, data.bar_max]).toEqual(['Moderate', 300]);
  });
});

describe('the card says which scale is in force', () => {
  const note = config => {
    const card = new AirQualityCard();
    card.setConfig(config);
    card.hass = { language: 'hu', entities: {}, states: { 'sensor.x': { state: '9', attributes: {} } } };
    const host = document.createElement('div');
    render(card.render(), host);
    return host.querySelector('.scale-note')?.textContent;
  };
  const pm25 = { pm25: { entity: 'sensor.x' } };

  it('indoor or outdoor, in words', () => {
    expect(note({ sensors: pm25 })).toBe('Beltéri skála: magyar ajánlás (NNGYK)');
    expect(note({ ...hu, sensors: pm25 })).toBe('Kültéri skála: magyar levegőminőségi index');
    expect(note({ air_quality_standard: 'eu_outdoor', sensors: pm25 })).toBe(
      'Kültéri skála: európai index (EEA)',
    );
    expect(note({ air_quality_standard: 'who', sensors: pm25 })).toBe('Bel- és kültéri skála: WHO');
  });

  it('not when no reading is judged by it, nor when it is turned off', () => {
    expect(note({ sensors: { radon: { entity: 'sensor.x' } } })).toBeUndefined();
    expect(note({ sensors: { pm25: { entity: 'sensor.x', limits: [1, 2, 3, 4] } } })).toBeUndefined();
    expect(note({ display: { show_standard: false }, sensors: pm25 })).toBeUndefined();
  });
});

describe('what the user wrote on the sensor wins', () => {
  it('own limits bring back the common names and their own bar', () => {
    const data = read('pm25', 150, {}, { limits: [100, 200, 300, 400] });
    expect(data.state).toBe('Megfelelő');
    expect(data.bar_max).toBe(400);
  });

  it('own setpoint draws its own bar', () => {
    const data = read('pm25', 30, {}, { setpoint: 30, step: 10 });
    expect([data.state, data.bar_min, data.bar_max]).toEqual(['Ideális', 0, 60]);
  });

  it('own max is kept', () => {
    expect(read('pm25', 30, {}, { max: 200 }).bar_max).toBe(200);
  });
});

describe('the editor', () => {
  const open = async config => {
    const editor = await AirQualityCard.getConfigElement();
    editor.hass = { language: 'hu', states: {}, entities: {} };
    editor.setConfig(config);
    editor.saved = [];
    editor.addEventListener('config-changed', e => {
      editor.saved.push(e.detail.config);
      editor.setConfig(e.detail.config);
    });
    document.body.replaceChildren(editor);
    await editor.updateComplete;
    return editor;
  };
  const form = editor => editor.shadowRoot.querySelector('ha-form');
  const change = (editor, value) =>
    form(editor).dispatchEvent(
      new CustomEvent('value-changed', { detail: { value: { ...form(editor).data, ...value } } }),
    );

  it('offers the four scales, each saying indoor or outdoor', async () => {
    const editor = await open({ sensors: { pm25: { entity: 'sensor.x' } } });
    const field = form(editor).schema.find(f => f.name === 'air_quality_standard');
    expect(field.label).toBe('Értékelési skála (beltéri / kültéri)');
    const { options } = field.selector.select;
    expect(options.map(o => o.value)).toEqual(['hu_indoor', 'hu_outdoor', 'eu_outdoor', 'who']);
    expect(options.map(o => o.label.split(':')[0])).toEqual([
      'BELTÉRI',
      'KÜLTÉRI',
      'KÜLTÉRI',
      'BEL- ÉS KÜLTÉRI',
    ]);
    expect(form(editor).data.air_quality_standard).toBe('hu_indoor');
  });

  it('saves a choice, and says nothing while the default stands', async () => {
    const editor = await open({ sensors: { pm25: { entity: 'sensor.x' } } });
    change(editor, { title: 'Nappali' });
    expect('air_quality_standard' in editor.saved.at(-1)).toBe(false);
    change(editor, { air_quality_standard: 'eu_outdoor' });
    expect(editor.saved.at(-1).air_quality_standard).toBe('eu_outdoor');
  });

  it('shows the thresholds of the chosen standard on the sensor', async () => {
    const editor = await open({
      air_quality_standard: 'eu_outdoor',
      sensors: { pm25: { entity: 'sensor.x' } },
    });
    const sensors = editor.shadowRoot.querySelector('monitor-sensor-editor');
    await sensors.updateComplete;
    sensors.shadowRoot.querySelector('.sensor-row-header').click();
    await sensors.updateComplete;
    const numbers = [...sensors.shadowRoot.querySelectorAll('input[type=number]')].map(i => i.value);
    expect(numbers).toEqual(['5', '15', '50', '90']);
  });
});
