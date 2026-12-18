/**
 * ONE place to change the site's identity.
 *
 * Everything that shows the site name, tagline, verse or author reads from
 * here: the header, footer, page titles, Pinterest/Google data, the sitemap,
 * the "Add to home screen" app name, and so on. Change it here and rebuild.
 */
export const site = {
  /** Full name, shown in the header, page titles and search results. */
  name: "Nuraika's Daily Bread",

  /** Short name, used where space is tight (phone home screen icon). */
  shortName: 'Daily Bread',

  /** One line under the name on the home page. */
  tagline: 'Recipes and kitchen notes from my table to yours',

  /** Used by Google and when links are shared, if a page has no description of its own. */
  description:
    "Nuraika's home-baked breads, sweets and everyday recipes, plus little notes from her kitchen.",

  /** The baker. Used as the recipe author for Google and Pinterest. */
  author: 'Nuraika',

  /** Scripture shown on the home page and in the footer. */
  verse: {
    text: 'Give us this day our daily bread.',
    reference: 'Matthew 6:11',
  },

  /**
   * The live web address. Netlify fills this in automatically (the URL
   * variable); set SITE_URL in Netlify once you have your own domain.
   */
  url:
    (typeof process !== 'undefined' && (process.env.SITE_URL || process.env.URL)) ||
    'https://nuraikas-daily-bread.netlify.app',

  locale: 'en_US',

  /** Optional: her Pinterest username, e.g. 'nuraikabakes'. Adds a "Follow on Pinterest" link. */
  pinterestUsername: 'nxjune',

  /**
   * Switch optional features on or off. Turning one off removes it from the
   * site completely; nothing else depends on it.
   */
  features: {
    /** Star ratings on recipes (needs Netlify hosting, see README). */
    ratings: true,
    /** "Save to Pinterest" button on recipe and journal pages. */
    pinterestButton: true,
  },
} as const;

export type SiteConfig = typeof site;
