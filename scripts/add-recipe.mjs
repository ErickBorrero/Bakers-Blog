/**
 * Creates a recipe in Contentful from a JSON file (see contentful/recipes/).
 * By default it's saved as a DRAFT, so nothing appears on the site until you
 * publish it (in Contentful, or by re-running with --publish).
 *
 *   npm run add-recipe -- contentful/recipes/my-recipe.json
 *   npm run add-recipe -- contentful/recipes/my-recipe.json --image photo.jpg
 *   npm run add-recipe -- contentful/recipes/my-recipe.json --image photo.jpg --publish
 *   npm run add-recipe -- contentful/recipes/my-recipe.json --dry-run
 *
 *   --image <file>  upload a photo and use it as the main photo
 *   --publish       publish the recipe (and photo) straight away
 *   --dry-run       show what would be sent, without touching Contentful
 *
 * Needs CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN in .env
 * (Settings > CMA tokens). Delete the token when you're done.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

/* ---------------- arguments ---------------- */
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const recipeFile = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--image');
const imageFile = option('--image');
const publish = flag('--publish');
const dryRun = flag('--dry-run');

function fail(msg) {
  console.error('\n✗ ' + msg);
  process.exit(1);
}

if (!recipeFile) fail('Which recipe? e.g.  npm run add-recipe -- contentful/recipes/my-recipe.json');
if (!existsSync(recipeFile)) fail(`Can't find ${recipeFile}`);
if (option('--image') === undefined && flag('--image')) fail('--image needs a file, e.g. --image photo.jpg');
if (imageFile && !existsSync(imageFile)) fail(`Can't find the photo ${imageFile}`);

let recipe;
try {
  recipe = JSON.parse(readFileSync(recipeFile, 'utf8'));
} catch (e) {
  fail(`${recipeFile} isn't valid JSON: ${e.message}`);
}
if (!recipe.title) fail('The recipe needs a "title".');

function slugify(text) {
  return String(text || '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/['’]/g, '').replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
recipe.slug ||= slugify(recipe.title);

/* ---------------- recipe -> Contentful field values ---------------- */
function richTextSteps(steps) {
  const text = (value) => ({ nodeType: 'text', value, marks: [], data: {} });
  const paragraph = (value) => ({ nodeType: 'paragraph', data: {}, content: [text(value)] });
  return {
    nodeType: 'document',
    data: {},
    content: [
      {
        nodeType: 'ordered-list',
        data: {},
        content: steps.map((s) => ({ nodeType: 'list-item', data: {}, content: [paragraph(String(s))] })),
      },
    ],
  };
}

// JSON key -> Contentful field ID
const values = {
  title: recipe.title,
  slug: recipe.slug,
  description: recipe.description,
  prepMinutes: recipe.prepMinutes,
  riseMinutes: recipe.riseMinutes,
  cookMinutes: recipe.cookMinutes,
  totalMinutes: recipe.totalMinutes,
  servings: recipe.servings,
  calories: recipe.calories,
  tags: recipe.tags,
  ingredients: recipe.ingredients,
  instructionsList: Array.isArray(recipe.instructions) ? richTextSteps(recipe.instructions) : undefined,
  notes: recipe.notes,
};

const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif' };
if (imageFile && !IMAGE_TYPES[extname(imageFile).toLowerCase()]) {
  fail(`Use a .jpg, .png or .webp photo (got ${basename(imageFile)}). iPhone .heic photos: export or share as JPEG first.`);
}

if (dryRun) {
  console.log('Dry run: nothing is sent to Contentful.\n');
  console.log(JSON.stringify({ ...values, image: imageFile ? resolve(imageFile) : undefined, publish }, null, 2));
  process.exit(0);
}

/* ---------------- Contentful Management API ---------------- */
const token = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const spaceId = process.env.CONTENTFUL_SPACE_ID;
const envId = process.env.CONTENTFUL_ENVIRONMENT || 'master';
if (!token || !spaceId) fail('Add CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN to your .env file first (see .env.example).');

let host = 'api.contentful.com';
const base = () => `/spaces/${spaceId}/environments/${envId}`;

async function api(method, path, { body, headers = {}, raw = false, apiHost = host } = {}) {
  const res = await fetch(`https://${apiHost}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(raw ? {} : { 'Content-Type': 'application/vnd.contentful.management.v1+json' }),
      ...headers,
    },
    body: raw ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const details = json.details?.errors?.map((e) => `  - ${e.path ? e.path.join('.') + ': ' : ''}${e.details || e.name}`).join('\n');
    const err = new Error(`${method} ${path} → ${res.status} ${json.sys?.id ?? ''}: ${json.message ?? ''}${details ? '\n' + details : ''}`);
    err.status = res.status;
    throw err;
  }
  return json;
}

// Find which region the space lives in (US or EU), same as check-token.
let contentType;
for (const h of ['api.contentful.com', 'api.eu.contentful.com']) {
  try {
    contentType = await api('GET', `${base()}/content_types/recipe`, { apiHost: h });
    host = h;
    break;
  } catch (e) {
    if (e.status !== 401 && e.status !== 404) throw e;
  }
}
if (!contentType) fail(`Couldn't reach the Recipe model in space ${spaceId}. Run  npm run check-token  to see what the token can reach.`);
const eu = host.includes('.eu.');
const uploadHost = eu ? 'upload.eu.contentful.com' : 'upload.contentful.com';
const appHost = eu ? 'app.eu.contentful.com' : 'app.contentful.com';

const locales = await api('GET', `${base()}/locales`);
const locale = (locales.items.find((l) => l.default) ?? locales.items[0]).code;

// Don't create a second copy if the script is run twice.
const existing = await api('GET', `${base()}/entries?content_type=recipe&fields.slug=${encodeURIComponent(recipe.slug)}&limit=1`);
if (existing.items.length) {
  const id = existing.items[0].sys.id;
  fail(`A recipe with the web address "${recipe.slug}" already exists:\n  https://${appHost}/spaces/${spaceId}/environments/${envId}/entries/${id}\nChange "slug" in the JSON file, or delete that entry first.`);
}

// Only send fields the Recipe model actually has, coerced to the right type.
const fields = {};
const skipped = [];
const modelFields = new Map(contentType.fields.map((f) => [f.id, f]));
for (const [id, value] of Object.entries(values)) {
  if (value === undefined || value === null || value === '') continue;
  const def = modelFields.get(id);
  if (!def || def.disabled || def.omitted) {
    skipped.push(id);
    continue;
  }
  let v = value;
  if (def.type === 'Integer') v = Math.round(Number(v));
  if (def.type === 'Number') v = Number(v);
  if (def.type === 'Symbol' || def.type === 'Text') v = String(v);
  if (def.type === 'Array' && !Array.isArray(v)) v = [v];
  fields[id] = { [locale]: v };
}

// Link the author if there's exactly one Author entry.
if (modelFields.has('author')) {
  try {
    const authors = await api('GET', `${base()}/entries?content_type=author&limit=2`);
    if (authors.items.length === 1) {
      fields.author = { [locale]: { sys: { type: 'Link', linkType: 'Entry', id: authors.items[0].sys.id } } };
    }
  } catch {
    /* no Author model: skip */
  }
}

/* ---------------- photo ---------------- */
async function publishAsset(id) {
  const latest = await api('GET', `${base()}/assets/${id}`);
  await api('PUT', `${base()}/assets/${id}/published`, { headers: { 'X-Contentful-Version': latest.sys.version } });
}

if (imageFile) {
  if (!modelFields.has('image')) {
    skipped.push('image');
  } else {
    const fileName = basename(imageFile);
    process.stdout.write(`Uploading ${fileName}… `);
    const upload = await api('POST', `/spaces/${spaceId}/uploads`, {
      apiHost: uploadHost,
      raw: true,
      body: readFileSync(imageFile),
      headers: { 'Content-Type': 'application/octet-stream' },
    });
    const asset = await api('POST', `${base()}/assets`, {
      body: {
        fields: {
          title: { [locale]: recipe.title },
          description: { [locale]: recipe.imageAlt || recipe.title },
          file: {
            [locale]: {
              fileName,
              contentType: IMAGE_TYPES[extname(fileName).toLowerCase()],
              uploadFrom: { sys: { type: 'Link', linkType: 'Upload', id: upload.sys.id } },
            },
          },
        },
      },
    });
    await api('PUT', `${base()}/assets/${asset.sys.id}/files/${locale}/process`, {
      headers: { 'X-Contentful-Version': asset.sys.version },
    });
    let ready = false;
    for (let i = 0; i < 30 && !ready; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      const a = await api('GET', `${base()}/assets/${asset.sys.id}`);
      ready = Boolean(a.fields.file?.[locale]?.url);
    }
    if (!ready) fail(`Contentful is still processing the photo. Check Media in Contentful, then attach it to the recipe by hand.`);
    if (publish) await publishAsset(asset.sys.id);
    console.log('done');
    fields.image = { [locale]: { sys: { type: 'Link', linkType: 'Asset', id: asset.sys.id } } };
  }
}

/* ---------------- recipe entry ---------------- */
const entry = await api('POST', `${base()}/entries`, {
  headers: { 'X-Contentful-Content-Type': 'recipe' },
  body: { fields },
});
if (publish) {
  await api('PUT', `${base()}/entries/${entry.sys.id}/published`, { headers: { 'X-Contentful-Version': entry.sys.version } });
}

const link = `https://${appHost}/spaces/${spaceId}/environments/${envId}/entries/${entry.sys.id}`;
console.log(`\n✓ ${publish ? 'Published' : 'Saved as a draft'}: ${recipe.title}`);
if (skipped.length) console.log(`  (The Recipe model has no field for: ${skipped.join(', ')}, so those were left out.)`);
console.log(`  Open in Contentful: ${link}`);
console.log(
  publish
    ? `  It'll be on the site about a minute after Netlify rebuilds: /recipes/${recipe.slug}/`
    : `  Check it over, then press Publish in Contentful. The site rebuilds about a minute later.`,
);
