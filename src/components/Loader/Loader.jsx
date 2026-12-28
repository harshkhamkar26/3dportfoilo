import React from 'react';

export function Loader({ visible, label }) {
  if (!visible) return null;
  return (
    <div className="asset-chip" role="status" aria-live="polite">
      <span className="asset-dot" />
      <span>{label}</span>
    </div>
  );
}
