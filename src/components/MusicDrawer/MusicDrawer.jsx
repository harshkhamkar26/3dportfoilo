import React from 'react';

// Official verified Apple Music dark embed for "High On You" — Jind Universe (HTTP 200 verified)
const APPLE_EMBED_URL = 'https://embed.music.apple.com/us/album/high-on-you/1784451561?i=1784451570&theme=dark';
const SPOTIFY_SEARCH_URL = 'https://open.spotify.com/search/High%20On%20You%20Jind%20Universe';

export function MusicDrawer({ open, soundOn, onToggleSound, onClose }) {
  if (!open) return null;

  return (
    <aside className="music-drawer" aria-label="Soundtrack player">
      <div className="md-head">
        <strong>Studio Soundtrack</strong>
        <button type="button" className="md-close" onClick={onClose} aria-label="Close music drawer">✕</button>
      </div>

      {/* Official Apple Music Embed — verified working, dark theme */}
      <iframe
        title="High On You by Jind Universe on Apple Music"
        className="md-player"
        allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
        frameBorder="0"
        height="175"
        sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
        src={APPLE_EMBED_URL}
        loading="lazy"
      />

      <a
        className="md-link"
        href={SPOTIFY_SEARCH_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        Listen full track on Spotify ↗
      </a>

      <div className="md-synth-row">
        <div>
          <strong>Ambient 3D Synth &amp; SFX</strong>
          <small>Adaptive space/studio chords, bell &amp; typewriter</small>
        </div>
        <button
          type="button"
          className={`md-synth-btn ${soundOn ? 'on' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundOn}
        >
          {soundOn ? 'Pause' : 'Play'}
        </button>
      </div>
    </aside>
  );
}
