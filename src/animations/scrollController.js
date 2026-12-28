import * as THREE from 'three';

export const SKY_KEYS = [
  { t: 0.31, top: '#1E3452', mid: '#DD825B', bot: '#FCE1B6', sunCol: '#FFD5A5', sunI: 2.2, fog: '#DFAA88' },
  { t: 0.52, top: '#2A556E', mid: '#E89B62', bot: '#F7DFB8', sunCol: '#FFC985', sunI: 2.85, fog: '#E3B082' },
  { t: 0.78, top: '#263B59', mid: '#D47349', bot: '#F6C080', sunCol: '#FFB067', sunI: 2.35, fog: '#C98A68' },
  { t: 1.0, top: '#161C30', mid: '#B94E35', bot: '#F49D52', sunCol: '#FF8D47', sunI: 1.55, fog: '#6C3D38' },
];

const c1 = new THREE.Color();
const c2 = new THREE.Color();

export function applySkyMood(p, skyUniforms, sunLight, fog) {
  let a = SKY_KEYS[0];
  let b = SKY_KEYS[SKY_KEYS.length - 1];
  for (let i = 0; i < SKY_KEYS.length - 1; i++) {
    if (p >= SKY_KEYS[i].t && p <= SKY_KEYS[i + 1].t) {
      a = SKY_KEYS[i]; b = SKY_KEYS[i + 1]; break;
    }
  }
  const k = Math.min(1, Math.max(0, (p - a.t) / Math.max(0.001, b.t - a.t)));
  skyUniforms.uTopColor.value.copy(c1.set(a.top)).lerp(c2.set(b.top), k);
  skyUniforms.uMidColor.value.copy(c1.set(a.mid)).lerp(c2.set(b.mid), k);
  skyUniforms.uBottomColor.value.copy(c1.set(a.bot)).lerp(c2.set(b.bot), k);
  sunLight.color.copy(c1.set(a.sunCol)).lerp(c2.set(b.sunCol), k);
  sunLight.intensity = THREE.MathUtils.lerp(a.sunI, b.sunI, k);
  sunLight.position.set(-10 + p * 4, 12.5 - p * 8.2, 7 - p * 11);
  fog.color.copy(c1.set(a.fog)).lerp(c2.set(b.fog), k);
}
