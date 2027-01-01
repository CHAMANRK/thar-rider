// Gaadi ki physics (Three.js se alag, taaki Node me test ho sake)
const GRAVITY = 18, MAX_SPEED = 30, MAX_REVERSE = -9;
export const HALF_W = 1.05, HALF_L = 1.55, RIDE = 0.95;

export function createCar(heightAt) {
  return { x: 0, z: 0, y: heightAt(0, 0) + RIDE, vy: 0, yaw: 0, speed: 0,
           steer: 0, pitch: 0, roll: 0, grounded: true };
}

export function stepCar(car, input, dt, heightAt) {
  car.steer += (input.steer - car.steer) * Math.min(1, dt * 8);
  const fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);

  if (car.grounded) {
    if (input.gas) car.speed += 13 * dt;
    if (input.brake) car.speed -= (car.speed > 0.5 ? 24 : 7) * dt;
    const slope = (heightAt(car.x + fx * HALF_L, car.z + fz * HALF_L) -
                   heightAt(car.x - fx * HALF_L, car.z - fz * HALF_L)) / (2 * HALF_L);
    car.speed -= slope * 9 * dt;                              // chadhai dheemi, utraai tez
    const drag = (input.gas || input.brake) ? 0.25 : 0.9;     // ret ka resistance
    car.speed -= car.speed * drag * dt;
    const grip = Math.min(1, Math.abs(car.speed) / 6);
    // steer +1 = daayein
    car.yaw -= car.steer * 1.7 * grip * Math.sign(car.speed) * dt;
  }
  car.speed = Math.max(MAX_REVERSE, Math.min(MAX_SPEED, car.speed));
  car.x += Math.sin(car.yaw) * car.speed * dt;
  car.z += Math.cos(car.yaw) * car.speed * dt;

  // chaaron pahiyon ke neeche ki zameen
  const s = Math.sin(car.yaw), c = Math.cos(car.yaw);
  const at = (side, front) => heightAt(car.x - c * side * HALF_W + s * front * HALF_L,
                                       car.z + s * side * HALF_W + c * front * HALF_L);
  const fl = at(-1, 1), fr = at(1, 1), rl = at(-1, -1), rr = at(1, -1); // side +1 = daayan
  const ground = (fl + fr + rl + rr) / 4 + RIDE;

  const prevY = car.y;
  car.vy -= GRAVITY * dt;
  car.y += car.vy * dt;
  if (car.y <= ground) {
    car.y = ground;
    // zameen ke saath upar jaane ki speed; tez gaadi tile se uchhlegi
    car.vy = car.grounded ? Math.max(-4, Math.min(9, (ground - prevY) / dt)) : 0;
    car.grounded = true;
  } else {
    car.grounded = car.y - ground < 0.15;
  }

  if (car.grounded) {
    const k = Math.min(1, dt * 10);
    const pitch = Math.atan2((fl + fr - rl - rr) / 2, HALF_L * 2);
    const roll = Math.atan2((fr + rr - fl - rl) / 2, HALF_W * 2);
    car.pitch += (pitch - car.pitch) * k;
    car.roll += (roll - car.roll) * k;
  }
  return car;
}
