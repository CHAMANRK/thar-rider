import * as THREE from '../lib/three.module.js';
import { heightAt, softAt } from './terrain.js';
import { createGround } from './ground.js';
import { createDust } from './dust.js';
import { createSky } from './sky.js';
import { createScenery } from './scenery.js';
import { createBirds } from './birds.js';
import { solidsNear, FORT } from './places.js';
import { createFollow, stepFollow } from './camera.js';
import { createCar, stepCar, HALF_W, HALF_L, RIDE } from './car.js';
import { createInput } from './input.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(65, 1, 0.5, 900);
const sky = createSky(scene);

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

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

// headlight: din me band (intensity 0)
const lamp = new THREE.SpotLight(0xffefc4, 0, 60, 0.55, 0.5, 1);
lamp.position.set(0, 0.4, 2);
lamp.target.position.set(0, -0.8, 14);
suv.add(lamp, lamp.target);

const input = createInput();
const updateGround = createGround(scene);
const dust = createDust(scene);
const updateScenery = createScenery(scene);
const updateBirds = createBirds(scene);
const skyBtn = document.getElementById('sky'), arrow = document.getElementById('arrow'), dist = document.getElementById('dist');
const NAMES = { auto: 'Auto', din: 'Din', sunset: 'Sunset', raat: 'Raat' };
skyBtn.addEventListener('click', () => { skyBtn.textContent = NAMES[sky.next()]; });
const solids = (x, z) => solidsNear(x, z, clock);
let clock = 0;
let car = createCar(heightAt), prev = { ...car };
let follow = createFollow(car);
const speedEl = document.getElementById('speed'), hintEl = document.getElementById('hint');
const view = {}, point = new THREE.Vector3();
let acc = 0, last = performance.now(), side = 1;
const STEP = 1 / 60;
updateGround(car.x, car.z, 81);

function frame(now) {
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
  acc += dt;
  last = now;
  input.update();
  if (input.reset) {
    car = createCar(heightAt, car.x, car.z, car.yaw);
    prev = { ...car };
    input.reset = false;
  }
  while (acc >= STEP) {
    prev = { ...car };
    clock += STEP;
    stepCar(car, input, STEP, heightAt, softAt, solids);
    acc -= STEP;
  }
  // do physics steps ke beech ki jagah dikhao (120Hz screen par bhi smooth)
  const a = acc / STEP;
  for (const k of ['x', 'y', 'z', 'yaw', 'pitch', 'roll', 'sink']) view[k] = prev[k] + (car[k] - prev[k]) * a;

  suv.position.set(view.x, view.y - view.sink * 0.35, view.z);
  suv.rotation.set(-view.pitch, view.yaw, view.roll);
  suv.updateMatrixWorld();

  // pedal dabane par phasi gaadi ke pahiye ghoomte rehte hain
  const slipping = car.sink > 0.2 && (input.gas || input.brake);
  const roll = slipping ? (input.gas ? 14 : -10) : car.speed;
  for (const w of wheels) {
    w.spin.rotation.x += roll * dt / 0.52;
    if (w.front) w.pivot.rotation.y = -car.steer * 0.5;
    const baseY = 0.52 - RIDE;
    point.set(w.pivot.position.x, baseY, w.pivot.position.z).applyMatrix4(suv.matrixWorld);
    w.pivot.position.y = baseY + Math.max(-0.3, Math.min(0.3, heightAt(point.x, point.z) + 0.52 - point.y));
  }

  const pace = Math.hypot(car.vx, car.vz);
  if (car.grounded && (pace > 4 || slipping)) {
    dust.emit(() => {
      side = -side;
      return point.set(side * HALF_W, -RIDE + 0.3, -HALF_L - 0.4).applyMatrix4(suv.matrixWorld);
    }, slipping ? 40 : Math.min(30, pace * (1 + softAt(car.x, car.z))), dt);
  }
  dust.update(dt);

  const c = stepFollow(follow, view, dt, heightAt);
  camera.position.set(c.x, c.y, c.z);
  camera.lookAt(view.x, c.lookY, view.z);

  updateGround(view.x, view.z);
  updateScenery(view.x, view.z, clock);
  updateBirds(dt, view.x, view.y, view.z);
  const night = sky.update(dt, camera.position);
  lamp.intensity = night * 60;
  document.body.classList.toggle('night', night > 0.5);
  const dx = FORT.x - view.x, dz = FORT.z - view.z;
  arrow.style.transform = `rotate(${follow.yaw - Math.atan2(dx, dz)}rad)`;
  dist.textContent = 'Qila ' + Math.round(Math.hypot(dx, dz)) + ' m';
  speedEl.textContent = Math.round(Math.abs(car.speed) * 3.6);
  const hint = car.sink > 0.4 && !input.low ? 'Ret me phas gaye! 4x4 LOW lagao' : '';
  if (hintEl.textContent !== hint) hintEl.textContent = hint;
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
