import { html, type TemplateResult } from 'lit';
import { defineCard } from './card-base.js';
import { MonitorEditorBase } from './editor/editor-base.js';
import './editor/sensor-editor.js';
import { DEFAULT_STANDARD, STANDARDS, sensorsFor } from './standards.js';
import type { HaFormSchema } from './editor/types.js';
import type { SensorsRegistry } from './ha/types.js';

export class AirQualityCardEditor extends MonitorEditorBase {
  get sensorsRegistry(): SensorsRegistry {
    return sensorsFor(this._config?.air_quality_standard);
  }

  protected get extraFields(): (HaFormSchema & { default: string })[] {
    return [
      {
        name: 'air_quality_standard',
        label: this.t('air_quality_standard'),
        default: DEFAULT_STANDARD,
        selector: {
          select: {
            options: STANDARDS.map(value => ({ value, label: this.t(`standard.${value}`) })),
          },
        },
      },
    ];
  }

  get hasPresets(): boolean {
    return true;
  }

  renderSensorSection(): TemplateResult {
    return html`
      <monitor-sensor-editor
        .hass=${this.hass}
        .sensors=${this._config.sensors || {}}
        .registry=${this.sensorsRegistry}
        .language=${this.language}
        .cardType=${'air-monitor-card'}
        @sensors-changed=${this._sensorsChanged}
      ></monitor-sensor-editor>
    `;
  }
}

defineCard('air-monitor-card-editor', AirQualityCardEditor);
