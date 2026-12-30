import * as THREE from 'three';

function createSoftStarTexture() {
  const { canvas, ctx } = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.28, 'rgba(210, 236, 255, 0.85)');
  g.addColorStop(0.65, 'rgba(130, 196, 255, 0.2)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function sampleTextTargets(text, count) {
  const { canvas, ctx } = makeCanvas(1024, 280);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 220px "Space Grotesk", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 146);
  const img = ctx.getImageData(0, 0, 1024, 280).data;
  const pts = [];
  for (let y = 0; y < 280; y += 2) {
    for (let x = 0; x < 1024; x += 2) {
      if (img[(y * 1024 + x) * 4 + 3] > 140) {
        pts.push([(x / 1024 - 0.5) * 19.2, (0.5 - y / 280) * 5.2]);
      }
    }
  }
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = pts.length ? pts[Math.floor(Math.random() * pts.length)] : [0, 0];
    out[i * 3] = p[0] + (Math.random() - 0.5) * 0.05;
    out[i * 3 + 1] = p[1] + (Math.random() - 0.5) * 0.05;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.18;
  }
  return out;
}

// Ultra-crisp 2048x1024 glowing cobalt-and-cyan Earth city-light web matching t=0s reference frame!
function createCobaltEarthTexture() {
  const { canvas, ctx } = makeCanvas(2048, 1024);
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#072268');
  g.addColorStop(0.5, '#0F45B8');
  g.addColorStop(1, '#041236');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 2048, 1024);

  // Dense luminous cyan/cobalt continental regions filling full equator band
  const hubs = [];
  for (let h = 0; h < 28; h++) {
    hubs.push([Math.random() * 2048, 140 + Math.random() * 744, 120 + Math.random() * 140]);
  }
  hubs.forEach(([cx, cy, r]) => {
    const rg = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
    rg.addColorStop(0, 'rgba(130, 218, 255, 0.85)');
    rg.addColorStop(0.4, 'rgba(32, 118, 245, 0.48)');
    rg.addColorStop(1, 'rgba(6, 26, 86, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  });

  // 1,100 bright white-cyan city hubs
  const nodes = [];
  for (let i = 0; i < 1100; i++) {
    const h = hubs[i % hubs.length];
    const a = Math.random() * Math.PI * 2;
    const d = Math.pow(Math.random(), 0.56) * h[2];
    nodes.push([(h[0] + Math.cos(a) * d + 2048) % 2048, Math.max(24, Math.min(1000, h[1] + Math.sin(a) * d * 0.78))]);
  }

  // Thick luminous web veins connecting hubs (clearly visible at laptop distance!)
  ctx.lineWidth = 2.0;
  for (let i = 0; i < nodes.length; i++) {
    let links = 0;
    for (let j = i + 1; j < nodes.length && links < 4; j++) {
      const dist = Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]);
      if (dist < 68) {
        ctx.strokeStyle = `rgba(182, 236, 255, ${(1 - dist / 68) * 0.82})`;
        ctx.beginPath(); ctx.moveTo(nodes[i][0], nodes[i][1]); ctx.lineTo(nodes[j][0], nodes[j][1]); ctx.stroke();
        links++;
      }
    }
  }
  // Intense pure-white hub cores
  nodes.forEach(([x, y], i) => {
    const r = i % 6 === 0 ? 4.6 : i % 3 === 0 ? 2.8 : 1.7;
    ctx.fillStyle = i % 4 === 0 ? '#FFFFFF' : '#A6E6FF';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

// Aerial Mumbai coastline, Arabian Sea & illuminated artery veins (t=8s "FROM MUMBAI")
function createMumbaiAerialTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#041236';
  ctx.fillRect(0, 0, 1024, 1024);

  // Arabian Sea western sweep (left side) vs Mumbai peninsula (center-right)
  const sea = ctx.createLinearGradient(0, 0, 620, 0);
  sea.addColorStop(0, '#072463');
  sea.addColorStop(0.55, '#0C3588');
  sea.addColorStop(1, '#040E2A');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, 1024, 1024);

  // Drifting cobalt cloud wisps
  for (let i = 0; i < 34; i++) {
    const x = Math.random() * 1024, y = Math.random() * 1024, r = 90 + Math.random() * 170;
    const cg = ctx.createRadialGradient(x, y, 8, x, y, r);
    cg.addColorStop(0, i % 3 === 0 ? 'rgba(186, 224, 255, 0.28)' : 'rgba(54, 134, 240, 0.24)');
    cg.addColorStop(1, 'rgba(4, 18, 54, 0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  // Luminous coastal & arterial road veins sweeping like t=8s reference
  for (let s = 0; s < 18; s++) {
    const y0 = 100 + s * 48;
    ctx.strokeStyle = s % 3 === 0 ? 'rgba(220, 245, 255, 0.85)' : 'rgba(84, 178, 255, 0.48)';
    ctx.lineWidth = s % 3 === 0 ? 5.2 : 2.0;
    ctx.beginPath();
    ctx.moveTo(0, y0 + Math.sin(s) * 40);
    ctx.bezierCurveTo(
      320, y0 + Math.sin(s * 1.3) * 140,
      660, y0 - Math.cos(s * 1.1) * 130,
      1024, y0 + Math.sin(s * 0.8) * 90
    );
    ctx.stroke();
  }
  // Sea Link luminous arc signature
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(220, 620);
  ctx.quadraticCurveTo(390, 480, 560, 590);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Universal AI University (Karjat) style contemporary eco-campus facade:
// earthy beige/terracotta accents, muted concrete, horizontal balconies & wide glass lab windows!
function createUAICampusFacadeTexture(withSilhouettes = false) {
  const { canvas, ctx } = makeCanvas(512, 512);
  // Warm twilight-lit earthy beige & muted concrete plaster
  ctx.fillStyle = '#4B4649';
  ctx.fillRect(0, 0, 512, 512);
  // Subtle terracotta architectural accent band across upper floor & vertical fins
  ctx.fillStyle = '#7A483A';
  ctx.fillRect(0, 0, 512, 58);
  ctx.fillRect(0, 290, 512, 22);
  // Soft concrete panel lines
  ctx.strokeStyle = 'rgba(255, 240, 220, 0.08)';
  ctx.lineWidth = 2;
  for (let x = 0; x < 512; x += 128) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  // Wide campus lab & hostel panoramic windows (3 clean low-rise stories)
  const floors = [92, 200, 336];
  floors.forEach((y, fIdx) => {
    for (let x = 24; x < 488; x += 118) {
      const isHero = withSilhouettes && fIdx === 1 && (x === 142 || x === 260);
      const lit = isHero || Math.random() > 0.42;
      ctx.fillStyle = lit ? (isHero ? '#FFE4A1' : '#F2C77E') : '#1E273D';
      ctx.fillRect(x, y, 96, 68);
      if (isHero && x === 142) {
        // Student silhouette collaborating by glowing monitor at AI lab window
        ctx.fillStyle = 'rgba(38, 30, 44, 0.72)';
        ctx.beginPath(); ctx.arc(x + 48, y + 32, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + 34, y + 42, 28, 26);
      }
      if (isHero && x === 260) {
        ctx.fillStyle = 'rgba(38, 30, 44, 0.68)';
        ctx.beginPath(); ctx.arc(x + 34, y + 34, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(x + 22, y + 43, 24, 25);
      }
      // Thin architectural dark aluminum window mullions + balcony rail
      ctx.strokeStyle = '#1E2330';
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, 96, 68);
      ctx.beginPath(); ctx.moveTo(x + 48, y); ctx.lineTo(x + 48, y + 68); ctx.stroke();
      ctx.fillStyle = '#6A6562';
      ctx.fillRect(x - 6, y + 70, 108, 12); // balcony slab
    }
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildSpaceOpening(isMobile) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#040B1F');

  // Ambient + blue/amber city rim lights
  scene.add(new THREE.HemisphereLight(0x6da8ff, 0x0b1633, 1.0));
  const amberKey = new THREE.PointLight(0xffb454, 16, 42, 1.5);
  amberKey.position.set(-2, 1.5, -28);
  scene.add(amberKey);

  // -------------------------------------------------------------------------
  // 1. EARTH & STARFIELD (t=0, 1, 2, 3, 4, 5, 6, 7s)
  // -------------------------------------------------------------------------
  // Replace fake painted blue sphere everywhere with photorealistic NASA-style orbital night view of India & Mumbai!
  const earthGroup = new THREE.Group();
  const earthPivot = new THREE.Group();
  const earthTexLoader = new THREE.TextureLoader();
  const earthMat = new THREE.MeshBasicMaterial({ color: 0x050914 });
  earthTexLoader.load('./assets/images/earth_india_orbit.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    earthMat.map = tex;
    earthMat.color.set(0xffffff);
    earthMat.needsUpdate = true;
  });
  const earth = new THREE.Mesh(new THREE.PlaneGeometry(66, 37.125), earthMat);
  earth.position.set(0, -1.6, -18);
  earthPivot.add(earth);
  earthGroup.add(earthPivot);

  const starCount = isMobile ? 600 : 1400;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 38 + Math.random() * 44;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.65 - 6;
    starPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 10;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starTex = createSoftStarTexture();
  const bgStars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xeaf4ff,
      map: starTex,
      size: 0.42,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  earthGroup.add(bgStars);
  scene.add(earthGroup);

  // -------------------------------------------------------------------------
  // 2. INTRO GPU PARTICLE BURST -> SPIRAL GALAXY -> "HARSH." (t=1–2s)
  // -------------------------------------------------------------------------
  const pCount = isMobile ? 5500 : 13000;
  const posSeed = new Float32Array(pCount * 3);
  const posGalaxy = new Float32Array(pCount * 3);
  const posWord = sampleTextTargets('HARSH.', pCount);
  const sizes = new Float32Array(pCount);
  const tints = new Float32Array(pCount);

  for (let i = 0; i < pCount; i++) {
    posSeed[i * 3] = (Math.random() - 0.5) * 0.14;
    posSeed[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
    posSeed[i * 3 + 2] = (Math.random() - 0.5) * 0.14;

    const rad = Math.pow(Math.random(), 0.76) * 20;
    const arm = (i % 3) * ((Math.PI * 2) / 3);
    const swirl = arm + rad * 0.36 + (Math.random() - 0.5) * 1.1;
    posGalaxy[i * 3] = Math.cos(swirl) * rad;
    posGalaxy[i * 3 + 1] = Math.sin(swirl) * rad * 0.42 + (Math.random() - 0.5) * 1.2;
    posGalaxy[i * 3 + 2] = Math.sin(swirl) * rad * 0.45 - 1.2;

    sizes[i] = 0.6 + Math.random() * 1.75;
    tints[i] = Math.random();
  }
  const introGeo = new THREE.BufferGeometry();
  introGeo.setAttribute('position', new THREE.BufferAttribute(posSeed, 3));
  introGeo.setAttribute('aGalaxy', new THREE.BufferAttribute(posGalaxy, 3));
  introGeo.setAttribute('aWord', new THREE.BufferAttribute(posWord, 3));
  introGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  introGeo.setAttribute('aTint', new THREE.BufferAttribute(tints, 1));

  const introUniforms = {
    uGalaxyMix: { value: 0 },
    uWordMix: { value: 0 },
    uOpacity: { value: 1 },
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };
  const introPoints = new THREE.Points(
    introGeo,
    new THREE.ShaderMaterial({
      uniforms: introUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aGalaxy, aWord;
        attribute float aSize, aTint;
        uniform float uGalaxyMix, uWordMix, uTime, uPixelRatio;
        varying float vTint;
        void main() {
          vec3 p = mix(position, aGalaxy, uGalaxyMix);
          float a = uTime * 0.32 * (1.0 - uWordMix);
          float c = cos(a), s = sin(a);
          p.xy = mat2(c, -s, s, c) * p.xy;
          p = mix(p, aWord, uWordMix);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp((aSize * (1.05 + uWordMix * 0.35) * uPixelRatio * 44.0) / max(1.0, -mv.z), 1.6, 20.0);
          vTint = aTint;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying float vTint;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float a = pow(1.0 - d * 2.0, 2.0) * uOpacity;
          vec3 col = mix(vec3(1.0, 0.91, 0.68), vec3(0.75, 0.9, 1.0), vTint);
          gl_FragColor = vec4(col, a);
        }
      `,
    })
  );
  introPoints.position.set(0, 1.2, 6.0);
  scene.add(introPoints);

  // -------------------------------------------------------------------------
  // 3. WARP-SPEED PARTICLE TUNNEL ("WHY ME?" t=5s)
  // -------------------------------------------------------------------------
  const tCount = isMobile ? 2600 : 6200;
  const tPos = new Float32Array(tCount * 3);
  const tColors = new Float32Array(tCount * 3);
  for (let i = 0; i < tCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = 2.6 + Math.pow(Math.random(), 0.7) * 14.0;
    tPos[i * 3] = Math.cos(angle) * rad;
    tPos[i * 3 + 1] = Math.sin(angle) * rad * 0.72 + 1.0;
    tPos[i * 3 + 2] = -36 + Math.random() * 58;
    const warm = Math.random() > 0.55;
    tColors[i * 3] = warm ? 1.0 : 0.62;
    tColors[i * 3 + 1] = warm ? 0.93 : 0.86;
    tColors[i * 3 + 2] = warm ? 0.72 : 1.0;
  }
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
  tGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
  const tunnelMat = new THREE.PointsMaterial({
    size: 0.56,
    map: starTex,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tunnelPoints = new THREE.Points(tGeo, tunnelMat);
  scene.add(tunnelPoints);

  // -------------------------------------------------------------------------
  // 4. PHOTOREALISTIC "FROM MUMBAI" AERIAL SCENE
  // -------------------------------------------------------------------------
  const mumbaiGroup = new THREE.Group();
  mumbaiGroup.position.set(0, 0, -24);
  mumbaiGroup.visible = false;

  const mumTexLoader = new THREE.TextureLoader();
  const mumMat = new THREE.MeshBasicMaterial({ color: 0x050b1d });
  mumTexLoader.load('./assets/images/mumbai_aerial_night.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    mumMat.map = tex;
    mumMat.color.set(0xffffff);
    mumMat.needsUpdate = true;
  });
  const mumbaiPlane = new THREE.Mesh(new THREE.PlaneGeometry(36, 20.25), mumMat);
  mumbaiPlane.position.set(0, 1.2, -2);
  mumbaiGroup.add(mumbaiPlane);
  scene.add(mumbaiGroup);

  // -------------------------------------------------------------------------
  // 5. CRAZY "BY NIGHT, I CREATE." — PHOTOREALISTIC BLUE-HOUR UAI KARJAT VALLEY
  //    + FLOATING 3D HOLOGRAPHIC AI NEURAL CORE + GOLDEN VALLEY FIREFLIES!
  // -------------------------------------------------------------------------
  const nightGroup = new THREE.Group();
  nightGroup.position.set(0, 0, -24);
  nightGroup.visible = false;

  // Photorealistic blue-hour Universal AI University Karjat Valley backdrop
  const nightTexLoader = new THREE.TextureLoader();
  const nightBgMat = new THREE.MeshBasicMaterial({ color: 0x0e1c38 });
  nightTexLoader.load('./assets/images/uai_campus_night.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    nightBgMat.map = tex;
    nightBgMat.color.set(0xffffff);
    nightBgMat.needsUpdate = true;
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(36, 20.25), nightBgMat);
  backdrop.position.set(0, 1.4, -2);
  nightGroup.add(backdrop);

  // Hovering 3D Holographic AI Neural Core above the glowing AI Lab roof!
  const neuralCore = new THREE.Group();
  neuralCore.position.set(2.35, 3.65, 2.2);

  const icoCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: 0x66c4ff, wireframe: true, transparent: true, opacity: 0.72 })
  );
  const innerGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffe49c, transparent: true, opacity: 0.88 })
  );
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.022, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0x66c4ff, transparent: true, opacity: 0.82 })
  );
  ring1.rotation.x = 1.1;
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.018, 10, 64),
    new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.72 })
  );
  ring2.rotation.y = 0.75; ring2.rotation.x = 0.55;
  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.012, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0x9fe2ff, transparent: true, opacity: 0.45 })
  );
  ring3.rotation.x = 1.4; ring3.rotation.z = 0.4;

  // Orbiting glowing neural node satellites
  for (let n = 0; n < 6; n++) {
    const a = (n / 6) * Math.PI * 2;
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 10, 10),
      new THREE.MeshBasicMaterial({ color: n % 2 === 0 ? 0xffdf94 : 0x9ee8ff })
    );
    sat.position.set(Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0);
    ring1.add(sat);
  }
  neuralCore.add(icoCore, innerGlow, ring1, ring2, ring3);
  nightGroup.add(neuralCore);

  // Golden valley fireflies / rising code embers drifting across Karjat night mist
  const fCount = isMobile ? 85 : 190;
  const fPos = new Float32Array(fCount * 3);
  const fCol = new Float32Array(fCount * 3);
  for (let i = 0; i < fCount; i++) {
    fPos[i * 3] = (Math.random() - 0.5) * 28;
    fPos[i * 3 + 1] = -6.5 + Math.random() * 14;
    fPos[i * 3 + 2] = -0.5 + Math.random() * 5.5;
    const gold = Math.random() > 0.32;
    fCol[i * 3] = gold ? 1.0 : 0.45;
    fCol[i * 3 + 1] = gold ? 0.86 : 0.84;
    fCol[i * 3 + 2] = gold ? 0.45 : 1.0;
  }
  const fGeo = new THREE.BufferGeometry();
  fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
  fGeo.setAttribute('color', new THREE.BufferAttribute(fCol, 3));
  const fireflies = new THREE.Points(
    fGeo,
    new THREE.PointsMaterial({
      size: 0.44,
      map: starTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  nightGroup.add(fireflies);
  scene.add(nightGroup);

  return {
    scene,
    earthGroup,
    earthPivot,
    earth,
    bgStars,
    introPoints,
    introUniforms,
    tunnelPoints,
    tunnelMat,
    mumbaiGroup,
    mumbaiPlane,
    nightGroup,
    backdrop,
    neuralCore,
    ring1,
    ring2,
    ring3,
    fireflies,
  };
}
