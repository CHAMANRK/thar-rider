import * as THREE from '../lib/three.module.js';

export function createDust(scene) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, '#ffffffff');
  grad.addColorStop(1, '#ffffff00');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c);
  const puffs = Array.from({ length: 80 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xf4dcae, transparent: true, depthWrite: false }));
    s.visible = false;
    scene.add(s);
    return { s, life: 0, v: new THREE.Vector3() };
  });
  let next = 0, carry = 0;

  return {
    emit(point, amount, dt) {
      carry += amount * dt;
      while (carry >= 1) {
        carry--;
        const p = puffs[next++ % puffs.length];
        p.life = 1;
        p.s.position.copy(point());
        p.v.set((Math.random() - 0.5) * 2, 0.8 + Math.random() * 1.5, (Math.random() - 0.5) * 2);
      }
    },
    update(dt) {
      for (const p of puffs) {
        p.life -= dt * 1.1;
        p.s.visible = p.life > 0;
        if (!p.s.visible) continue;
        p.s.position.addScaledVector(p.v, dt);
        p.s.scale.setScalar(0.6 + (1 - p.life) * 2.6);
        p.s.material.opacity = p.life * 0.75;
      }
    },
  };
}
