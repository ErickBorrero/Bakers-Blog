# Content gaps to catch up on

A running list of what's missing or unconfirmed, so it can be filled in over time.
Most of these are fields in Contentful. Filling them in makes recipes show up better
in Google (recipe cards show time, servings and calories) and on Pinterest Rich Pins.

When something is done, delete the line. When a new recipe is added with gaps, add it here.

_Last checked against Contentful: 2026-12-17 (8 recipes)._

## Things to confirm (best guesses already on the site)

- [ ] **Best Farmer's Market Banana Bread**: flour amount. The first digit was hidden by the binder ring, so it's entered as **3 1/2 cups** as a guess.
- [ ] **Sofrito**: the printout said "recao (cilantro)". It's been changed to **recao (culantro)** because cilantro is listed separately. Check with Nuraika.
- [ ] **Apple Pecan Pie Cheesecake**: the last note was cut off at the edge of the printout. Fill in the rest.
- [ ] **Apple Pecan Pie Cheesecake**: no source name on the printout. Add an "adapted from" credit if it came from somewhere.
- [ ] **Best Farmer's Market Banana Bread** and **Sofrito**: no source credit. Add one if they aren't Nuraika's own.

## Missing recipe details

These matter most for Google: **total time**, **servings** and a **description**.
Calories are optional but help.

| Recipe | Missing |
|---|---|
| Best Farmer's Market Banana Bread | prep time, total time, servings, calories |
| Sofrito | prep time, cook time, total time, servings (e.g. "makes 2 jars"), calories |
| Flan de Queso | prep time, cook time, total time, servings, calories. The description is very short (one line), so a sentence or two more would help |
| Apple Pecan Pie Cheesecake | servings, calories (the printout only gave whole-cake values) |
| The Original Toll House Cookies | prep time, calories |
| Cinnamon Rolls | tags (Google uses the first tag as the recipe category), calories, notes |
| Homemade French Bread | — (complete) |
| Boston Market Sweet Potato Casserole | calories |

## Photos (nice to have)

- [ ] Extra gallery photos for: Banana Bread, Sofrito, French Bread, Sweet Potato Casserole, Cinnamon Rolls. A step photo or a slice shot gives Pinterest more images to pin.
- [ ] Check every photo has a **description** in Contentful (Media → photo → Description). The site uses it as the image's alt text, which helps Google Images and screen readers. Example: "Sliced walnut banana bread on a cutting board".
- [ ] Tall (portrait) main photos do best on Pinterest.

## Cleanup

- [ ] Delete the stray unpublished draft photo in Contentful (asset `71XHVl09oVNaqeuS10rqmo`, left over from the Toll House cookies).

## Site setup (one-time)

- [ ] Add the site in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.
- [ ] Optional: get a custom domain and set `SITE_URL` in Netlify (see README).
- [ ] In Pinterest (account **nxjune**): switch to a free business account, then claim the website so pins from the site show her profile.
- [ ] Run one recipe page through the [Rich Results Test](https://search.google.com/test/rich-results) once it's live.
