import React, { useEffect, useRef } from 'react';

export function ProjectModal({ project, onClose, onStep }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (project && closeRef.current) closeRef.current.focus();
  }, [project]);

  useEffect(() => {
    if (!project) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onStep?.(1);
      else if (e.key === 'ArrowLeft') onStep?.(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose, onStep]);

  if (!project) return null;

  return (
    <div className="modal open" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-card">
        <button
          ref={closeRef}
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Return to studio"
        >
          ✕
        </button>
        <div className="modal-top">
          <span className="status-badge" style={{ background: project.accent }}>
            {project.status}
          </span>
          <span className="modal-domain">{project.category || project.domain}</span>
        </div>
        <h3 id="modal-title" className="modal-title">{project.title}</h3>
        <p className="modal-sub-line">
          <span>{project.language || 'Docs'}</span>
          {project.updated && <span>· Updated {project.updated}</span>}
          {typeof project.stars === 'number' && <span>· ★ {project.stars}</span>}
          {project.repoName && <span className="repo-mono">· {project.repoName}</span>}
        </p>
        <p className="modal-desc">{project.description}</p>
        {project.highlights?.length > 0 && (
          <ul className="modal-highlights">
            {project.highlights.map((h) => <li key={h}>{h}</li>)}
          </ul>
        )}
        <div className="modal-metrics">
          {project.metrics.map((m) => (
            <div key={m.label} className="metric-box">
              <small>{m.label}</small>
              <strong>{m.value}</strong>
            </div>
          ))}
        </div>
        <div className="chip-grid">
          {project.tags.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
        <div className="panel-actions modal-actions-row">
          <div className="modal-link-group">
            {project.liveUrl && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                Live Demo ↗
              </a>
            )}
            <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              GitHub Repo ↗
            </a>
          </div>
          {onStep && (
            <div className="modal-step-group">
              <button type="button" className="btn-ghost" onClick={() => onStep(-1)} aria-label="Previous repository">← Prev</button>
              <button type="button" className="btn-ghost" onClick={() => onStep(1)} aria-label="Next repository">Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
