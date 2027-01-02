// Din -> sunset -> raat. Auto me apne aap, button se turant badlo
import * as THREE from '../lib/three.module.js';

const DAY_LENGTH = 300; // ek poora chakkar, second me
const C = c => new THREE.Color(c);
const LOOKS = {
  din:    { sky: C(0xf2c58a), top: C(0xfff1d6), sun: C(0xffe0ae), sunPower: 2.4, fill: 1.1, sunY: 40, night: 0 },
  sunset: { sky: C(0xe8784a), top: C(0xffc39a), sun: C(0xff8a3d), sunPower: 1.9, fill: 0.8, sunY: 9, night: 0.2 },
  raat:   { sky: C(0x10162e), top: C(0x5566a0), sun: C(0x8fa4e8), sunPower: 0.5, fill: 0.45, sunY: 45, night: 1 },
};
// chakkar ke kis hisse me kaunsa rang
const KEYS = [[0, 'din'], [0.4, 'din'], [0.52, 'sunset'], [0.64, 'raat'], [0.9, 'raat'], [1, 'din']];
const ORDER = ['auto', 'din', 'sunset', 'raat'];

export function createSky(scene) {
  scene.background = LOOKS.din.sky.clone();
  scene.fog = new THREE.Fog(LOOKS.din.sky, 70, 190);
  const hemi = new THREE.HemisphereLight(0xfff1d6, 0x9a6a3a, 1.1);
  const sun = new THREE.DirectionalLight(0xffe0ae, 2.4);
  scene.add(hemi, sun);

  const pts = [];
  for (let i = 0; i < 500; i++) {
    const a = Math.random() * Math.PI * 2, up = 0.06 + Math.random() * 0.94, r = Math.sqrt(1 - up * up);
    pts.push(Math.cos(a) * r * 600, up * 600, Math.sin(a) * r * 600);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0 }));
  scene.add(stars);

  let mode = 'auto', time = 0, first = true;
  const now = { sky: C(0), top: C(0), sun: C(0), sunPower: 0, fill: 0, sunY: 0, night: 0 };

  return {
    next() { mode = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length]; return mode; },
    update(dt, cameraPosition) {
      time = (time + dt / DAY_LENGTH) % 1;
      let a = LOOKS[mode], b = a, t = 0;
      if (mode === 'auto') {
        const i = KEYS.findIndex(k => k[0] > time);
        a = LOOKS[KEYS[i - 1][1]]; b = LOOKS[KEYS[i][1]];
        t = (time - KEYS[i - 1][0]) / (KEYS[i][0] - KEYS[i - 1][0]);
      }
      const k = first ? 1 : Math.min(1, dt * 2); // button dabane par narmi se badle
      first = false;
      for (const key in now) {
        if (now[key].isColor) now[key].lerp(a[key].clone().lerp(b[key], t), k);
        else now[key] += (a[key] + (b[key] - a[key]) * t - now[key]) * k;
      }
      scene.background.copy(now.sky);
      scene.fog.color.copy(now.sky);
      hemi.color.copy(now.top);
      hemi.intensity = now.fill;
      sun.color.copy(now.sun);
      sun.intensity = now.sunPower;
      sun.position.set(-60, now.sunY, -25);
      stars.position.copy(cameraPosition);
      stars.material.opacity = Math.max(0, now.night * 1.4 - 0.4);
      return now.night;
    },
  };
}
