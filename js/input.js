export function createInput() {
  const keys = new Set(), touch = new Map();
  const state = { steer: 0, gas: false, brake: false, reset: false, low: false };
  const lowBtn = document.getElementById('low');
  const toggleLow = () => {
    state.low = !state.low;
    lowBtn.classList.toggle('on', state.low);
    lowBtn.textContent = state.low ? '4x4 LOW' : '2H';
  };
  lowBtn.addEventListener('pointerdown', toggleLow);
  const map = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'brake', KeyS: 'brake',
                ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  addEventListener('keydown', e => {
    if (map[e.code]) { keys.add(map[e.code]); e.preventDefault(); }
    if (e.code === 'KeyR') state.reset = true;
    if (e.code === 'KeyF' && !e.repeat) toggleLow();
  });
  addEventListener('keyup', e => keys.delete(map[e.code]));

  document.querySelectorAll('[data-key]').forEach(btn => {
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      touch.set(e.pointerId, btn.dataset.key);
      btn.classList.add('on');
    });
    const up = e => { touch.delete(e.pointerId); btn.classList.remove('on'); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => btn.addEventListener(n, up));
  });
  document.getElementById('reset').addEventListener('click', () => { state.reset = true; });
  addEventListener('blur', () => { keys.clear(); touch.clear(); });
  addEventListener('contextmenu', e => e.preventDefault());

  state.update = () => {
    const held = new Set([...keys, ...touch.values()]);
    state.gas = held.has('gas');
    state.brake = held.has('brake');
    state.steer = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0);
  };
  return state;
}
