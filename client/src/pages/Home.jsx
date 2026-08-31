import { useEffect, useState } from 'react';
import { IconSend } from '@tabler/icons-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PostCard from '../components/PostCard.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

function PostSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <div className="row">
        <div className="sk sk-avatar" />
        <div className="sk sk-line" style={{ width: 140, margin: 0 }} />
      </div>
      <div className="sk sk-line" />
      <div className="sk sk-line" style={{ width: '70%' }} />
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [posts, setPosts] = useState(null);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  usePageTitle('Feed');

  const load = () => {
    setPosts(null);
    api.get('/posts').then((r) => setPosts(r.data)).catch(() => setError('Could not load feed.'));
  };
  useEffect(load, []);

  const updatePost = (next) => {
    setPosts((list) => list.map((p) => (p._id === next._id ? next : p)));
  };

  const post = async (e) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const r = await api.post('/posts', { content: text.trim() });
      setPosts((list) => [r.data, ...list]);
      setText('');
    } catch {
      setError('Post failed. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="feed-col">
      <div className="page-head"><h1>Feed</h1></div>
      {error && <p className="error">{error}</p>}
      <form className="card stack" style={{ marginBottom: 20 }} onSubmit={post}>
        <label htmlFor="composer" className="skip">Write a post</label>
        <textarea
          id="composer"
          className="input"
          rows="3"
          maxLength="1000"
          placeholder={`What's on your mind, ${user?.name?.split(' ')[0] || 'there'}?`}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="muted" style={{ fontSize: 13 }}>{text.length}/1000</span>
          <button className="btn btn-primary" type="submit" disabled={!text.trim() || busy}>
            {busy ? 'Postingâ€¦' : <>Post <IconSend size={16} /></>}
          </button>
        </div>
      </form>
      {!posts && !error && (
        <div className="stack">
          <PostSkeleton /><PostSkeleton /><PostSkeleton />
        </div>
      )}
      {posts && posts.length === 0 && <p className="state">No posts yet. Be the first.</p>}
      {posts && posts.length > 0 && (
        <div className="stack">
          {posts.map((p) => (
            <PostCard
              key={p._id}
              post={p}
              onChange={updatePost}
              onDeleted={(id) => setPosts((list) => list.filter((x) => x._id !== id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
