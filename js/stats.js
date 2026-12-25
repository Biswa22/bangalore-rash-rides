// Google Analytics events: button clicks and finished games. The Google tag itself, which counts page views, is at the top of index.html.
const Stats = (() => {
  const on = /(^|\.)bangalorerashrides\.in$/.test(location.hostname) && typeof gtag === 'function'; // no events from local copies
  if (!on) return { on, send() {} };
  const send = (name, info = {}) => gtag('event', name, info);
  // One event per button, named after it, so clicks read clearly in the Events report. Driving buttons are left out.
  const label = b => b.dataset.ride ? 'ride_' + b.dataset.ride : b.dataset.mode ? 'mode_' + b.dataset.mode : b.dataset.area ? 'road_' + AREAS[b.dataset.area].name : b.dataset.up ? 'upgrade_' + ['engine', 'tyres', 'body'][b.dataset.up]
    : { go: 'start', howBtn: 'how_to_play', soundBtn: 'sound', pauseBtn: 'pause', aidBtn: 'fight_moves_panel' }[b.id] || b.textContent;
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && !b.closest('#touch')) send('click_' + label(b).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 34)); }, true);
  return { on, send };
})();
