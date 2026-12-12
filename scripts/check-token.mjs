/**
 * Checks the management token in .env before running a migration:
 * which Contentful account it belongs to, and which spaces it can reach.
 *
 *   npm run check-token
 */
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

const token = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const wanted = process.env.CONTENTFUL_SPACE_ID;
if (!token) {
  console.error('No CONTENTFUL_MANAGEMENT_TOKEN in .env');
  process.exit(1);
}

async function get(host, path) {
  const res = await fetch(`https://${host}${path}`, { headers: { Authorization: `Bearer ${token}` } });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

let found = false;
for (const host of ['api.contentful.com', 'api.eu.contentful.com']) {
  const me = await get(host, '/users/me');
  if (me.status !== 200) {
    console.log(`${host}: token not accepted (${me.status} ${me.body.sys?.id ?? ''})`);
    continue;
  }
  console.log(`${host}: token belongs to ${me.body.firstName ?? ''} ${me.body.lastName ?? ''} <${me.body.email}>`);
  const spaces = await get(host, '/spaces?limit=100');
  const items = spaces.body.items ?? [];
  if (!items.length) console.log('  This account can reach no spaces.');
  for (const s of items) {
    const hit = s.sys.id === wanted;
    if (hit) found = true;
    console.log(`  ${hit ? '✓' : ' '} ${s.sys.id}  ${s.name}`);
  }
}

console.log(
  found
    ? `\nGood: the token can reach space ${wanted}. Run: npm run migrate -- 01`
    : `\nThe token can't reach space ${wanted}. Create the token while signed in to the Contentful account that owns that space, or have its owner invite this account as an Admin.`,
);
