import assert from 'node:assert';
import { heightAt, softAt } from '../js/terrain.js';
import { createCar, stepCar } from '../js/car.js';
import { createFollow, stepFollow } from '../js/camera.js';
const flat = () => 0, soft = () => 1;
const run = (car, input, s, h = flat, sf) => { for (let i = 0; i < s * 60; i++) stepCar(car, input, 1 / 60, h, sf); return car; };
const idle = { steer: 0, gas: false, brake: false, low: false };
const gas = { ...idle, gas: true };

const a = run(createCar(flat), gas, 5);
assert(a.z > 30 && a.speed > 15, 'gas se aage badhe');
assert(run(createCar(flat), { ...gas, steer: 1 }, 1).x < 0, 'daayein mude');
assert(run(createCar(flat), { ...idle, brake: true }, 3).speed < 0, 'reverse');

const stuck = run(createCar(flat), gas, 6, flat, soft);
assert(stuck.sink > 0.8 && stuck.speed < 3, '2H me narm ret me phase');
run(stuck, { ...gas, low: true }, 4, flat, soft);
assert(stuck.sink === 0 && stuck.speed > 7, '4x4 LOW se nikle');

const d = createCar(heightAt);
for (let i = 0; i < 60 * 180; i++) {
  stepCar(d, { gas: true, brake: false, low: i % 900 > 600, steer: Math.sin(i / 200) }, 1 / 60, heightAt, softAt);
  assert([d.x, d.y, d.z, d.speed, d.pitch, d.roll].every(Number.isFinite));
  assert(d.y >= heightAt(d.x, d.z) - 2, 'zameen ke andar na ghuse');
}

// camera: speed badalne par bhi gaadi se doori same rahe (shake nahi)
const car = createCar(flat), f = createFollow(car);
for (let i = 0; i < 600; i++) {
  car.z += (i < 300 ? 30 : -9) / 120;
  const c = stepFollow(f, car, 1 / 120, flat);
  assert(Math.abs(car.z - c.z - 10) < 1e-9);
}
console.log('sab test pass');
