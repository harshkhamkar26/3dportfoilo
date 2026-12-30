import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  CONSTELLATION_PILLARS,
  PROFILE,
  PROJECTS,
  TOP_NAV,
} from './data/profile.js';
import { buildSpaceOpening } from './scenes/SpaceOpening/buildSpaceOpening.js';
import { buildReferenceStudio } from './scenes/ReferenceStudio/buildReferenceStudio.js';
import { disposeObject3D, getDeviceTier, getTierConfig } from './utils/device.js';
import { ClosingBand } from './components/ClosingBand/ClosingBand.jsx';
import { MusicDrawer } from './components/MusicDrawer/MusicDrawer.jsx';
import {
  ArticlesTab,
  AwardsTab,
  BusinessTab,
  ContactTypewriterTab,
  CVTab,
  LootTab,
  ResourcesTab,
  WebsitesTab,
} from './components/StudioTabs/StudioTabs.jsx';
import { ProjectBifurcation } from './components/ProjectBifurcation/ProjectBifurcation.jsx';
import { ProjectModal } from './components/ProjectModal/ProjectModal.jsx';
import { SimpleView } from './components/SimpleView/SimpleView.jsx';
import { audioEngine } from './utils/audioEngine.js';

gsap.registerPlugin(ScrollTrigger);

// Equal, rhythmic video-matched timeline (mirrors t=0s..25s intervals cleanly!)
const N_SEGS = 17;
const segP = (i) => (i + 0.5) / N_SEGS;
const SEGMENTS = [
  { id: 'intro',     p: 0.0,      label: 'HARSH.' },
  { id: 'tunnel',    p: segP(1),  label: 'WHY ME?' },
  { id: 'graph',     p: segP(2),  label: 'WHY ME?' },
  { id: 'statement', p: segP(3),  label: 'Statement' },
  { id: 'mumbai',    p: segP(4),  label: 'FROM MUMBAI' },
  { id: 'night',     p: segP(5),  label: 'BY NIGHT' },
  { id: 'comein',    p: segP(6),  label: 'COME IN.' },
  { id: 'cv',        p: segP(7),  label: 'CV' },
  { id: 'loot',      p: segP(8),  label: 'LOOT' },
  { id: 'websites',  p: segP(9),  label: 'WEBSITES' },
  { id: 'business',  p: segP(10), label: 'BUSINESS' },
  { id: 'articles',  p: segP(11), label: 'ARTICLES' },
  { id: 'awards',    p: segP(12), label: 'AWARDS' },
  { id: 'contact',   p: segP(13), label: 'CONTACT' },
  { id: 'resources', p: segP(14), label: 'RESOURCES' },
  { id: 'meet',      p: segP(15), label: 'MEET' },
  { id: 'about',     p: segP(16), label: 'ABOUT' },
];

// Crisp Camera Framing for the Cohesive Glass Gallery & UAI Command Lounge
const STUDIO_CAMS = {
  comein:    { pos: [0.0, 2.35, 5.45],    look: [0.0, 2.05, -2.65] },
  cv:        { pos: [-0.05, 2.95, 0.25],  look: [-0.05, 3.0, -3.1] },
  loot:      { pos: [-1.45, 2.75, 0.65],  look: [-2.95, 2.92, -2.55] },
  websites:  { pos: [1.35, 2.02, 0.55],   look: [1.52, 1.62, -1.72] },
  business:  { pos: [-1.25, 2.02, 0.15],  look: [-1.35, 1.24, -1.35] },
  articles:  { pos: [-0.35, 1.98, 0.05],  look: [-0.48, 1.24, -1.48] },
  awards:    { pos: [-1.45, 2.75, 0.65],  look: [-2.95, 2.92, -2.55] },
  contact:   { pos: [-1.85, 1.88, 0.02],  look: [-2.05, 1.38, -1.52] },
  resources: { pos: [1.35, 2.75, 0.65],   look: [2.85, 2.92, -2.55] },
  meet:      { pos: [0.0, 2.35, 4.45],    look: [0.0, 1.75, -2.0] },
  about:     { pos: [2.1, 2.7, 0.2],      look: [6.9, 2.75, 0.2] },
};

const ROOM_STRIP = [
  { label: '01 CV', seg: 7 },
  { label: '02 Loot', seg: 8 },
  { label: '03 Websites', seg: 9 },
  { label: '04 Projects', action: 'bifurcation' },
  { label: '05 Business', seg: 10 },
  { label: '06 Articles', seg: 11 },
  { label: '07 Awards', seg: 12 },
  { label: '08 Contact', seg: 13 },
  { label: '09 Resources', seg: 14 },
  { label: '10 Meet', seg: 15 },
  { label: '11 About', seg: 16 },
];

export function App() {
  const canvasRef = useRef(null);
  const flareRef = useRef(null);
  const amberFadeRef = useRef(null);
  const replayRef = useRef(() => {});
  const tourTweenRef = useRef(null);
  const studioRef = useRef(null);

  const [segIdx, setSegIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [fps, setFps] = useState(0);
  const [wordmarkSolid, setWordmarkSolid] = useState(false);
  const [introPct, setIntroPct] = useState(0);
  const [introPhase, setIntroPhase] = useState('ring');
  const [tourActive, setTourActive] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [bifurcationOpen, setBifurcationOpen] = useState(false);
  const [hoverTip, setHoverTip] = useState(null);
  const [simpleView, setSimpleView] = useState(false);
  const [inClosing, setInClosing] = useState(false);

  const toggleSound = () => {
    const on = audioEngine.toggle();
    setSoundOn(on);
  };

  const triggerBellBounce = () => {
    const bellObj = studioRef.current?.bell;
    if (!bellObj) return;
    gsap.fromTo(bellObj.position, { y: 1.2 }, { y: 1.29, duration: 0.09, yoyo: true, repeat: 1, ease: 'power2.out' });
    gsap.fromTo(bellObj.rotation, { z: -0.08 }, { z: 0.08, duration: 0.07, yoyo: true, repeat: 3, ease: 'sine.inOut', onComplete: () => { bellObj.rotation.z = 0; } });
  };

  const stopTour = useCallback(() => {
    if (tourTweenRef.current) {
      tourTweenRef.current.kill();
      tourTweenRef.current = null;
    }
    setTourActive(false);
  }, []);

  const toggleTour = useCallback(() => {
    if (tourTweenRef.current) { stopTour(); return; }
    const maxY = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const startY = window.scrollY >= maxY - 40 ? 0 : window.scrollY;
    if (startY === 0) window.scrollTo({ top: 0, behavior: 'auto' });
    const proxy = { y: startY };
    const remaining = Math.max(3, (1 - startY / maxY) * 26.5);
    setTourActive(true);
    tourTweenRef.current = gsap.to(proxy, {
      y: maxY,
      duration: remaining,
      ease: 'none',
      onUpdate: () => window.scrollTo({ top: proxy.y, behavior: 'auto' }),
      onComplete: () => { tourTweenRef.current = null; setTourActive(false); },
    });
  }, [stopTour]);

  const reducedRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const jumpToSeg = useCallback((idx) => {
    const s = SEGMENTS[Math.max(0, Math.min(SEGMENTS.length - 1, idx))];
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: s.p * maxScroll,
      behavior: reducedRef.current ? 'auto' : 'smooth',
    });
  }, []);

  const handleNavClick = (id) => {
    if (id === 'projects') {
      audioEngine.playFlip();
      setBifurcationOpen(true);
      return;
    }
    const map = { cv: 7, loot: 8, websites: 9, business: 10, resources: 14, meet: 15 };
    if (map[id] !== undefined) jumpToSeg(map[id]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const tier = getDeviceTier();
    const tierConfig = getTierConfig(tier);
    const isMobile = tier === 'mobile';
    const reduced = reducedRef.current;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: tierConfig.antialias, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const initAspect = window.innerWidth / Math.max(1, window.innerHeight);
    const isPortraitInit = initAspect < 0.9;
    const camera = new THREE.PerspectiveCamera(
      isPortraitInit ? 60 : (isMobile ? 54 : 44),
      initAspect,
      0.1,
      200
    );
    camera.position.set(0, 1.4, isPortraitInit ? 29.5 : 25.5);
    camera.lookAt(0, -2.6, -12);

    const space = buildSpaceOpening(isMobile);
    const studio = buildReferenceStudio(tierConfig);
    studioRef.current = studio;
    studio.loadStudioEnv(renderer);

    // Responsive 3D framing: keeps galaxy, HARSH. wordmark, Earth, Mumbai & Karjat full-bleed on phones AND laptops!
    const applyResponsiveFraming = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      const aspect = w / h;
      const portrait = aspect < 0.92;
      camera.aspect = aspect;
      camera.fov = portrait ? 60 : (w <= 960 ? 50 : 44);
      camera.updateProjectionMatrix();

      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

      // Scale GPU particle wordmark ("HARSH.") + galaxy so it NEVER clips off phone edges
      const wordVisW = 2 * tanHalfFov * 19.5 * aspect;
      const wordScale = THREE.MathUtils.clamp((wordVisW * 0.86) / 19.2, 0.34, 1.0);
      space.introPoints.scale.setScalar(wordScale);

      // Cover-scale Earth, Mumbai, and UAI night backdrops so portrait phones have ZERO black bars!
      const earthDist = 43.5;
      const earthCover = Math.max(1, (2 * tanHalfFov * earthDist * 1.15) / 37.125, (2 * tanHalfFov * earthDist * aspect * 1.12) / 66);
      space.earth.scale.setScalar(earthCover);

      const cityDist = 23.0;
      const cityCover = Math.max(1, (2 * tanHalfFov * cityDist * 1.18) / 20.25, (2 * tanHalfFov * cityDist * aspect * 1.12) / 36);
      space.mumbaiPlane.scale.setScalar(cityCover);
      space.backdrop.scale.setScalar(cityCover);

      // Center holographic AI neural core on narrow portrait screens so it isn't cropped off the right edge
      space.neuralCore.position.x = portrait ? 0.25 : 2.35;
      space.neuralCore.scale.setScalar(portrait ? 0.78 : 1.0);
    };
    applyResponsiveFraming();
    // Crisp direct rendering (eliminates milky bloom haze & doubles FPS in studio!)

    // Tag clickable 3D studio objects with rich dynamic labels & actions!
    const tag = (obj, meta) => obj.traverse((m) => { if (m.isMesh) m.userData = { ...m.userData, ...meta }; });
    const clickTargets = [];
    const register = (obj, meta) => { tag(obj, meta); obj.traverse((m) => { if (m.isMesh) clickTargets.push(m); }); };
    register(studio.portraitGroup, { seg: 7, downloadCv: true, key: 'cv', tip: 'Portrait · Open CV & Profile' });
    register(studio.cab, { seg: 8, key: 'loot', tip: 'Loot & Awards · Leadership & Certs' });
    register(studio.laptop, { seg: 9, openBifurcation: true, key: 'pc', tip: `PC Setup · Project Bifurcation (${PROJECTS.length} Repos)` });
    register(studio.bell, { seg: 10, key: 'bell', tip: 'Brass Bell · Ring & Open Internships' });
    register(studio.book, { seg: 11, key: 'book', tip: 'Journal · Open Research Papers' });
    register(studio.tw, { seg: 13, key: 'contact', tip: 'Contact Letter · Open Composer' });
    register(studio.shelf, { seg: 14, key: 'research', tip: `XAI Frame · Browse All ${PROJECTS.length} Repos` });
    register(studio.winGroup, { seg: 16, key: 'about', tip: 'Campus Window · About Harsh' });

    // Bulletproof t=0–3.5s Reference Video Intro:
    // Waits for WebGL first-frame shader compile + 2 rAF ticks so mobile phones NEVER skip the 0–1s ring/dot/burst!
    let introTL = null;
    let startRaf1 = 0;
    let startRaf2 = 0;
    let cancelledIntro = false;
    const pctObj = { v: 12 };
    const startIntroTimeline = () => {
      if (cancelledIntro) return;
      pctObj.v = 12;
      space.introUniforms.uGalaxyMix.value = 0;
      space.introUniforms.uWordMix.value = 0;
      space.introUniforms.uOpacity.value = 0;
      if (flareRef.current) flareRef.current.style.opacity = '0';

      // Subtle, unmistakable ring -> dot -> galaxy -> HARSH. pacing visible on BOTH laptop & phone!
      introTL = gsap.timeline()
        .to(pctObj, {
          v: 100,
          duration: 0.95,
          ease: 'power2.inOut',
          onUpdate: () => setIntroPct(Math.round(pctObj.v)),
        }, 0.08)
        .call(() => setIntroPhase('dot'), null, 1.08)
        .to(space.introUniforms.uOpacity, { value: 1, duration: 0.18, ease: 'power1.out' }, 1.12)
        .call(() => setIntroPhase('burst'), null, 1.38)
        .to(space.introUniforms.uGalaxyMix, { value: 1, duration: 0.85, ease: 'power3.out' }, 1.38)
        .to(space.introUniforms.uWordMix, { value: 1, duration: 0.9, ease: 'power3.inOut' }, 2.15)
        .fromTo(flareRef.current, { opacity: 0, xPercent: -48 }, { opacity: 0.9, xPercent: 10, duration: 0.45, ease: 'power2.out' }, 2.6)
        .to(flareRef.current, { opacity: 0, xPercent: 58, duration: 0.55, ease: 'power2.in' }, 3.05)
        .call(() => {
          space.earthGroup.visible = true;
          setIntroPhase('done');
          setWordmarkSolid(true);
        }, null, 3.15)
        .to(space.introUniforms.uOpacity, { value: 0, duration: 0.55, ease: 'power2.inOut' }, 3.2)
        .call(() => { space.introPoints.visible = false; }, null, 3.8);
    };

    const playIntro = () => {
      if (introTL) introTL.kill();
      cancelAnimationFrame(startRaf1);
      cancelAnimationFrame(startRaf2);
      setWordmarkSolid(false);
      setIntroPct(12);
      setIntroPhase('ring');
      space.introPoints.visible = true;
      space.earthGroup.visible = false;
      // Pre-render one frame so mobile GPU compiles shaders BEFORE starting the 0–1s clock!
      renderer.render(space.scene, camera);
      startRaf1 = requestAnimationFrame(() => {
        startRaf2 = requestAnimationFrame(startIntroTimeline);
      });
    };
    replayRef.current = () => { stopTour(); window.scrollTo({ top: 0, behavior: 'auto' }); playIntro(); };
    playIntro();

    let scrollP = 0;
    let lastIdx = 0;
    const resolveSeg = (p) => Math.min(N_SEGS - 1, Math.floor(p * N_SEGS));

    const st = ScrollTrigger.create({
      trigger: '#stage3-track',
      start: 'top top',
      end: 'bottom bottom',
      scrub: reduced ? 0 : 0.75,
      onUpdate: (self) => {
        scrollP = self.progress;
        setProgress(scrollP);
        setInClosing(scrollP >= 0.995);
        const idx = resolveSeg(scrollP);
        if (idx !== lastIdx) { lastIdx = idx; setSegIdx(idx); }
        if (scrollP > 0.05 && space.introPoints.visible) {
          space.introPoints.visible = false; setWordmarkSolid(true);
        }
      },
    });

    // Tactile hover tooltip + dynamic click routing across ALL studio objects!
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-10, -10);
    const studioHitStart = (6 / N_SEGS) - 0.012;
    let lastHoverKey = '';
    const onMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      if (scrollP >= studioHitStart && e.target === canvas) {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickTargets, false);
        if (hits.length) {
          const meta = hits[0].object.userData;
          canvas.style.cursor = 'pointer';
          if (meta.tip) {
            setHoverTip({ x: e.clientX, y: e.clientY, text: meta.tip });
            lastHoverKey = meta.key;
          }
          return;
        }
      }
      canvas.style.cursor = 'default';
      if (lastHoverKey) { lastHoverKey = ''; setHoverTip(null); }
    };
    const onClick = (e) => {
      if (e.target !== canvas || scrollP < studioHitStart) return;
      // Always refresh pointer coords on tap/click so mobile touchscreens raycast accurately!
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, false);
      if (!hits.length) return;
      const meta = hits[0].object.userData;
      setHoverTip(null);
      if (meta.openBifurcation) {
        audioEngine.playChime();
        jumpToSeg(9);
        setBifurcationOpen(true);
      } else if (meta.downloadCv && lastIdx === 7) {
        window.open(PROFILE.cvUrl, '_blank', 'noopener');
      } else if (meta.seg === 10) {
        audioEngine.playBell(); triggerBellBounce(); jumpToSeg(10);
      } else if (meta.seg === 13) {
        audioEngine.playTypeClick(); jumpToSeg(13);
      } else if (typeof meta.seg === 'number') {
        audioEngine.playFlip(); jumpToSeg(meta.seg);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('click', onClick);

    const onResize = () => {
      renderer.setSize(window.innerWidth, window.innerHeight);
      applyResponsiveFraming();
      studio.dustUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
      space.introUniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize);

    // Camera interpolation helper across studio stops
    const onWheelTouch = () => stopTour();
    window.addEventListener('wheel', onWheelTouch, { passive: true });
    window.addEventListener('touchstart', onWheelTouch, { passive: true });

    // Uniform Studio Camera Order matched exactly to SEGMENTS[6..16]
    const studioOrder = [
      { p: segP(6),  cam: STUDIO_CAMS.comein },
      { p: segP(7),  cam: STUDIO_CAMS.cv },
      { p: segP(8),  cam: STUDIO_CAMS.loot },
      { p: segP(9),  cam: STUDIO_CAMS.websites },
      { p: segP(10), cam: STUDIO_CAMS.business },
      { p: segP(11), cam: STUDIO_CAMS.articles },
      { p: segP(12), cam: STUDIO_CAMS.awards },
      { p: segP(13), cam: STUDIO_CAMS.contact },
      { p: segP(14), cam: STUDIO_CAMS.resources },
      { p: segP(15), cam: STUDIO_CAMS.meet },
      { p: segP(16), cam: STUDIO_CAMS.about },
    ];
    const cPos = new THREE.Vector3();
    const cLook = new THREE.Vector3();
    const tmpA = new THREE.Vector3();
    const tmpB = new THREE.Vector3();
    const smoothLook = new THREE.Vector3(0, -2.6, -12);
    const clock = new THREE.Clock();
    let raf = 0, fc = 0, ft = 0;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      fc++; ft += dt;
      if (ft >= 0.7) { setFps(Math.round(fc / ft)); fc = 0; ft = 0; }

      space.introUniforms.uTime.value = elapsed;
      studio.dustUniforms.uTime.value = elapsed;
      // Subtle living orbital drift over India & Mumbai night horizon (no spinning flat sphere!)
      space.earth.position.x = Math.sin(elapsed * 0.08) * 1.25;
      space.earth.position.y = -1.6 + Math.cos(elapsed * 0.06) * 0.35;
      space.bgStars.rotation.y += dt * 0.006;

      const p = scrollP;
      const studioBoundary = 6 / N_SEGS;
      const nightBoundary = 5 / N_SEGS;
      const mumbaiBoundary = 4 / N_SEGS;
      const inStudio = p >= studioBoundary;
      const inMumbai = p >= mumbaiBoundary && p < nightBoundary;
      const inNight = p >= nightBoundary && !inStudio;
      audioEngine.setMode(inStudio ? 'studio' : 'space');
      const introHidingEarth = (!introTL || introTL.time() < 3.05) && p < 0.03;
      space.earthGroup.visible = !introHidingEarth && p < mumbaiBoundary;
      space.mumbaiGroup.visible = inMumbai;
      space.nightGroup.visible = inNight;

      const tunnelAlpha = Math.max(0, 1 - Math.abs(p - segP(1)) / (0.65 / N_SEGS));
      space.tunnelMat.opacity = tunnelAlpha * 0.92;
      space.tunnelPoints.rotation.z = elapsed * 0.09;
      if (tunnelAlpha > 0.02 && !reduced) space.tunnelPoints.position.z = ((elapsed * 14) % 28) - 8;

      if (inStudio) {
        let a = studioOrder[0], b = studioOrder[studioOrder.length - 1];
        for (let i = 0; i < studioOrder.length - 1; i++) {
          if (p >= studioOrder[i].p && p <= studioOrder[i + 1].p) {
            a = studioOrder[i]; b = studioOrder[i + 1]; break;
          }
        }
        const k = THREE.MathUtils.clamp((p - a.p) / Math.max(0.001, b.p - a.p), 0, 1);
        const e = k * k * (3 - 2 * k);
        cPos.lerpVectors(tmpA.set(...a.cam.pos), tmpB.set(...b.cam.pos), e);
        cLook.lerpVectors(tmpA.set(...a.cam.look), tmpB.set(...b.cam.look), e);
        // Pull camera back & lift gaze slightly on portrait phones so the 3D scene frames cleanly above the bottom card!
        if (camera.aspect < 0.92) {
          const pull = THREE.MathUtils.clamp(1.18 / Math.max(0.45, camera.aspect), 1.08, 1.85);
          tmpA.subVectors(cPos, cLook).multiplyScalar(pull);
          cPos.copy(cLook).add(tmpA);
          cPos.x = THREE.MathUtils.clamp(cPos.x, -5.8, 5.8);
          cPos.z = THREE.MathUtils.clamp(cPos.z, -2.5, 7.6);
          cLook.y -= 0.45;
        }
      } else if (p < 1 / N_SEGS) {
        const zIntro = camera.aspect < 0.92 ? 27.5 : 25.5;
        cPos.set(0, 1.4, zIntro); cLook.set(0, -2.6, -12);
      } else if (p < 2 / N_SEGS) {
        const k = (p - 1 / N_SEGS) * N_SEGS;
        cPos.set(0, THREE.MathUtils.lerp(1.4, 2.8, k), THREE.MathUtils.lerp(25.5, 19.5, k));
        cLook.set(0, THREE.MathUtils.lerp(-2.6, 0.2, k), -14);
      } else if (p < 4 / N_SEGS) {
        const k = (p - 2 / N_SEGS) * (N_SEGS / 2);
        cPos.set(0, THREE.MathUtils.lerp(2.8, 3.8, k), THREE.MathUtils.lerp(26.0, 22.0, k));
        cLook.set(0, THREE.MathUtils.lerp(-0.8, -1.8, k), -12);
      } else if (p < nightBoundary) {
        // Smooth aerial push-in over Mumbai coastline, Marine Drive & Bandra–Worli Sea Link!
        const k = (p - mumbaiBoundary) * N_SEGS;
        cPos.set(THREE.MathUtils.lerp(camera.aspect < 0.92 ? -0.35 : -1.1, camera.aspect < 0.92 ? 0.35 : 0.8, k), THREE.MathUtils.lerp(2.0, 1.35, k), THREE.MathUtils.lerp(-4.2, -9.2, k));
        cLook.set(THREE.MathUtils.lerp(0.1, camera.aspect < 0.92 ? 0.3 : 1.4, k), THREE.MathUtils.lerp(1.1, 0.8, k), -25.5);
      } else {
        // Smooth cinematic push-in straight across blue-hour UAI Karjat Valley toward the glowing AI Lab & holographic neural core!
        const k = (p - nightBoundary) * N_SEGS;
        cPos.set(THREE.MathUtils.lerp(camera.aspect < 0.92 ? -0.25 : -0.9, camera.aspect < 0.92 ? 0.35 : 1.2, k), THREE.MathUtils.lerp(2.2, 1.5, k), THREE.MathUtils.lerp(-4.5, -9.8, k));
        cLook.set(THREE.MathUtils.lerp(0.1, camera.aspect < 0.92 ? 0.45 : 1.8, k), THREE.MathUtils.lerp(1.4, 1.5, k), -25.5);
      }

      // Animate floating 3D holographic AI neural core & drifting golden fireflies!
      if (space.nightGroup.visible && !reduced) {
        space.neuralCore.rotation.y = elapsed * 0.35;
        space.neuralCore.position.y = 3.65 + Math.sin(elapsed * 1.4) * 0.24;
        space.ring1.rotation.z = elapsed * 0.65;
        space.ring2.rotation.z = -elapsed * 0.48;
        space.ring3.rotation.y = elapsed * 0.25;
        space.fireflies.position.y = Math.sin(elapsed * 0.35) * 0.6;
        space.fireflies.rotation.y = elapsed * 0.03;
      }

      const snap = reduced || Math.abs(p - studioBoundary) < 0.01;
      camera.position.lerp(cPos, snap ? 1 : 0.11);
      smoothLook.lerp(cLook, snap ? 1 : 0.11);
      camera.lookAt(smoothLook);

      if (amberFadeRef.current) {
        const fade = Math.max(0, 1 - Math.abs(p - studioBoundary) / 0.022);
        amberFadeRef.current.style.opacity = (fade * fade * 0.94).toFixed(3);
      }

      renderer.render(inStudio ? studio.scene : space.scene, camera);
    };
    animate();

    return () => {
      cancelledIntro = true;
      cancelAnimationFrame(startRaf1);
      cancelAnimationFrame(startRaf2);
      cancelAnimationFrame(raf);
      if (introTL) introTL.kill();
      st.kill();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('wheel', onWheelTouch);
      window.removeEventListener('touchstart', onWheelTouch);
      stopTour();
      studio.disposeEnv();
      disposeObject3D(space.scene);
      disposeObject3D(studio.scene);
      renderer.dispose();
    };
  }, [jumpToSeg]);

  return (
    <>
      <div ref={flareRef} className="ref-flare" aria-hidden="true" />
      <canvas ref={canvasRef} id="ref-canvas" aria-label="Harsh Khamkar 3D portfolio" />
      <div ref={amberFadeRef} className="ref-amber-fade" aria-hidden="true" />

      {/* Exact 0.0–0.9s Reference Video Ring Preloader (012 -> 073 -> 100 -> Single Dot -> Galaxy) */}
      {introPhase !== 'done' && introPhase !== 'burst' && !simpleView && (
        <div className={`ring-intro-overlay ${introPhase === 'dot' ? 'is-dot' : ''}`} aria-hidden="true">
          <span className="ring-counter">{String(introPct).padStart(3, '0')}</span>
          <div className="ring-center">
            <svg className="ring-svg" viewBox="0 0 120 120">
              <circle className="ring-track" cx="60" cy="60" r="52" />
              <circle
                className="ring-progress"
                cx="60"
                cy="60"
                r="52"
                strokeDasharray={326.7}
                strokeDashoffset={326.7 * (1 - introPct / 100)}
              />
            </svg>
            <div
              className="ring-spark-arm"
              style={{ transform: `rotate(${(introPct / 100) * 360}deg)` }}
            >
              <span className="ring-spark-dot" />
            </div>
            <span className="ring-core-dot" />
          </div>
        </div>
      )}

      <header className={`ref-topbar ${inClosing || simpleView ? 'topbar-light' : ''} ${introPhase !== 'done' && !simpleView ? 'topbar-hidden' : ''}`} role="banner">
        <button type="button" className="ref-wordmark-sm" onClick={() => (simpleView ? setSimpleView(false) : jumpToSeg(0))}>
          {PROFILE.wordmark}
        </button>

        {!simpleView && (
          <nav className="ref-pill-nav" aria-label="Section shortcuts">
            {TOP_NAV.map((n) => (
              <button key={n.id} type="button" className="ref-nav-btn" onClick={() => handleNavClick(n.id)}>
                {n.label}
              </button>
            ))}
          </nav>
        )}

        <div className="ref-top-right">
          {!simpleView && (
            <>
              <span className="ref-gauge">{fps > 0 ? `${fps} FPS` : '--'} · {Math.round(progress * 100)}%</span>
              <button
                type="button"
                className={`ref-mini-btn sound-btn ${soundOn || musicOpen ? 'is-on' : ''}`}
                onClick={() => setMusicOpen((o) => !o)}
                aria-expanded={musicOpen}
                title="Open soundtrack player (High On You + ambient synth)"
              >
                {soundOn ? (
                  <span className="eq-bars" aria-hidden="true"><i /><i /><i /></span>
                ) : '♪'} <span className="hide-xs">Music</span>
              </button>
              <button type="button" className="ref-mini-btn" onClick={toggleTour} title="Auto-play 30s video tour">
                {tourActive ? '⏸' : '▶'}<span className="hide-xs"> {tourActive ? 'Stop' : 'Tour'}</span>
              </button>
              <button type="button" className="ref-mini-btn" onClick={() => replayRef.current()} title="Replay 0–1s intro" aria-label="Replay intro">↻</button>
            </>
          )}
          <button type="button" className="ref-mini-btn" onClick={() => setSimpleView((v) => !v)} aria-pressed={simpleView}>
            {simpleView ? '3D View' : <><span className="hide-xs">Simple View</span><span className="show-xs">Simple</span></>}
          </button>
        </div>
      </header>

      {!simpleView && (
        <main className={`ref-hud ${inClosing ? 'hud-muted' : ''}`} aria-live="polite">
          {/* 00 Intro */}
          <section className={`ref-stage ${segIdx === 0 ? 'active' : ''}`}>
            <div className="ref-center"><h1 className={`ref-mega ${wordmarkSolid ? 'solid' : ''}`}>{PROFILE.wordmark}</h1></div>
            <div className={`ref-corner-bl ${introPhase !== 'done' ? 'fade-init' : ''}`}><strong>{PROFILE.name}</strong><span>{PROFILE.city}</span></div>
            <button type="button" className={`ref-corner-br ${introPhase !== 'done' ? 'fade-init' : ''}`} onClick={() => jumpToSeg(1)}>{PROFILE.positioning} &nbsp; ↓</button>
          </section>

          {/* 01–02 WHY ME? */}
          <section className={`ref-stage ${segIdx === 1 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">WHY ME?</h2>
            <p className="ref-bl-note">From raw tables and research notebooks to deployed intelligent systems.</p>
          </section>

          <section className={`ref-stage ${segIdx === 2 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">WHY ME?</h2>
            <svg className="ref-const-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polyline points={CONSTELLATION_PILLARS.map((pt) => `${pt.x},${pt.y}`).join(' ')} fill="none" stroke="#FFE7B2" strokeWidth="0.32" />
            </svg>
            <div className="ref-const-nodes">
              {CONSTELLATION_PILLARS.map((pt) => (
                <div key={pt.id} className="ref-c-node" style={{ left: `${pt.x}%`, top: `${pt.y}%` }}>
                  <span className="ref-c-dot" /><strong>{pt.label}</strong><small>{pt.sub}</small>
                </div>
              ))}
            </div>
            <p className="ref-bl-note">{PROFILE.primaryStatement}</p>
          </section>

          {/* 03 Statement */}
          <section className={`ref-stage ${segIdx === 3 ? 'active' : ''}`}>
            <div className="ref-center"><h2 className="ref-statement">{PROFILE.heroStatement}</h2></div>
          </section>

          {/* 04 FROM MUMBAI */}
          <section className={`ref-stage ${segIdx === 4 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">FROM<br />MUMBAI</h2>
            <p className="ref-bl-note">Harsh Khamkar · B.Tech Data Science, Universal AI University (2028) · CGPA 8.17.</p>
            <div className="night-hud-chip" aria-hidden="true">
              <span className="night-live-dot" style={{ background: '#66C4FF', boxShadow: '0 0 12px 3px rgba(102,196,255,0.75)' }} />
              <div>
                <strong>MUMBAI · 19.0760° N, 72.8777° E</strong>
                <small>ARABIAN SEA COAST · BANDRA–WORLI SEA LINK</small>
              </div>
            </div>
          </section>

          {/* 05 BY NIGHT, I CREATE */}
          <section className={`ref-stage ${segIdx === 5 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">BY NIGHT,<br />I CREATE.</h2>
            <p className="ref-bl-note">Late nights at Universal AI University, Karjat Valley — models, dashboards, agents, and research.</p>
            <div className="night-hud-chip" aria-hidden="true">
              <span className="night-live-dot" />
              <div>
                <strong>AI LAB · 02:14 AM</strong>
                <small>NEURAL SYSTEMS ONLINE · KARJAT VALLEY</small>
              </div>
            </div>
          </section>

          {/* 06 COME IN. */}
          <section className={`ref-stage ${segIdx === 6 ? 'active' : ''}`}>
            <h2 className="ref-tl-head come-in-head">COME IN.</h2>
          </section>

          {/* 07 CV (t=14s) */}
          <section className={`ref-stage ${segIdx === 7 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">CV</h2>
            <CVTab />
          </section>

          {/* 08 LOOT (t=15s) */}
          <section className={`ref-stage ${segIdx === 8 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">LOOT</h2>
            <LootTab />
          </section>

          {/* 09 WEBSITES (t=16–17s) */}
          <section className={`ref-stage ${segIdx === 9 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">WEBSITES</h2>
            <WebsitesTab
              onSelectProject={setSelectedProject}
              onPreviewOnLaptop={(proj) => studioRef.current?.updateLaptopScreen(proj)}
              onOpenBifurcation={() => { audioEngine.playChime(); setBifurcationOpen(true); }}
            />
          </section>

          {/* 10 BUSINESS (t=18s) */}
          <section className={`ref-stage ${segIdx === 10 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">BUSINESS</h2>
            <BusinessTab onRingBell={triggerBellBounce} />
          </section>

          {/* 11 ARTICLES (t=19s) */}
          <section className={`ref-stage ${segIdx === 11 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">ARTICLES</h2>
            <ArticlesTab onSelectProject={setSelectedProject} />
          </section>

          {/* 12 AWARDS (t=20s) */}
          <section className={`ref-stage ${segIdx === 12 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">AWARDS</h2>
            <AwardsTab />
          </section>

          {/* 13 CONTACT — Red Typewriter (t=21s) */}
          <section className={`ref-stage ${segIdx === 13 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">CONTACT</h2>
            <ContactTypewriterTab />
          </section>

          {/* 14 RESOURCES — Bookshelf + Drawers (t=22s) */}
          <section className={`ref-stage ${segIdx === 14 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">RESOURCES</h2>
            <ResourcesTab onSelectProject={setSelectedProject} />
          </section>

          {/* 15 MEET — Striped Rug & Chessboard (t=23s) */}
          <section className={`ref-stage ${segIdx === 15 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">MEET</h2>
            <div className="studio-bl-card">
              <p>Sit down — ask about Explainable ML, Agentic AI, or football. Open to internships and research collaborations.</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="studio-cta">LinkedIn ↗</a>
                <a href={`mailto:${PROFILE.email}`} className="studio-cta" style={{ background: '#FFFFFF' }}>Email Harsh</a>
              </div>
            </div>
          </section>

          {/* 16 ABOUT — Panoramic Golden-Hour Universal AI University Window (t=24–25s) */}
          <section className={`ref-stage ${segIdx === 16 ? 'active' : ''}`}>
            <h2 className="ref-tl-head">ABOUT</h2>
            <div className="studio-bl-card wide dyn-card">
              <div className="tab-banner-wrap">
                <img src="./assets/images/uai_campus_window.jpg" alt="Universal AI University Karjat Valley campus at golden hour" className="tab-banner-img" />
                <span className="tab-banner-cap">Universal AI University · Karjat Valley, Maharashtra</span>
              </div>
              <p className="dyn-copy" style={{ marginBottom: 8 }}>{PROFILE.about}</p>
              <p className="dyn-copy"><strong>Interests:</strong> {PROFILE.researchInterests.join(' · ')}</p>
            </div>
          </section>

          {/* Persistent Room Bottom Numbered Strip while inside Studio */}
          {segIdx >= 6 && (
            <nav className="room-strip" aria-label="Studio objects">
              {ROOM_STRIP.map((it) => (
                <button
                  key={it.label}
                  type="button"
                  className={`room-strip-btn ${(it.action === 'bifurcation' ? bifurcationOpen : segIdx === it.seg) ? 'active' : ''}`}
                  onClick={() => {
                    if (it.action === 'bifurcation') {
                      audioEngine.playChime();
                      setBifurcationOpen(true);
                    } else {
                      jumpToSeg(it.seg);
                    }
                  }}
                >
                  {it.label}
                </button>
              ))}
            </nav>
          )}
        </main>
      )}

      {/* Dynamic Cursor Tooltip on 3D Studio Object Hover */}
      {hoverTip && !simpleView && !bifurcationOpen && !selectedProject && (
        <div
          className="cursor-hover-tip"
          style={{ left: Math.min(hoverTip.x + 14, window.innerWidth - 280), top: Math.max(18, hoverTip.y - 42) }}
          aria-hidden="true"
        >
          <span className="cht-dot" />
          {hoverTip.text}
        </div>
      )}

      <ProjectBifurcation
        open={bifurcationOpen}
        onClose={() => setBifurcationOpen(false)}
        onSelectProject={(proj) => setSelectedProject(proj)}
        onCastToPC={(proj) => {
          studioRef.current?.updateLaptopScreen(proj);
          jumpToSeg(9);
        }}
      />

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onStep={(dir) => {
          if (!selectedProject) return;
          const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
          const next = PROJECTS[(idx + dir + PROJECTS.length) % PROJECTS.length];
          audioEngine.playFlip();
          setSelectedProject(next);
        }}
      />
      <MusicDrawer
        open={musicOpen && !simpleView}
        soundOn={soundOn}
        onToggleSound={toggleSound}
        onClose={() => setMusicOpen(false)}
      />
      {simpleView && <SimpleView onClose={() => setSimpleView(false)} />}
      {!simpleView && (
        <>
          <div id="stage3-track" className="stage3-track" aria-hidden="true" />
          <ClosingBand onReplay={() => replayRef.current()} />
        </>
      )}
    </>
  );
}
