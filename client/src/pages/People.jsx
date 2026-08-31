import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IconUserPlus, IconUserCheck, IconSearch } from '@tabler/icons-react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

export default function People() {
  usePageTitle('People');
  const { user: me } = useAuth();
  const [people, setPeople] = useState(null);
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/users', { params: q ? { q } : {} })
      .then((r) => active && setPeople(r.data))
      .catch(() => active && setError('Could not load people.'));
    return () => { active = false; };
  }, [q]);

  const toggleFollow = async (id) => {
    try {
      const r = await api.post(`/users/${id}/follow`);
      setPeople((list) => list.map((u) => (
        u._id === id ? { ...u, isFollowing: r.data.isFollowing, followers: u.followers + (r.data.isFollowing ? 1 : -1) } : u
      )));
    } catch {  }
  };

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>People</h1>
          <p className="muted">Find people to follow.</p>
        </div>
        <div className="field" style={{ minWidth: 240 }}>
          <label htmlFor="pq" className="skip">Search people</label>
          <div style={{ position: 'relative' }}>
            <IconSearch size={18} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--muted)' }} />
            <input id="pq" className="input" style={{ paddingLeft: 38, width: '100%' }} placeholder="Search by name or bio" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!people && !error && <p className="muted">Loadingâ€¦</p>}
      {people && people.length === 0 && <p className="state">Nobody matches â€œ{q}â€.</p>}
      {people && people.length > 0 && (
        <div className="stack">
          {people.map((u) => {
            const self = u._id === me?._id;
            return (
              <div className="card row" key={u._id} style={{ justifyContent: 'space-between' }}>
                <div className="row">
                  <Link to={`/user/${u._id}`} className="avatar" style={{ textDecoration: 'none' }}>{(u.name || '?')[0]}</Link>
                  <div>
                    <Link to={`/user/${u._id}`} style={{ fontWeight: 700, textDecoration: 'none' }}>{u.name}</Link>
                    <div className="muted" style={{ fontSize: 14 }}>{u.bio || 'No bio yet.'} Â· {u.followers} follower{u.followers === 1 ? '' : 's'}</div>
                  </div>
                </div>
                {!self && (
                  <button
                    className={`btn btn-sm ${u.isFollowing ? '' : 'btn-primary'}`}
                    onClick={() => toggleFollow(u._id)}
                  >
                    {u.isFollowing ? <><IconUserCheck size={16} /> Following</> : <><IconUserPlus size={16} /> Follow</>}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}