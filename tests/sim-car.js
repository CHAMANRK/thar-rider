import assert from 'node:assert';
import { heightAt } from '../js/terrain.js';
import { createCar, stepCar } from '../js/car.js';
const flat = () => 0;
const run = (car, input, s, h) => { for (let i = 0; i < s * 60; i++) stepCar(car, input, 1 / 60, h); return car; };
const idle = { steer: 0, gas: false, brake: false };

const a = run(createCar(flat), { ...idle, gas: true }, 5, flat);
assert(a.z > 30 && a.speed > 15, 'gas se aage badhe');
const r = run(createCar(flat), { ...idle, gas: true, steer: 1 }, 1, flat);
assert(r.x < 0, 'camera ke hisaab se daayein (-x) mude');
const b = run(createCar(flat), { ...idle, brake: true }, 3, flat);
assert(b.speed < 0, 'brake dabaye rakhne se reverse');

const d = createCar(heightAt);
for (let i = 0; i < 60 * 120; i++) {
  stepCar(d, { gas: true, brake: false, steer: Math.sin(i / 200) }, 1 / 60, heightAt);
  assert([d.x, d.y, d.z, d.speed, d.pitch, d.roll].every(Number.isFinite));
  assert(d.y >= heightAt(d.x, d.z) - 2, 'zameen ke andar na ghuse');
}
console.log('sab test pass');
