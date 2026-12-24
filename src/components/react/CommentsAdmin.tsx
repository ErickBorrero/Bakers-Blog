/** The /admin/ page: sign in, see every comment newest first, delete any of them. */
import { useEffect, useState, type FormEvent } from 'react';
import CommentList, { type Comment } from './CommentList';

/** Journal entries by Contentful id, so each comment can link to its page. */
type Entries = Record<string, { title: string; slug: string }>;

export default function CommentsAdmin({ entries }: { entries: Entries }) {
  const [view, setView] = useState<'loading' | 'sign-in' | 'list' | 'off'>('loading');
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      const res = await fetch('/api/comments');
      if (res.status === 401) return setView('sign-in');
      if (!res.ok) return setView('off');
      const data = await res.json();
      setComments(data.comments.reverse());
      setView('list');
    } catch {
      setView('off');
    }
  }
  useEffect(() => { load(); }, []);

  async function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    setError('');
    try {
      const res = await fetch('/api/comments/admin', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) return load();
      setError(
        res.status === 401 ? 'That password isn’t right.'
        : res.status === 429 ? 'Too many tries. Wait a minute, then try again.'
        : 'Something went wrong. Try again.',
      );
    } catch {
      setError('Couldn’t reach the site. Check your connection and try again.');
    }
  }

  async function signOut() {
    const res = await fetch('/api/comments/admin', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) { setComments([]); setView('sign-in'); }
  }

  if (view === 'loading') return <p className="muted">Loading…</p>;
  if (view === 'off') {
    return <p>Comments aren’t available. If this is the live site, check that COMMENTS_ADMIN_PASSWORD is set in Netlify (at least 12 characters), then deploy again.</p>;
  }
  if (view === 'sign-in') {
    return (
      <form className="comment-form" onSubmit={signIn}>
        <label>Admin password<input name="password" type="password" required autoComplete="current-password" /></label>
        <button className="btn btn--primary">Sign in</button>
        <p className="comment-form__status" aria-live="polite">{error}</p>
      </form>
    );
  }
  return (
    <>
      <p className="muted">
        You’re signed in on this device. Delete comments here or on the journal pages.{' '}
        <button type="button" className="link-btn" onClick={signOut}>Sign out</button>
      </p>
      {comments.length ? (
        <CommentList
          comments={comments}
          admin
          onDeleted={(id) => setComments((list) => list.filter((c) => c.id !== id))}
          context={(c) => (
            <p className="comment__on">
              {entries[c.entry]
                ? <>On <a href={`/journal/${entries[c.entry].slug}/`}>{entries[c.entry].title}</a></>
                : 'On an entry that isn’t on the site'}
            </p>
          )}
        />
      ) : <p>No comments yet.</p>}
    </>
  );
}
