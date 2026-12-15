import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import { COMMUNITY_CATEGORIES } from '../data/demo.js';

export default function Community() {
  const { posts } = useApp();
  const [filter, setFilter] = useState('All');

  const visible = useMemo(
    () => posts.filter((p) => p.status === 'published' && (filter === 'All' || p.cat === filter)),
    [posts, filter]
  );

  return (
    <section id="page-community" className="page active">
      <div className="container-narrow">
        <div className="section-label">Riders Community</div>
        <div className="community-head">
          <h1 className="display page-title">Community</h1>
          <span className="sample-tag">Sample posts</span>
        </div>

        <div className="scrollx pill-row" role="group" aria-label="Post categories">
          {COMMUNITY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={'pill' + (filter === cat ? ' active' : '')}
              aria-pressed={filter === cat}
              onClick={() => setFilter(cat)}
            >
              {cat === 'All' ? 'All Posts' : cat + 's'}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="card empty-state">
            <h3>No posts in this category yet.</h3>
          </div>
        ) : (
          <div className="community-grid">
            {visible.map((post) => (
              <article key={post.id} className="card community-card">
                <span className="pill community-pill">{post.cat}</span>
                <h4>{post.title}</h4>
                <p className="community-body">{post.body}</p>
                <div className="community-meta">
                  <span>
                    {post.author} · {post.time}
                  </span>
                  <span>❤️ {post.likes}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
