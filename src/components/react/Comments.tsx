/**
 * OPTIONAL FEATURE: comments on a journal entry.
 * Talks to /api/comments (netlify/functions/comments*.mjs). If that isn't
 * available (local dev, or no admin password set) it quietly hides itself.
 * Turn off with features.comments = false in src/site.config.ts.
 */
import { useEffect, useState, type FormEvent } from 'react';
import CommentList, { type Comment } from './CommentList';

export default function Comments({ entry }: { entry: string }) {
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [admin, setAdmin] = useState(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'thanks' | 'busy' | 'error'>('idle');

  useEffect(() => {
    fetch(`/api/comments?entry=${encodeURIComponent(entry)}`)
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .then((d) => { if (d) { setComments(d.comments); setAdmin(d.admin); } })
      .catch(() => {});
  }, [entry]);

  if (!comments) return null;

  async function post(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus('saving');
    try {
      const res = await fetch('/api/comments/post', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ entry, ...data }),
      });
      if (res.status === 429) return setStatus('busy');
      if (!res.ok) throw new Error();
      const { comment } = await res.json();
      setComments((list) => [...(list ?? []), comment]);
      form.reset();
      setStatus('thanks');
    } catch {
      setStatus('error');
    }
  }

  return (
    <section className="comments" aria-labelledby="comments-h">
      <h2 id="comments-h">Comments</h2>
      {comments.length
        ? <CommentList comments={comments} admin={admin} onDeleted={(id) => setComments((list) => (list ?? []).filter((c) => c.id !== id))} />
        : <p className="muted">No comments yet. Say hello!</p>}

      <form className="comment-form" onSubmit={post}>
        <label>Your name<input name="name" required maxLength={60} autoComplete="given-name" /></label>
        <label>Your comment<textarea name="message" required maxLength={2000} rows={4} /></label>
        {/* Hidden from people; spam bots fill it in and get turned away. */}
        <label className="comment-form__trap" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
        <button className="btn btn--primary" disabled={status === 'saving'}>{status === 'saving' ? 'Posting…' : 'Post comment'}</button>
        <p className="comment-form__status" aria-live="polite">
          {status === 'thanks' && 'Thank you! Your comment is up.'}
          {status === 'busy' && 'That’s a lot of comments at once. Wait a minute, then try again.'}
          {status === 'error' && 'Your comment didn’t post. Check your connection and try again.'}
        </p>
      </form>
    </section>
  );
}
