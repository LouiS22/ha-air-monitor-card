import { describe, it, expect } from 'vitest';
import { AirQualityCard } from '../src/air-quality-card.js';

const sensor = (state, unit, device_class, friendly_name) => ({
  state: String(state),
  attributes: { unit_of_measurement: unit, device_class, friendly_name },
});
const stub = (states, more = {}) =>
  AirQualityCard.getStubConfig({ language: 'hu', states, entities: {}, ...more }, Object.keys(states));

describe('a new card finds the Sensirion sensors', () => {
  it('puts every reading of a SEN55 in its place, by the names alone', () => {
    const id = n => `sensor.sensirion_sen55_${n}`;
    const states = {
      [id('pm_1um_weight_concentration')]: sensor(3, 'µg/m³'),
      [id('pm_2_5um_weight_concentration')]: sensor(4, 'µg/m³'),
      [id('pm4_0')]: sensor(5, 'µg/m³'),
      [id('pm10')]: sensor(6, 'µg/m³'),
      [id('temperature')]: sensor(21, '°C'),
      [id('paratartalom')]: sensor(45, '%'),
      [id('voc_index')]: sensor(110, undefined, 'aqi'),
      [id('nox')]: sensor(1),
      'light.lamp': { state: 'on', attributes: {} },
    };
    expect(stub(states).sensors).toEqual({
      temperature: { entity: id('temperature') },
      humidity: { entity: id('paratartalom') },
      pm1: { entity: id('pm_1um_weight_concentration') },
      pm25: { entity: id('pm_2_5um_weight_concentration') },
      pm4: { entity: id('pm4_0') },
      pm10: { entity: id('pm10') },
      voc_index: { entity: id('voc_index') },
      nox_index: { entity: id('nox') },
    });
  });

  it('does not take the temperature of a CO2 gadget for CO2', () => {
    const states = {
      'sensor.sensirion_co2_gadget_temperature': sensor(21, '°C'),
      'sensor.sensirion_co2_gadget_co2': sensor(700, 'ppm'),
    };
    expect(stub(states).sensors).toEqual({
      temperature: { entity: 'sensor.sensirion_co2_gadget_temperature' },
      co2: { entity: 'sensor.sensirion_co2_gadget_co2' },
    });
  });

  it('knows a device that was renamed, by its integration or its maker', () => {
    const states = {
      'sensor.nappali_co2': sensor(700, 'ppm', 'carbon_dioxide'),
      'sensor.halo_homerseklet': sensor(20, '°C', 'temperature'),
      'sensor.masik_co2': sensor(800, 'ppm', 'carbon_dioxide'),
    };
    const found = stub(states, {
      entities: {
        'sensor.nappali_co2': { platform: 'sensirion_ble' },
        'sensor.halo_homerseklet': { platform: 'esphome', device_id: 'd1' },
      },
      devices: { d1: { manufacturer: 'Sensirion AG' } },
    });
    expect(found.sensors).toEqual({
      temperature: { entity: 'sensor.halo_homerseklet' },
      co2: { entity: 'sensor.nappali_co2' },
    });
  });

  it('lists two probes for the same measurement under their own names', () => {
    const states = {
      'sensor.sensirion_a_co2': sensor(700, 'ppm', 'carbon_dioxide', 'Sensirion nappali CO2'),
      'sensor.sensirion_b_co2': sensor(800, 'ppm', 'carbon_dioxide', 'Sensirion háló CO2'),
    };
    expect(stub(states).sensors.co2).toEqual([
      { entity: 'sensor.sensirion_a_co2', name: 'Sensirion nappali CO2' },
      { entity: 'sensor.sensirion_b_co2', name: 'Sensirion háló CO2' },
    ]);
  });

  it('never puts an index on a concentration scale, nor the reverse', () => {
    const states = {
      'sensor.sensirion_voc': sensor(300, 'ppb'),
      'sensor.sensirion_tvoc': sensor(300, 'µg/m³'),
      'sensor.sensirion_nox': sensor(20, 'ppb'),
      'sensor.sensirion_pm2_5_number_concentration': sensor(20, '#/cm³'),
      'sensor.sensirion_hcho': sensor(20, 'ppb'),
    };
    expect(stub(states).sensors).toEqual({
      voc: { entity: 'sensor.sensirion_voc' },
      tvoc: { entity: 'sensor.sensirion_tvoc' },
      formaldehyde: { entity: 'sensor.sensirion_hcho', unit: 'ppb', limits: [24, 81] },
    });
  });

  it('skips what is no measurement: battery, signal, diagnostics, hidden entities', () => {
    const states = {
      'sensor.sensirion_battery': sensor(90, '%', 'battery'),
      'sensor.sensirion_signal_strength': sensor(-60, 'dBm', 'signal_strength'),
      'sensor.sensirion_temperature_raw': sensor(30, '°C', 'temperature'),
      'sensor.sensirion_humidity': sensor(40, '%', 'humidity'),
      'sensor.sensirion_co2': sensor(700, 'ppm', 'carbon_dioxide'),
    };
    const entities = {
      'sensor.sensirion_temperature_raw': { entity_category: 'diagnostic' },
      'sensor.sensirion_humidity': { hidden: true },
    };
    expect(stub(states, { entities }).sensors).toEqual({ co2: { entity: 'sensor.sensirion_co2' } });
  });

  it('makes a configuration the card accepts', () => {
    const config = stub({ 'sensor.sensirion_co2': sensor(700, 'ppm') });
    expect(() => new AirQualityCard().setConfig(config)).not.toThrow();
  });
});

describe('without any Sensirion sensor nothing changes', () => {
  it('starts from the other air sensors of the house', () => {
    const states = { 'sensor.hall_co2': sensor(700, 'ppm', 'carbon_dioxide') };
    expect(stub(states).sensors).toEqual({ co2: { entity: 'sensor.hall_co2' } });
  });
});
