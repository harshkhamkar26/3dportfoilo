import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export function normalizeModel(root, targetHeight, x, baseY, z, rotY = 0) {
  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = targetHeight / Math.max(0.001, size.y);
  const holder = new THREE.Group();
  root.scale.setScalar(scale);
  root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  holder.add(root);
  holder.position.set(x, baseY, z);
  holder.rotation.y = rotY;
  return holder;
}

export function loadStudioGLTFs(targets, onProgress) {
  const loader = new GLTFLoader();
  const jobs = [
    new Promise((res) => {
      loader.load(
        './assets/models/desk_lamp_arm_01/desk_lamp_arm_01.gltf',
        (gltf) => {
          targets.studioGroup.add(normalizeModel(gltf.scene, 1.05, -2.5, 1.24, -2.4, 0.65));
          res(true);
        },
        undefined,
        () => res(false)
      );
    }),
    new Promise((res) => {
      loader.load(
        './assets/models/potted_plant_04/potted_plant_04.gltf',
        (gltf) => {
          targets.studioGroup.add(normalizeModel(gltf.scene, 1.9, 4.65, 0, -3.25, -0.4));
          targets.studioGroup.add(normalizeModel(gltf.scene.clone(true), 0.72, 2.55, 1.24, -2.55, 1.2));
          res(true);
        },
        undefined,
        () => res(false)
      );
    }),
    new Promise((res) => {
      loader.load(
        './assets/models/metal_toolbox/metal_toolbox.gltf',
        (gltf) => {
          const realBox = normalizeModel(gltf.scene, 0.62, 0, 0, 0, -0.22);
          targets.onToolboxLoaded(realBox);
          res(true);
        },
        undefined,
        () => res(false)
      );
    }),
    new Promise((res) => {
      loader.load(
        './assets/models/Lantern_01/Lantern_01.gltf',
        (gltf) => {
          targets.onLanternLoaded(gltf.scene);
          res(true);
        },
        undefined,
        () => res(false)
      );
    }),
  ];
  return Promise.allSettled(jobs).then(() => {
    if (onProgress) onProgress(0.96, 'Scanned studio props placed');
  });
}
