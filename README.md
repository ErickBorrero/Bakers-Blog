# Nury's Corner

A recipe box and kitchen journal for Nuraika. It's built with [Astro](https://astro.build) and uses React for the interactive bits. Content comes from [Contentful](https://www.contentful.com), and the site is hosted free on [Netlify](https://www.netlify.com).

**How it works, in one sentence:** Nuraika publishes a recipe or journal entry in Contentful, Netlify rebuilds the site about a minute later, and the new page appears. No code changes are needed, ever.

---

## Where things live

```
src/
  site.config.ts        ← Site name, tagline, verse, features. Change the name HERE.
  styles/global.css     ← All colours and fonts (top of the file)
  pages/                ← One file per page or page type (Astro's file-based routing)
    index.astro           Home
    recipes/index.astro   Recipe box with search and tag filter
    recipes/[slug].astro  One page per recipe, generated from Contentful
    journal/…             Same for journal entries
    about.astro           Built from the Author entry
    sitemap.xml.ts, robots.txt.ts, manifest.webmanifest.ts
  components/
    *.astro               Plain HTML pieces (header, footer, cards)
    react/*.tsx           Interactive pieces (search, ingredient scaler, star ratings)
  lib/
    contentful.ts         All Contentful fetching and clean-up
    recipe-utils.ts       Times, ingredient scaling, slugs (tested in /tests)
    seo.ts                Google/Pinterest recipe data
netlify/functions/ratings.mjs   Star ratings API (optional feature)
netlify/functions/comments*.mjs Journal comments API (optional feature)
contentful/migrations/          One-time content model updates
```

**Astro in 30 seconds:** an `.astro` file is HTML with a `---` fence at the top where you write JavaScript that runs at build time (fetching data and so on). React components render to plain HTML unless you add a `client:*` directive (like `client:load`), which makes them interactive in the browser. That's how this site ships almost no JavaScript.

## Changing the site name

Edit `name` (and `shortName`) in `src/site.config.ts`. The header, footer, page titles, Google/Pinterest data, sitemap and home-screen app name all update.

## Running it on your computer

You need Node.js 22.23 or newer (`nvm install 24` then `nvm use 24`).

```bash
npm install
cp .env.example .env     # then fill in your Contentful values
npm run dev              # http://localhost:4321
npm test                 # tests for ingredient scaling and time parsing
```

Set `CONTENTFUL_USE_PREVIEW=true` in `.env` to see unpublished drafts locally.

## One-time Contentful update (do this first)

This adds the new fields: web address (slug), times in minutes, notes, extra photos, and the Journal fields. It also copies over the existing Cinnamon Rolls data.

1. In Contentful, go to **Settings → CMA tokens → Create personal access token**. Put it in `.env` as `CONTENTFUL_MANAGEMENT_TOKEN`.
2. Run `npm run migrate -- 01`. It shows the planned changes and asks before applying them.
3. Open Cinnamon Rolls in Contentful and check the new "(minutes)" fields have numbers in them.
4. Run `npm run migrate -- 02` to remove the old text time fields.
5. Delete the token from Contentful and from `.env`. The website never needs it.

The site works both before and after the migration, so the order isn't fragile.

## Putting it online (Netlify, free)

1. Go to [app.netlify.com](https://app.netlify.com), choose **Add new site → Import from Git**, and pick this GitHub repo. The build settings come from `netlify.toml`.
2. Under **Site configuration → Environment variables**, add `CONTENTFUL_SPACE_ID`, `CONTENTFUL_DELIVERY_TOKEN` and `CONTENTFUL_PREVIEW_TOKEN`.
3. Deploy. You'll get an address like `something.netlify.app`. Rename it under **Site configuration → Change site name** (e.g. `nurys-corner`).
4. When you get your own domain, add it in Netlify under **Domain management**, and set an environment variable `SITE_URL=https://yourdomain.com`.

### Auto-rebuild on publish

1. In Netlify, go to **Site configuration → Build & deploy → Build hooks → Add build hook** (name: "Contentful"), and copy the URL.
2. In Contentful, go to **Settings → Webhooks → Add Webhook**. Paste the URL, set Method to POST, and under Triggers select only **Entry: Publish, Unpublish** and **Asset: Publish, Unpublish**.

From then on, publishing in Contentful updates the site in about a minute.

## Pinterest and Google

- Every recipe page includes schema.org `Recipe` data, which Google uses for recipe results and Pinterest uses for **Rich Pins** (ingredients and times show on the pin). Pinterest picks this up automatically once the site is live. You can check a page with [Google's Rich Results Test](https://search.google.com/test/rich-results).
- Submit `https://your-site/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) to get found faster.
- Her Pinterest username (`nxjune`) is set in `site.config.ts` (`pinterestUsername`), which adds a "Follow on Pinterest" link in the footer.
- Missing recipe details and things to confirm are tracked in [CONTENT-GAPS.md](CONTENT-GAPS.md); recipes whose wording needs to be put in Nuraika's own words are in [RECIPE-VOICE-REVIEW.md](RECIPE-VOICE-REVIEW.md).
- Tall (portrait) main photos work best on Pinterest. Share images are cropped to 2:3 automatically.

## Google Analytics (optional, removable)

Visits are counted in [Google Analytics](https://analytics.google.com), using the ID in `src/site.config.ts` (`googleAnalyticsId`). Only the live address counts, so copies running on your computer don't.

- **Leave out your own visits:** open `/admin/` once in each browser you use. You don't need to sign in. Visits from that browser aren't counted after that, unless its site data is cleared.
- **Turn off:** set `googleAnalyticsId: ''`.
- **Remove entirely:** also delete `src/components/Analytics.astro` and its two lines in `src/layouts/BaseLayout.astro`.

## Star ratings (optional, removable)

Ratings are stored in Netlify Blobs, which is free with nothing to set up. They only work on Netlify; locally, the stars just don't appear.

- **Turn off:** set `features.ratings: false` in `src/site.config.ts`.
- **Remove entirely:** also delete `netlify/functions/ratings.mjs`, `src/components/react/StarRating.tsx`, and `@netlify/blobs` from `package.json`. Nothing else references them.

## Journal comments (optional, removable)

Anyone can comment on a journal entry with just a name, and comments show right away. They're stored in Netlify Blobs, like ratings: only the name, the comment and the time.

**Set up (once):** in Netlify, go to **Project configuration → Environment variables** and add `COMMENTS_ADMIN_PASSWORD`, at least 12 characters long. Then deploy the site. Until that's set, comments stay hidden, so nobody can post something you can't delete.

**Delete a comment:** go to `/admin/` on the site and sign in with that password. It lists every comment, newest first, with a Delete button. Once you're signed in, the same button shows under comments on the journal pages. Deleting is permanent. A device stays signed in for 90 days.

- **Change the password:** edit the variable and deploy again. That signs every device out.
- **Spam:** each connection can post 5 comments a minute, and a hidden field catches simple bots. Links in comments aren't clickable.
- **Turn off:** set `features.comments: false` in `src/site.config.ts`. This hides comments from the pages; remove `COMMENTS_ADMIN_PASSWORD` and deploy to stop the API too.
- **Remove entirely:** also delete `netlify/functions/comments*.mjs`, `netlify/lib/comments.mjs`, `tests/comments.test.mjs` (and its name in `package.json`), `src/pages/admin/`, the three `Comment*.tsx` files in `src/components/react/`, and the comments block in `src/pages/journal/[slug].astro`.

## For Nuraika: adding content from your phone

Contentful works in your phone's browser at [app.contentful.com](https://app.contentful.com). Add it to your home screen for quick access.

- **Journal entry:** Content → Add entry → Journal Entry. Only the **title** is required. Add photos and a few lines, then tap **Publish**.
- **Recipe:** Content → Add entry → Recipe. Type the title (the web address fills itself in). Add ingredients one at a time, pressing Enter after each. Use a numbered list for the instructions.
- **Ingredient groups:** add an ingredient line ending in a colon, like `For the filling:`, and it becomes a heading.
- **Photo descriptions:** set a description on each photo when uploading it. It's read aloud to blind visitors and helps Google too.
