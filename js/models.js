// Saare model code se bante hain: kai hisson ko jodkar ek geometry
import * as THREE from '../lib/three.module.js';
import { SHAPES } from './places.js';

function part(geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
  return { geo: geo.index ? geo.toNonIndexed() : geo, color: new THREE.Color(color) };
}
function join(parts) {
  const pos = [], nor = [], col = [];
  for (const { geo, color } of parts) {
    pos.push(...geo.attributes.position.array);
    nor.push(...geo.attributes.normal.array);
    for (let i = 0; i < geo.attributes.position.count; i++) col.push(color.r, color.g, color.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}
const box = (w, h, l) => new THREE.BoxGeometry(w, h, l);
const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const ball = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);
const cone = (r, h, n = 8) => new THREE.ConeGeometry(r, h, n);
const dome = r => new THREE.SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2);

const GOLD = 0xd9a441, GOLD2 = 0xc48a32, STONE = 0xb08a5a, DARK = 0x4a3320, MUD = 0xa86b3c, STRAW = 0xc9a24a;

export function scatterModels() {
  return {
    khejri: join([
      part(cyl(0.22, 0.38, 2.6), 0x6b4a2b, 0, 1.3),
      part(cyl(0.1, 0.16, 1.5), 0x6b4a2b, 0.5, 2.5, 0, 0, 0, -0.8),
      part(ball(1.5, 1), 0x667a35, 0, 3.7),
      part(ball(1.0, 1), 0x748a3c, 1.3, 3.2, 0.3),
      part(ball(0.9, 1), 0x5c6e30, -1.1, 3.3, -0.4),
    ]),
    jhaadi: join([
      part(ball(0.6), 0x7d8446, 0, 0.35), part(ball(0.45), 0x8a8f50, 0.55, 0.25, 0.2),
      part(ball(0.4), 0x6f763c, -0.45, 0.22, -0.3),
    ]),
    ghaas: join([-0.3, -0.1, 0.1, 0.3].map((x, i) =>
      part(cone(0.09, 0.8, 4), 0xbfa355, x, 0.35, (i % 2) * 0.25, (i % 2 - 0.5) * 0.4, 0, -x))),
    patthar: join([part(ball(1), 0x9c7b55, 0, 0.3), part(ball(0.55), 0x8a6c4b, 0.8, 0.15, 0.4)]),
    oont: join([
      part(box(0.9, 0.9, 1.9), 0xb58450, 0, 1.75),
      part(ball(0.6, 1), 0xa97945, 0, 2.3, -0.1),
      part(box(0.35, 1.3, 0.35), 0xb58450, 0, 2.4, 1.15, 0.6),
      part(box(0.4, 0.38, 0.75), 0xb58450, 0, 3.05, 1.7),
      part(box(0.95, 0.12, 0.8), 0x8e2430, 0, 2.23, -0.1),
      part(box(0.1, 0.8, 0.1), 0x6b4a2b, 0, 1.6, -1.0, 0.25),
      ...[[-0.3, 0.7], [0.3, 0.7], [-0.3, -0.7], [0.3, -0.7]].map(([x, z]) => part(box(0.2, 1.4, 0.22), 0x9c6f40, x, 0.7, z)),
    ]),
  };
}

function wall(parts, x1, z1, x2, z2, h, t, color, teeth) {
  const len = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(x2 - x1, z2 - z1);
  parts.push(part(box(t, h, len), color, (x1 + x2) / 2, h / 2, (z1 + z2) / 2, 0, a));
  if (teeth) for (let d = 1; d < len; d += 2.4)
    parts.push(part(box(t * 0.5, 0.9, 1.1), color, x1 + Math.sin(a) * d, h + 0.45, z1 + Math.cos(a) * d, 0, a));
}

export function markModels() {
  const fort = [];
  for (const [a, b, c, d] of [[-24, -18, -6, -18], [6, -18, 24, -18], [-24, 18, 24, 18], [-24, -18, -24, 18], [24, -18, 24, 18]])
    wall(fort, a, b, c, d, 10, 2.4, GOLD, true);
  for (const x of [-24, 24]) for (const z of [-18, 18]) fort.push(
    part(cyl(4.2, 5.2, 14, 12), GOLD2, x, 7, z), part(cyl(4.6, 4.6, 0.8, 12), GOLD, x, 14.2, z),
    part(dome(3), GOLD2, x, 14.6, z));
  for (const x of [-6, 6]) fort.push(part(cyl(2, 2.4, 12), GOLD2, x, 6, -18), part(dome(2.1), GOLD2, x, 12, -18));
  fort.push(part(box(13, 2.5, 2.6), GOLD, 0, 10.5, -18),
    part(box(14, 16, 12), GOLD, 0, 8, 6), part(box(9, 6, 8), GOLD2, 0, 19, 6), part(dome(4), GOLD, 0, 22, 6),
    part(cyl(0.12, 0.12, 5), DARK, 0, 28, 6), part(box(2.6, 1.4, 0.1), 0xd2451e, 1.4, 29.6, 6));
  for (const x of [-4, 0, 4]) for (const y of [5, 10, 13.5]) fort.push(part(box(1.4, 1.8, 0.3), DARK, x, y, -0.1));

  const khandar = [];
  wall(khandar, -9, -7, -9, 0, 4, 1.4, STONE); wall(khandar, -9, 0, -9, 7, 2.4, 1.4, STONE);
  wall(khandar, -9, 7, -2, 7, 3.4, 1.4, STONE); wall(khandar, -2, 7, 2, 7, 1.4, 1.4, STONE);
  wall(khandar, 9, -7, 9, 0, 2.8, 1.4, STONE);
  khandar.push(part(cyl(0.8, 0.9, 5), STONE, 3, 2.5, -3), part(box(2.2, 0.6, 2.2), STONE, 3, 5.2, -3),
    part(cyl(0.7, 0.7, 3.5), STONE, -2, 0.6, -4, 0, 0, 1.45));

  const chhatri = [part(cyl(5, 5.4, 0.6, 12), GOLD2, 0, 0.1), part(cyl(4.6, 4.6, 0.6, 12), GOLD, 0, 5.2),
    part(dome(3.8), GOLD, 0, 5.5), part(cone(0.35, 1.4), GOLD2, 0, 9.9)];
  for (const [x, z] of SHAPES.chhatri.solid) chhatri.push(part(cyl(0.3, 0.38, 5), GOLD, x, 2.6, z));

  const gaon = [part(cyl(2, 2.1, 1.3, 14), STONE, 0, 0.65), part(cyl(1.5, 1.5, 0.1, 14), 0x2b4a55, 0, 1.33),
    part(box(0.25, 3, 0.25), DARK, -1.8, 1.8), part(box(0.25, 3, 0.25), DARK, 1.8, 1.8), part(box(3.9, 0.22, 0.22), DARK, 0, 3.3)];
  for (const [x, z] of SHAPES.gaon.solid.slice(0, 4)) gaon.push(
    part(cyl(3, 3, 2.6, 14), MUD, x, 1.3, z), part(cone(3.9, 2.8, 14), STRAW, x, 4, z),
    part(box(1.1, 1.8, 0.4), DARK, x - Math.sign(x) * 2.9, 0.9, z, 0, Math.PI / 2));

  return { fort: join(fort), khandar: join(khandar), chhatri: join(chhatri), gaon: join(gaon) };
}
