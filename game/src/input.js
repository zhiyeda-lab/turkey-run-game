// Gobble Run — input: keyboard and mouse/touch, translated into game
// intents (left, right, jump, duck, confirm). The game never reads raw
// events itself, so controls can change without touching the logic.
'use strict';

const Input = (() => {
  const listeners = { left: [], right: [], jump: [], duck: [], confirm: [] };

  function emit(name) {
    for (const fn of listeners[name]) fn();
  }

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': emit('left'); e.preventDefault(); break;
      case 'ArrowRight': case 'KeyD': emit('right'); e.preventDefault(); break;
      case 'ArrowUp': case 'KeyW': case 'Space': emit('jump'); e.preventDefault(); break;
      case 'ArrowDown': case 'KeyS': emit('duck'); e.preventDefault(); break;
      case 'Enter': emit('confirm'); break;
    }
  });

  // Mouse and touch: tap the left or right third to switch lanes,
  // swipe up to jump, swipe down to duck, tap the middle to jump.
  let touchStart = null;
  window.addEventListener('pointerdown', (e) => {
    touchStart = { x: e.clientX, y: e.clientY };
  });
  window.addEventListener('pointerup', (e) => {
    if (!touchStart) return;
    const dx = e.clientX - touchStart.x;
    const dy = e.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx)) {
      emit(dy < 0 ? 'jump' : 'duck');
      return;
    }
    if (Math.abs(dx) > 42) {
      emit(dx < 0 ? 'left' : 'right');
      return;
    }
    // A plain tap: steer by which third of the screen was tapped.
    const third = window.innerWidth / 3;
    if (e.clientX < third) emit('left');
    else if (e.clientX > third * 2) emit('right');
    else emit('jump');
  });

  return {
    on(name, fn) { listeners[name].push(fn); },
  };
})();
