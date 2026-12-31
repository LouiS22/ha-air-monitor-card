import { MonitorCardBase, defineCard } from '../../src/card-base.js';

/**
 * Two small cards on the shared engine.
 *
 * The engine tests need scales the air presets do not have: a centric pH, a
 * setpoint with uneven steps, a card with no preset at all. These stand in for
 * the pool and sensor cards of the original monorepo, whose sources are not
 * part of this repository.
 */
const centric = (name, unit, setpoint, step, more = {}) => ({
  name,
  unit,
  setpoint,
  step,
  mode: 'centric',
  ...more,
});

export const POOL_SENSORS = {
  temperature: { name: 'Temperature', unit: '°C', setpoint: 27, step: 1, mode: 'heatflow' },
  ph: centric('pH', 'pH', 7.2, 0.2),
  orp: centric('ORP', 'mV', 700, 50),
  tds: centric('TDS', 'g/L', 5, 1),
  salinity: centric('Salinity', 'ppm', 4000, 500, { min_limit: 0 }),
  pressure: centric('Filter Pressure', 'psi', 20, 10, { min_limit: 0 }),
  cya: centric('Cyanuric Acid', 'ppm', 40, 10, { min_limit: 0 }),
  free_chlorine: centric('Free Chlorine', 'ppm', 2, 0.5, { min_limit: 0 }),
  alkalinity: centric('Alkalinity', 'ppm', 100, 20, { min_limit: 0 }),
};

export class PoolMonitorCard extends MonitorCardBase {
  static CARD_INFO = { cardType: 'pool-monitor-card', cardName: 'Pool', cardDescription: '' };
  static SENSORS = POOL_SENSORS;
}

export class SensorMonitorCard extends MonitorCardBase {
  static CARD_INFO = { cardType: 'sensor-monitor-card', cardName: 'Sensor', cardDescription: '' };
  static SENSORS = {};
}

defineCard('pool-monitor-card', PoolMonitorCard);
defineCard('sensor-monitor-card', SensorMonitorCard);
