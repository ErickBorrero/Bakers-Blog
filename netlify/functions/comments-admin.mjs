/**
 * OPTIONAL FEATURE: journal comments, admin sign-in.
 *
 * POST   /api/comments/admin { password } -> signs this browser in for 90 days
 * DELETE /api/comments/admin              -> signs it out
 *
 * The password is the COMMENTS_ADMIN_PASSWORD environment variable in Netlify
 * (at least 12 characters). It's never in the code.
 */
import {
  commentsReady, json, passwordMatches, readJson, signInCookie, signOutCookie,
} from '../lib/comments.mjs';

export default async (req) => {
  if (!commentsReady()) return json({ error: 'Comments are not set up' }, 503);
  if (req.method === 'DELETE') return json({ ok: true }, 200, { 'set-cookie': signOutCookie() });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const body = await readJson(req);
  if (!passwordMatches(body?.password)) return json({ error: 'Wrong password' }, 401);
  return json({ ok: true }, 200, { 'set-cookie': signInCookie() });
};

export const config = {
  path: '/api/comments/admin',
  // Slows down anyone trying to guess the password.
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
