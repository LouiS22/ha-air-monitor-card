import { MonitorCardBase, defineCard } from './card-base.js';
import { AIR_QUALITY_SENSORS } from './sensors.js';
import { findSensirion } from './sensirion.js';
import { STANDARDS, governs, isStandard, sensorsFor, standardOf } from './standards.js';
import type { CardConfig, SensorsRegistry, CardInfo, HomeAssistant } from './ha/types.js';
import { buildEntitySuggestion } from './entity-suggestion.js';

declare let __BUILD_TIMESTAMP__: string;
declare let __BUILD_VERSION__: string;

const VERSION = typeof __BUILD_VERSION__ !== 'undefined' ? __BUILD_VERSION__ : 'dev';
const BUILD_TIMESTAMP = typeof __BUILD_TIMESTAMP__ !== 'undefined' ? __BUILD_TIMESTAMP__ : 'dev';
const CARD_VERSION = `${VERSION} (${BUILD_TIMESTAMP})`;

console.info(
  `%c AIR-MONITOR-CARD %c ${CARD_VERSION} `,
  'color: white; background: #00b894; font-weight: 700;',
  'color: #00b894; background: white; font-weight: 700;',
);

(window as any).customCards = (window as any).customCards || [];
/**
 * The only element name this card registers.
 *
 * It used to answer to `air-quality-card` as well. Several other HACS cards
 * define that same element (KadenThomp36/air-quality-card among them), and a
 * browser accepts a name once: whichever card loads second is simply not
 * there. Keeping the old name as an alias therefore kept the collision alive
 * (wilsto/air-quality-card#3 and #8), so the alias is gone.
 *
 * The editor element follows the same name, `air-monitor-card-editor`.
 */
const CARD_TYPE = 'air-monitor-card';

const suggest = buildEntitySuggestion(
  CARD_TYPE,
  AIR_QUALITY_SENSORS,
  {
    carbon_monoxide: 'co',
    carbon_dioxide: 'co2',
    pm25: 'pm25',
    pm10: 'pm10',
    volatile_organic_compounds: 'voc',
    volatile_organic_compounds_parts: 'voc',
  },
  ['co2', 'co', 'pm25', 'pm10', 'tvoc', 'voc', 'formaldehyde', 'radon', 'aqi'],
);

(window as any).customCards.push({
  type: CARD_TYPE,
  name: 'Air Monitor Card',
  description: 'Monitor indoor air quality (CO2, PM2.5, VOC, humidity, temperature, etc.)',
  preview: true,
  documentationURL: 'https://github.com/LouiS22/ha-air-monitor-card',
  // Home Assistant 2026.6 and later: offer this card when the user picks an
  // entity this card actually has a preset for. Returns null otherwise, so
  // the picker does not fill up with cards that cannot render the reading.
  getEntitySuggestion: suggest,
});

export class AirQualityCard extends MonitorCardBase {
  static CARD_INFO: CardInfo = {
    cardType: CARD_TYPE,
    cardName: 'Air Monitor Card',
    cardDescription:
      'A Home Assistant card for monitoring indoor and outdoor air quality (CO2, PM2.5, VOC, humidity, etc.)',
  };

  static SENSORS: SensorsRegistry = AIR_QUALITY_SENSORS;

  static registryFor(config?: Partial<CardConfig>): SensorsRegistry {
    return sensorsFor(config?.air_quality_standard);
  }

  /**
   * Which scale is in force, indoor or outdoor, in words. Silent when nothing
   * on the card is judged by it.
   */
  protected get scaleNote(): string {
    if (!this.config.display.show_standard) return '';
    const standard = standardOf(this.config.air_quality_standard);
    const presets = sensorsFor(standard);
    const judged = Object.entries(this.config.sensors).some(
      ([key, sensors]) =>
        governs(standard, key) &&
        [sensors].flat().some(sensor => {
          const preset = presets[key];
          return preset.limits
            ? sensor.limits === preset.limits
            : sensor.setpoint === preset.setpoint && !sensor.limits;
        }),
    );
    return judged ? this.getTranslatedText(`scale_note.${standard}`) : '';
  }

  /** A misspelled standard is refused: judging on another scale would mislead. */
  setConfig(config: any): void {
    const standard = config?.air_quality_standard;
    if (standard != null && !isStandard(standard)) {
      throw new Error(
        `Unknown air_quality_standard "${standard}". Use one of: ${STANDARDS.join(', ')}.`,
      );
    }
    super.setConfig(config);
  }

  static IMAGE_BASE_URL =
    'https://raw.githubusercontent.com/LouiS22/ha-air-monitor-card/master/resources';

  static async getConfigElement(): Promise<HTMLElement> {
    await import('./editor.js');
    return document.createElement('air-monitor-card-editor');
  }

  /**
   * The configuration a new card starts from, and the one the card picker
   * previews. Every Sensirion reading is put in its place. Without any, it
   * names up to three air sensors this Home Assistant really has. With none, the card opens empty and says so: an empty `entity` would be
   * refused by `setConfig` and preview as an error.
   */
  static getStubConfig(
    hass?: HomeAssistant,
    entities: string[] = [],
    fallback: string[] = [],
  ): Record<string, unknown> {
    const sensirion = findSensirion(hass, AIR_QUALITY_SENSORS);
    if (Object.keys(sensirion).length > 0) return { sensors: sensirion };

    const sensors: Record<string, { entity: string }> = {};
    for (const id of [...entities, ...fallback, ...Object.keys(hass?.states ?? {})]) {
      if (Object.keys(sensors).length === 3) break;
      const found = Object.entries(suggest(hass, id)?.config.sensors ?? {})[0];
      if (found && !sensors[found[0]]) sensors[found[0]] = found[1];
    }
    return { sensors };
  }
}

defineCard(CARD_TYPE, AirQualityCard);
