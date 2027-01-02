// Zameen chhote tukdon me: ek frame me sirf thode naye bante hain, jhatka nahi lagta
import * as THREE from '../lib/three.module.js';
import { heightAt, softAt, noise } from './terrain.js';

const SIZE = 48, SEG = 24, R = 4;
const low = new THREE.Color(0xb9793f), high = new THREE.Color(0xeabb74);
const softColor = new THREE.Color(0xf3d9a4), tmp = new THREE.Color(), n = new THREE.Vector3();

export function createGround(scene) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  const live = new Map(), free = [];

  function build(cx, cz) {
    let mesh = free.pop();
    if (!mesh) {
      const g = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2);
      g.userData.base = g.attributes.position.array.slice();
      g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
      mesh = new THREE.Mesh(g, material);
      scene.add(mesh);
    }
    const g = mesh.geometry, { position, normal, color } = g.attributes, base = g.userData.base;
    for (let i = 0; i < position.count; i++) {
      const x = base[i * 3] + cx * SIZE, z = base[i * 3 + 2] + cz * SIZE, h = heightAt(x, z);
      position.setXYZ(i, x, h, z);
      n.set(heightAt(x - 1, z) - heightAt(x + 1, z), 2, heightAt(x, z - 1) - heightAt(x, z + 1)).normalize();
      normal.setXYZ(i, n.x, n.y, n.z);          // height se normal: tukdon ke beech lakeer nahi
      tmp.lerpColors(low, high, Math.min(1, h / 14)).lerp(softColor, softAt(x, z) * 0.85)
         .multiplyScalar(0.93 + noise(x / 2.5, z / 2.5) * 0.14);
      color.setXYZ(i, tmp.r, tmp.g, tmp.b);
    }
    position.needsUpdate = normal.needsUpdate = color.needsUpdate = true;
    g.computeBoundingSphere();
    mesh.visible = true;
    return mesh;
  }

  return function update(x, z, budget = 2) {
    const px = Math.round(x / SIZE), pz = Math.round(z / SIZE);
    for (const [key, t] of live) {
      if (Math.abs(t.cx - px) > R || Math.abs(t.cz - pz) > R) {
        t.mesh.visible = false;
        free.push(t.mesh);
        live.delete(key);
      }
    }
    const missing = [];
    for (let cx = px - R; cx <= px + R; cx++)
      for (let cz = pz - R; cz <= pz + R; cz++)
        if (!live.has(cx + ',' + cz)) missing.push([cx, cz, Math.hypot(cx - px, cz - pz)]);
    missing.sort((a, b) => a[2] - b[2]);
    for (const [cx, cz] of missing.slice(0, budget)) live.set(cx + ',' + cz, { cx, cz, mesh: build(cx, cz) });
  };
}
