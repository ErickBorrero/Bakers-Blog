/**
 * OPTIONAL FEATURE: journal comments, reading and deleting.
 *
 * GET    /api/comments?entry=<entry id>   -> { admin, comments }
 * GET    /api/comments                    -> every comment (admin only)
 * DELETE /api/comments?id=<comment id>    -> { ok } (admin only)
 *
 * Posting is in comments-post.mjs and signing in is in comments-admin.mjs.
 * They have their own addresses because Netlify limits repeat requests per address.
 */
import {
  commentsReady, deleteComment, isAdmin, json, listComments, validComment, validEntry,
} from '../lib/comments.mjs';

export default async (req) => {
  if (!commentsReady()) return json({ error: 'Comments are not set up' }, 503);
  const params = new URL(req.url).searchParams;
  const admin = isAdmin(req);

  if (req.method === 'GET') {
    const entry = params.get('entry');
    if (entry === null && !admin) return json({ error: 'Sign in first' }, 401);
    if (entry !== null && !validEntry(entry)) return json({ error: 'Unknown entry' }, 400);
    return json({ admin, comments: await listComments(entry) });
  }

  if (req.method === 'DELETE') {
    if (!admin) return json({ error: 'Sign in first' }, 401);
    const id = params.get('id');
    if (!validComment(id)) return json({ error: 'Unknown comment' }, 400);
    await deleteComment(id);
    return json({ ok: true });
  }

  return json({ error: 'Method not allowed' }, 405);
};

export const config = { path: '/api/comments' };
