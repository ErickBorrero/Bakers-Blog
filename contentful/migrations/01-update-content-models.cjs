/**
 * Migration 1: update the Recipe and Blog Post (now "Journal Entry") models.
 *
 * Safe to run on existing content: it only ADDS fields and copies existing
 * values across. The old text time fields are removed in migration 2, after
 * you've checked everything looks right.
 *
 * Run with:  npm run migrate -- 01
 */

function slugify(text) {
  return String(text || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/['’]/g, '').replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function parseMinutes(value) {
  if (value === null || value === undefined || value === '') return undefined;
  if (typeof value === 'number') return Math.round(value);
  const text = String(value).toLowerCase().trim();
  if (/^\d+(\.\d+)?$/.test(text)) return Math.round(parseFloat(text));
  let total = 0, matched = false, m;
  const re = /(\d+(?:\.\d+)?)\s*(days?|d(?![a-z])|hours?|hrs?|h(?![a-z])|minutes?|mins?|m(?![a-z]))/g;
  while ((m = re.exec(text))) {
    matched = true;
    const n = parseFloat(m[1]);
    if (m[2].startsWith('d')) total += n * 1440;
    else if (m[2].startsWith('h')) total += n * 60;
    else total += n;
  }
  return matched ? Math.round(total) : undefined;
}

const SLUG_VALIDATIONS = [
  { unique: true },
  { regexp: { pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$' }, message: 'Use lowercase letters, numbers and dashes only.' },
];

module.exports = function (migration) {
  /* ---------------------------------------------------------------- */
  /* Recipe                                                            */
  /* ---------------------------------------------------------------- */
  const recipe = migration.editContentType('recipe');
  recipe.description('A recipe. Fill in the title first; the web address fills itself in.');

  recipe.editField('title').required(true);

  recipe.createField('slug').name('Web address').type('Symbol').required(true).validations(SLUG_VALIDATIONS);
  recipe.changeFieldControl('slug', 'builtin', 'slugEditor', {
    helpText: 'Fills in automatically from the title. Avoid changing it once shared, or old links will break.',
    trackingFieldId: 'title',
  });
  recipe.moveField('slug').afterField('title');

  const minutes = [
    ['prepMinutes', 'Prep time (minutes)', 'Just the number, e.g. 20'],
    ['riseMinutes', 'Rise time (minutes)', 'Leave blank if there is no rise. 1½ hours = 90'],
    ['cookMinutes', 'Bake/cook time (minutes)', 'Just the number, e.g. 25'],
    ['totalMinutes', 'Total time (minutes)', 'Optional: leave blank and the site adds prep + rise + bake for you'],
  ];
  let after = 'description';
  for (const [id, name, help] of minutes) {
    recipe.createField(id).name(name).type('Integer').validations([{ range: { min: 0 } }]);
    recipe.changeFieldControl(id, 'builtin', 'numberEditor', { helpText: help });
    recipe.moveField(id).afterField(after);
    after = id;
  }

  recipe.changeFieldControl('ingredients', 'builtin', 'tagEditor', {
    helpText: 'One ingredient at a time, pressing Enter after each, e.g. "2 cups flour". To start a group, add a line ending in a colon, like "For the filling:".',
  });
  recipe.changeFieldControl('tags', 'builtin', 'tagEditor', {
    helpText: 'Categories for the recipe search, e.g. Bread, Cookies, Holiday. Reuse the same spelling each time.',
  });
  recipe.editField('instructionsList').name('Instructions');
  recipe.changeFieldControl('instructionsList', 'builtin', 'richTextEditor', {
    helpText: 'Use a numbered list: one step per number.',
  });

  recipe.createField('notes').name('Notes & tips').type('Text');
  recipe.changeFieldControl('notes', 'builtin', 'multipleLine', {
    helpText: 'Optional. Substitutions, storage, what to watch for. Leave a blank line between paragraphs.',
  });

  recipe.createField('gallery').name('More photos').type('Array').items({
    type: 'Link', linkType: 'Asset', validations: [{ linkMimetypeGroup: ['image'] }],
  });
  recipe.changeFieldControl('gallery', 'builtin', 'assetGalleryEditor', { helpText: 'Optional. Step-by-step or extra photos.' });

  recipe.createField('author').name('Author').type('Link').linkType('Entry').validations([{ linkContentType: ['author'] }]);

  recipe.editField('image').name('Main photo');
  recipe.changeFieldControl('image', 'builtin', 'assetLinkEditor', { helpText: 'Portrait (tall) photos look best on Pinterest.' });

  // Copy the existing data into the new fields
  migration.transformEntries({
    contentType: 'recipe',
    from: ['title', 'prepTime', 'cookTime', 'riseTime', 'totalTime'],
    to: ['slug', 'prepMinutes', 'cookMinutes', 'riseMinutes', 'totalMinutes'],
    shouldPublish: 'preserve',
    transformEntryForLocale: (fields, locale) => {
      const out = {};
      const title = fields.title && fields.title[locale];
      if (title) out.slug = slugify(title);
      const map = { prepTime: 'prepMinutes', cookTime: 'cookMinutes', riseTime: 'riseMinutes', totalTime: 'totalMinutes' };
      for (const [from, to] of Object.entries(map)) {
        const v = parseMinutes(fields[from] && fields[from][locale]);
        if (v !== undefined) out[to] = v;
      }
      return Object.keys(out).length ? out : undefined;
    },
  });

  /* ---------------------------------------------------------------- */
  /* Blog Post -> Journal Entry (the ID stays "blogPost")              */
  /* ---------------------------------------------------------------- */
  const post = migration.editContentType('blogPost');
  post.name('Journal Entry');
  post.description('A quick note about what you baked or did today. Only the title is required.');

  post.createField('slug').name('Web address').type('Symbol').required(true).validations(SLUG_VALIDATIONS);
  post.changeFieldControl('slug', 'builtin', 'slugEditor', { helpText: 'Fills in automatically from the title.', trackingFieldId: 'title' });

  post.createField('date').name('Date').type('Date');
  post.changeFieldControl('date', 'builtin', 'datePicker', { format: 'dateonly', helpText: 'Optional. Leave blank to use today.' });

  post.editField('featureImage').name('Cover photo').required(false);

  post.createField('body').name('What happened today').type('RichText');

  post.createField('photos').name('Photos').type('Array').items({
    type: 'Link', linkType: 'Asset', validations: [{ linkMimetypeGroup: ['image'] }],
  });
  post.changeFieldControl('photos', 'builtin', 'assetGalleryEditor', { helpText: 'Add as many as you like.' });

  post.createField('recipes').name('Recipes I made').type('Array').items({
    type: 'Link', linkType: 'Entry', validations: [{ linkContentType: ['recipe'] }],
  });
  post.changeFieldControl('recipes', 'builtin', 'entryLinksEditor', { helpText: 'Optional. Link any recipes from today.' });

  post.editField('description').name('Short summary (optional)');

  post.moveField('slug').afterField('title');
  post.moveField('date').afterField('slug');
  post.moveField('featureImage').afterField('date');
  post.moveField('body').afterField('featureImage');
  post.moveField('photos').afterField('body');
  post.moveField('recipes').afterField('photos');
  post.moveField('description').afterField('recipes');

  migration.transformEntries({
    contentType: 'blogPost',
    from: ['title'],
    to: ['slug'],
    shouldPublish: 'preserve',
    transformEntryForLocale: (fields, locale) => {
      const title = fields.title && fields.title[locale];
      return title ? { slug: slugify(title) } : undefined;
    },
  });
};
