import * as THREE from 'three';
import { createMorphIntroParticles } from '../../three/particles/particles.js';

function createGlowingEarthTexture() {
  const w = 1024, h = 512;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#041236');
  grad.addColorStop(0.5, '#07226B');
  grad.addColorStop(1, '#030B22');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);

  const clusters = [
    [220, 175, 110], [285, 290, 95], [520, 165, 130], [565, 285, 105],
    [715, 200, 145], [765, 260, 120], [840, 340, 80], [645, 235, 95],
  ];
  clusters.forEach(([cx, cy, r]) => {
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, 'rgba(65,165,255,0.55)');
    g.addColorStop(0.55, 'rgba(20,88,210,0.26)');
    g.addColorStop(1, 'rgba(4,20,68,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  });

  const nodes = [];
  for (let i = 0; i < 340; i++) {
    const cl = clusters[Math.floor(Math.random() * clusters.length)];
    const a = Math.random() * Math.PI * 2;
    const d = Math.pow(Math.random(), 0.65) * cl[2];
    nodes.push([(cl[0] + Math.cos(a) * d + w) % w, Math.max(24, Math.min(h - 24, cl[1] + Math.sin(a) * d * 0.72))]);
  }
  ctx.lineWidth = 1.0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dist = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]);
      if (dist < 46) {
        ctx.strokeStyle = `rgba(115,205,255,${(1 - dist / 46) * 0.58})`;
        ctx.beginPath(); ctx.moveTo(nodes[i][0], nodes[i][1]); ctx.lineTo(nodes[j][0], nodes[j][1]); ctx.stroke();
      }
    }
  }
  nodes.forEach(([nx, ny], idx) => {
    ctx.fillStyle = idx % 9 === 0 ? '#FFFFFF' : '#AEE4FF';
    ctx.beginPath(); ctx.arc(nx, ny, idx % 9 === 0 ? 3.2 : 1.5 + Math.random() * 1.3, 0, Math.PI * 2); ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createMumbaiNetworkTexture() {
  const w = 1024, h = 1024;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#030D2B';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 24; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 90 + Math.random() * 180;
    const g = ctx.createRadialGradient(x, y, 5, x, y, r);
    g.addColorStop(0, 'rgba(34,120,235,0.24)');
    g.addColorStop(1, 'rgba(3,13,43,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let s = 0; s < 16; s++) {
    const sy = 140 + s * 52 + (Math.random() - 0.5) * 35;
    ctx.strokeStyle = s % 3 === 0 ? 'rgba(205,240,255,0.72)' : 'rgba(72,165,255,0.45)';
    ctx.lineWidth = s % 3 === 0 ? 4.5 : 1.8;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    ctx.bezierCurveTo(w * 0.3, sy + Math.sin(s * 1.4) * 140, w * 0.65, sy - Math.cos(s * 1.1) * 150, w, sy + Math.sin(s * 0.7) * 90);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildDawnScene(tierConfig) {
  const origin = new THREE.Vector3(0, 62, -120);
  const group = new THREE.Group();
  group.position.copy(origin);

  const spaceDome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 28, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 vPos; void main(){ vPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vPos; void main(){ float h=clamp(normalize(vPos).y*0.5+0.5,0.0,1.0); vec3 col=mix(vec3(0.015,0.032,0.09),vec3(0.008,0.012,0.035),h); gl_FragColor=vec4(col,1.0); }`,
    })
  );
  group.add(spaceDome);

  const earthR = 30;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(earthR, 56, 40),
    new THREE.MeshBasicMaterial({ map: createGlowingEarthTexture() })
  );
  earth.position.set(0, -earthR - 1.6, -12);
  earth.rotation.x = 0.24;
  group.add(earth);

  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(earthR * 1.06, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN,vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vN,vV; void main(){ float rim=pow(clamp(0.72-dot(vN,vV),0.0,1.0),2.8); gl_FragColor=vec4(mix(vec3(0.18,0.55,1.0),vec3(0.72,0.9,1.0),rim), rim*0.95); }`,
    })
  );
  atmo.position.copy(earth.position);
  group.add(atmo);

  const bgCount = tierConfig.tier === 'mobile' ? 500 : 1300;
  const bgPos = new Float32Array(bgCount * 3);
  for (let i = 0; i < bgCount; i++) {
    const r = 42 + Math.random() * 44;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    bgPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    bgPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.7 - 6;
    bgPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 8;
  }
  const bgGeo = new THREE.BufferGeometry();
  bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
  const bgStars = new THREE.Points(
    bgGeo,
    new THREE.PointsMaterial({ color: 0xeaf4ff, size: 0.19, transparent: true, opacity: 0.75, depthWrite: false })
  );
  group.add(bgStars);

  // GPU morphing intro particles ("Star -> Galaxy -> HARSH.")
  const intro = createMorphIntroParticles('HARSH.', tierConfig.introParticles);
  intro.points.position.set(0, 1.2, 6.0);
  group.add(intro.points);

  // Glowing Mumbai coastal artery network (F3)
  const networkPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(66, 66),
    new THREE.MeshBasicMaterial({ map: createMumbaiNetworkTexture(), transparent: true, opacity: 0, depthWrite: false })
  );
  networkPlane.rotation.x = -Math.PI / 2;
  networkPlane.position.set(0, -1.5, 0);
  group.add(networkPlane);

  // Constellation line & stars (F2)
  const cPts = [
    new THREE.Vector3(-6.2, 2.1, 4.5),
    new THREE.Vector3(-1.8, 4.2, 4.5),
    new THREE.Vector3(2.8, 2.6, 4.5),
    new THREE.Vector3(6.8, 4.8, 4.5),
  ];
  const constMat = new THREE.LineBasicMaterial({ color: 0xffe4aa, transparent: true, opacity: 0 });
  group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cPts), constMat));
  const constNodes = cPts.slice(0, 3).map((pt) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff3cf, transparent: true, opacity: 0 })
    );
    orb.position.copy(pt);
    group.add(orb);
    return orb;
  });

  return { origin, group, earth, bgStars, introPoints: intro.points, introUniforms: intro.uniforms, networkPlane, constMat, constNodes };
}
