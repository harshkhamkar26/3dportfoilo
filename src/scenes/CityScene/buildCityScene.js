import * as THREE from 'three';
import { createWindowGridTexture } from '../../three/materials/textures.js';

export function buildCityScene(tierConfig, darkMetalMat) {
  const cityGroup = new THREE.Group();
  cityGroup.position.set(0, -10, -28);

  const windowTex = createWindowGridTexture();
  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x3f373f,
    map: windowTex,
    emissive: 0x523118,
    emissiveMap: windowTex,
    emissiveIntensity: 0.72,
    roughness: 0.56,
    metalness: 0.35,
  });

  const count = tierConfig.cityTowers;
  for (let i = 0; i < count; i++) {
    const w = 1.5 + (i % 5) * 0.62;
    const d = 1.6 + ((i * 3) % 4) * 0.55;
    const h = 4.5 + ((i * 19) % 15) * 1.15;
    const angle = (i / count) * Math.PI * 1.75 - Math.PI * 0.875;
    const radius = 16 + (i % 5) * 7.2;

    const tg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
    base.position.y = h / 2 - 2;
    tg.add(base);

    if (i % 3 === 0) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.68, h * 0.16, d * 0.68), towerMat);
      crown.position.y = h - 2 + h * 0.08;
      tg.add(crown);
    }
    if (i % 7 === 0) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 2.8, 6), darkMetalMat);
      spire.position.y = h - 2 + h * 0.16 + 1.4;
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff5a45 }));
      beacon.position.y = h - 2 + h * 0.16 + 2.8;
      tg.add(spire, beacon);
    }
    tg.position.set(Math.sin(angle) * radius * 1.55, 0, Math.cos(angle) * radius * -0.45 - (i % 4) * 5.2);
    cityGroup.add(tg);
  }

  // Bandra–Worli Sea Link inspired pylon silhouette
  const bridge = new THREE.Group();
  bridge.position.set(-14, 0, -28);
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 13, 0.36), darkMetalMat);
  legL.position.set(-0.9, 4.5, 0); legL.rotation.z = -0.14;
  const legR = legL.clone(); legR.position.x = 0.9; legR.rotation.z = 0.14;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(34, 0.28, 1.2), darkMetalMat);
  deck.position.y = 0.2;
  bridge.add(legL, legR, deck);
  const cableMat = new THREE.LineBasicMaterial({ color: 0xf4c99b, transparent: true, opacity: 0.35 });
  for (let c = 1; c <= 6; c++) {
    bridge.add(
      new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 10.6 - c * 0.45, 0), new THREE.Vector3(c * 2.2, 0.3, 0)]), cableMat),
      new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 10.6 - c * 0.45, 0), new THREE.Vector3(-c * 2.2, 0.3, 0)]), cableMat)
    );
  }
  cityGroup.add(bridge);

  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 140),
    new THREE.MeshStandardMaterial({ color: 0x20474f, roughness: 0.16, metalness: 0.85, envMapIntensity: 1.4 })
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -2.1, -28);
  cityGroup.add(sea);

  return cityGroup;
}
