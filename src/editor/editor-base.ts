import { LitElement, html, type TemplateResult } from 'lit';
import { property, state } from 'lit/decorators.js';
import type { HomeAssistant, CardConfig, SensorsRegistry } from '../ha/types.js';
import type { LovelaceCardEditor, HaFormSchema } from './types.js';
import { fireEvent } from './types.js';
import { DEFAULT_DISPLAY, DEFAULT_COLORS } from '../configs/config.js';
import { generalSchema, displaySchema, colorsSchema } from './ha-form-schemas.js';
import { editorStyles } from './editor-styles.js';
import { editorText } from './editor-i18n.js';
import { resolveLanguage } from '../locales/translations.js';

export abstract class MonitorEditorBase extends LitElement implements LovelaceCardEditor {
  @property({ attribute: false }) hass!: HomeAssistant;
  @state() protected _config!: CardConfig;

  static styles = editorStyles;

  /** The editor speaks the language of the card it edits, see editor-i18n. */
  protected get language(): string {
    return resolveLanguage(this._config?.display?.language, this.hass);
  }

  protected t(key: string): string {
    return editorText(this.language, key);
  }

  abstract get sensorsRegistry(): SensorsRegistry;
  abstract get hasPresets(): boolean;
  abstract renderSensorSection(): TemplateResult;

  /** Card-level options a card adds to the first form, each with its default. */
  protected get extraFields(): (HaFormSchema & { default: string })[] {
    return [];
  }

  setConfig(config: CardConfig): void {
    this._config = { ...config, sensors: config.sensors || {} };
  }

  protected render(): TemplateResult {
    if (!this.hass || !this._config) return html``;

    return html`
      <div class="card-config">
        <div class="section">
          <ha-form
            .hass=${this.hass}
            .data=${{
              title: this._config.title || '',
              status_entity: this._config.status_entity || '',
              ...this._extraValues(),
            }}
            .schema=${[...generalSchema(k => this.t(k)), ...this.extraFields]}
            .computeLabel=${this._computeLabel}
            @value-changed=${this._generalChanged}
          ></ha-form>
        </div>

        <div class="section">
          <div class="section-header">${this.t('sensors')}</div>
          ${this.renderSensorSection()}
        </div>

        <ha-expansion-panel .header=${this.t('display_options')}>
          <ha-form
            .hass=${this.hass}
            .data=${{ ...DEFAULT_DISPLAY, ...this._config.display }}
            .schema=${displaySchema(k => this.t(k))}
            .computeLabel=${this._computeLabel}
            @value-changed=${this._displayChanged}
          ></ha-form>
        </ha-expansion-panel>

        <ha-expansion-panel .header=${this.t('colors')}>
          <ha-form
            .hass=${this.hass}
            .data=${{ ...DEFAULT_COLORS, ...this._config.colors }}
            .schema=${colorsSchema(k => this.t(k))}
            .computeLabel=${this._computeLabel}
            @value-changed=${this._colorsChanged}
          ></ha-form>
        </ha-expansion-panel>
      </div>
    `;
  }

  private _generalChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    const value = ev.detail.value as Record<string, unknown>;
    const written = this._config as unknown as Record<string, unknown>;
    const next: Record<string, unknown> = {
      ...written,
      title: (value.title as string) || undefined,
      status_entity: (value.status_entity as string) || undefined,
    };
    for (const { name, default: fallback } of this.extraFields) {
      const picked = value[name] || fallback;
      // A default nobody wrote stays out of the YAML, as in `_withGroup`.
      if (name in written || picked !== fallback) next[name] = picked;
    }
    this._config = next as unknown as CardConfig;
    this._fireConfigChanged();
  }

  private _extraValues(): Record<string, unknown> {
    const written = this._config as unknown as Record<string, unknown>;
    return Object.fromEntries(this.extraFields.map(f => [f.name, written[f.name] ?? f.default]));
  }

  private _displayChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    this._config = this._withGroup('display', DEFAULT_DISPLAY, ev.detail.value);
    this._fireConfigChanged();
  }

  private _colorsChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    this._config = this._withGroup('colors', DEFAULT_COLORS, ev.detail.value);
    this._fireConfigChanged();
  }

  /**
   * Stores what the user changed in one group of options, and nothing else.
   * The form always hands back every field: writing them all out would freeze
   * today's defaults into the YAML. A field already in the YAML stays there.
   */
  private _withGroup(
    group: 'display' | 'colors',
    defaults: object,
    value: Record<string, unknown>,
  ): CardConfig {
    const written = (this._config[group] ?? {}) as unknown as Record<string, unknown>;
    const known = defaults as Record<string, unknown>;
    const kept = Object.entries({ ...written, ...value }).filter(
      ([key, v]) => v !== undefined && v !== '' && (key in written || v !== known[key]),
    );
    const next: Record<string, unknown> = { ...this._config, [group]: Object.fromEntries(kept) };
    if (kept.length === 0) delete next[group];
    return next as unknown as CardConfig;
  }

  protected _sensorsChanged(ev: CustomEvent): void {
    ev.stopPropagation();
    this._config = { ...this._config, sensors: ev.detail.sensors };
    this._fireConfigChanged();
  }

  protected _fireConfigChanged(): void {
    fireEvent(this, 'config-changed', { config: this._config });
  }

  protected _computeLabel(schema: HaFormSchema): string {
    // An explicit label is already written for a human, in whatever language
    // the editor is in. Title-casing it is noise in English and wrong in
    // French: `\b\w` knows nothing about accents, so the `t` of "etat" sits at
    // a word boundary, and "Entite d'etat" came out as "Entite D'eTat".
    //
    // The fallback below still turns a bare schema name into something
    // readable, which is what it was written for.
    if (schema.label) return schema.label;
    return schema.name.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
  }
}
