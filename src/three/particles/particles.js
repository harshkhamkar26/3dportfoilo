import * as THREE from 'three';

function sampleWordmarkTargets(text, count) {
  const w = 1024;
  const h = 280;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 210px "Space Grotesk", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 6);
  const img = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (img[(y * w + x) * 4 + 3] > 140) {
        pts.push([(x / w - 0.5) * 18.5, (0.5 - y / h) * 5.0]);
      }
    }
  }
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pts.length ? pts[Math.floor(Math.random() * pts.length)] : [0, 0];
    out[i * 3] = p[0] + (Math.random() - 0.5) * 0.06;
    out[i * 3 + 1] = p[1] + (Math.random() - 0.5) * 0.06;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
  }
  return out;
}

// I. GPU Shader Particle System — 12K morphing intro (Star -> Galaxy -> "HARSH.")
export function createMorphIntroParticles(text, count) {
  const posSeed = new Float32Array(count * 3);
  const posGalaxy = new Float32Array(count * 3);
  const posWord = sampleWordmarkTargets(text, count);
  const sizes = new Float32Array(count);
  const tints = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    posSeed[i * 3] = (Math.random() - 0.5) * 0.16;
    posSeed[i * 3 + 1] = (Math.random() - 0.5) * 0.16;
    posSeed[i * 3 + 2] = (Math.random() - 0.5) * 0.16;

    const rad = Math.pow(Math.random(), 0.78) * 18.5;
    const arm = (i % 3) * ((Math.PI * 2) / 3);
    const swirl = arm + rad * 0.34 + (Math.random() - 0.5) * 1.1;
    posGalaxy[i * 3] = Math.cos(swirl) * rad;
    posGalaxy[i * 3 + 1] = Math.sin(swirl) * rad * 0.38 + (Math.random() - 0.5) * 1.5;
    posGalaxy[i * 3 + 2] = Math.sin(swirl) * rad * 0.48 - 1.5;

    sizes[i] = 0.65 + Math.random() * 1.65;
    tints[i] = Math.random();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(posSeed, 3));
  geo.setAttribute('aGalaxy', new THREE.BufferAttribute(posGalaxy, 3));
  geo.setAttribute('aWord', new THREE.BufferAttribute(posWord, 3));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

  const uniforms = {
    uGalaxyMix: { value: 0 },
    uWordMix: { value: 0 },
    uOpacity: { value: 1 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aGalaxy;
      attribute vec3 aWord;
      attribute float aSize;
      attribute float aTint;
      uniform float uGalaxyMix;
      uniform float uWordMix;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTint;
      void main() {
        vec3 p = mix(position, aGalaxy, uGalaxyMix);
        float ang = uTime * 0.28 * (1.0 - uWordMix);
        float c = cos(ang), s = sin(ang);
        p.xz = mat2(c, -s, s, c) * p.xz;
        p = mix(p, aWord, uWordMix);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (aSize * (1.1 + uWordMix * 0.35) * uPixelRatio * 42.0) / max(1.0, -mv.z);
        vTint = aTint;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      varying float vTint;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float alpha = pow(1.0 - d * 2.0, 2.1) * uOpacity;
        vec3 col = mix(vec3(1.0, 0.94, 0.78), vec3(0.76, 0.91, 1.0), vTint);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const points = new THREE.Points(geo, mat);
  return { points, uniforms };
}

// I. GPU-Animated Sunlit Dust Motes (zero CPU per-particle loop!)
export function createGPUDustParticles(count, area = [10.5, 4.2, 7.6], colorHex = '#FFE6BA') {
  const pos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * area[0];
    pos[i * 3 + 1] = 0.4 + Math.random() * area[1];
    pos[i * 3 + 2] = (Math.random() - 0.5) * area[2];
    seeds[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const uniforms = {
    uTime: { value: 0 },
    uColor: { value: new THREE.Color(colorHex) },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 0.32 + aSeed) * 0.35;
        p.y += sin(uTime * 0.45 + aSeed * 1.7) * 0.25;
        p.z += cos(uTime * 0.28 + aSeed * 1.2) * 0.22;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (18.0 * uPixelRatio) / max(1.0, -mv.z);
        vTwinkle = 0.45 + 0.55 * sin(uTime * 1.4 + aSeed * 3.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      varying float vTwinkle;
      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        float a = pow(1.0 - d * 2.0, 2.2) * 0.65 * vTwinkle;
        gl_FragColor = vec4(uColor, a);
      }
    `,
  });
  const points = new THREE.Points(geo, mat);
  return { points, uniforms };
}
