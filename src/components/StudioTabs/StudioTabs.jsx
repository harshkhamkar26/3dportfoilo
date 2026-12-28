import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
} from '../../data/profile.js';
import { buildMailtoUrl } from '../../utils/device.js';
import { audioEngine } from '../../utils/audioEngine.js';

const LOOT_ITEMS = [
  { id: 'pres', badge: 'LEADERSHIP', title: 'Club President Crest', rarity: 'gold', stat: '2025–26', desc: 'President of the UAI Sports Club — led university sports-event planning, student teams, and operations.' },
  { id: 'foot', badge: 'ATHLETICS', title: 'Vice-Captain Armband', rarity: 'cobalt', stat: 'Football', desc: 'Vice-Captain of the Universal AI University Football Team competing in inter-college fixtures.' },
  { id: 'bball', badge: 'NATIONAL', title: 'Court Medal', rarity: 'red', stat: 'State + Nat.', desc: 'National- and state-level competitive basketball player bringing discipline and teamwork into engineering.' },
  { id: 'ops', badge: 'OPERATIONS', title: 'Ops Lead Pass', rarity: 'teal', stat: '2 Events', desc: 'Head of Operations for the SMART Project and Event Head for Rush4Rush inter-college tournament.' },
];

const CONTACT_STARTERS = [
  { label: 'Internship', subject: 'Internship Opportunity — Data / AI', msg: 'Hi Harsh, I came across your 3D portfolio and would love to discuss an AI/Data internship opportunity.' },
  { label: 'Research', subject: 'Research Collaboration — XAI / Agents', msg: 'Hi Harsh, I saw your XAI manuscripts under review and would love to connect on a research idea.' },
  { label: 'Coffee Chat', subject: 'Quick Hello from Your Portfolio', msg: 'Hey Harsh! Loved the interactive studio — would be great to connect and chat about what you are building.' },
];

export function CVTab() {
  const [tab, setTab] = useState('snapshot');
  const [copied, setCopied] = useState(false);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    audioEngine.playChime();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-hero-row">
        <img src={PROFILE.photoUrl} alt="Harsh Khamkar" className="tab-portrait" />
        <div className="dyn-stats-row" style={{ flex: 1, marginBottom: 0 }}>
          <div><strong>8.17</strong><small>CGPA</small></div>
          <div><strong>2</strong><small>Interns</small></div>
          <div><strong>2</strong><small>Papers</small></div>
          <div><strong>{PROJECTS.length}</strong><small>Repos</small></div>
        </div>
      </div>

      <div className="dyn-subtabs">
        {['snapshot', 'education', 'principles'].map((k) => (
          <button key={k} type="button" className={tab === k ? 'active' : ''} onClick={() => { setTab(k); audioEngine.playFlip(); }}>
            {k === 'snapshot' ? 'Snapshot' : k === 'education' ? 'Education' : 'Principles'}
          </button>
        ))}
      </div>

      {tab === 'snapshot' && (
        <p className="dyn-copy">{PROFILE.about}</p>
      )}
      {tab === 'education' && (
        <p className="dyn-copy">
          <strong>{PROFILE.education.degree}</strong><br />
          {PROFILE.education.institution} · {PROFILE.education.period}<br />
          {PROFILE.education.detail}
        </p>
      )}
      {tab === 'principles' && (
        <p className="dyn-copy">
          Reproducible experiments · Leakage-aware evaluation · Explainability first · Human approval for consequential actions · Honest implementation status.
        </p>
      )}

      <div className="dyn-actions">
        <a href={PROFILE.cvUrl} download="Harsh_Khamkar_CV.pdf" className="studio-cta">Download 1-Page CV ↓</a>
        <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="studio-cta ghost">GitHub ({PROJECTS.length}) ↗</a>
        <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="studio-cta ghost">LinkedIn ↗</a>
        <button type="button" className="studio-cta ghost" onClick={copyEmail}>
          {copied ? '✓ Copied!' : 'Copy Email'}
        </button>
      </div>
    </div>
  );
}

export function LootTab() {
  const [selected, setSelected] = useState(LOOT_ITEMS[0]);
  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-banner-wrap">
        <img src="./assets/images/loot_showcase.jpg" alt="Achievements & trophies showcase" className="tab-banner-img" />
        <span className="tab-banner-cap">UAI Sports Leadership · Athletics · Ops</span>
      </div>
      <div className="loot-grid">
        {LOOT_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`loot-slot rarity-${item.rarity} ${selected.id === item.id ? 'active' : ''}`}
            onClick={() => { setSelected(item); audioEngine.playChime(); }}
          >
            <small>{item.badge}</small>
            <strong>{item.title}</strong>
          </button>
        ))}
      </div>
      <div className="loot-detail">
        <span className={`loot-tag rarity-${selected.rarity}`}>{selected.stat}</span>
        <h4>{selected.title}</h4>
        <p>{selected.desc}</p>
      </div>
    </div>
  );
}

export function WebsitesTab({ onSelectProject, onPreviewOnLaptop, onOpenBifurcation }) {
  const webBuilds = PROJECTS.filter((p) => p.liveUrl || p.id === 'bistro-cafe');
  const [activeId, setActiveId] = useState(webBuilds[0].id);

  const pick = (proj) => {
    setActiveId(proj.id);
    audioEngine.playFlip();
    onPreviewOnLaptop?.(proj);
  };

  const activeProj = webBuilds.find((p) => p.id === activeId) || webBuilds[0];

  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-banner-wrap">
        <img src="./assets/images/business_analytics.jpg" alt="Ultrawide PC workspace preview" className="tab-banner-img" />
        <span className="tab-banner-cap">Live on 3D PC Monitor: {activeProj.title} · {webBuilds.filter((b) => b.liveUrl).length} Live Apps</span>
      </div>
      <p className="dyn-kicker">Click a build to cast it live onto the PC — or open full {PROJECTS.length}-repo bifurcation →</p>
      <div className="studio-pill-grid websites-grid">
        {webBuilds.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`studio-proj-pill ${activeId === p.id ? 'is-live' : ''}`}
            onClick={() => pick(p)}
          >
            <small>{p.liveUrl ? '● LIVE · ' : ''}{p.language}</small>
            <strong>{p.title}</strong>
          </button>
        ))}
      </div>
      <div className="dyn-preview-bar">
        <div className="dpb-meta">
          <strong>{activeProj.title}</strong>
          <small>{activeProj.subtitle}</small>
        </div>
        <div className="dpb-btns">
          {activeProj.liveUrl && (
            <a href={activeProj.liveUrl} target="_blank" rel="noopener noreferrer" className="studio-cta mini">
              Live ↗
            </a>
          )}
          <button type="button" className="studio-cta ghost mini" onClick={() => onSelectProject(activeProj)}>
            Details
          </button>
          <button type="button" className="studio-cta mini" style={{ background: '#66C4FF', color: '#040B1F' }} onClick={() => onOpenBifurcation?.()}>
            All {PROJECTS.length} →
          </button>
        </div>
      </div>
    </div>
  );
}

export function BusinessTab({ onRingBell }) {
  const [coIdx, setCoIdx] = useState(0);
  const [dings, setDings] = useState(0);
  const exp = EXPERIENCE[coIdx];

  const ring = () => {
    setDings((d) => d + 1);
    audioEngine.playBell();
    onRingBell?.();
  };

  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-banner-wrap">
        <img src="./assets/images/business_analytics.jpg" alt="Business analytics & KPI dashboards" className="tab-banner-img" />
        <span className="tab-banner-cap">SQL · Zoho Analytics · 11 Power BI Dashboards</span>
      </div>
      <div className="biz-head">
        <div className="dyn-subtabs" style={{ marginBottom: 0 }}>
          {EXPERIENCE.slice(0, 2).map((e, i) => (
            <button key={e.company} type="button" className={coIdx === i ? 'active' : ''} onClick={() => { setCoIdx(i); audioEngine.playFlip(); }}>
              {i === 0 ? 'Choice India' : 'One Globe'}
            </button>
          ))}
        </div>
        <button type="button" className="bell-btn" onClick={ring}>
          🔔 Ring Bell {dings > 0 ? `(${dings})` : ''}
        </button>
      </div>
      <div className="studio-item-row" style={{ marginTop: 8 }}>
        <strong>{exp.role} · {exp.period}</strong>
        <ul className="dyn-ul">
          {exp.highlights.map((h) => <li key={h}>{h}</li>)}
        </ul>
      </div>
    </div>
  );
}

export function ArticlesTab({ onSelectProject }) {
  const chapters = PROJECTS.filter((p) => p.category === 'Research & Papers');
  const [idx, setIdx] = useState(0);
  const [view, setView] = useState('overview');
  const ch = chapters[idx];

  const turn = (dir) => {
    setIdx((prev) => (prev + dir + chapters.length) % chapters.length);
    setView('overview');
    audioEngine.playFlip();
  };

  return (
    <div className="studio-bl-card wide dyn-card book-card">
      <div className="tab-banner-wrap">
        <img src="./assets/images/research_xai.jpg" alt="Explainable AI research visualization" className="tab-banner-img" />
        <span className="tab-banner-cap">Paper {idx + 1} / {chapters.length} · {ch.status}</span>
      </div>
      <div className="paper-picker">
        {chapters.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className={`paper-dot-btn ${i === idx ? 'active' : ''}`}
            onClick={() => { setIdx(i); setView('overview'); audioEngine.playFlip(); }}
          >
            {i + 1}. {p.title.split(' ')[0]}
          </button>
        ))}
      </div>
      <div className="book-top">
        <span className="book-ch">{ch.domain.toUpperCase()}</span>
        <span className="book-status">{ch.status}</span>
      </div>
      <h4 className="book-title">{ch.title}</h4>

      <div className="dyn-subtabs" style={{ marginBottom: 8 }}>
        {['overview', 'highlights', 'metrics'].map((v) => (
          <button key={v} type="button" className={view === v ? 'active' : ''} onClick={() => { setView(v); audioEngine.playFlip(); }}>
            {v === 'overview' ? 'Abstract' : v === 'highlights' ? 'Key Findings' : 'Specs'}
          </button>
        ))}
      </div>

      {view === 'overview' && <p className="dyn-copy">{ch.description}</p>}
      {view === 'highlights' && (
        <ul className="dyn-ul">
          {(ch.highlights || []).map((h) => <li key={h}>{h}</li>)}
        </ul>
      )}
      {view === 'metrics' && (
        <div className="paper-metrics-mini">
          {ch.metrics.map((m) => (
            <div key={m.label}><small>{m.label}</small><strong>{m.value}</strong></div>
          ))}
        </div>
      )}

      <div className="book-controls">
        <button type="button" className="studio-cta ghost mini" onClick={() => turn(-1)}>← Prev</button>
        <button type="button" className="studio-cta mini" onClick={() => onSelectProject(ch)}>Inspect ↗</button>
        <a href={ch.repoUrl} target="_blank" rel="noopener noreferrer" className="studio-cta ghost mini">GitHub ↗</a>
        <button type="button" className="studio-cta ghost mini" onClick={() => turn(1)}>Next →</button>
      </div>
    </div>
  );
}

export function AwardsTab() {
  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-banner-wrap">
        <img src="./assets/images/loot_showcase.jpg" alt="Verified awards & trophies" className="tab-banner-img" />
        <span className="tab-banner-cap">Verified Honors · Leadership · Certifications</span>
      </div>
      <p className="dyn-kicker">Verified Certifications &amp; Honors (no invented awards)</p>
      <div className="trophy-badges">
        {CERTIFICATIONS.map((c) => (
          <div key={c} className="trophy-chip">🏆 {c}</div>
        ))}
      </div>
      <div className="dyn-mini-note">
        Plus: {ACHIEVEMENTS.map((a) => a.title).join(' · ')}
      </div>
    </div>
  );
}

export function ContactTypewriterTab() {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');

  const type = (setter) => (e) => {
    setter(e.target.value);
    audioEngine.playTypeClick();
  };

  const applyStarter = (st) => {
    setSubject(st.subject);
    setMessage(st.msg);
    audioEngine.playTypeClick();
  };

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !message.trim()) {
      setNote('Fill name, subject, and message first.');
      return;
    }
    audioEngine.playBell();
    setNote('Opening your email app with this typed letter…');
    window.location.href = buildMailtoUrl({ to: PROFILE.email, name, email: '', subject, message });
  };

  return (
    <div className="studio-bl-card wide dyn-card contact-dark">
      <div className="starter-row">
        {CONTACT_STARTERS.map((s) => (
          <button key={s.label} type="button" className="starter-chip" onClick={() => applyStarter(s)}>
            + {s.label}
          </button>
        ))}
      </div>
      {/* Live paper readout matching the red typewriter right behind it! */}
      <div className="tw-paper-preview">
        <span className="tw-head">TO: HARSH KHAMKAR &lt;{PROFILE.email}&gt;</span>
        <p>{message ? message.slice(0, 120) : 'Start typing below — your words print right here…'}<span className="tw-caret">|</span></p>
      </div>
      <form className="contact-form" onSubmit={submit}>
        <div className="tw-row">
          <input type="text" required placeholder="Your name" value={name} onChange={type(setName)} />
          <input type="text" required placeholder="Subject" value={subject} onChange={type(setSubject)} />
        </div>
        <textarea rows={2} required placeholder="Your message…" value={message} onChange={type(setMessage)} />
        {note && <span className="form-note">{note}</span>}
        <div className="dyn-actions" style={{ marginTop: 4 }}>
          <button type="submit" className="studio-cta">Send via Email App ↗</button>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="studio-cta ghost">LinkedIn</a>
        </div>
      </form>
    </div>
  );
}

export function ResourcesTab({ onSelectProject }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const cats = [
    { key: 'All', label: `All (${PROJECTS.length})` },
    { key: 'AI & Agents', label: 'AI & Agents' },
    { key: 'Research & Papers', label: 'Research' },
    { key: 'Web & Full-Stack', label: 'Web' },
    { key: 'Sports Tech', label: 'Sports' },
    { key: 'Data & Practice', label: 'Practice' },
    { key: 'Links', label: 'Links' },
  ];

  const q = query.trim().toLowerCase();
  const items = PROJECTS.filter((p) => {
    const matchCat = filter === 'All' || p.category === filter;
    if (!matchCat) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q)
      || p.description.toLowerCase().includes(q)
      || (p.repoName || '').toLowerCase().includes(q)
      || (p.language || '').toLowerCase().includes(q)
      || p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  return (
    <div className="studio-bl-card wide dyn-card">
      <div className="tab-banner-wrap compact">
        <img src="./assets/images/research_xai.jpg" alt="Research & repositories archive" className="tab-banner-img" />
        <span className="tab-banner-cap">{PROJECTS.length} Public GitHub Repositories · Synced Dec 2026</span>
      </div>
      <div className="dyn-subtabs">
        {cats.map((c) => (
          <button key={c.key} type="button" className={filter === c.key ? 'active' : ''} onClick={() => { setFilter(c.key); audioEngine.playFlip(); }}>
            {c.label}
          </button>
        ))}
      </div>

      {filter === 'Links' ? (
        <div className="studio-pill-grid">
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.github} target="_blank" rel="noopener noreferrer"><small>GitHub · {PROJECTS.length} Repos</small><strong>harshkhamkar26 ↗</strong></a>
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer"><small>LinkedIn</small><strong>Harsh Khamkar ↗</strong></a>
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.instagram} target="_blank" rel="noopener noreferrer"><small>Instagram</small><strong>@harsh___khamkar ↗</strong></a>
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.fieldbook} target="_blank" rel="noopener noreferrer"><small>GitHub Pages</small><strong>Systems Fieldbook ↗</strong></a>
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.livePortfolio} target="_blank" rel="noopener noreferrer"><small>Live Site</small><strong>Portfolio Lab ↗</strong></a>
          <a className="studio-proj-pill" style={{ textDecoration: 'none' }} href={PROFILE.cvUrl} download="Harsh_Khamkar_CV.pdf"><small>PDF Resume</small><strong>1-Page CV ↓</strong></a>
        </div>
      ) : (
        <>
          <div className="repo-search-bar">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search repos, tech, Python, XAI, Next.js…"
              aria-label="Search GitHub repositories"
            />
            <span>{items.length}/{PROJECTS.length}</span>
          </div>
          <div className="shelf-scroll">
            {items.map((p) => (
              <button
                key={p.id}
                type="button"
                className="shelf-spine"
                style={{ borderLeftColor: p.accent }}
                onClick={() => { audioEngine.playFlip(); onSelectProject(p); }}
              >
                <div className="spine-top">
                  <strong>{p.title}</strong>
                  {p.liveUrl && <span className="spine-live">LIVE</span>}
                </div>
                <small>{p.language} · ★ {p.stars} · {p.updated.slice(0, 7)}</small>
              </button>
            ))}
            {items.length === 0 && (
              <p className="dyn-copy" style={{ gridColumn: '1 / -1', opacity: 0.7 }}>No repositories match &ldquo;{query}&rdquo;.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
