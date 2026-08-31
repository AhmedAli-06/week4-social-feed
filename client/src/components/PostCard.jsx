import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IconHeart, IconMessageCircle, IconTrash } from '@tabler/icons-react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/client.js';
import ConfirmModal from './ConfirmModal.jsx';

export default function PostCard({ post, onChange, onDeleted }) {
  const { user } = useAuth();
  const own = post.author._id === user?._id;
  const [expanded, setExpanded] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [likedState, setLikedState] = useState(() => post.likes.includes(user?._id));
  const [likeCount, setLikeCount] = useState(post.likes.length);

  const toggleLike = async () => {
    const next = !likedState;
    setLikedState(next);
    setLikeCount((n) => n + (next ? 1 : -1));
    try {
      const r = await api.post(`/posts/${post._id}/like`);
      setLikeCount(r.data.likes);
      setLikedState(r.data.liked);
    } catch {
      setLikedState(!next);
      setLikeCount((n) => n + (next ? -1 : 1));
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    try {
      const r = await api.post(`/posts/${post._id}/comment`, { text: text.trim() });
      onChange({ ...post, comments: r.data });
      setText('');
      setExpanded(true);
    } catch {
      
    } finally {
      setBusy(false);
    }
  };

  const removeComment = async (commentId) => {
    try {
      await api.delete(`/posts/${post._id}/comments/${commentId}`);
      onChange({ ...post, comments: post.comments.filter((c) => c._id !== commentId) });
    } catch {  }
  };

  const del = async () => {
    setBusy(true);
    try {
      await api.delete(`/posts/${post._id}`);
      onDeleted && onDeleted(post._id);
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  return (
    <article className="card post">
      <div className="post-head">
        <Link to={`/user/${post.author._id}`} className="avatar" style={{ textDecoration: 'none' }}>
          {(post.author.name || '?')[0]}
        </Link>
        <div>
          <Link to={`/user/${post.author._id}`} className="post-name" style={{ textDecoration: 'none' }}>{post.author.name}</Link>
          <div className="muted" style={{ fontSize: 13 }}>{new Date(post.createdAt).toLocaleString()}</div>
        </div>
        {own && (
          <button className="icon-btn" style={{ marginLeft: 'auto' }} onClick={() => setConfirmOpen(true)} aria-label="Delete post">
            <IconTrash size={16} />
          </button>
        )}
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-actions">
        <button className={`like-btn ${likedState ? 'liked' : ''}`} onClick={toggleLike} aria-pressed={likedState}>
          <IconHeart size={18} filled={likedState} /> {likeCount} {likeCount === 1 ? 'like' : 'likes'}
        </button>
        <button className="like-btn" onClick={() => setExpanded((x) => !x)} aria-expanded={expanded}>
          <IconMessageCircle size={18} /> {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
        </button>
      </div>

      {expanded && (
        <div className="comments">
          {post.comments.length === 0 && <p className="muted" style={{ fontSize: 14, margin: 0 }}>No comments yet.</p>}
          {post.comments.map((c) => (
            <div className="comment row" key={c._id} style={{ justifyContent: 'space-between' }}>
              <span>
                <Link to={`/user/${c.author?._id}`} style={{ textDecoration: 'none' }}><strong>{c.author?.name || 'Deleted user'}</strong></Link>{' '}
                {c.text}
              </span>
              {(c.author?._id === user?._id || own) && (
                <button className="icon-btn" style={{ padding: 4 }} onClick={() => removeComment(c._id)} aria-label="Delete comment">
                  <IconTrash size={13} />
                </button>
              )}
            </div>
          ))}
          <form className="row" onSubmit={addComment}>
            <input
              className="input"
              style={{ flex: 1, minWidth: 200 }}
              placeholder="Write a commentâ€¦"
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label="Write a comment"
            />
            <button className="btn btn-primary btn-sm" type="submit" disabled={busy || !text.trim()}>
              {busy ? 'â€¦' : 'Reply'}
            </button>
          </form>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Delete this post"
        body="The post and its comments will be gone for good."
        confirmLabel="Delete"
        danger
        busy={busy}
        onConfirm={del}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}
