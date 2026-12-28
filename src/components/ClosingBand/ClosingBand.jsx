import React, { useState } from 'react';
import { PROFILE, PROJECTS } from '../../data/profile.js';
import { audioEngine } from '../../utils/audioEngine.js';

const MARQUEE_ITEMS = [
  'Data Science', 'SQL', 'Power BI', 'Explainable AI', 'Optuna', 'SHAP',
  'Agentic Systems', 'Python', 'FastAPI', 'React', 'Research', 'Sports Analytics',
];

export function ClosingBand({ onReplay }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <section className="closing-band" aria-label="Stay close and identity card">
      {/* SECTION 11 — STAY CLOSE (t=26s) */}
      <div className="stay-close-wrap">
        <h2 className="stay-title">Stay close</h2>
        <div className="social-cards-row">
          <a
            href={PROFILE.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="tilt-card tc-linkedin"
            aria-label="Harsh Khamkar on LinkedIn"
          >
            <span className="tc-glyph">in</span>
            <small>LinkedIn</small>
          </a>
          <a
            href={PROFILE.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="tilt-card tc-instagram"
            aria-label="Harsh Khamkar on Instagram"
          >
            <span className="tc-glyph ig-glyph" aria-hidden="true">
              <span className="ig-ring" />
            </span>
            <small>Instagram</small>
          </a>
          <a
            href={PROFILE.github}
            target="_blank"
            rel="noopener noreferrer"
            className="tilt-card tc-github"
            aria-label="Harsh Khamkar on GitHub"
          >
            <span className="tc-glyph">&lt;/&gt;</span>
            <small>GitHub</small>
          </a>
        </div>
        <a href={`mailto:${PROFILE.email}`} className="stay-email-pill">
          {PROFILE.email} ↗
        </a>
      </div>

      {/* FINAL SCENE — FLIPPING JACK OF ALL TRADES PLAYING CARD + BENTO GRID (t=27–30s) */}
      <div className="identity-wrap">
        {/* Left (~34%): Authentic Luxury Double-Ended Jack of Spades Playing Card */}
        <div className="card-stage">
          <button
            type="button"
            className={`jack-card ${flipped ? 'is-flipped' : ''}`}
            onClick={() => { setFlipped((f) => !f); audioEngine.playFlip(); }}
            aria-pressed={flipped}
            aria-label="Flip Harsh Khamkar Jack of Spades playing card"
          >
            {/* Front Face: Classic Double-Ended Court Card */}
            <div className="jack-face jack-front">
              <div className="jack-index tl" aria-hidden="true">
                <span className="ji-rank">J</span>
                <span className="ji-suit">♠</span>
              </div>
              <div className="jack-index br" aria-hidden="true">
                <span className="ji-rank">J</span>
                <span className="ji-suit">♠</span>
              </div>

              <div className="jack-court-frame">
                <span className="jc-pip tr" aria-hidden="true">♠</span>
                <span className="jc-pip bl" aria-hidden="true">♠</span>

                <div className="jack-half top">
                  <img src={PROFILE.photoUrl} alt="Harsh Khamkar" className="jack-photo" />
                  <div className="jack-photo-tint" aria-hidden="true" />
                </div>

                <div className="jack-sash">
                  <span aria-hidden="true">♠</span>
                  <strong>JACK OF ALL TRADES</strong>
                  <span aria-hidden="true">♠</span>
                </div>

                <div className="jack-half bot" aria-hidden="true">
                  <img src={PROFILE.photoUrl} alt="" className="jack-photo flipped" />
                  <div className="jack-photo-tint" />
                </div>
              </div>

              <span className="jack-hint">Click to flip ↻</span>
            </div>

            {/* Back Face: Luxury Gold Lattice + Medallion */}
            <div className="jack-face jack-back">
              <div className="jack-back-border">
                <div className="jack-back-inner">
                  <div className="jack-spade">♠</div>
                  <h3>Master<br />of one.</h3>
                  <p>That one is AI.</p>
                </div>
              </div>
              <span className="jack-hint">Click to flip back ↻</span>
            </div>
          </button>
        </div>

        {/* Right (~66%): Colorful Editorial Bento Grid */}
        <div className="bento-grid">
          <div className="bento-banner">
            <h2>Jack of all trades</h2>
          </div>

          <div className="bento-marquee" aria-hidden="true">
            <div className="marquee-track">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
                <span key={`${item}-${i}`}>{item} &nbsp;✦&nbsp; </span>
              ))}
            </div>
          </div>

          <div className="bento-row-2">
            <div className="bento-tile bt-amber">
              <small>By day</small>
              <h3>I build systems</h3>
              <p>Choice India &amp; One Globe Buildcon · SQL, Power BI, Python &amp; Analytics</p>
            </div>
            <div className="bento-tile bt-cobalt">
              <small>By night</small>
              <h3>I create</h3>
              <p>2 XAI papers under review · 8 live deployments · Mitti Mitra, HoldRight &amp; Vani AI</p>
            </div>
          </div>

          <div className="bento-row-3">
            <div className="bento-tile bt-red">
              <div className="red-tiles" aria-hidden="true">
                <span>AI</span><span>ML</span><span>XAI</span><span>SQL</span><span>PY</span>
              </div>
              <h3>AI will be king.</h3>
              <p>DATA SCIENCE · AI · ML · ANALYTICS · ENGINEERING</p>
            </div>
            <div className="bento-tile bt-cobalt-num">
              <div className="big-num">{PROJECTS.length}</div>
              <small>verified repositories on GitHub</small>
            </div>
            <button type="button" className="bento-tile bt-peach" onClick={onReplay}>
              <div className="tea-ring" aria-hidden="true" />
              <h3>Tea?</h3>
              <small>↻ Replay Intro</small>
            </button>
          </div>
        </div>
      </div>

      <footer className="closing-foot">
        <span>© {new Date().getFullYear()} Harsh Khamkar · Mumbai, India</span>
        <a href={PROFILE.cvUrl} download="Harsh_Khamkar_CV.pdf">Download CV (PDF) ↓</a>
      </footer>
    </section>
  );
}
