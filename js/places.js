// Duniya me kya kahan hai (Three.js se alag, Node me test hota hai)
export function hash(x, z, n = 0) {
  let h = (Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(n, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
export const MARK_CELL = 260, SCATTER_CELL = 24;
export const FORT = { x: 0, z: 260 };

// har jagah ke thos hisse: [x, z, radius] (jagah ke beech se)
const line = (x1, z1, x2, z2, r) => {
  const n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / r);
  return Array.from({ length: n + 1 }, (_, i) => [x1 + (x2 - x1) * i / n, z1 + (z2 - z1) * i / n, r]);
};
export const SHAPES = {
  fort: { flat: 46, solid: [...line(-24, -18, -6, -18, 2), ...line(6, -18, 24, -18, 2), ...line(-24, 18, 24, 18, 2),
    ...line(-24, -18, -24, 18, 2), ...line(24, -18, 24, 18, 2),
    [-24, -18, 5], [24, -18, 5], [-24, 18, 5], [24, 18, 5], [0, 6, 9]] },
  khandar: { flat: 20, solid: [...line(-9, -7, -9, 7, 1), ...line(-9, 7, 2, 7, 1), ...line(9, -7, 9, 0, 1), [3, -3, 1]] },
  chhatri: { flat: 14, solid: [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * Math.PI / 3) * 3.6, Math.sin(i * Math.PI / 3) * 3.6, 0.45]) },
  gaon: { flat: 28, solid: [[-11, -6, 3.2], [9, -9, 3.2], [-6, 11, 3.2], [12, 7, 3.2], [0, 0, 2]] },
};

const cache = new Map();
export function markIn(cx, cz) {
  const key = cx + ',' + cz;
  if (!cache.has(key)) {
    let mark = null;
    if (cx === 0 && cz === 1) mark = { type: 'fort', x: FORT.x, z: FORT.z };
    else if (cx || cz) {
      const type = ['khandar', 'chhatri', 'gaon', null][Math.floor(hash(cx, cz, 5) * 3.999)];
      if (type) mark = { type, x: cx * MARK_CELL + (hash(cx, cz, 6) - 0.5) * 120,
                               z: cz * MARK_CELL + (hash(cx, cz, 7) - 0.5) * 120 };
    }
    cache.set(key, mark);
  }
  return cache.get(key);
}
export const markAt = (x, z) => markIn(Math.round(x / MARK_CELL), Math.round(z / MARK_CELL));

// ped, jhaadi, ghaas, patthar
export function scatterIn(cx, cz) {
  const out = [];
  for (let i = 0; i < 6; i++) {
    const r = hash(cx, cz, 10 + i);
    const x = (cx + hash(cx, cz, 20 + i) - 0.5) * SCATTER_CELL;
    const z = (cz + hash(cx, cz, 30 + i) - 0.5) * SCATTER_CELL;
    const type = r < 0.05 ? 'khejri' : r < 0.17 ? 'jhaadi' : r < 0.42 ? 'ghaas' : r < 0.46 ? 'patthar' : null;
    if (!type || Math.hypot(x, z) < 14) continue;
    const m = markAt(x, z);
    if (m && Math.hypot(x - m.x, z - m.z) < SHAPES[m.type].flat) continue;
    out.push({ type, x, z, size: 0.7 + hash(cx, cz, 40 + i) * 0.7, turn: hash(cx, cz, 50 + i) * 6.283 });
  }
  return out;
}

// oont ke jhund: chhote ghere me dheere chalte hain
const HERD_CELL = 130;
export function camelsNear(x, z, time, reach = 1) {
  const out = [], px = Math.round(x / HERD_CELL), pz = Math.round(z / HERD_CELL);
  for (let cx = px - reach; cx <= px + reach; cx++)
    for (let cz = pz - reach; cz <= pz + reach; cz++) {
      if (hash(cx, cz, 60) > 0.4) continue;
      const hx = cx * HERD_CELL + (hash(cx, cz, 61) - 0.5) * 70, hz = cz * HERD_CELL + (hash(cx, cz, 62) - 0.5) * 70;
      const m = markAt(hx, hz);
      if (Math.hypot(hx, hz) < 35 || (m && Math.hypot(hx - m.x, hz - m.z) < SHAPES[m.type].flat + 20)) continue;
      for (let i = 0; i < 2 + Math.floor(hash(cx, cz, 63) * 3); i++) {
        const radius = 5 + i * 3, a = time * 1.3 / radius + hash(cx, cz, 70 + i) * 6.283;
        out.push({ x: hx + Math.cos(a) * radius, z: hz + Math.sin(a) * radius, yaw: -a, step: time * 3 + i });
      }
    }
  return out;
}

const RADIUS = { khejri: 0.5, patthar: 0.9 };
export function solidsNear(x, z, time) {
  const out = [];
  const px = Math.round(x / SCATTER_CELL), pz = Math.round(z / SCATTER_CELL);
  for (let cx = px - 1; cx <= px + 1; cx++)
    for (let cz = pz - 1; cz <= pz + 1; cz++)
      for (const o of scatterIn(cx, cz)) if (RADIUS[o.type]) out.push([o.x, o.z, RADIUS[o.type] * o.size]);
  const m = markAt(x, z);
  if (m) for (const [dx, dz, r] of SHAPES[m.type].solid) out.push([m.x + dx, m.z + dz, r]);
  for (const c of camelsNear(x, z, time)) out.push([c.x, c.z, 1]);
  return out;
}
