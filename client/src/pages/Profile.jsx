import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { IconUserPlus, IconUserCheck, IconEdit, IconX } from '@tabler/icons-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import PostCard from '../components/PostCard.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function Profile() {
  const { id } = useParams();
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState(null);
  const [following, setFollowing] = useState(false);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '' });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  usePageTitle(profile ? profile.name : 'Profile');

  useEffect(() => {
    setProfile(null); setPosts(null); setEditing(false); setSaved(false);
    api.get(`/users/${id}`)
      .then((r) => {
        setProfile(r.data.user);
        setFollowing((r.data.user.followers || []).some((f) => f === user?._id));
        setForm({ name: r.data.user.name || '', bio: r.data.user.bio || '' });
      })
      .catch(() => setError('User not found.'));
    api.get('/posts', { params: { author: id } }).then((r) => setPosts(r.data)).catch(() => setError('Could not load posts.'));
  }, [id, user]);

  const toggleFollow = async () => {
    const r = await api.post(`/users/${id}/follow`);
    setFollowing(r.data.isFollowing);
    setProfile((p) => ({
      ...p,
      followers: nextFollowers(p.followers, r.data.isFollowing),
    }));
  };

  const nextFollowers = (followers, isFollowing) => {
    const list = Array.isArray(followers) ? followers : [];
    return isFollowing ? [...list, user._id] : list.filter((f) => f !== user._id);
  };

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api.put('/users/me', form);
      setProfile(r.data.user);
      if (user && user._id === id) setUser(r.data.user);
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      setError('Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  if (error) return <div className="wrap page"><p className="error">{error}</p><Link to="/" className="btn">Back</Link></div>;
  if (!profile || !posts) return <div className="wrap page"><p className="muted">Loading…</p></div>;

  const isSelf = id === user?._id;
  const followerCount = Array.isArray(profile.followers) ? profile.followers.length : profile.followers || 0;
  const followingCount = Array.isArray(profile.following) ? profile.following.length : profile.following || 0;
  const updatePost = (next) => setPosts((list) => list.map((p) => (p._id === next._id ? next : p)));

  return (
    <div className="wrap page">
      <div className="card" style={{ marginBottom: 20 }}>
        {editing ? (
          <form className="stack" onSubmit={saveProfile}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h3 style={{ margin: 0 }}>Edit profile</h3>
              <button className="icon-btn" type="button" onClick={() => setEditing(false)} aria-label="Cancel editing"><IconX size={16} /></button>
            </div>
            <div className="field">
              <label htmlFor="pname">Name</label>
              <input id="pname" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label htmlFor="pbio">Bio</label>
              <textarea id="pbio" className="input" rows="2" maxLength="200" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </div>
            <div className="row">
              <button className="btn btn-primary btn-sm" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save profile'}</button>
            </div>
          </form>
        ) : (
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <div className="row">
              <span className="avatar" style={{ width: 56, height: 56, fontSize: 22 }}>{(profile.name || '?')[0]}</span>
              <div>
                <h1 style={{ margin: 0 }}>{profile.name}</h1>
                <p className="muted" style={{ margin: 0 }}>{profile.bio || 'No bio yet.'}</p>
              </div>
            </div>
            {isSelf ? (
              <button className="btn" onClick={() => setEditing(true)}>
                <IconEdit size={16} /> Edit profile
              </button>
            ) : (
              <button className={`btn ${following ? '' : 'btn-primary'}`} onClick={toggleFollow}>
                {following ? <><IconUserCheck size={16} /> Following</> : <><IconUserPlus size={16} /> Follow</>}
              </button>
            )}
          </div>
        )}
        {saved && <p className="success" style={{ marginTop: 12, marginBottom: 0 }}>Profile updated.</p>}
        <p className="muted" style={{ marginTop: 10, marginBottom: 0 }}>
          {followerCount} follower{followerCount === 1 ? '' : 's'} · {followingCount} following
        </p>
      </div>
      <h3>Posts</h3>
      {posts.length === 0 && <p className="state">No posts yet.</p>}
      <div className="stack">
        {posts.map((p) => (
          <PostCard key={p._id} post={p} onChange={updatePost} onDeleted={(pid) => setPosts((list) => list.filter((x) => x._id !== pid))} />
        ))}
      </div>
    </div>
  );
}
