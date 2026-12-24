/**
 * ONE place to change the site's identity.
 *
 * Everything that shows the site name, tagline, verse or author reads from
 * here: the header, footer, page titles, Pinterest/Google data, the sitemap,
 * the "Add to home screen" app name, and so on. Change it here and rebuild.
 */
export const site = {
  /** Full name, shown in the header, page titles and search results. */
  name: "Nury's Corner",

  /** Short name, used where space is tight (phone home screen icon). */
  shortName: "Nury's Corner",

  /** One line under the name on the home page. */
  tagline: 'Home baking and everyday cooking, from my table to yours',

  /** Used by Google and when links are shared, if a page has no description of its own. */
  description:
    "Nury's home baking and everyday cooking: breads, sweets, dinners and Puerto Rican favorites, plus little notes from her kitchen.",

  /** The baker. Used as the recipe author for Google and Pinterest. */
  author: 'Nuraika',

  /** What she goes by. Used in the About page greeting ("Hi, I'm Nury!"). */
  nickname: 'Nury',

  /**
   * The About page verse. Also the fallback for the home page and footer,
   * which show a "verse of the day" from the Verse entries in Contentful.
   */
  verse: {
    text: 'O taste and see that the LORD is good.',
    reference: 'Psalm 34:8',
  },

  /** The kitchen journal: its name, and the verse shown with it. */
  journal: {
    name: 'Daily Bread',
    blurb: 'Little notes from my kitchen: what I made today and how it went.',
    verse: {
      text: 'Give us this day our daily bread.',
      reference: 'Matthew 6:11',
    },
  },

  /** The "real photos" promise, shown on the home page and in the footer. */
  photoPromise: {
    title: 'Real food, real photos',
    text: 'Every photo on this site is one I took in my own kitchen, of food I actually made. No AI-generated or AI-altered images, ever.',
    short: 'Every photo is real: taken in my kitchen, never made or altered by AI.',
  },

  /**
   * "Browse by" shortcuts on the home page. Each one links to the recipe page
   * filtered by that tag (the tag must match the Contentful tag exactly).
   * Shortcuts whose tag has no published recipes are hidden automatically.
   */
  browse: [
    { tag: 'Bread', label: 'Breads' },
    { tag: 'Dessert', label: 'Sweets' },
    { tag: 'Breakfast', label: 'Breakfast' },
    { tag: 'Dinner', label: 'Dinners' },
    { tag: 'Side Dish', label: 'Sides' },
    { tag: 'Drinks', label: 'Drinks' },
    { tag: 'Pantry', label: 'Pantry staples' },
    { tag: 'Puerto Rican', label: 'Puerto Rican' },
  ],

  /** A home-page row of recipes with this tag. Set to null to hide it. */
  heritage: {
    tag: 'Puerto Rican',
    title: 'A taste of Puerto Rico',
    blurb: 'The flavors I grew up with, made in my kitchen today.',
    signoff: '¡Buen provecho!',
  } as { tag: string; title: string; blurb: string; signoff: string } | null,

  /**
   * The live web address. Netlify fills this in automatically (the URL
   * variable); set SITE_URL in Netlify once you have your own domain.
   */
  url:
    (typeof process !== 'undefined' && (process.env.SITE_URL || process.env.URL)) ||
    'https://nuryscorner.com',

  locale: 'en_US',

  /** Google Analytics tag ID (starts with "G-"). Set to '' to turn Analytics off. */
  googleAnalyticsId: 'G-9P4KY957NC',

  /** Optional: her Pinterest username, e.g. 'nuraikabakes'. Adds a "Follow on Pinterest" link. */
  pinterestUsername: 'nxjune',

  /**
   * Switch optional features on or off. Turning one off removes it from the
   * site completely; nothing else depends on it.
   */
  features: {
    /** Star ratings on recipes (needs Netlify hosting, see README). */
    ratings: true,
    /** Comments on journal entries (needs Netlify and an admin password, see README). */
    comments: true,
    /** "Save to Pinterest" button on recipe and journal pages. */
    pinterestButton: true,
  },
} as const;

export type SiteConfig = typeof site;
