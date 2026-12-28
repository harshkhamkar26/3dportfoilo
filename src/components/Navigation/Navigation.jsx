import React from 'react';

const NAV_ITEMS = [
  { frame: 0, label: 'Home' },
  { frame: 1, label: 'Why Me' },
  { frame: 4, label: 'Studio' },
  { frame: 5, label: 'CV' },
  { frame: 6, label: 'Projects' },
  { frame: 8, label: 'Tools' },
  { frame: 9, label: 'Contact' },
];

export function Navigation({ activeFrame, progress, fps, simpleView, onJump, onToggleSimple, onReplayIntro }) {
  let activeNav = 0;
  if (activeFrame >= 9) activeNav = 9;
  else if (activeFrame === 8) activeNav = 8;
  else if (activeFrame >= 6) activeNav = 6;
  else if (activeFrame === 5) activeNav = 5;
  else if (activeFrame >= 4) activeNav = 4;
  else if (activeFrame >= 1) activeNav = 1;

  return (
    <>
      <header className="topbar" role="banner">
        <button
          type="button"
          className="brand"
          onClick={() => (simpleView ? onToggleSimple(false) : onJump(0))}
          aria-label="Harsh Khamkar Rooftop Studio home"
        >
          HARSH<span className="brand-dot">.</span>
        </button>

        {!simpleView && (
          <nav className="nav-pill" aria-label="Portfolio sections">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.frame}
                type="button"
                className={`nav-btn ${activeNav === item.frame ? 'active' : ''}`}
                onClick={() => onJump(item.frame)}
              >
                {item.label}
              </button>
            ))}
          </nav>
        )}

        <div className="topbar-actions">
          {!simpleView && (
            <button
              type="button"
              className="action-pill ghost-pill"
              onClick={onReplayIntro}
              title="Replay particle opening"
            >
              ↻ Intro
            </button>
          )}
          <button
            type="button"
            className="action-pill"
            aria-pressed={simpleView}
            onClick={() => onToggleSimple(!simpleView)}
          >
            {simpleView ? '3D View' : 'Simple View'}
          </button>
        </div>
      </header>

      {!simpleView && (
        <aside className="progress-rail" aria-hidden="true">
          <span className="frame-code">F{String(activeFrame + 1).padStart(2, '0')} / 11</span>
          <div className="rail-track">
            <div className="rail-fill" style={{ height: `${(progress * 100).toFixed(1)}%` }} />
          </div>
          <span className="fps-badge">{fps > 0 ? `${fps} FPS` : '-- FPS'}</span>
        </aside>
      )}
    </>
  );
}
