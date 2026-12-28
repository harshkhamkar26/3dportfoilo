import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

// F. Selective Planar Reflection — controlled resolution architectural brass-framed wall mirror
// Skipped automatically on tablet/mobile to preserve 30+ FPS.
export function createStudioMirror(tierConfig, frameMat) {
  const group = new THREE.Group();
  const w = 1.25;
  const h = 2.05;

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.08), frameMat);
  frame.castShadow = true;
  group.add(frame);

  if (tierConfig.enableReflector) {
    const mirror = new Reflector(new THREE.PlaneGeometry(w, h), {
      clipBias: 0.003,
      textureWidth: tierConfig.reflectorSize,
      textureHeight: tierConfig.reflectorSize,
      color: 0xbfb8ae,
    });
    mirror.position.z = 0.048;
    group.add(mirror);
  } else {
    const fallbackGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({
        color: 0xc2d1cf,
        roughness: 0.08,
        metalness: 0.92,
      })
    );
    fallbackGlass.position.z = 0.048;
    group.add(fallbackGlass);
  }

  return group;
}
