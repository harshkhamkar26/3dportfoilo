import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

export function createLighting(scene, renderer, tierConfig) {
  // H. Atmospheric golden-hour distance fog (zero obscuring of foreground text)
  scene.fog = new THREE.FogExp2(0xdca780, 0.0105);

  // Hemisphere sky/ground bounce
  const hemi = new THREE.HemisphereLight(0xffe1b8, 0x26484e, 0.85);
  scene.add(hemi);

  // Primary golden-hour directional sun with E. soft PCF shadows
  const sun = new THREE.DirectionalLight(0xffcb8c, 2.8);
  sun.position.set(-10, 10.5, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(tierConfig.shadowSize, tierConfig.shadowSize);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 42;
  sun.shadow.camera.left = -9.5;
  sun.shadow.camera.right = 9.5;
  sun.shadow.camera.top = 9.5;
  sun.shadow.camera.bottom = -9.5;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.022;
  sun.shadow.radius = 2.8;
  scene.add(sun);

  // Cool coastal teal rim fill light
  const rim = new THREE.DirectionalLight(0x88ccc6, 0.78);
  rim.position.set(11, 5.5, -10);
  scene.add(rim);

  // Selective warm interior practical lights (desk lamp + wall sconces)
  const lampLight = new THREE.PointLight(0xffb45d, 5.0, 8.5, 2);
  lampLight.position.set(-2.3, 2.15, -2.35);
  const sconceL = new THREE.PointLight(0xffcb87, 3.0, 7.5, 2);
  sconceL.position.set(-2.35, 3.7, -3.5);
  const sconceR = new THREE.PointLight(0xffcb87, 3.2, 8.5, 2);
  sconceR.position.set(1.55, 3.65, -3.35);
  scene.add(lampLight, sconceL, sconceR);

  // D. Image-Based Lighting (Poly Haven CC0 1K HDRI via HDRLoader + PMREM)
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  let envRT = null;
  const loadEnv = new Promise((resolve) => {
    const loader = new HDRLoader();
    loader.load(
      './assets/hdri/golden_hour_1k.hdr',
      (hdrTex) => {
        envRT = pmrem.fromEquirectangular(hdrTex);
        scene.environment = envRT.texture;
        scene.environmentIntensity = 0.86;
        hdrTex.dispose();
        pmrem.dispose();
        resolve(true);
      },
      undefined,
      () => {
        pmrem.dispose();
        resolve(false);
      }
    );
  });

  const dispose = () => {
    if (envRT) envRT.dispose();
  };

  return { hemi, sun, rim, lampLight, sconceL, sconceR, loadEnv, dispose };
}
