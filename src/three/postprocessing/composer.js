import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// J. Selective bloom + ACES filmic OutputPass (disabled on mobile for 30+ FPS)
export function createPostProcessing(renderer, scene, camera, tierConfig) {
  if (!tierConfig.enableBloom) return null;

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.24, // restrained selective glow
    0.58,
    0.88  // high threshold so only emissives/sun highlights bloom
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return composer;
}
