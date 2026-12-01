// Pixel Pantry Panic — input. Keyboard (arrows / WASD) and mouse/touch.
// One clear job: turn raw events into a tiny state object the world reads.

export function createInput(canvas) {
  const state = {
    left: false,
    right: false,
    mouseX: null,      // canvas-space x the pointer wants, or null
    pressed: false,    // a click / tap just happened (consumed by the game)
    anyKey: false,     // any key just pressed (consumed by the game)
  };

  const KEYMAP = {
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right',
  };

  window.addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) {
      state[KEYMAP[e.code]] = true;
      state.anyKey = true;
      e.preventDefault();
    } else if (e.code === 'Space' || e.code === 'Enter') {
      state.anyKey = true;
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (KEYMAP[e.code]) state[KEYMAP[e.code]] = false;
  });

  function pointerX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  canvas.addEventListener('pointermove', (e) => { state.mouseX = pointerX(e.clientX); });
  canvas.addEventListener('pointerdown', (e) => {
    state.mouseX = pointerX(e.clientX);
    state.pressed = true;
  });

  return state;
}
