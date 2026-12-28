import * as THREE from 'three';
import { PROFILE } from '../../data/profile.js';
import { createGlowSpriteTexture, createLabelSpriteTexture } from '../../three/materials/textures.js';
import { normalizeModel } from '../../three/models/loader.js';

export function buildSunsetScene(register) {
  const lanternsGroup = new THREE.Group();
  const lanterns = PROFILE.socialLinks.map((lnk, i) => {
    const lg = new THREE.Group();
    const x = -4.5 + i * 3.0;
    const y = 6.3 + (i % 2) * 0.9;
    const z = -9.5 - (i % 2) * 1.4;
    lg.position.set(x, y, z);

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 14), new THREE.MeshBasicMaterial({ color: 0xffdf9a }));
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createGlowSpriteTexture(lnk.color),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    halo.scale.set(2.8, 2.8, 1);
    const glow = new THREE.PointLight(0xffb56b, 4.0, 12, 2);
    const label = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: createLabelSpriteTexture(lnk.label, '#1B1B1F', '#F4EBDD', '#F2B56B'), transparent: true })
    );
    label.scale.set(1.9, 0.48, 1); label.position.y = 1.15;
    lg.add(core, halo, glow, label);
    lanternsGroup.add(lg);
    register(core, { label: `${lnk.label} ↗`, url: lnk.url, targetFrame: 10 });
    return { group: lg, baseY: y, phase: i * 1.3 };
  });

  const attachLanternModel = (gltfScene) => {
    lanterns.forEach((ln, idx) => {
      ln.group.add(normalizeModel(gltfScene.clone(true), 1.35, 0, -0.68, 0, idx * 0.8));
    });
  };

  return { lanternsGroup, lanterns, attachLanternModel };
}
