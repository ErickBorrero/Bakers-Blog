/**
 * OPTIONAL FEATURE: journal comments, posting. Open to everyone, shown right away.
 *
 * POST /api/comments/post { entry, name, message } -> { comment }
 */
import {
  addComment, commentsReady, json, MESSAGE_MAX, NAME_MAX, readJson, validEntry,
} from '../lib/comments.mjs';

const text = (v) => (typeof v === 'string' ? v.trim() : '');

export default async (req) => {
  if (!commentsReady()) return json({ error: 'Comments are not set up' }, 503);
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const body = await readJson(req);
  if (!body) return json({ error: 'Send JSON' }, 400);
  if (!validEntry(body.entry)) return json({ error: 'Unknown entry' }, 400);

  // "website" is a field people can't see. Only spam bots fill it in.
  if (text(body.website)) return json({ error: 'That looked like spam' }, 400);

  const name = text(body.name).replace(/\s+/g, ' ');
  const message = text(body.message).replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n');
  if (!name || name.length > NAME_MAX) return json({ error: `Add a name, up to ${NAME_MAX} characters` }, 400);
  if (!message || message.length > MESSAGE_MAX) return json({ error: `Add a comment, up to ${MESSAGE_MAX} characters` }, 400);

  return json({ comment: await addComment(body.entry, { name, message }) }, 201);
};

export const config = {
  path: '/api/comments/post',
  // Up to 5 comments a minute from one connection.
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
