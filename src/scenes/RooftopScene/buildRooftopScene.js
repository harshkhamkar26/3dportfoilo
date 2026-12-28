import * as THREE from 'three';
import { createCloudBillboardTexture, createGlowSpriteTexture } from '../../three/materials/textures.js';
import { createGPUDustParticles } from '../../three/particles/particles.js';

export function buildRooftopScene(mats, tierConfig) {
  const { tileFloorMat, creamWallMat, terracottaWallMat, stoneTrimMat, walnutMat, tealMetalMat, darkMetalMat, brassMat, creamPaperMat } = mats;
  const studio = new THREE.Group();

  // Golden-hour sky dome
  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#1B2F4B') },
    uMidColor: { value: new THREE.Color('#DE835B') },
    uBottomColor: { value: new THREE.Color('#FCE0B4') },
    uSunDir: { value: new THREE.Vector3(-0.32, 0.16, -0.92).normalize() },
    uSunGlow: { value: 1.15 },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(165, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `varying vec3 vWP; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vWP=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: `
        uniform vec3 uTopColor, uMidColor, uBottomColor, uSunDir;
        uniform float uSunGlow;
        varying vec3 vWP;
        void main(){
          vec3 d=normalize(vWP);
          float h=clamp(d.y,0.0,1.0);
          vec3 col=mix(uBottomColor,uMidColor,smoothstep(0.0,0.26,h));
          col=mix(col,uTopColor,smoothstep(0.22,0.88,h));
          float s=max(dot(d,normalize(uSunDir)),0.0);
          col+=vec3(1.0,0.72,0.36)*pow(s,10.0)*0.62*uSunGlow;
          col+=vec3(1.0,0.94,0.80)*pow(s,200.0)*1.8*uSunGlow;
          gl_FragColor=vec4(col,1.0);
        }`,
    })
  );

  // Soft painted volumetric cloud billboards
  const cloudGroup = new THREE.Group();
  const cloudTex = createCloudBillboardTexture();
  [
    [-22, 16.5, 16, 26, 13, 0.78],
    [20, 18.2, 8, 30, 15, 0.72],
    [-6, 15.0, -4, 28, 14, 0.68],
    [14, 15.2, -16, 36, 18, 0.62],
    [-28, 14.4, -20, 38, 19, 0.6],
  ].forEach(([x, y, z, w, h, op]) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, opacity: op, depthWrite: false }));
    sp.position.set(x, y, z); sp.scale.set(w, h, 1);
    cloudGroup.add(sp);
  });

  // Folded origami paper plane
  const planeGroup = new THREE.Group();
  const wGeo = new THREE.BufferGeometry();
  wGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
    0, 0, 1.2, -0.82, 0.18, -0.82, -0.1, 0.03, -0.82,
    0, 0, 1.2, 0.1, 0.03, -0.82, 0.82, 0.18, -0.82,
    0, 0, 1.2, -0.1, 0.03, -0.82, 0, -0.28, -0.7,
    0, 0, 1.2, 0, -0.28, -0.7, 0.1, 0.03, -0.82,
  ]), 3));
  wGeo.computeVertexNormals();
  const pMesh = new THREE.Mesh(wGeo, creamPaperMat);
  pMesh.castShadow = true;
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.72), new THREE.MeshStandardMaterial({ color: 0xc8643c, roughness: 0.72 }));
  stripe.position.set(-0.35, 0.085, -0.18); stripe.rotation.set(0, 0.25, -0.16);
  planeGroup.add(pMesh, stripe);

  // Rooftop terracotta tiled terrace + foundation slab
  const floor = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.5, 10.2), tileFloorMat);
  floor.position.set(0, -0.25, 0.1); floor.receiveShadow = true;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(13.6, 7.5, 10.6), stoneTrimMat);
  slab.position.set(0, -4.25, 0.1);
  studio.add(floor, slab);

  // Painted lime-plaster architectural walls + baseboards
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.6, 4.85, 0.36), creamWallMat);
  backWall.position.set(0, 2.425, -4.45); backWall.receiveShadow = true; backWall.castShadow = true;
  const bbBack = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.22, 0.42), stoneTrimMat);
  bbBack.position.set(0, 0.11, -4.42);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 4.85, 8.85), terracottaWallMat);
  leftWall.position.set(-6.12, 2.425, -0.1); leftWall.receiveShadow = true; leftWall.castShadow = true;
  const bbLeft = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 8.85), stoneTrimMat);
  bbLeft.position.set(-6.1, 0.11, -0.1);
  studio.add(backWall, bbBack, leftWall, bbLeft);

  // Stone-capped parapets
  const fPara = new THREE.Mesh(new THREE.BoxGeometry(13.0, 0.78, 0.32), creamWallMat);
  fPara.position.set(0, 0.39, 4.9); fPara.receiveShadow = true;
  const fCap = new THREE.Mesh(new THREE.BoxGeometry(13.15, 0.1, 0.44), stoneTrimMat);
  fCap.position.set(0, 0.82, 4.9);
  const rPara = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 9.6), creamWallMat);
  rPara.position.set(6.4, 0.39, 0.2);
  const rCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.1, 9.75), stoneTrimMat);
  rCap.position.set(6.4, 0.82, 0.2);
  studio.add(fPara, fCap, rPara, rCap);

  // Timber pergola + Edison string lights
  for (let i = 0; i < 10; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(13.1, 0.18, 0.22), walnutMat);
    slat.position.set(0, 4.82, -4.0 + i * 0.98); slat.castShadow = true;
    studio.add(slat);
  }
  const postR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.95, 0.28), walnutMat);
  postR.position.set(6.28, 2.47, 4.75); postR.castShadow = true;
  const postL = postR.clone(); postL.position.x = -6.12;
  studio.add(postR, postL);

  const glowTex = createGlowSpriteTexture('#FFD891');
  const wirePts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const x = -5.6 + t * 11.2;
    const y = 4.62 - Math.sin(t * Math.PI) * 0.52;
    wirePts.push(new THREE.Vector3(x, y, 0.6));
    if (i > 0 && i < 14 && i % 2 === 0) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe4ae }));
      bulb.position.set(x, y - 0.1, 0.6);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.scale.set(0.65, 0.65, 1); halo.position.copy(bulb.position);
      studio.add(bulb, halo);
    }
  }
  studio.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wirePts), 28, 0.012, 5, false), darkMetalMat));

  // Brass wall sconces (selective emissive accents)
  [-2.35, 1.55].forEach((sx) => {
    const sc = new THREE.Group(); sc.position.set(sx, 3.88, -4.2);
    sc.add(new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.16), brassMat));
    const bulb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 12), new THREE.MeshBasicMaterial({ color: 0xffe6b8 }));
    bulb.position.y = -0.06; sc.add(bulb);
    studio.add(sc);
  });

  // Sunbeam light shafts
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffd79b, transparent: true, opacity: 0.046, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let b = 0; b < 3; b++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 7.6), beamMat);
    beam.position.set(-2.5 + b * 2.4, 2.75, -0.8 - b * 0.45);
    beam.rotation.set(0, 0.25, -0.52);
    studio.add(beam);
  }

  // GPU sunlit dust motes
  const dust = createGPUDustParticles(tierConfig.dustCount);
  studio.add(dust.points);

  // Sliding glass patio doors (Physical clearcoat material!)
  const archGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xe6f4f2, roughness: 0.06, metalness: 0.08, transparent: true, opacity: 0.24, reflectivity: 0.9, clearcoat: 1.0, clearcoatRoughness: 0.06 });
  studio.add(
    (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.2, 0.22), tealMetalMat); m.position.set(0, 4.46, 4.55); return m; })(),
    (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.06, 0.2), darkMetalMat); m.position.set(0, 0.03, 4.55); return m; })()
  );
  const makeDoor = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(2.65, 3.68, 0.05), archGlassMat));
    const fT = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.1, 0.11), tealMetalMat); fT.position.y = 1.85;
    const fB = fT.clone(); fB.position.y = -1.85;
    const fL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.8, 0.11), tealMetalMat); fL.position.x = -1.34;
    const fR = fL.clone(); fR.position.x = 1.34;
    const mul = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.66, 0.09), tealMetalMat);
    const hnd = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.65, 10), brassMat); hnd.position.set(1.12, 0, 0.11);
    g.add(fT, fB, fL, fR, mul, hnd);
    return g;
  };
  const doorLeft = makeDoor(); doorLeft.position.set(-1.35, 2.55, 4.55);
  const doorRight = makeDoor(); doorRight.position.set(1.35, 2.55, 4.55);
  studio.add(doorLeft, doorRight);

  return { studio, skyDome, skyUniforms, cloudGroup, cloudTex, planeGroup, doorLeft, doorRight, dustUniforms: dust.uniforms };
}
