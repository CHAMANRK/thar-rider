import * as THREE from '../lib/three.module.js';
import { heightAt } from './terrain.js';
import { scatterIn, markIn, camelsNear, FORT, MARK_CELL, SCATTER_CELL } from './places.js';
import { scatterModels, markModels } from './models.js';

const REACH = 7;

export function createScenery(scene) {
  const material = new THREE.MeshLambertMaterial({ vertexColors: true });
  // jagahein door se bhi dhundhli dikhti rahen
  const farMaterial = new THREE.MeshLambertMaterial({ vertexColors: true });
  farMaterial.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>',
      'gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 0.6 * smoothstep(fogNear, fogFar * 2.0, vFogDepth));');
  };

  const models = scatterModels(), instanced = {}, dummy = new THREE.Object3D();
  const max = { khejri: 300, jhaadi: 600, ghaas: 1000, patthar: 250, oont: 40 };
  for (const name in max) {
    const m = new THREE.InstancedMesh(models[name], material, max[name]);
    m.count = 0;
    m.frustumCulled = false;
    scene.add(m);
    instanced[name] = m;
  }
  const put = (mesh, x, z, turn, size, lift = 0) => {
    if (mesh.count >= mesh.instanceMatrix.count) return;
    dummy.position.set(x, heightAt(x, z) + lift, z);
    dummy.rotation.set(0, turn, 0);
    dummy.scale.setScalar(size);
    dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count++, dummy.matrix);
  };

  const shapes = markModels(), marks = new Map();
  let lastCell = '', lastMark = '';

  function refillScatter(px, pz) {
    const items = ['khejri', 'jhaadi', 'ghaas', 'patthar'];
    for (const n of items) instanced[n].count = 0;
    for (let cx = px - REACH; cx <= px + REACH; cx++)
      for (let cz = pz - REACH; cz <= pz + REACH; cz++)
        for (const o of scatterIn(cx, cz)) put(instanced[o.type], o.x, o.z, o.turn, o.size);
    for (const n of items) instanced[n].instanceMatrix.needsUpdate = true;
  }

  function refillMarks(px, pz) {
    const want = new Map([['fort', { type: 'fort', ...FORT }]]);
    for (let cx = px - 1; cx <= px + 1; cx++)
      for (let cz = pz - 1; cz <= pz + 1; cz++) {
        const m = markIn(cx, cz);
        if (m && m.type !== 'fort') want.set(cx + ',' + cz, m);
      }
    for (const [key, mesh] of marks) if (!want.has(key)) { scene.remove(mesh); marks.delete(key); }
    for (const [key, m] of want) {
      if (marks.has(key)) continue;
      const mesh = new THREE.Mesh(shapes[m.type], farMaterial);
      mesh.position.set(m.x, heightAt(m.x, m.z) - 0.2, m.z);
      scene.add(mesh);
      marks.set(key, mesh);
    }
  }

  return function update(x, z, time) {
    const cx = Math.round(x / SCATTER_CELL), cz = Math.round(z / SCATTER_CELL);
    if (cx + ',' + cz !== lastCell) { lastCell = cx + ',' + cz; refillScatter(cx, cz); }
    const mx = Math.round(x / MARK_CELL), mz = Math.round(z / MARK_CELL);
    if (mx + ',' + mz !== lastMark) { lastMark = mx + ',' + mz; refillMarks(mx, mz); }
    const camel = instanced.oont;
    camel.count = 0;
    for (const c of camelsNear(x, z, time)) put(camel, c.x, c.z, c.yaw, 1, Math.abs(Math.sin(c.step)) * 0.07);
    camel.instanceMatrix.needsUpdate = true;
  };
}
