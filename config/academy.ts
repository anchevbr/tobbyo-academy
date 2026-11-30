/**
 * Tobbyo Academy configuration: identity, addresses and the links back to the main site.
 * The Academy is served at the root of its own origin (https://academy.tobbyo.com); tobbyo.com links to it.
 */
export type BuildMode = 'production' | 'preview';

/** preview = draft and in-review lessons are built too, marked, and every page is noindex (local development). */
export const BUILD_MODE: BuildMode = process.env.BUILD_MODE === 'preview' ? 'preview' : 'production';

const origin = (v: string | undefined, fallback: string): string => (v || fallback).replace(/\/$/, '');

export const academy = {
  name: 'Tobbyo Academy',
  /** This site's canonical origin: canonical links, sitemap, structured data and the address printed on certificates. */
  url: origin(process.env.SITE_URL, 'https://academy.tobbyo.com'),
  /** Tobbyo's main website, which publishes the Academy and links to it. */
  mainSite: origin(process.env.MAIN_SITE_URL, 'https://tobbyo.com'),
  tagline: 'Built to be built on.',
  description: 'Free, practical courses from Tobbyo. Learn Python and AI from first principles, with code that runs in your browser.',
  /**
   * Pages on the main site that the Academy links to. Leave one empty until that page is published there: an empty link
   * is not shown. The legal pages are still in review on tobbyo.com (see its docs/CONTENT-STATUS.md).
   */
  links: {
    home: '/en/',
    about: '/en/company/about/',
    contact: '/en/contact/',
    privacy: '',
    terms: '',
    cookies: '',
  },
} as const;

/** An absolute address on the main site, or null when the link is not configured. */
export const mainLink = (key: keyof typeof academy.links): string | null => (academy.links[key] ? `${academy.mainSite}${academy.links[key]}` : null);
