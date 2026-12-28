import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

// --- Poly Haven CC0 PBR Material Factory (Albedo + Normal + Roughness) ---
export function loadPBRMaterial(loader, folder, repeatX = 1, repeatY = 1, tint = null, normalStrength = 0.85) {
  const map = loader.load(`./assets/textures/${folder}/Diffuse.jpg`);
  const normalMap = loader.load(`./assets/textures/${folder}/nor_gl.jpg`);
  const roughnessMap = loader.load(`./assets/textures/${folder}/Rough.jpg`);

  map.colorSpace = THREE.SRGBColorSpace;
  [map, normalMap, roughnessMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = 8;
  });

  return new THREE.MeshStandardMaterial({
    map,
    normalMap,
    normalScale: new THREE.Vector2(normalStrength, normalStrength),
    roughnessMap,
    roughness: 1.0,
    metalness: 0.04,
    color: tint ? new THREE.Color(tint) : new THREE.Color(0xffffff),
  });
}

// --- Soft Contact Shadow Decal (grounds furniture & props realistically) ---
export function createContactShadowTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(18, 12, 8, 0.56)');
  g.addColorStop(0.55, 'rgba(18, 12, 8, 0.22)');
  g.addColorStop(1, 'rgba(18, 12, 8, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

// --- Painted Soft Volumetric Cloud Billboard ---
export function createCloudBillboardTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  const puffs = [
    [125, 148, 86, 0.55],
    [195, 118, 102, 0.74],
    [272, 104, 116, 0.84],
    [346, 128, 92, 0.68],
    [402, 152, 70, 0.44],
    [238, 150, 118, 0.56],
  ];
  puffs.forEach(([x, y, r, a]) => {
    const g = ctx.createRadialGradient(x, y - r * 0.2, r * 0.08, x, y, r);
    g.addColorStop(0, `rgba(255, 245, 230, ${a})`);
    g.addColorStop(0.52, `rgba(248, 210, 178, ${a * 0.56})`);
    g.addColorStop(1, 'rgba(218, 154, 126, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Soft Radial Glow Sprite (for dust motes, bulbs, lanterns) ---
export function createGlowSpriteTexture(inner = '#FFE8BC') {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.24, inner);
  g.addColorStop(0.65, 'rgba(255, 188, 102, 0.2)');
  g.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Organic Corkboard Texture ---
export function createCorkTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9C714A';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 122 + Math.random() * 64;
    const g = 82 + Math.random() * 46;
    const b = 46 + Math.random() * 34;
    ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},0.55)`;
    ctx.fillRect(x, y, 1 + Math.random() * 4, 1 + Math.random() * 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

// --- Studio Laptop Dashboard Screen ---
export function createLaptopScreenTexture() {
  const { canvas, ctx } = makeCanvas(640, 400);
  const bg = ctx.createLinearGradient(0, 0, 640, 400);
  bg.addColorStop(0, '#14171D');
  bg.addColorStop(1, '#1E2A30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 640, 400);

  ctx.fillStyle = 'rgba(244,235,221,0.06)';
  ctx.fillRect(0, 0, 640, 42);
  ['#C8643C', '#F2B56B', '#1F6F6A'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(24 + i * 20, 21, 6, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = '#F4EBDD';
  ctx.font = 'bold 14px "Space Grotesk", sans-serif';
  ctx.fillText('HARSH KHAMKAR · APPLIED AI & XAI WORKBENCH', 92, 26);

  [
    { x: 24, t: 'POWER BI (CHOICE)', v: '11 Dashboards', c: '#C8643C' },
    { x: 222, t: 'HOLDRIGHT PR-AUC', v: '0.4298 Sealed', c: '#F2B56B' },
    { x: 420, t: 'FIA BENCHMARK', v: '10 / 10 (100%)', c: '#29968E' },
  ].forEach((k) => {
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(k.x, 62, 184, 74);
    ctx.fillStyle = k.c;
    ctx.fillRect(k.x, 62, 4, 74);
    ctx.fillStyle = 'rgba(244,235,221,0.62)';
    ctx.font = 'bold 10px Inter, sans-serif';
    ctx.fillText(k.t, k.x + 14, 88);
    ctx.fillStyle = '#F4EBDD';
    ctx.font = 'bold 19px "Space Grotesk", sans-serif';
    ctx.fillText(k.v, k.x + 14, 118);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(24, 156, 384, 216);
  ctx.fillStyle = '#F2B56B';
  ctx.font = 'bold 13px "Space Grotesk", sans-serif';
  ctx.fillText('SHAP ATTRIBUTION & EVALUATION', 40, 184);
  [0.44, 0.72, 0.56, 0.86, 0.68, 0.92, 0.62, 0.78].forEach((bh, i) => {
    const h = bh * 140;
    const grad = ctx.createLinearGradient(0, 344 - h, 0, 344);
    grad.addColorStop(0, i % 2 === 0 ? '#C8643C' : '#29968E');
    grad.addColorStop(1, 'rgba(31,111,106,0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(46 + i * 42, 344 - h, 26, h);
  });

  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(424, 156, 192, 216);
  ctx.fillStyle = '#F4EBDD';
  ctx.font = 'bold 13px "Space Grotesk", sans-serif';
  ctx.fillText('REPOSITORIES', 440, 184);
  ['Mitti Mitra v2', 'Sentinel-X (P0)', 'Student XAI', 'HPO-XAI Paper', 'HoldRight v1.0', 'Finance Agent'].forEach(
    (name, idx) => {
      ctx.fillStyle = idx < 2 ? '#F2B56B' : '#8AD0C8';
      ctx.font = '13px Inter, sans-serif';
      ctx.fillText(`●  ${name}`, 440, 218 + idx * 26);
    }
  );

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// --- Blueprint Drafting Sheet (F6) ---
export function createDraftingSheetTexture() {
  const { canvas, ctx } = makeCanvas(768, 512);
  ctx.fillStyle = '#F4EBDD';
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = 'rgba(31, 111, 106, 0.14)';
  for (let x = 0; x < 768; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
  }
  for (let y = 0; y < 512; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(768, y); ctx.stroke();
  }
  ctx.strokeStyle = '#1F6F6A';
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, 728, 472);

  ctx.fillStyle = '#1B1B1F';
  ctx.font = 'bold 32px "Space Grotesk", sans-serif';
  ctx.fillText('EXPERIENCE & RESEARCH BLUEPRINT', 48, 76);
  ctx.fillStyle = '#C8643C';
  ctx.font = '600 17px Inter, sans-serif';
  ctx.fillText('HARSH KHAMKAR · B.TECH DATA SCIENCE · 2024 – 2028', 48, 108);

  ctx.strokeStyle = '#C8643C';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(70, 220); ctx.lineTo(698, 220); ctx.stroke();

  [
    { x: 115, yr: '2024', t: 'Universal AI Univ.', s: 'B.Tech DS · CGPA 8.17' },
    { x: 305, yr: 'APR 2025', t: 'One Globe Buildcon', s: 'Tech & Innovation Intern' },
    { x: 500, yr: 'MAY 2026', t: 'Choice India', s: '11 Power BI · 128K rows' },
    { x: 660, yr: '2025–26', t: '2 XAI Papers', s: 'Under Review' },
  ].forEach((n, i) => {
    ctx.fillStyle = i % 2 === 0 ? '#1F6F6A' : '#C8643C';
    ctx.beginPath(); ctx.arc(n.x, 220, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1B1B1F';
    ctx.font = 'bold 17px "Space Grotesk", sans-serif';
    ctx.fillText(n.yr, n.x - 36, 190);
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.fillText(n.t, n.x - 62, 266);
    ctx.fillStyle = '#4A4952';
    ctx.font = '13px Inter, sans-serif';
    ctx.fillText(n.s, n.x - 62, 290);
  });

  ctx.fillStyle = 'rgba(31,111,106,0.12)';
  ctx.fillRect(48, 344, 672, 106);
  ctx.fillStyle = '#1B1B1F';
  ctx.font = 'bold 20px "Space Grotesk", sans-serif';
  ctx.fillText('1-PAGE CV PDF  ·  READY TO DOWNLOAD', 76, 394);
  ctx.fillStyle = '#1F6F6A';
  ctx.font = '15px Inter, sans-serif';
  ctx.fillText('Verified clean — no private address, DOB, or ID numbers.', 76, 424);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// --- Editorial Project Polaroid Card (F7) ---
export function createPolaroidTexture(project) {
  const { canvas, ctx } = makeCanvas(512, 620);
  ctx.fillStyle = '#F7F1E6';
  ctx.fillRect(0, 0, 512, 620);
  ctx.strokeStyle = 'rgba(27,27,31,0.14)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 616);

  const grad = ctx.createLinearGradient(32, 32, 480, 440);
  grad.addColorStop(0, project.accent);
  grad.addColorStop(0.72, '#222126');
  grad.addColorStop(1, '#121216');
  ctx.fillStyle = grad;
  ctx.fillRect(32, 32, 448, 420);

  ctx.strokeStyle = 'rgba(244,235,221,0.08)';
  ctx.lineWidth = 1;
  for (let gx = 64; gx < 460; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 32); ctx.lineTo(gx, 452); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,230,185,0.14)';
  ctx.beginPath(); ctx.arc(388, 124, 108, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(244,235,221,0.3)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(56, 300 - i * 24);
    ctx.bezierCurveTo(180, 210 + i * 16, 300, 340 - i * 18, 446, 236 + i * 12);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(20,20,24,0.78)';
  ctx.fillRect(52, 54, 232, 36);
  ctx.fillStyle = '#F2B56B';
  ctx.font = 'bold 16px "Space Grotesk", sans-serif';
  ctx.fillText(project.status.toUpperCase(), 66, 78);

  ctx.fillStyle = '#F4EBDD';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(project.domain, 52, 326);
  ctx.font = 'bold 38px "Space Grotesk", sans-serif';
  const words = project.title.split(' ');
  let line = '';
  let y = 376;
  words.forEach((w) => {
    const test = line ? `${line} ${w}` : w;
    if (test.length > 16) {
      ctx.fillText(line, 52, y);
      line = w;
      y += 42;
    } else {
      line = test;
    }
  });
  if (line) ctx.fillText(line, 52, Math.min(426, y));

  ctx.fillStyle = '#1B1B1F';
  ctx.font = 'bold 26px "Space Grotesk", sans-serif';
  ctx.fillText(project.title, 34, 514);
  ctx.fillStyle = '#57535C';
  ctx.font = '19px Inter, sans-serif';
  ctx.fillText(project.subtitle, 34, 550);
  ctx.fillStyle = '#C8643C';
  ctx.font = 'bold 16px "Space Grotesk", sans-serif';
  ctx.fillText('CLICK TO ZOOM ↗', 34, 588);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// --- Vinyl Record Grooves & Label (F8) ---
export function createVinylTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#121216';
  ctx.fillRect(0, 0, 512, 512);
  for (let r = 80; r < 252; r += 2) {
    ctx.strokeStyle = r % 10 === 0 ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.03)';
    ctx.beginPath(); ctx.arc(256, 256, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = '#C8643C';
  ctx.beginPath(); ctx.arc(256, 256, 78, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#F4EBDD';
  ctx.font = 'bold 18px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARSH', 256, 224);
  ctx.font = '13px Inter, sans-serif';
  ctx.fillText("MUMBAI · UAI '28", 256, 296);
  ctx.fillStyle = '#121216';
  ctx.beginPath(); ctx.arc(256, 256, 12, 0, Math.PI * 2); ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Crisp Pill Label Sprite ---
export function createLabelSpriteTexture(text, bg = '#1B1B1F', fg = '#F4EBDD', border = '#F2B56B') {
  const { canvas, ctx } = makeCanvas(384, 96);
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, 16);
  ctx.arcTo(372, 16, 372, 80, 32);
  ctx.arcTo(372, 80, 12, 80, 32);
  ctx.arcTo(12, 80, 12, 16, 32);
  ctx.arcTo(12, 16, 372, 16, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.font = 'bold 28px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 192, 49);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// --- Mumbai Building Window Facade ---
export function createWindowGridTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#2A252C';
  ctx.fillRect(0, 0, 256, 512);
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = 'rgba(255,220,190,0.035)';
    ctx.fillRect(x, 0, 4, 512);
  }
  for (let y = 14; y < 502; y += 28) {
    for (let x = 10; x < 246; x += 28) {
      const r = Math.random();
      if (r > 0.6) {
        ctx.fillStyle = r > 0.78 ? '#FFD18E' : r > 0.68 ? '#E8A45D' : '#8CCAC2';
      } else {
        ctx.fillStyle = '#1B1921';
      }
      ctx.fillRect(x, y, 16, 15);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createMailboxFlagTexture() {
  const { canvas, ctx } = makeCanvas(256, 128);
  ctx.fillStyle = '#C8643C';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#F4EBDD';
  ctx.font = 'bold 28px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MAIL · HI', 128, 72);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
