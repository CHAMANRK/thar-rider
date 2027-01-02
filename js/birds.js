// Upar chakkar lagate cheel
import * as THREE from '../lib/three.module.js';

export function createBirds(scene) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x3a2717, side: THREE.DoubleSide });
  const wingGeo = s => new THREE.BufferGeometry().setFromPoints(
    [new THREE.Vector3(0, 0, 0.35), new THREE.Vector3(s * 1.7, 0, -0.1), new THREE.Vector3(0, 0, -0.3)]);
  const birds = [0, 1, 2, 3].map(i => {
    const bird = new THREE.Group(), left = new THREE.Mesh(wingGeo(-1), mat), right = new THREE.Mesh(wingGeo(1), mat);
    bird.add(left, right);
    scene.add(bird);
    return { bird, left, right, radius: 16 + i * 7, phase: i * 1.7, height: 9 + i * 1.8 };
  });
  const centre = new THREE.Vector2();
  let t = 0;
  return function update(dt, x, y, z) {
    if (!t) centre.set(x, z);
    t += dt;
    centre.lerp({ x, y: z }, Math.min(1, dt * 0.15)); // jhund dheere peeche aata hai
    for (const b of birds) {
      const a = t * 7 / b.radius + b.phase;
      b.bird.position.set(centre.x + Math.cos(a) * b.radius, y + b.height, centre.y + Math.sin(a) * b.radius + 20);
      b.bird.rotation.y = -a;
      const flap = Math.sin(t * 2 + b.phase) * 0.3;
      b.left.rotation.z = -flap;
      b.right.rotation.z = flap;
    }
  };
}
