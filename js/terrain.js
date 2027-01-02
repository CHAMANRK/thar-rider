import { markAt, SHAPES } from './places.js';
// Thar ke dunes: height sirf (x,z) se banti hai, isliye duniya anant hai
function hash(x, z) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = t => t * t * (3 - 2 * t);
export function noise(x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = fade(x - ix), fz = fade(z - iz);
  const a = hash(ix, iz), b = hash(ix + 1, iz);
  const c = hash(ix, iz + 1), d = hash(ix + 1, iz + 1);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}
function dunes(x, z) {
  const big = noise(x / 90, z / 90) * 11;                    // bade tile
  const ridge = 1 - Math.abs(noise(x / 45 + 7, z / 60) * 2 - 1);
  const small = noise(x / 14, z / 14) * 0.9;                 // chhote uchhaal
  return big + ridge * ridge * 4 + small;
}

// qile, gaon wagairah ke neeche zameen sapaat
const flatness = (x, z, m) => m ? 1 - fade(Math.max(0, Math.min(1, Math.hypot(x - m.x, z - m.z) / SHAPES[m.type].flat * 2 - 1))) : 0;
export function heightAt(x, z) {
  const h = dunes(x, z), m = markAt(x, z), f = flatness(x, z, m);
  return f ? h + (dunes(m.x, m.z) - h) * f : h;
}

// narm ret: 0 = pakki, 1 = bahut narm. Start ke paas hamesha pakki
const step01 = (a, b, v) => fade(Math.max(0, Math.min(1, (v - a) / (b - a))));
export function softAt(x, z) {
  return (1 - flatness(x, z, markAt(x, z))) * step01(0.6, 0.72, noise(x / 38 + 31, z / 38 + 17)) * step01(20, 40, Math.hypot(x, z));
}
