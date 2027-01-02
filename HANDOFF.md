# Thar Rider - HANDOFF

**Project:** Browser game, Rajasthan ke registan me SUV off-roading. Pehle free roam.
**Stack:** HTML/CSS/JS + Three.js (lib/ me rakha hai, CDN nahi). Koi build step nahi.
**Hosting:** GitHub Pages (main branch, root). Vercel nahi. Repo public.
**Live:** https://chamanrk.github.io/thar-rider/

## Layout
- index.html, style.css
- js/main.js (scene, SUV, camera, loop)
- js/car.js (physics), js/camera.js, js/ground.js (tukdon wali zameen), js/dust.js, js/places.js (kya kahan hai + takkar), js/models.js, js/scenery.js, js/sky.js, js/birds.js, js/terrain.js (dunes), js/input.js (touch + keyboard)
- tests/sim-car.js (chalane ke liye: node tests/sim-car.js)

## Rules
- Commit me Claude ka credit (Co-Authored-By, session link) na jodein
- Hinglish; build se pehle concept confirm
- Agla step tabhi jab pichla device test me pass ho
- Saare paths relative (GitHub Pages sub-folder ke liye)
- Har update pe ye file update karo

## Status
- [x] Step 1: dunes + SUV + camera + touch controls (device pe pass)
- [x] Step 2: shake fix, suspension, phisalna, narm ret me phasna, 4x4 LOW, dhool (device pe pass)

- [ ] Step 3: khejri/jhaadi/patthar, oont, cheel, qila/khandar/chhatri/gaon, din-sunset-raat (auto + button), takkar, compass (ban gaya, device test PENDING)

## Baaki
4. Challenge mode (checkpoints, timer, score), engine sound
