import React, { useEffect, useMemo, useState } from 'react';
import { PROFILE, PROJECTS } from '../../data/profile.js';
import { audioEngine } from '../../utils/audioEngine.js';

const BIFURCATION_BUCKETS = [
  { key: 'AI & Agents', label: 'AI & Agents', color: '#2D6A4F', desc: 'Deployed PWAs, agents & synthetic AML prototypes' },
  { key: 'Research & Papers', label: 'Research & Papers', color: '#B45309', desc: 'XAI manuscripts, SOC design, IPL & deepfake studies' },
  { key: 'Web & Full-Stack', label: 'Web & Full-Stack', color: '#334155', desc: 'Full-stack apps, portfolio lab & GitHub fieldbook' },
  { key: 'Sports Tech', label: 'Sports Tech', color: '#0A66C2', desc: 'UAI Sports Club HQ, Next.js voting & leaderboards' },
  { key: 'Data & Practice', label: 'Data & Practice', color: '#4F46E5', desc: 'BI/SQL workspace, DSA solutions & lab notes' },
];

export function ProjectBifurcation({ open, onClose, onSelectProject, onCastToPC }) {
  const [bucket, setBucket] = useState('All');
  const [liveOnly, setLiveOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const counts = useMemo(() => {
    const map = {};
    BIFURCATION_BUCKETS.forEach((b) => { map[b.key] = 0; });
    PROJECTS.forEach((p) => { map[p.category] = (map[p.category] || 0) + 1; });
    return map;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = PROJECTS.filter((p) => {
      if (bucket !== 'All' && p.category !== bucket) return false;
      if (liveOnly && !p.liveUrl) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q)
        || p.description.toLowerCase().includes(q)
        || (p.repoName || '').toLowerCase().includes(q)
        || (p.language || '').toLowerCase().includes(q)
        || p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'stars') return (b.stars || 0) - (a.stars || 0);
      if (sortBy === 'name') return a.title.localeCompare(b.title);
      return (b.updated || '').localeCompare(a.updated || '');
    });
  }, [bucket, liveOnly, query, sortBy]);

  if (!open) return null;

  const liveCount = PROJECTS.filter((p) => p.liveUrl).length;

  return (
    <div className="bifurcation-overlay" role="dialog" aria-modal="true" aria-labelledby="bif-title">
      <div className="bif-backdrop" onClick={onClose} />
      <div className="bif-panel">
        <header className="bif-head">
          <div>
            <span className="bif-eyebrow">PC WORKSTATION · PROJECT BIFURCATION</span>
            <h2 id="bif-title">All {PROJECTS.length} GitHub Repositories</h2>
            <p className="bif-sub">
              {liveCount} live deployments · 2 papers under review · synced from{' '}
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer">github.com/harshkhamkar26 ↗</a>
            </p>
          </div>
          <button type="button" className="bif-close" onClick={onClose} aria-label="Close project bifurcation">✕</button>
        </header>

        {/* Visual proportional bifurcation bar */}
        <div className="bif-bar" role="group" aria-label="Project distribution by category">
          {BIFURCATION_BUCKETS.map((b) => {
            const c = counts[b.key] || 0;
            return (
              <button
                key={b.key}
                type="button"
                className={`bif-seg ${bucket === b.key ? 'active' : ''}`}
                style={{ flex: c, background: b.color }}
                title={`${b.label}: ${c} repos — ${b.desc}`}
                onClick={() => { setBucket(bucket === b.key ? 'All' : b.key); audioEngine.playFlip(); }}
              >
                <span>{c}</span>
              </button>
            );
          })}
        </div>

        {/* Category bifurcation selector cards */}
        <div className="bif-buckets">
          <button
            type="button"
            className={`bif-bucket ${bucket === 'All' ? 'active' : ''}`}
            onClick={() => { setBucket('All'); audioEngine.playFlip(); }}
          >
            <div className="bb-top"><strong>All Repos</strong><span>{PROJECTS.length}</span></div>
            <small>Complete verified GitHub index</small>
          </button>
          {BIFURCATION_BUCKETS.map((b) => (
            <button
              key={b.key}
              type="button"
              className={`bif-bucket ${bucket === b.key ? 'active' : ''}`}
              style={{ borderTopColor: b.color }}
              onClick={() => { setBucket(b.key); audioEngine.playFlip(); }}
            >
              <div className="bb-top"><strong>{b.label}</strong><span>{counts[b.key] || 0}</span></div>
              <small>{b.desc}</small>
            </button>
          ))}
        </div>

        {/* Search, Live toggle & Sort toolbar */}
        <div className="bif-toolbar">
          <input
            type="search"
            className="bif-search"
            placeholder="Filter by name, Python, Next.js, SHAP, SQL…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Filter projects"
          />
          <button
            type="button"
            className={`bif-chip-toggle ${liveOnly ? 'active' : ''}`}
            onClick={() => { setLiveOnly((v) => !v); audioEngine.playChime(); }}
          >
            ● Live Only ({liveCount})
          </button>
          <select
            className="bif-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort repositories"
          >
            <option value="updated">Sort: Recently Updated</option>
            <option value="stars">Sort: Stars</option>
            <option value="name">Sort: A → Z</option>
          </select>
          <span className="bif-count">{filtered.length}/{PROJECTS.length}</span>
        </div>

        {/* Bifurcated Repository Grid */}
        <div className="bif-grid">
          {filtered.map((p) => (
            <article key={p.id} className="bif-card" style={{ borderLeftColor: p.accent }}>
              <div className="bc-top">
                <span className="bc-status" style={{ background: p.accent }}>{p.status}</span>
                <span className="bc-meta">{p.language} · ★ {p.stars}</span>
              </div>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <div className="bc-tags">
                {p.tags.slice(0, 4).map((t) => <span key={t}>{t}</span>)}
              </div>
              <div className="bc-actions">
                <button
                  type="button"
                  className="bc-btn primary"
                  onClick={() => { audioEngine.playFlip(); onSelectProject(p); }}
                >
                  Inspect ↗
                </button>
                <button
                  type="button"
                  className="bc-btn"
                  onClick={() => { audioEngine.playChime(); onCastToPC?.(p); onClose(); }}
                >
                  Cast to PC
                </button>
                {p.liveUrl && (
                  <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="bc-btn link">
                    Live ↗
                  </a>
                )}
                <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" className="bc-btn link">
                  GitHub ↗
                </a>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <p className="bif-empty">No repositories match this filter. Try clearing search or toggling Live Only.</p>
          )}
        </div>
      </div>
    </div>
  );
}
