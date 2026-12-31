import { AIR_QUALITY_SENSORS } from './sensors.js';
import type { SensorPreset, SensorsRegistry } from './ha/types.js';

/**
 * Which published scale judges the readings: `air_quality_standard`.
 *
 * Indoor and outdoor air are judged by different documents. Outdoors there are
 * indexes with named categories; indoors there is none in Hungary or in the
 * European Union, only guideline values for each pollutant. The names of the
 * standards say which side they are on, and the card repeats it on screen.
 *
 * An outdoor index has six categories and the card draws five bands, so the
 * two worst share the last one. `max` is the right end of the bar, set where
 * it leaves the last band room to show.
 *
 * PM1 and PM4 are in none of these documents. They follow the PM2.5 scale of
 * the chosen standard, for the reasons `sensors.ts` gives.
 */
export type AirQualityStandard = 'hu_indoor' | 'hu_outdoor' | 'eu_outdoor' | 'who';

export const DEFAULT_STANDARD: AirQualityStandard = 'hu_indoor';

type Scales = Record<string, Partial<SensorPreset>>;

/** Applies the PM2.5 scale to the two sizes no document covers. */
const particulates = (pm25: Partial<SensorPreset>, pm10: Partial<SensorPreset>): Scales => ({
  pm1: pm25,
  pm25,
  pm4: pm25,
  pm10,
});

const SCALES: Record<AirQualityStandard, Scales> = {
  // Hungarian National Center for Public Health and Pharmacy (NNGYK), indoor
  // pollutants and comfort parameters, 2024. A recommendation, not law. Two
  // values per pollutant: a long-term guideline and an action value, so the
  // scale has three zones.
  //
  //   CO2           1200 ppm     1500 ppm, 1 hour
  //   PM2.5           10 µg/m³   37.5 µg/m³, 24 hours
  //   PM10            20 µg/m³     75 µg/m³, 24 hours
  //   Formaldehyde    30 µg/m³    100 µg/m³, 1 week
  //   Humidity        30 to 55 %
  //
  // https://nngyk.gov.hu/hu/levego/belteri-levego.html
  //
  // The outer humidity bounds, 20 and 70 %, are those of category III of the
  // European standard EN 16798-1; between them and the guideline the reading
  // is off but not extreme.
  //
  // Carbon monoxide stays on the WHO scale of sensors.ts. The document gives it
  // an action value only, 4 mg/m³, and radon is not in it.
  hu_indoor: {
    ...particulates(
      { limits: [10, 37.5], max: 50, bands: 'band_nngyk' },
      { limits: [20, 75], max: 100, bands: 'band_nngyk' },
    ),
    co2: { limits: [1200, 1500], max: 2000, bands: 'band_nngyk' },
    formaldehyde: { limits: [30, 100], max: 130, bands: 'band_nngyk' },
    humidity: { setpoint: 40, step: undefined, step_low: 10, step_high: 15 },
  },
  // Hungarian air quality index of the national measurement network, outdoor
  // air. Computed from a 24-hour running average. A category only: there is no
  // index number, so `aqi` keeps the US EPA scale here.
  // https://legszennyezettseg.met.hu/levegominoseg/informacio/aq-index-tajekoztato
  hu_outdoor: particulates(
    { limits: [10, 20, 25, 50], max: 75, bands: 'band_hu' },
    { limits: [20, 40, 50, 100], max: 150, bands: 'band_hu' },
  ),
  // European Air Quality Index of the European Environment Agency, outdoor air,
  // hourly. https://airindex.eea.europa.eu/AQI/index.html
  // The agency publishes categories. The 0 to 100 number is the one Open-Meteo
  // derives from them, 20 per category.
  // https://open-meteo.com/en/docs/air-quality-api
  eu_outdoor: {
    ...particulates({ limits: [5, 15, 50, 90], max: 140 }, { limits: [15, 45, 120, 195], max: 270 }),
    aqi: { limits: [20, 40, 60, 80], max: 100 },
  },
  // The scales of sensors.ts as they stand. The WHO guidelines are meant for
  // indoor and outdoor air alike.
  who: {},
};

/**
 * Built once: the card recognises an inherited scale by identity, so the same
 * standard has to hand out the same arrays every time.
 */
const REGISTRIES = Object.fromEntries(
  Object.entries(SCALES).map(([standard, scales]) => [
    standard,
    Object.fromEntries(
      Object.entries(AIR_QUALITY_SENSORS).map(([key, preset]) => [
        key,
        { ...preset, ...scales[key] },
      ]),
    ),
  ]),
) as Record<AirQualityStandard, SensorsRegistry>;

export const STANDARDS = Object.keys(SCALES) as AirQualityStandard[];

export const isStandard = (value: unknown): value is AirQualityStandard =>
  STANDARDS.includes(value as AirQualityStandard);

export const standardOf = (value?: unknown): AirQualityStandard =>
  isStandard(value) ? value : DEFAULT_STANDARD;

/** The presets of a card under the standard it is configured with. */
export const sensorsFor = (standard?: unknown): SensorsRegistry => REGISTRIES[standardOf(standard)];

/** Whether the standard has a say on this measurement at all. */
export const governs = (standard: AirQualityStandard, key: string): boolean =>
  standard === 'who' ? key in SCALES.eu_outdoor : key in SCALES[standard];
