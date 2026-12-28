import * as THREE from 'three';

export function createCameraStops(orbitalOrigin) {
  const O = orbitalOrigin;
  return [
    // F1: Dawn / Video-Opening Cobalt Horizon (with glowing Earth & paper plane)
    { pos: new THREE.Vector3(O.x, O.y + 1.4, O.z + 25.5), look: new THREE.Vector3(O.x, O.y - 2.6, O.z - 12) },
    // F2: The City — Tracking above Mumbai skyline & constellation
    { pos: new THREE.Vector3(O.x, O.y + 3.4, O.z + 27.5), look: new THREE.Vector3(O.x, O.y - 0.8, O.z - 6) },
    // F3: Skills as Kites — Flying above glowing coastal city & kite ridge
    { pos: new THREE.Vector3(O.x, O.y + 12.2, O.z + 16.5), look: new THREE.Vector3(O.x, O.y - 1.5, O.z - 2) },
    // F4: Arrival — Diving into golden-hour Rooftop Studio, sliding glass doors open
    { pos: new THREE.Vector3(0.2, 4.4, 12.8), look: new THREE.Vector3(0, 2.2, -1.8) },
    // F5: The Studio — Overview with framed photo, desk, laptop, plant, mirror
    { pos: new THREE.Vector3(2.2, 2.75, 3.85), look: new THREE.Vector3(-0.6, 2.15, -3.4) },
    // F6: Experience & Resume — Drafting board close-up
    { pos: new THREE.Vector3(-1.3, 2.55, 2.25), look: new THREE.Vector3(-3.35, 1.38, -0.35) },
    // F7: Project Wall — Framed corkboard Polaroid gallery
    { pos: new THREE.Vector3(1.55, 2.75, 0.85), look: new THREE.Vector3(1.55, 2.72, -4.18) },
    // F8: About & Education — Spinning vinyl turntable
    { pos: new THREE.Vector3(0.95, 2.45, -0.05), look: new THREE.Vector3(-1.2, 1.35, -2.05) },
    // F9: Toolbox — Steel chest opening & floating labeled tech stacks
    { pos: new THREE.Vector3(-0.6, 2.45, 0.55), look: new THREE.Vector3(1.15, 1.9, -1.9) },
    // F10: Contact — Terracotta mailbox on terrace
    { pos: new THREE.Vector3(1.3, 2.45, 3.2), look: new THREE.Vector3(3.85, 1.65, 1.35) },
    // F11: Sunset — Rooftop panorama, brass glowing lanterns & returning paper plane
    { pos: new THREE.Vector3(0.0, 6.6, 5.4), look: new THREE.Vector3(0, 6.7, -11) },
  ];
}
