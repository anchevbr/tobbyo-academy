/** The browser scripts' interface text, in the language of the page (<html lang="…">). */
import { clientEn, type ClientStrings } from './client.en.ts';
import { clientEl } from './client.el.ts';

const ALL: Record<string, ClientStrings> = { en: clientEn, el: clientEl };

export function pageLocale(): string {
  const lang = (typeof document === 'undefined' ? 'en' : document.documentElement.lang || 'en').toLowerCase().split('-')[0]!;
  return lang in ALL ? lang : 'en';
}

export const ui = (): ClientStrings => ALL[pageLocale()]!;
export type { ClientStrings };
