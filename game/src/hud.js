// Gobble Run — the HUD and screens: DOM overlays above the canvas.
// Score, distance, feathers and the farmer-danger meter while running;
// title, caught and escaped screens around the run.
'use strict';

const Hud = (() => {
  const el = (id) => document.getElementById(id);
  const hud = el('hud');
  const score = el('hud-score');
  const dist = el('hud-distance');
  const feathers = el('hud-feathers');
  const dangerFill = el('danger-fill');
  const dangerBox = el('danger');
  const zoneLabel = el('hud-zone');
  const toast = el('toast');

  let toastTimer = 0;

  function showScreen(id) {
    for (const s of ['screen-title', 'screen-caught', 'screen-escaped']) {
      el(s).classList.toggle('hidden', s !== id);
    }
    if (!id) for (const s of ['screen-title', 'screen-caught', 'screen-escaped']) el(s).classList.add('hidden');
  }

  return {
    showTitle() {
      hud.classList.add('hidden');
      showScreen('screen-title');
    },

    showEnd(kind, stats) {
      hud.classList.add('hidden');
      const prefix = kind === 'caught' ? 'caught' : 'escaped';
      el(prefix + '-stats').textContent =
        `Score ${stats.score} · Distance ${Math.floor(stats.distance)} m · Corn ${stats.corn}`;
      showScreen('screen-' + prefix);
    },

    startRun() {
      showScreen(null);
      hud.classList.remove('hidden');
    },

    // Called every frame with the live numbers.
    update(state) {
      score.textContent = state.score;
      dist.textContent = `${Math.floor(state.distance)} / ${CONFIG.escapeDistance} m`;
      feathers.textContent = '🪶'.repeat(state.feathers) + '✕'.repeat(CONFIG.startFeathers - state.feathers);
      zoneLabel.textContent = state.zone === 'kitchen' ? '🍳 THE KITCHEN' : '🌾 THE FARMYARD';
      // Danger: how much of the farmer's gap is left. Full bar = safe.
      const ratio = Math.max(0, Math.min(1, state.farmerGap / CONFIG.farmerMaxGap));
      dangerFill.style.width = `${ratio * 100}%`;
      dangerFill.style.background = ratio < 0.3 ? '#d62828' : ratio < 0.6 ? '#f59e0b' : '#7cb342';
      dangerBox.classList.toggle('panic', ratio < 0.3);
    },

    // A brief floating message in the middle of the screen ("+25 CORN!").
    showToast(text) {
      toast.textContent = text;
      toast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.add('hidden'), 900);
    },
  };
})();
