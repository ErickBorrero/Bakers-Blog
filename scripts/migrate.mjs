/**
 * Runs a Contentful migration from /contentful/migrations.
 * Works the same on Windows, Mac and Linux.
 *
 *   npm run migrate -- 01     (runs 01-update-content-models.cjs)
 *   npm run migrate -- 02     (runs 02-remove-old-time-fields.cjs)
 *
 * Needs CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN in .env
 */
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
if (existsSync(join(root, '.env'))) process.loadEnvFile(join(root, '.env'));

const which = process.argv[2];
const dir = join(root, 'contentful', 'migrations');
const files = readdirSync(dir).filter((f) => f.endsWith('.cjs')).sort();
const file = files.find((f) => which && f.startsWith(which));

if (!file) {
  console.log('Which migration? e.g.  npm run migrate -- 01\n\nAvailable:\n' + files.map((f) => '  ' + f).join('\n'));
  process.exit(1);
}

const spaceId = process.env.CONTENTFUL_SPACE_ID;
const accessToken = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
if (!spaceId || !accessToken) {
  console.error('Add CONTENTFUL_SPACE_ID and CONTENTFUL_MANAGEMENT_TOKEN to your .env file first (see .env.example).');
  process.exit(1);
}

const require = createRequire(import.meta.url);
const { runMigration } = require('contentful-migration');

console.log(`Running ${file} on space ${spaceId} (${process.env.CONTENTFUL_ENVIRONMENT || 'master'})…`);
await runMigration({
  filePath: join(dir, file),
  spaceId,
  accessToken,
  environmentId: process.env.CONTENTFUL_ENVIRONMENT || 'master',
  yes: false, // shows the planned changes and asks before applying
});
