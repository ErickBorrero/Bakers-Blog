/**
 * Shared by the three comment functions in netlify/functions/comments*.mjs.
 *
 * Each comment is its own item in Netlify Blobs, so two people commenting at
 * the same moment can't overwrite each other:
 *   <journal entry id>/<time>-<random>  ->  { name, message, at }
 *
 * Comments are filed under the entry's Contentful id, not its web address, so
 * they stay put if the title or address changes.
 */
import { getStore } from '@netlify/blobs';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const NAME_MAX = 60;
export const MESSAGE_MAX = 2000;
const PASSWORD_MIN = 12;
const COOKIE = 'comments_admin';
const SESSION_DAYS = 90;

const ENTRY = /^[A-Za-z0-9_-]{1,64}$/;
const COMMENT = /^[A-Za-z0-9_-]{1,64}\/\d{13}-[a-f0-9]{16}$/;

export const validEntry = (v) => typeof v === 'string' && ENTRY.test(v);
export const validComment = (v) => typeof v === 'string' && COMMENT.test(v);

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });

export async function readJson(req) {
  // Requiring JSON also stops other websites from posting here with a plain form.
  if (!req.headers.get('content-type')?.includes('application/json')) return null;
  try {
    const body = await req.json();
    return body && typeof body === 'object' ? body : null;
  } catch {
    return null;
  }
}

/* ---------- Storage ---------- */

// "strong" = a new comment shows, and a deleted one is gone, straight away.
const store = () => getStore({ name: 'comments', consistency: 'strong' });

/** Oldest first. Without an entry id, returns every comment on the site. */
export async function listComments(entry) {
  const s = store();
  const { blobs } = await s.list(entry ? { prefix: `${entry}/` } : {});
  const keys = blobs.map((b) => b.key).filter(validComment);
  const found = await Promise.all(
    keys.map(async (id) => {
      const c = await s.get(id, { type: 'json' });
      return c && { id, entry: id.split('/')[0], name: c.name, message: c.message, at: c.at };
    }),
  );
  return found.filter(Boolean).sort((a, b) => a.at.localeCompare(b.at));
}

export async function addComment(entry, { name, message }) {
  const now = new Date();
  const id = `${entry}/${now.getTime()}-${randomBytes(8).toString('hex')}`;
  const comment = { name, message, at: now.toISOString() };
  await store().setJSON(id, comment);
  return { id, entry, ...comment };
}

export const deleteComment = (id) => store().delete(id);

/* ---------- Admin ---------- */

/** The admin password, or null if it isn't set (or is too short to be safe). */
function password() {
  const p = process.env.COMMENTS_ADMIN_PASSWORD ?? '';
  return p.length >= PASSWORD_MIN ? p : null;
}

/** Comments stay off until there's a password, so nothing can be posted that nobody can delete. */
export const commentsReady = () => password() !== null;

const sha = (v) => createHash('sha256').update(v).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const sign = (expires) => createHmac('sha256', password()).update(`${COOKIE}:${expires}`).digest('hex');

export const passwordMatches = (attempt) =>
  commentsReady() && typeof attempt === 'string' && same(attempt, password());

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/api/comments; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Strict`;

/** Keeps this browser signed in. Changing the password signs everyone out. */
export function signInCookie() {
  const seconds = SESSION_DAYS * 24 * 60 * 60;
  const expires = Date.now() + seconds * 1000;
  return cookie(`${expires}.${sign(expires)}`, seconds);
}
export const signOutCookie = () => cookie('', 0);

export function isAdmin(req) {
  if (!commentsReady()) return false;
  const value = (req.headers.get('cookie') ?? '')
    .split(/;\s*/)
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1);
  const [expires, signature] = (value ?? '').split('.');
  if (!/^\d+$/.test(expires) || !signature) return false;
  return Number(expires) > Date.now() && same(signature, sign(expires));
}
