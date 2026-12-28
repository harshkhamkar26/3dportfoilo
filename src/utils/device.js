export function getDeviceTier() {
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency || 4;
  if (w <= 720 || cores <= 2) return 'mobile';
  if (w <= 1080 || cores <= 4) return 'tablet';
  return 'desktop';
}

export function getTierConfig(tier) {
  if (tier === 'mobile') {
    return {
      tier,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 1.35),
      antialias: false,
      shadowSize: 1024,
      introParticles: 4500,
      dustCount: 70,
      cityTowers: 28,
      enableBloom: false,
      enableReflector: false,
      reflectorSize: 0,
      fov: 54,
      camPullback: 1.35,
    };
  }
  if (tier === 'tablet') {
    return {
      tier,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 1.65),
      antialias: true,
      shadowSize: 1024,
      introParticles: 8000,
      dustCount: 120,
      cityTowers: 44,
      enableBloom: true,
      enableReflector: false,
      reflectorSize: 0,
      fov: 48,
      camPullback: 0.65,
    };
  }
  return {
    tier,
    pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    antialias: true,
    shadowSize: 2048,
    introParticles: 12000,
    dustCount: 190,
    cityTowers: 62,
    enableBloom: true,
    enableReflector: true,
    reflectorSize: 512,
    fov: 42,
    camPullback: 0,
  };
}

export function buildMailtoUrl({ to, name, email, subject, message }) {
  const lines = [
    'Hi Harsh,',
    '',
    message.trim(),
    '',
    `— ${name.trim()}`,
    email ? `Reply-to: ${email.trim()}` : '',
  ].filter((l) => l !== '');
  return `mailto:${to}?subject=${encodeURIComponent(subject.trim())}&body=${encodeURIComponent(lines.join('\n'))}`;
}

export function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry) {
      obj.geometry.dispose();
    }
    if (obj.material) {
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        Object.values(m).forEach((val) => {
          if (val && typeof val.dispose === 'function' && val.isTexture) {
            val.dispose();
          }
        });
        if (typeof m.dispose === 'function') m.dispose();
      });
    }
  });
}
