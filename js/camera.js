// Peechha karne wala camera. x/z me koi deri nahi (isi se shake hota tha),
// sirf ghoomna aur unchai smooth hoti hai. Har refresh rate par ek jaisa.
const DIST = 10, HEIGHT = 4.5;
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

export function createFollow(car) {
  return { yaw: car.yaw, y: car.y };
}
export function stepFollow(f, car, dt, heightAt) {
  const turn = Math.atan2(Math.sin(car.yaw - f.yaw), Math.cos(car.yaw - f.yaw));
  f.yaw += turn * ease(4, dt);
  f.y += (car.y - f.y) * ease(5, dt);
  const x = car.x - Math.sin(f.yaw) * DIST, z = car.z - Math.cos(f.yaw) * DIST;
  return { x, z, y: Math.max(f.y + HEIGHT, heightAt(x, z) + 2), lookY: f.y + 1 };
}
