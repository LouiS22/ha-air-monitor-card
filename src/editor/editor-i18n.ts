import { getTranslation } from '../locales/translations.js';

/**
 * Translates an editor label.
 *
 * The editor speaks the language of the card it edits: one setting,
 * `display.language`, resolved by `resolveLanguage`. A key missing from a
 * locale falls back to English.
 */
export const editorText = (language: string, key: string): string =>
  getTranslation(language, `editor.${key}`);
