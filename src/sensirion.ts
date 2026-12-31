import type { SensorUserConfig, SensorsRegistry } from './ha/types.js';

/**
 * Finds the Sensirion sensors of a Home Assistant and tells which measurement
 * each one is, so a new card starts filled in.
 *
 * An entity counts when "sensirion" is in its id, its name, its integration or
 * the name or maker of its device. The measurement comes from the device class
 * when Home Assistant knows it, from the words of the name otherwise.
 */

const words = (...parts: unknown[]): string => {
  const text = parts
    .filter(p => typeof p === 'string')
    .join(' ')
    .toLowerCase()
    .replace(/[µμ]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_');
  return `_${text}_`;
};

const BY_CLASS: Record<string, string> = {
  temperature: 'temperature',
  humidity: 'humidity',
  carbon_dioxide: 'co2',
  carbon_monoxide: 'co',
  pm1: 'pm1',
  pm25: 'pm25',
  pm4: 'pm4',
  pm10: 'pm10',
  volatile_organic_compounds: 'tvoc',
  volatile_organic_compounds_parts: 'voc',
  atmospheric_pressure: 'pressure',
};

// The order matters twice. `pm_2_5` is looked for before the shorter sizes, and
// CO2 comes last because it is also in the name of a device, "CO2 Gadget",
// whose temperature is not a CO2 reading.
const BY_NAME: [string, RegExp][] = [
  ['temperature', /_(temperature|temp|homerseklet)_/],
  ['humidity', /_(humidity|paratartalom)_/],
  ['pm25', /_pm_?2_?5(um)?_/],
  ['pm10', /_pm_?10(_0)?(um)?_/],
  ['pm4', /_pm_?4(_0)?(um)?_/],
  ['pm1', /_pm_?1(_0)?(um)?_/],
  ['nox_index', /_nox_/],
  ['formaldehyde', /_(formaldehyde|formaldehid|hcho|ch2o)_/],
  ['tvoc', /_tvoc_/],
  ['voc', /_voc_/],
  ['co2', /_(co2|carbon_dioxide|szen_dioxid)_/],
];

const unitOf = (state: any): string =>
  String(state?.attributes?.unit_of_measurement ?? '').replace('μ', 'µ');

/** The preset and options for one entity, or null when none fits its unit. */
const place = (id: string, state: any): [string, Partial<SensorUserConfig>] | null => {
  const deviceClass = state?.attributes?.device_class;
  const unit = unitOf(state);
  const name = words(id, state?.attributes?.friendly_name);

  // ESPHome files the VOC and NOx indexes under `aqi`, which they are not.
  if (deviceClass && deviceClass !== 'aqi') {
    const known = BY_CLASS[deviceClass];
    return known ? [known, {}] : null;
  }

  const key = BY_NAME.find(([, pattern]) => pattern.test(name))?.[0];
  if (!key) return null;

  // A gas index has no unit of concentration, and a concentration is no index.
  const concentration = /^(ppb|ppm|[µm]g\/m³)$/.test(unit);
  if (key === 'nox_index') return concentration ? null : [key, {}];
  if (key === 'voc' || key === 'tvoc') {
    if (unit === 'ppb') return ['voc', {}];
    if (unit === 'µg/m³') return ['tvoc', {}];
    return concentration ? null : ['voc_index', {}];
  }
  // The SFA30 reports ppb: 30 and 100 µg/m³ at 1.23 µg/m³ per ppb, 25 °C.
  if (key === 'formaldehyde' && unit === 'ppb') return [key, { unit, limits: [24, 81] }];
  if (key === 'formaldehyde' || key.startsWith('pm')) {
    return !unit || unit === 'µg/m³' ? [key, {}] : null;
  }
  return [key, {}];
};

const isSensirion = (hass: any, id: string): boolean => {
  const entry = hass.entities?.[id];
  const device = hass.devices?.[entry?.device_id];
  return words(
    id,
    hass.states[id]?.attributes?.friendly_name,
    entry?.platform,
    device?.name_by_user,
    device?.name,
    device?.manufacturer,
  ).includes('sensirion');
};

/**
 * The `sensors` block for every Sensirion reading this Home Assistant has, in
 * the order of the registry. Empty when there is none.
 *
 * Two probes for the same measurement become a list, each under its own name:
 * without one the rows could not be told apart.
 */
export function findSensirion(
  hass: any,
  registry: SensorsRegistry,
): Record<string, SensorUserConfig | SensorUserConfig[]> {
  const found: Record<string, SensorUserConfig[]> = {};

  for (const id of Object.keys(hass?.states ?? {}).sort()) {
    if (!id.startsWith('sensor.') || !isSensirion(hass, id)) continue;
    const entry = hass.entities?.[id];
    if (entry?.hidden || entry?.entity_category) continue;

    const placed = place(id, hass.states[id]);
    if (!placed || !registry[placed[0]]) continue;
    (found[placed[0]] ??= []).push({ entity: id, ...placed[1] });
  }

  return Object.fromEntries(
    Object.keys(registry)
      .filter(key => found[key])
      .map(key => {
        const list = found[key];
        if (list.length === 1) return [key, list[0]];
        const named = list.map(sensor => ({
          ...sensor,
          name: hass.states[sensor.entity]?.attributes?.friendly_name || sensor.entity,
        }));
        return [key, named];
      }),
  );
}
