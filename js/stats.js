// Google Analytics: page views, button clicks and finished games. Runs only on the live site.
// Paste the measurement ID (G-XXXXXXXXXX) between the quotes. While it is empty, nothing loads and nothing is sent.
const GA_ID = '';
const Stats = (() => {
  const on = /^G-[A-Z0-9]+$/.test(GA_ID) && /(^|\.)bangalorerashrides\.in$/.test(location.hostname);
  if (!on) return { on, send() {} };
  window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date()); gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false }); // the config call counts the page view
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.append(s);
  const send = (name, info = {}) => gtag('event', name, info);
  // One event per button, named after it, so clicks read clearly in the Events report. Driving buttons are left out.
  const label = b => b.dataset.ride ? 'ride_' + b.dataset.ride : b.dataset.mode ? 'mode_' + b.dataset.mode : b.dataset.area ? 'road_' + AREAS[b.dataset.area].name : b.dataset.up ? 'upgrade_' + ['engine', 'tyres', 'body'][b.dataset.up]
    : { go: 'start', howBtn: 'how_to_play', soundBtn: 'sound', pauseBtn: 'pause', aidBtn: 'fight_moves_panel' }[b.id] || b.textContent;
  addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && !b.closest('#touch')) send('click_' + label(b).trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 34)); }, true);
  return { on, send };
})();
