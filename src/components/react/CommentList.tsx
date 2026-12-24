/** Shows comments, with a Delete button on each when an admin is signed in. */
import { useState, type ReactNode } from 'react';

export interface Comment { id: string; entry: string; name: string; message: string; at: string }

interface Props {
  comments: Comment[];
  admin: boolean;
  onDeleted: (id: string) => void;
  /** Extra line under the name, e.g. which journal entry it's on. */
  context?: (c: Comment) => ReactNode;
}

const when = (at: string) =>
  new Date(at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

export default function CommentList({ comments, admin, onDeleted, context }: Props) {
  const [asking, setAsking] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function remove(id: string) {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      onDeleted(id);
      setAsking('');
    } catch {
      setError(id);
    }
    setBusy(false);
  }

  return (
    <ul className="comment-list">
      {comments.map((c) => (
        <li key={c.id} className="comment">
          <p className="comment__head">
            <span className="comment__name">{c.name}</span>{' '}
            <time dateTime={c.at}>{when(c.at)}</time>
          </p>
          {context?.(c)}
          <p className="comment__text">{c.message}</p>
          {admin && (
            <p className="comment__tools">
              {asking === c.id ? (
                <>
                  <span>Delete for good?</span>
                  <button type="button" className="link-btn" disabled={busy} onClick={() => remove(c.id)}>Yes, delete</button>
                  <button type="button" className="link-btn" disabled={busy} onClick={() => setAsking('')}>Keep it</button>
                </>
              ) : (
                <button type="button" className="link-btn" aria-label={`Delete the comment from ${c.name}`} onClick={() => setAsking(c.id)}>Delete</button>
              )}
              {error === c.id && <span role="alert">That didn’t delete. Try again, or sign in again.</span>}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
