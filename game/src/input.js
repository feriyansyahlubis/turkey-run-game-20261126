// Gobble & Go — keyboard and mouse input.
// One job: turn keys and clicks into named, edge-triggered actions
// the game loop can read once per frame.

export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerJump = false;

  function keyName(event) {
    if (event.code === 'Space') return 'jump';
    if (event.code === 'ArrowUp' || event.code === 'KeyW') return 'jump';
    if (event.code === 'ArrowDown' || event.code === 'KeyS') return 'slide';
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') return 'dash';
    if (event.code === 'KeyX') return 'dash';
    if (event.code === 'Enter') return 'confirm';
    if (event.code === 'KeyR') return 'restart';
    if (event.code === 'KeyP') return 'pause';
    if (event.code === 'KeyM') return 'mute';
    if (event.code === 'KeyH') return 'hide';
    return null;
  }

  function onKeyDown(event) {
    const action = keyName(event);
    if (!action) return;
    if (action === 'jump' || action === 'slide' || action === 'dash') event.preventDefault();
    if (!event.repeat) pressed.add(action);
    held.add(action);
  }

  function onKeyUp(event) {
    const action = keyName(event);
    if (action) held.delete(action);
  }

  function onPointerDown(event) {
    event.preventDefault();
    pointerJump = true;
    pressed.add('jump');
    pressed.add('confirm');
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    isHeld(action) {
      return held.has(action);
    },
    wasPressed(action) {
      return pressed.has(action);
    },
    consumePointerJump() {
      const value = pointerJump;
      pointerJump = false;
      return value;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
