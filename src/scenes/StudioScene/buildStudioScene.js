import * as THREE from 'three';
import { PROJECTS, TOOLBOX_GROUPS } from '../../data/profile.js';
import {
  createContactShadowTexture,
  createCorkTexture,
  createDraftingSheetTexture,
  createLabelSpriteTexture,
  createLaptopScreenTexture,
  createMailboxFlagTexture,
  createPolaroidTexture,
  createVinylTexture,
} from '../../three/materials/textures.js';
import { createStudioMirror } from '../../three/reflections/planarReflection.js';

export function buildStudioScene(studio, mats, tierConfig, cloudTex, register) {
  const { oakMat, walnutMat, terracottaWallMat, tealMetalMat, darkMetalMat, brushedAluMat, brassMat, creamPaperMat } = mats;
  const shadowTex = createContactShadowTexture();
  const addShadowDecal = (x, y, z, w, d) => {
    const s = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.72, depthWrite: false })
    );
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, y + 0.008, z);
    studio.add(s);
  };

  // Main oak desk + steel apron + grounded contact shadow
  const desk = new THREE.Group(); desk.position.set(-0.2, 0, -2.15);
  const desktop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.16, 1.9), oakMat);
  desktop.position.y = 1.16; desktop.castShadow = true; desktop.receiveShadow = true;
  const apron = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.12, 1.5), darkMetalMat); apron.position.y = 1.04;
  desk.add(desktop, apron);
  [[-2.55, -0.74], [2.55, -0.74], [-2.55, 0.74], [2.55, 0.74]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.12, 0.11), darkMetalMat);
    leg.position.set(lx, 0.56, lz); leg.castShadow = true; desk.add(leg);
  });
  studio.add(desk);
  addShadowDecal(-0.2, 0.02, -2.15, 6.2, 2.25);

  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.03, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xdccdb6, roughness: 0.96 })
  );
  rug.position.set(-0.2, 0.015, -1.0); rug.receiveShadow = true;
  studio.add(rug);

  // Studio Laptop displaying live AI/XAI workbench
  const laptop = new THREE.Group(); laptop.position.set(0.28, 1.24, -1.85); laptop.rotation.y = -0.22;
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.65), brushedAluMat); basePlate.castShadow = true;
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.01, 0.34), darkMetalMat); kb.position.set(0, 0.018, -0.08);
  const lidG = new THREE.Group(); lidG.position.set(0, 0.02, -0.32); lidG.rotation.x = -0.32;
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.025), brushedAluMat); back.position.y = 0.31;
  const scrTex = createLaptopScreenTexture();
  const scr = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.55),
    new THREE.MeshStandardMaterial({ map: scrTex, emissive: 0xffffff, emissiveMap: scrTex, emissiveIntensity: 0.52, roughness: 0.14 })
  );
  scr.position.set(0, 0.31, 0.016);
  lidG.add(back, scr); laptop.add(basePlate, kb, lidG);
  studio.add(laptop);
  addShadowDecal(0.28, 1.24, -1.85, 1.2, 0.85);

  // Ceramic mug + animated steam wisps
  const mug = new THREE.Group(); mug.position.set(-0.28, 1.24, -1.55);
  const mugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.18, 18), creamPaperMat);
  mugBody.position.y = 0.09; mugBody.castShadow = true;
  const mugHnd = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 16, Math.PI), creamPaperMat);
  mugHnd.position.set(0.085, 0.095, 0); mugHnd.rotation.z = -Math.PI / 2;
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), new THREE.MeshStandardMaterial({ color: 0x3b2113, roughness: 0.24 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.172;
  mug.add(mugBody, mugHnd, coffee);
  const steamSprites = [0, 1, 2].map((s) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: 0.15, depthWrite: false }));
    sp.scale.set(0.18, 0.24, 1); sp.position.set(0, 0.28 + s * 0.12, 0);
    mug.add(sp);
    return { sp, phase: s * 2.1 };
  });
  studio.add(mug);

  // Walnut Bookshelf
  const shelf = new THREE.Group(); shelf.position.set(-4.6, 0, -3.72);
  const sf = new THREE.Mesh(new THREE.BoxGeometry(2.15, 3.35, 0.68), walnutMat);
  sf.position.y = 1.675; sf.castShadow = true; sf.receiveShadow = true; shelf.add(sf);
  const bookPalette = [0xb85232, 0x1b5c58, 0xd49d4d, 0xe8dcc8, 0x2d4057, 0x8e3d2b];
  for (let r = 0; r < 4; r++) {
    const rec = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.58, 0.56), darkMetalMat);
    rec.position.set(0, 0.5 + r * 0.74, 0.09); shelf.add(rec);
    for (let b = 0; b < 9; b++) {
      const bh = 0.36 + ((b * 7 + r * 3) % 4) * 0.05;
      const bk = new THREE.Mesh(new THREE.BoxGeometry(0.14, bh, 0.42), new THREE.MeshStandardMaterial({ color: bookPalette[(b + r) % bookPalette.length], roughness: 0.72 }));
      bk.position.set(-0.76 + b * 0.18, 0.24 + bh / 2 + r * 0.74, 0.16);
      bk.rotation.z = b === 8 ? -0.14 : 0; shelf.add(bk);
    }
  }
  studio.add(shelf);
  addShadowDecal(-4.6, 0.0, -3.72, 2.5, 1.0);

  // F5: Framed Portrait of Harsh
  const portrait = new THREE.Group(); portrait.position.set(-2.35, 2.75, -4.2);
  portrait.add(new THREE.Mesh(new THREE.BoxGeometry(1.44, 1.68, 0.09), brassMat));
  portrait.add(new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.5, 0.1), creamPaperMat));
  const photoMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48 });
  new THREE.TextureLoader().load('./assets/photo.jpg', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace; photoMat.map = tex; photoMat.needsUpdate = true;
  });
  const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.34), photoMat);
  photoPlane.position.z = 0.06; portrait.add(photoPlane);
  studio.add(portrait);

  // F. Planar Reflection Mirror mounted on terracotta left wall
  const wallMirror = createStudioMirror(tierConfig, brassMat);
  wallMirror.position.set(-5.9, 2.55, 1.45);
  wallMirror.rotation.y = Math.PI / 2;
  studio.add(wallMirror);

  // F6: Drafting Board (Experience & CV Download)
  const drafting = new THREE.Group(); drafting.position.set(-3.4, 0, -0.1); drafting.rotation.y = 0.54;
  [-0.95, 0.95].forEach((sx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.32, 0.11), darkMetalMat);
    leg.position.set(sx, 0.66, 0); leg.castShadow = true; drafting.add(leg);
  });
  const bp = new THREE.Group(); bp.position.set(0, 1.32, 0); bp.rotation.x = -0.56;
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.09, 1.58), oakMat);
  board.castShadow = true; board.receiveShadow = true;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 1.4), new THREE.MeshStandardMaterial({ map: createDraftingSheetTexture(), roughness: 0.72 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.y = 0.052;
  const ts = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.03, 0.08), tealMetalMat); ts.position.set(0, 0.072, 0.36);
  bp.add(board, sheet, ts); drafting.add(bp); studio.add(drafting);
  addShadowDecal(-3.4, 0.02, -0.1, 2.6, 1.6);
  register(board, { label: 'Drafting Board · Experience & CV', targetFrame: 5 });
  register(sheet, { label: 'Drafting Board · Experience & CV', targetFrame: 5 });

  // F7: Framed Corkboard Polaroid Wall (7 verified projects — Mitti Mitra v2 & Sentinel-X first!)
  const pWall = new THREE.Group(); pWall.position.set(1.55, 2.72, -4.18);
  const corkFrame = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.75, 0.12), walnutMat); corkFrame.castShadow = true;
  const cork = new THREE.Mesh(new THREE.BoxGeometry(5.26, 2.52, 0.14), new THREE.MeshStandardMaterial({ map: createCorkTexture(), roughness: 0.94 }));
  cork.receiveShadow = true;
  pWall.add(corkFrame, cork);

  const polaroids = [];
  PROJECTS.forEach((proj, i) => {
    const col = i < 4 ? i : i - 4;
    const row = i < 4 ? 0 : 1;
    const px = row === 0 ? -1.78 + col * 1.18 : -1.18 + col * 1.18;
    const py = row === 0 ? 0.56 : -0.58;
    const pg = new THREE.Group();
    pg.position.set(px, py, 0.1);
    pg.rotation.z = (i % 2 === 0 ? -1 : 1) * (0.018 + (i % 3) * 0.012);
    const cMat = new THREE.MeshStandardMaterial({
      map: createPolaroidTexture(proj),
      roughness: 0.52,
      metalness: 0.02,
      emissive: new THREE.Color(proj.accent),
      emissiveIntensity: 0.0,
    });
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.02, 0.026), cMat);
    card.castShadow = true;
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), brassMat);
    pin.position.set(0, 0.44, 0.03);
    pg.add(card, pin); pWall.add(pg);
    polaroids.push({ mesh: card, group: pg, project: proj });
    register(card, { label: `Inspect · ${proj.title}`, project: proj, targetFrame: 6 });
  });
  studio.add(pWall);

  // F8: Vintage Turntable (About & Education)
  const tt = new THREE.Group(); tt.position.set(-1.25, 1.24, -1.95);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.15, 1.14), walnutMat); plinth.position.y = 0.075; plinth.castShadow = true;
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.048, 36), brushedAluMat); platter.position.set(-0.18, 0.175, 0);
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.018, 40), new THREE.MeshStandardMaterial({ map: createVinylTexture(), roughness: 0.24, metalness: 0.45 }));
  vinyl.position.set(-0.18, 0.21, 0);
  const armBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.08, 16), brushedAluMat); armBase.position.set(0.52, 0.19, -0.32);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.018, 0.72), brushedAluMat); arm.position.set(0.36, 0.23, -0.02); arm.rotation.y = -0.45;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffa43b })); led.position.set(0.56, 0.16, 0.42);
  tt.add(plinth, platter, vinyl, armBase, arm, led); studio.add(tt);
  addShadowDecal(-1.25, 1.24, -1.95, 1.75, 1.3);
  register(plinth, { label: 'Record Player · About & Education', targetFrame: 7 });
  register(vinyl, { label: 'Record Player · About & Education', targetFrame: 7 });

  // F9: Toolbox Anchor + 5 Floating Labeled Tech Clusters
  const toolboxGroup = new THREE.Group(); toolboxGroup.position.set(1.65, 1.24, -1.9);
  const fallbackBox = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.5, 0.7), tealMetalMat); fallbackBox.position.y = 0.25; fallbackBox.castShadow = true;
  const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.5, -0.35);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.72), tealMetalMat); lidMesh.position.set(0, 0.075, 0.36);
  lidPivot.add(lidMesh); toolboxGroup.add(fallbackBox, lidPivot);
  register(fallbackBox, { label: 'Toolbox · Tech Stack', targetFrame: 8 });
  addShadowDecal(1.65, 1.24, -1.9, 1.55, 0.9);

  const geos = [
    new THREE.TorusKnotGeometry(0.095, 0.026, 32, 8),
    new THREE.OctahedronGeometry(0.12, 0),
    new THREE.BoxGeometry(0.17, 0.17, 0.17),
    new THREE.ConeGeometry(0.1, 0.22, 6),
    new THREE.DodecahedronGeometry(0.11, 0),
  ];
  const floatingTools = TOOLBOX_GROUPS.map((grp, i) => {
    const tg = new THREE.Group();
    const angle = (i - 2) * 0.42;
    const mesh = new THREE.Mesh(geos[i % geos.length], new THREE.MeshStandardMaterial({ color: grp.accent, roughness: 0.28, metalness: 0.65 }));
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: createLabelSpriteTexture(grp.title, '#1B1B1F', '#F4EBDD', grp.accent), transparent: true, opacity: 0 }));
    label.scale.set(1.42, 0.36, 1); label.position.y = 0.3;
    tg.add(mesh, label); toolboxGroup.add(tg);
    return { group: tg, mesh, label, baseX: Math.sin(angle) * 1.1, targetY: 0.95 + (i % 2) * 0.48, baseZ: 0.15 + Math.cos(angle) * 0.18, phase: i * 1.05 };
  });
  studio.add(toolboxGroup);

  // F10: Terracotta Studio Mailbox
  const mailbox = new THREE.Group(); mailbox.position.set(3.85, 0, 1.35); mailbox.rotation.y = -0.65;
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.45, 0.16), walnutMat); post.position.y = 0.725; post.castShadow = true;
  const boxMain = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 1.1), terracottaWallMat); boxMain.position.y = 1.65; boxMain.castShadow = true;
  const boxTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 18, 1, false, 0, Math.PI), terracottaWallMat);
  boxTop.rotation.set(0, Math.PI / 2, Math.PI / 2); boxTop.position.y = 1.9;
  const mailFlag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.22), new THREE.MeshStandardMaterial({ map: createMailboxFlagTexture(), roughness: 0.5 }));
  mailFlag.position.set(0.42, 1.88, 0.15);
  mailbox.add(post, boxMain, boxTop, mailFlag); studio.add(mailbox);
  addShadowDecal(3.85, 0.0, 1.35, 1.0, 1.0);
  register(boxMain, { label: 'Mailbox · Contact Harsh', targetFrame: 9 });
  register(boxTop, { label: 'Mailbox · Contact Harsh', targetFrame: 9 });

  return {
    steamSprites,
    polaroids,
    vinyl,
    toolboxGroup,
    fallbackBox,
    lidPivot,
    floatingTools,
    mailFlag,
  };
}
