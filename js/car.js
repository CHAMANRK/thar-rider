// Gaadi ki physics (Three.js se alag, taaki Node me test ho sake)
const GRAVITY = 18, TRAVEL = 0.35;
export const HALF_W = 1.05, HALF_L = 1.55, RIDE = 0.95;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createCar(heightAt, x = 0, z = 0, yaw = 0) {
  return { x, z, yaw, y: heightAt(x, z) + RIDE, vx: 0, vz: 0, vy: 0, speed: 0, sink: 0,
           steer: 0, pitch: 0, roll: 0, ground: heightAt(x, z) + RIDE, grounded: true };
}

export function stepCar(car, input, dt, heightAt, softAt = () => 0, solids = () => []) {
  car.steer += (input.steer - car.steer) * Math.min(1, dt * 8);
  const low = !!input.low;
  let fx = Math.sin(car.yaw), fz = Math.cos(car.yaw);
  let vF = car.vx * fx + car.vz * fz;          // aage ki speed
  let vL = -car.vx * fz + car.vz * fx;         // side me phisalna (+ = daayein)
  const soft = softAt(car.x, car.z);

  if (car.grounded) {
    const h = (side, front) => heightAt(car.x - fz * side + fx * front, car.z + fx * side + fz * front);
    const slope = (h(0, HALF_L) - h(0, -HALF_L)) / (2 * HALF_L);
    const sideSlope = (h(HALF_W, 0) - h(-HALF_W, 0)) / (2 * HALF_W);
    const pedal = input.gas || input.brake;

    // Phasna: narm ret me dheere-dheere 2H par pahiye dhans jaate hain
    let dig = -1;                                              // pakki zameen: bahar
    if (soft > 0.4) {
      if (low) dig = -0.6;
      else if (Math.abs(vF) >= 9) dig = -0.5;                  // momentum bachata hai
      else dig = pedal ? 0.55 * soft : 0;
    }
    car.sink = clamp(car.sink + dig * dt, 0, 1);

    // tez chadhai par 2H ki pakad kam
    const climb = input.brake ? -slope : slope;
    const traction = low ? 1 : clamp(1 - (climb - 0.22) * 4, 0.15, 1);
    const power = traction * (1 - car.sink * (low ? 0.3 : 0.95));
    const max = low ? 12 : 30;

    if (input.gas && vF < max) vF += (low ? 17 : 13) * power * dt;
    if (input.brake) {
      if (vF > 0.5) vF -= 24 * dt;
      else if (vF > (low ? -6 : -9)) vF -= (low ? 10 : 7) * power * dt;
    }
    vF -= slope * 9 * dt;
    let drag = pedal ? 0.25 : 0.9;
    drag += soft * (low ? 0.25 : 0.5) + car.sink * (low ? 0.8 : 4);
    vF *= Math.exp(-drag * dt);
    if (vF > max) vF -= (vF - max) * Math.min(1, 2 * dt);

    // side ki pakad: narm ret me zyada phisalti hai
    vL *= Math.exp(-(soft > 0.4 ? 2.8 : 6) * dt);
    vL -= sideSlope * 6 * dt;
    // khadi gaadi apni jagah ruki rahe
    if (!pedal && Math.hypot(vF, vL) < 0.6 && Math.abs(slope) < 0.35) vF = vL = 0;

    car.yaw -= car.steer * 1.7 * Math.min(1, Math.abs(vF) / 6) * Math.sign(vF) * dt;
  }
  car.vx = fx * vF - fz * vL;
  car.vz = fz * vF + fx * vL;
  car.x += car.vx * dt;
  car.z += car.vz * dt;
  fx = Math.sin(car.yaw); fz = Math.cos(car.yaw);
  // takkar: gaadi = aage aur peeche do gole
  const list = solids(car.x, car.z);
  for (const end of [1.1, -1.1]) {
    for (const [ox, oz, r] of list) {
      const dx = car.x + fx * end - ox, dz = car.z + fz * end - oz;
      const d = Math.hypot(dx, dz), gap = r + HALF_W - d;
      if (gap <= 0 || d === 0) continue;
      const nx = dx / d, nz = dz / d, into = car.vx * nx + car.vz * nz;
      car.x += nx * gap;
      car.z += nz * gap;
      if (into < 0) { car.vx -= nx * into * 1.2; car.vz -= nz * into * 1.2; }
    }
  }
  car.speed = car.vx * fx + car.vz * fz;

  // chaaron pahiyon ke neeche ki zameen
  const at = (side, front) => heightAt(car.x - fz * side * HALF_W + fx * front * HALF_L,
                                       car.z + fx * side * HALF_W + fz * front * HALF_L);
  const fl = at(-1, 1), fr = at(1, 1), rl = at(-1, -1), rr = at(1, -1);
  const ground = (fl + fr + rl + rr) / 4 + RIDE;
  const rate = clamp((ground - car.ground) / dt, -8, 8);
  car.ground = ground;

  // suspension: pahiye zameen tak pahunchte hain to spring, warna hawa me
  car.grounded = car.y - ground < TRAVEL;
  if (car.grounded) car.vy += ((ground - car.y) * 90 - (car.vy - rate) * 11) * dt;
  else car.vy -= GRAVITY * dt;
  car.y += car.vy * dt;
  if (car.y < ground - TRAVEL) {
    car.y = ground - TRAVEL;
    car.vy = Math.max(car.vy, rate);
  }

  if (car.grounded) {
    const k = Math.min(1, dt * 9);
    car.pitch += (Math.atan2((fl + fr - rl - rr) / 2, HALF_L * 2) - car.pitch) * k;
    car.roll += (Math.atan2((fr + rr - fl - rl) / 2, HALF_W * 2) - car.roll) * k;
  }
  return car;
}
