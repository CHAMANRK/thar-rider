import * as THREE from '../lib/three.module.js';
import { heightAt, noise } from './terrain.js';
import { createCar, stepCar, HALF_W, HALF_L, RIDE } from './car.js';
import { createInput } from './input.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const SKY = 0xf2c58a;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 70, 170);
const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 400);

scene.add(new THREE.HemisphereLight(0xfff1d6, 0x9a6a3a, 1.1));
const sun = new THREE.DirectionalLight(0xffe0ae, 2.4);
sun.position.set(-60, 35, -25);
scene.add(sun);

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// Zameen: ek tukda jo gaadi ke saath khisakta hai
const SIZE = 360, SEG = 180, CELL = SIZE / SEG;
const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG).rotateX(-Math.PI / 2);
const pos = geo.attributes.position;
const base = pos.array.slice();
const colors = new Float32Array(pos.count * 3);
geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
const ground = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
ground.frustumCulled = false;
scene.add(ground);

const sandLow = new THREE.Color(0xb9793f), sandHigh = new THREE.Color(0xeabb74), tmp = new THREE.Color();
let gx = null, gz = null;
function updateGround(x, z) {
  const nx = Math.round(x / (CELL * 8)) * CELL * 8, nz = Math.round(z / (CELL * 8)) * CELL * 8;
  if (nx === gx && nz === gz) return;
  gx = nx; gz = nz;
  for (let i = 0; i < pos.count; i++) {
    const wx = base[i * 3] + gx, wz = base[i * 3 + 2] + gz, h = heightAt(wx, wz);
    pos.setXYZ(i, wx, h, wz);
    tmp.lerpColors(sandLow, sandHigh, Math.min(1, h / 14))
       .multiplyScalar(0.93 + noise(wx / 2.5, wz / 2.5) * 0.14);
    tmp.toArray(colors, i * 3);
  }
  pos.needsUpdate = true;
  geo.attributes.color.needsUpdate = true;
  geo.computeVertexNormals();
}

// SUV (apna design)
const mat = c => new THREE.MeshLambertMaterial({ color: c });
const suv = new THREE.Group();
function box(w, h, l, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat(color));
  m.position.set(x, y, z);
  suv.add(m);
}
const RED = 0x9e2f24, DARK = 0x222222, GLASS = 0x2f4550;
box(2.0, 0.65, 3.9, RED, 0, 0, 0);            // body
box(1.85, 0.7, 2.2, GLASS, 0, 0.65, -0.55);   // sheeshe
box(1.95, 0.15, 2.3, RED, 0, 1.07, -0.55);    // chhat
for (const x of [-0.93, 0.93]) for (const z of [0.5, -0.55, -1.6]) box(0.1, 0.7, 0.14, RED, x, 0.65, z);
box(1.6, 0.08, 1.9, DARK, 0, 1.25, -0.55);    // roof rack
box(2.1, 0.3, 0.25, DARK, 0, -0.2, 2.02);     // bumper
box(2.1, 0.3, 0.25, DARK, 0, -0.2, -2.02);
for (const x of [-0.65, 0.65]) {
  box(0.38, 0.2, 0.05, 0xfff3c4, x, 0.12, 1.97);
  box(0.25, 0.2, 0.05, 0xff3b30, x, 0.12, -1.97);
}
const wheels = [];
const tyreGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.42, 16).rotateZ(Math.PI / 2);
const hubGeo = new THREE.BoxGeometry(0.44, 0.5, 0.16);
for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
  const pivot = new THREE.Group(), spin = new THREE.Group();
  spin.add(new THREE.Mesh(tyreGeo, mat(DARK)), new THREE.Mesh(hubGeo, mat(0xb8b8b8)));
  pivot.add(spin);
  pivot.position.set(sx * HALF_W, 0.52 - RIDE, sz * HALF_L);
  suv.add(pivot);
  wheels.push({ pivot, spin, front: sz > 0 });
}
const spare = new THREE.Mesh(tyreGeo, mat(DARK));
spare.rotation.y = Math.PI / 2;
spare.position.set(0, 0.35, -2.2);
suv.add(spare);
suv.rotation.order = 'YXZ';
scene.add(suv);

const input = createInput();
let car = createCar(heightAt);
const speedEl = document.getElementById('speed');
const camPos = new THREE.Vector3(), want = new THREE.Vector3();
let first = true, acc = 0, last = performance.now();
const STEP = 1 / 60;

function frame(now) {
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  input.update();
  if (input.reset) {
    const { x, z, yaw } = car;
    car = { ...createCar(heightAt), x, z, yaw, y: heightAt(x, z) + RIDE };
    input.reset = false;
  }
  while (acc >= STEP) {
    stepCar(car, input, STEP, heightAt);
    wheels.forEach(w => { w.spin.rotation.x += car.speed * STEP / 0.52; });
    acc -= STEP;
  }
  suv.position.set(car.x, car.y, car.z);
  suv.rotation.set(-car.pitch, car.yaw, car.roll);
  wheels.forEach(w => { if (w.front) w.pivot.rotation.y = -car.steer * 0.5; });

  want.set(car.x - Math.sin(car.yaw) * 10, car.y + 4.5, car.z - Math.cos(car.yaw) * 10);
  want.y = Math.max(want.y, heightAt(want.x, want.z) + 2);
  if (first) { camPos.copy(want); first = false; } else camPos.lerp(want, 0.2);
  camPos.y = Math.max(camPos.y, heightAt(camPos.x, camPos.z) + 1.5);
  camera.position.copy(camPos);
  camera.lookAt(car.x, car.y + 1, car.z);

  updateGround(car.x, car.z);
  speedEl.textContent = Math.round(Math.abs(car.speed) * 3.6);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
