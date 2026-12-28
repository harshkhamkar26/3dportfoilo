import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { loadPBRMaterial } from '../../three/materials/textures.js';
import { normalizeModel } from '../../three/models/loader.js';
import { createGPUDustParticles } from '../../three/particles/particles.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function createBrassPlaqueTexture(title, sub) {
  const { canvas, ctx } = makeCanvas(512, 96);
  ctx.fillStyle = 'rgba(10, 16, 32, 0.88)';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = '#E8C166';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.fillStyle = '#F2C94C';
  ctx.font = 'bold 28px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 44);
  ctx.fillStyle = 'rgba(246, 242, 234, 0.82)';
  ctx.font = '18px Inter, sans-serif';
  ctx.fillText(sub, 256, 74);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildReferenceStudio(tierConfig) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0E162B');

  const texLoader = new THREE.TextureLoader();
  const gltfLoader = new GLTFLoader();

  // Real Poly Haven CC0 PBR Materials
  const deskWoodMat = loadPBRMaterial(texLoader, 'wood_table_001', 2.6, 1.1, '#B37A48', 0.6);
  const floorWoodMat = loadPBRMaterial(texLoader, 'wood_table_001', 4.5, 3.0, '#6B462B', 0.72);
  const wallMat = loadPBRMaterial(texLoader, 'painted_plaster_wall', 3.0, 1.4, '#16274D', 0.4);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe0b55c, roughness: 0.22, metalness: 0.9 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x161922, roughness: 0.34, metalness: 0.78 });
  const aluMat = new THREE.MeshStandardMaterial({ color: 0xd0d4dc, roughness: 0.24, metalness: 0.85 });
  const burgundyMat = new THREE.MeshStandardMaterial({ color: 0x7a1c36, roughness: 0.58, metalness: 0.06 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xede6d8, roughness: 0.82 });

  // Crisp balanced cinematic lighting (zero washout, rich warm-vs-cobalt depth!)
  scene.add(new THREE.HemisphereLight(0xffdfB3, 0x1a2e5c, 0.72));
  const sun = new THREE.DirectionalLight(0xffd291, 1.75);
  sun.position.set(7.5, 6.0, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -7.5; sun.shadow.camera.right = 7.5;
  sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -3;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const rimBlue = new THREE.DirectionalLight(0x66b4ff, 0.65);
  rimBlue.position.set(-7, 4, 4);
  scene.add(rimBlue);

  const lampGlow = new THREE.PointLight(0xffca6e, 3.0, 6.5, 2);
  lampGlow.position.set(-2.55, 1.98, -1.55);
  scene.add(lampGlow);

  const room = new THREE.Group();
  scene.add(room);

  // =========================================================================
  // 1. ARCHITECTURAL GLASS LOUNGE OVERLOOKING UNIVERSAL AI UNIVERSITY HILLS
  // =========================================================================
  const floor = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.3, 11.0), floorWoodMat);
  floor.position.set(0, -0.15, 0.5); floor.receiveShadow = true;
  room.add(floor);

  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.25, 11.0), wallMat);
  ceiling.position.set(0, 5.45, 0.5);
  room.add(ceiling);

  // Massive Panoramic Floor-to-Ceiling Window showing real golden-hour UAI Karjat Valley!
  const panoMat = new THREE.MeshBasicMaterial({ color: 0x1e2b45 });
  texLoader.load('./assets/images/uai_campus_window.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    panoMat.map = tex;
    panoMat.color.set(0xb8aea4); // subtle cinematic interior tint so foreground pops!
    panoMat.needsUpdate = true;
  });
  const panoWall = new THREE.Mesh(new THREE.PlaneGeometry(14.8, 5.5), panoMat);
  panoWall.position.set(0, 2.75, -4.45);
  room.add(panoWall);

  // Sleek dark architectural steel window mullions framing the valley panorama
  [-5.2, -2.6, 0, 2.6, 5.2].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.11, 5.5, 0.16), darkMetalMat);
    mullion.position.set(mx, 2.75, -4.32);
    room.add(mullion);
  });
  const sill = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.48, 0.4), darkMetalMat);
  sill.position.set(0, 0.24, -4.25);
  const transom = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.14, 0.2), darkMetalMat);
  transom.position.set(0, 4.95, -4.3);
  room.add(sill, transom);

  // Side cobalt acoustic plaster walls grounding the studio
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5.5, 11.0), wallMat);
  sideL.position.set(-7.3, 2.75, 0.5);
  const sideR = sideL.clone(); sideR.position.x = 7.3;
  room.add(sideL, sideR);

  // Dedicated right-side zoomed golden-hour UAI window panel for `11 ABOUT` camera stop
  const winGroup = new THREE.Group();
  winGroup.position.set(6.9, 2.75, 0.2);
  winGroup.rotation.y = -Math.PI / 2;
  const sidePanoMat = new THREE.MeshBasicMaterial({ color: 0x263248 });
  texLoader.load('./assets/images/uai_campus_window.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    sidePanoMat.map = tex; sidePanoMat.color.set(0xffffff); sidePanoMat.needsUpdate = true;
  });
  winGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(7.6, 4.2), sidePanoMat));
  room.add(winGroup);

  // =========================================================================
  // 2. FLOATING CURVED HOLOGRAPHIC GALLERY ARC (uses our REAL bespoke images!)
  // =========================================================================
  const makeGalleryFrame = (imgPath, title, sub, w, h, x, y, z, rotY) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;

    // Brushed gold minimalist museum frame + subtle dark glass backing
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), darkMetalMat);
    back.castShadow = true;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, h + 0.18, 0.03), brassMat);
    rim.position.z = -0.025;
    g.add(back, rim);

    const artMat = new THREE.MeshBasicMaterial({ color: 0x16213d });
    texLoader.load(imgPath, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      artMat.map = tex;
      artMat.color.set(0xffffff);
      artMat.needsUpdate = true;
    });
    const art = new THREE.Mesh(new THREE.PlaneGeometry(w, h), artMat);
    art.position.z = 0.038;
    g.add(art);

    // Subtle floating brass nameplate beneath frame
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(w * 0.78, 0.24),
      new THREE.MeshBasicMaterial({ map: createBrassPlaqueTexture(title, sub) })
    );
    plaque.position.set(0, -h / 2 - 0.22, 0.05);
    g.add(plaque);

    room.add(g);
    return g;
  };

  // Left Gallery Frame: LOOT & AWARDS (real bespoke obsidian/gold trophy shelf render!)
  const cab = makeGalleryFrame(
    './assets/images/loot_showcase.jpg',
    'LOOT & AWARDS',
    'Sports Club · Athletics · Certs',
    2.45, 1.38, -2.95, 2.92, -2.55, 0.34
  );
  // Center Hero Frame: Harsh Khamkar Portrait (real photo!)
  const portraitGroup = makeGalleryFrame(
    './assets/photo.jpg',
    'HARSH KHAMKAR',
    'B.Tech Data Science · UAI \'28',
    1.58, 1.88, -0.05, 3.0, -3.1, 0.0
  );
  // Right Gallery Frame: RESEARCH & XAI (real bespoke glass-prism neural decision tree!)
  const shelf = makeGalleryFrame(
    './assets/images/research_xai.jpg',
    'XAI & RESEARCH',
    '2 Papers Under Review · 19 Repos',
    2.45, 1.38, 2.85, 2.92, -2.55, -0.34
  );

  // =========================================================================
  // 3. EXECUTIVE HONEY-OAK DESK (Uncluttered, Zero Overlapping Primitives!)
  // =========================================================================
  const desk = new THREE.Group();
  desk.position.set(0.0, 0, -1.78);
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.14, 1.92), deskWoodMat);
  dTop.position.y = 1.12; dTop.castShadow = true; dTop.receiveShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.08, 1.56), darkMetalMat);
  apron.position.y = 1.02;
  desk.add(dTop, apron);
  [[-2.95, -0.74], [2.95, -0.74], [-2.95, 0.74], [2.95, 0.74]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.08, 0.1), darkMetalMat);
    leg.position.set(lx, 0.54, lz); leg.castShadow = true; desk.add(leg);
  });
  room.add(desk);

  // Warm Brass Reception Bell + 2 Gold Coins (BUSINESS — center-left desk)
  const bell = new THREE.Group();
  bell.position.set(-1.35, 1.2, -1.35);
  const bBase = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.04, 24), darkMetalMat);
  const bDome = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), brassMat);
  bDome.position.y = 0.02;
  const bBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.04, 12), brassMat);
  bBtn.position.y = 0.165;
  const coin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.015, 18), brassMat); coin1.position.set(-0.23, 0.01, 0.13);
  const coin2 = coin1.clone(); coin2.position.set(-0.12, 0.01, 0.22);
  bell.add(bBase, bDome, bBtn, coin1, coin2);
  room.add(bell);

  // Sleek Burgundy Leather Journal (ARTICLES — center desk)
  const book = new THREE.Group();
  book.position.set(-0.48, 1.2, -1.48);
  book.rotation.y = 0.08;
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.085, 0.88), burgundyMat);
  cover.position.y = 0.042; cover.castShadow = true;
  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.63, 0.065, 0.83), creamMat);
  pages.position.set(0.02, 0.042, 0);
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.69, 0.09, 0.05), brassMat);
  strap.position.set(0, 0.044, 0.24);
  book.add(cover, pages, strap);
  room.add(book);

  // Sleek Contact Envelope / Brass Card Stand (CONTACT — clean minimalist replacement for blocky box typewriter!)
  const tw = new THREE.Group();
  tw.position.set(-2.05, 1.2, -1.52);
  tw.rotation.y = 0.26;
  const twBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.34), darkMetalMat);
  twBase.position.y = 0.03;
  const envBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.03), creamMat);
  envBody.position.set(0, 0.21, -0.02); envBody.rotation.x = -0.18;
  const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 18), new THREE.MeshStandardMaterial({ color: 0xcf2f28, roughness: 0.4 }));
  waxSeal.rotation.x = Math.PI / 2 - 0.18;
  waxSeal.position.set(0, 0.2, 0.005);
  tw.add(twBase, envBody, waxSeal);
  room.add(tw);

  // =========================================================================
  // 4. FULL AESTHETIC PC SETUP (Ultrawide Monitor + Glass Tower + Mech Keyboard!)
  // =========================================================================
  const laptop = new THREE.Group();
  laptop.position.set(1.55, 1.2, -1.72);
  laptop.rotation.y = -0.18;

  const deskMat = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.014, 0.86), new THREE.MeshStandardMaterial({ color: 0x1b1e26, roughness: 0.92 }));
  deskMat.position.set(-0.1, 0.007, 0.14); deskMat.receiveShadow = true;
  laptop.add(deskMat);

  const mBase = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, 0.28), aluMat);
  mBase.position.set(-0.22, 0.012, -0.16);
  const mNeck = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 0.05), aluMat);
  mNeck.position.set(-0.22, 0.24, -0.2); mNeck.rotation.x = -0.08;
  laptop.add(mBase, mNeck);

  const monGroup = new THREE.Group();
  monGroup.position.set(-0.22, 0.58, -0.12);
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.82, 0.05), darkMetalMat); bezel.castShadow = true;
  const chin = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.04, 0.055), aluMat); chin.position.y = -0.39;
  const biasGlow = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.055, 0.02), new THREE.MeshBasicMaterial({ color: 0x56b2ff }));
  biasGlow.position.set(0, 0, -0.036);

  const scrFaceMat = new THREE.MeshBasicMaterial({ color: 0x151e34 });
  texLoader.load('./assets/images/business_analytics.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    scrFaceMat.map = tex; scrFaceMat.color.set(0xffffff); scrFaceMat.needsUpdate = true;
  });
  const scrFace = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 0.72), scrFaceMat);
  scrFace.position.set(0, 0.02, 0.028);
  monGroup.add(bezel, chin, biasGlow, scrFace);
  laptop.add(monGroup);

  // Live project casting onto the ultrawide PC monitor!
  const updateLaptopScreen = (proj) => {
    const { canvas, ctx } = makeCanvas(768, 384);
    ctx.fillStyle = '#0F1629'; ctx.fillRect(0, 0, 768, 384);
    ctx.fillStyle = proj.accent || '#F5B400'; ctx.fillRect(0, 0, 768, 86);
    ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 34px "Space Grotesk", sans-serif';
    ctx.fillText(proj.title, 32, 54);
    ctx.fillStyle = '#FFE39B'; ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillText(`${proj.status} · ${proj.domain}`, 32, 128);
    ctx.fillStyle = '#E6ECF5'; ctx.font = '18px Inter, sans-serif';
    let line = '', y = 172;
    proj.description.split(' ').slice(0, 26).forEach((w) => {
      const test = line ? `${line} ${w}` : w;
      if (test.length > 56) { ctx.fillText(line, 32, y); line = w; y += 26; }
      else line = test;
    });
    if (line) ctx.fillText(line, 32, y);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(32, 292, 704, 62);
    ctx.fillStyle = '#9FE2FF'; ctx.font = 'bold 20px "Space Grotesk", sans-serif';
    ctx.fillText((proj.metrics || []).map((m) => `${m.label}: ${m.value}`).join('   ·   '), 52, 330);
    const nextTex = new THREE.CanvasTexture(canvas);
    nextTex.colorSpace = THREE.SRGBColorSpace;
    scrFaceMat.map?.dispose();
    scrFaceMat.map = nextTex;
    scrFaceMat.needsUpdate = true;
  };

  // Custom mechanical keyboard + wireless mouse
  const kbFrame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.24), darkMetalMat);
  kbFrame.position.set(-0.24, 0.025, 0.28); laptop.add(kbFrame);
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 11; k++) {
      const cc = (k === 0 && r === 0) ? 0xcf2f28 : (k === 10 && r === 2) ? 0xf2c94c : (k >= 2 && k <= 8 ? 0xf4ebdd : 0x38466a);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.016, 0.052), new THREE.MeshStandardMaterial({ color: cc, roughness: 0.52 }));
      cap.position.set(-0.52 + k * 0.056, 0.045, 0.215 + r * 0.064);
      laptop.add(cap);
    }
  }
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.056, 16, 12), creamMat);
  mouse.scale.set(0.85, 0.44, 1.4); mouse.position.set(0.32, 0.036, 0.28);
  laptop.add(mouse);

  // Glass Mini-Tower PC with dual glowing cooling rings
  const tower = new THREE.Group();
  tower.position.set(0.86, 0.0, -0.06);
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.74, 0.64), darkMetalMat);
  tBody.position.y = 0.37; tBody.castShadow = true; tower.add(tBody);
  [0.24, 0.52].forEach((fy, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 10, 24), new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xf2c94c : 0x56b2ff }));
    ring.position.set(0, fy, 0.325); tower.add(ring);
  });
  const gpuBar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.024, 0.36), new THREE.MeshBasicMaterial({ color: 0x66c4ff }));
  gpuBar.position.set(-0.212, 0.31, -0.02); tower.add(gpuBar);
  laptop.add(tower);
  room.add(laptop);

  // Dummy anchors kept for clean raycast references (Awards = right gallery frame, Meet = desk front)
  const trophyRow = cab;
  const chessTable = desk;

  // =========================================================================
  // 5. REAL POLY HAVEN CC0 SCANNED MODELS (Lamp, Potted Plants, Toolbox)
  // =========================================================================
  gltfLoader.load('./assets/models/desk_lamp_arm_01/desk_lamp_arm_01.gltf', (gltf) => {
    // Local -Z is the lamp shade front; rotY = -2.15 aims shade inward (+X) & slightly forward (+Z) over the desk
    room.add(normalizeModel(gltf.scene, 0.94, -2.95, 1.19, -1.78, -2.15));
  }, undefined, () => {});

  gltfLoader.load('./assets/models/potted_plant_04/potted_plant_04.gltf', (gltf) => {
    // Clone raw scene BEFORE normalizeModel mutates scale/position on the first copy!
    const rawRight = gltf.scene;
    const rawLeft = gltf.scene.clone(true);
    room.add(normalizeModel(rawRight, 1.85, 4.35, 0, -2.55, -0.4));
    room.add(normalizeModel(rawLeft, 1.75, -4.35, 0, -2.55, 0.75));
  }, undefined, () => {});

  gltfLoader.load('./assets/models/metal_toolbox/metal_toolbox.gltf', (gltf) => {
    room.add(normalizeModel(gltf.scene, 0.65, 3.65, 0, -1.25, -0.45));
  }, undefined, () => {});

  // Subtle floating sunlit golden dust motes
  const dust = createGPUDustParticles(Math.min(85, tierConfig.dustCount || 85), [11.5, 4.2, 6.5], '#FFE3B0');
  room.add(dust.points);

  // Real Poly Haven CC0 HDRI Image-Based Lighting
  let envRT = null;
  const loadStudioEnv = (renderer) => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    new HDRLoader().load('./assets/hdri/golden_hour_1k.hdr', (hdr) => {
      envRT = pmrem.fromEquirectangular(hdr);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.42;
      hdr.dispose(); pmrem.dispose();
    }, undefined, () => pmrem.dispose());
  };

  return {
    scene, room, portraitGroup, cab, laptop, bell, book, trophyRow, tw, shelf, chessTable, winGroup,
    dustUniforms: dust.uniforms,
    loadStudioEnv,
    updateLaptopScreen,
    disposeEnv: () => { if (envRT) envRT.dispose(); },
  };
}
