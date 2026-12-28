import React, { useState } from 'react';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EXPERIENCE,
  PROFILE,
  PROJECTS,
  TOOLBOX_GROUPS,
} from '../../data/profile.js';
import { ContactForm } from '../Contact/ContactForm.jsx';

const SV_CATS = ['All', 'AI & Agents', 'Research & Papers', 'Web & Full-Stack', 'Sports Tech', 'Data & Practice'];

export function SimpleView({ onClose }) {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const ql = q.trim().toLowerCase();
  const visibleProjects = PROJECTS.filter((p) => {
    if (cat !== 'All' && p.category !== cat) return false;
    if (!ql) return true;
    return (
      p.title.toLowerCase().includes(ql)
      || p.description.toLowerCase().includes(ql)
      || (p.language || '').toLowerCase().includes(ql)
      || p.tags.some((t) => t.toLowerCase().includes(ql))
    );
  });

  return (
    <article className="simple-view open" aria-label="Accessible Simple View portfolio">
      <div className="simple-inner">
        {/* 1. Introduction */}
        <header className="simple-header">
          <div>
            <p className="eyebrow">SIMPLE VIEW · RECRUITER-READY SUMMARY</p>
            <h1>{PROFILE.name}</h1>
            <p className="simple-role">{PROFILE.identity}</p>
            <p className="simple-city">{PROFILE.city}</p>
          </div>
          <img src={PROFILE.photoUrl} alt="Portrait of Harsh Khamkar" className="simple-photo" />
        </header>

        <div className="panel-actions">
          <a href={PROFILE.cvUrl} download="Harsh_Khamkar_CV.pdf" className="btn-primary">
            Download 1-Page CV (PDF)
          </a>
          <a href={`mailto:${PROFILE.email}`} className="btn-ghost">{PROFILE.email}</a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="btn-ghost">LinkedIn ↗</a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="btn-ghost">GitHub ({PROJECTS.length} Repos) ↗</a>
          <a href={PROFILE.instagram} target="_blank" rel="noopener noreferrer" className="btn-ghost">Instagram ↗</a>
          <a href={PROFILE.fieldbook} target="_blank" rel="noopener noreferrer" className="btn-ghost">Fieldbook ↗</a>
        </div>

        {/* 2. About */}
        <section className="sv-section">
          <h2>About</h2>
          <p className="simple-lead">{PROFILE.about}</p>
          <p className="simple-lead" style={{ marginTop: 10 }}><strong>Current Goal:</strong> {PROFILE.aspirations}</p>
        </section>

        {/* 3. Skills */}
        <section className="sv-section">
          <h2>Technical Skills</h2>
          <div className="sv-grid">
            {TOOLBOX_GROUPS.map((g) => (
              <div key={g.title} className="sv-card">
                <h3 style={{ color: g.accent }}>{g.title}</h3>
                <div className="chip-grid" style={{ marginTop: 8, marginBottom: 0 }}>
                  {g.items.map((it) => <span key={it} className="chip">{it}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Experience */}
        <section className="sv-section">
          <h2>Experience</h2>
          {EXPERIENCE.map((e) => (
            <div key={e.company} className="sv-exp-item">
              <div className="sv-exp-top">
                <strong>{e.role} — {e.company}</strong>
                <span>{e.period} · {e.location}</span>
              </div>
              <ul>
                {e.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </div>
          ))}
        </section>

        {/* 5. Projects (All 19 GitHub Repositories with Filter & Search) */}
        <section className="sv-section">
          <h2>Projects, Research Papers &amp; GitHub ({PROJECTS.length} Repos)</h2>
          <div className="sv-filter-bar">
            <div className="sv-cat-pills">
              {SV_CATS.map((c) => (
                <button key={c} type="button" className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>
                  {c}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="sv-search"
              placeholder={`Search ${PROJECTS.length} repos…`}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search repositories"
            />
          </div>
          <p className="sv-count">Showing {visibleProjects.length} of {PROJECTS.length} verified public repositories from github.com/harshkhamkar26</p>
          <div className="sv-grid">
            {visibleProjects.map((p) => (
              <div key={p.id} className="sv-card">
                <div className="sv-card-top">
                  <span className="status-badge" style={{ background: p.accent }}>
                    {p.status}
                  </span>
                  <small className="sv-meta">{p.language} · ★ {p.stars}</small>
                </div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="chip-grid" style={{ marginBottom: 10 }}>
                  {p.tags.map((t) => <span key={t} className="chip">{t}</span>)}
                </div>
                <div>
                  {p.liveUrl && (
                    <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>
                  )}
                  <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 6. Education */}
        <section className="sv-section">
          <h2>Education</h2>
          <div className="sv-card">
            <h3>{PROFILE.education.degree}</h3>
            <p><strong>{PROFILE.education.institution}</strong> · {PROFILE.education.period} · CGPA: {PROFILE.education.cgpa}</p>
            <p>{PROFILE.education.detail}</p>
          </div>
        </section>

        {/* 7. Research Interests */}
        <section className="sv-section">
          <h2>Research Interests</h2>
          <div className="chip-grid">
            {PROFILE.researchInterests.map((r) => <span key={r} className="chip">{r}</span>)}
          </div>
        </section>

        {/* 8. Achievements & Certifications */}
        <section className="sv-section">
          <h2>Achievements &amp; Certifications</h2>
          <div className="sv-grid">
            {ACHIEVEMENTS.map((a) => (
              <div key={a.title} className="sv-card">
                <h3>{a.title}</h3>
                <p style={{ marginBottom: 0 }}>{a.detail}</p>
              </div>
            ))}
          </div>
          <div className="chip-grid" style={{ marginTop: 14 }}>
            {CERTIFICATIONS.map((c) => <span key={c} className="chip">{c}</span>)}
          </div>
        </section>

        {/* 9 & 10. Resume Download & Contact */}
        <section className="sv-section">
          <h2>Contact &amp; Resume</h2>
          <p className="simple-lead" style={{ marginBottom: 14 }}>
            Submitting opens your default email app with a pre-filled draft to <strong>{PROFILE.email}</strong>.
          </p>
          <ContactForm light />
        </section>

        <footer className="sv-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            ← Return to 3D Rooftop Studio
          </button>
        </footer>
      </div>
    </article>
  );
}
