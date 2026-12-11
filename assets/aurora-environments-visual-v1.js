/* Independent, visibility-aware hardware animation playback. No live telemetry. */
(() => {
 'use strict';
 const figures = [...document.querySelectorAll('.au-env-page .au-env-figure')];
 if (!figures.length || !('IntersectionObserver' in window)) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const states = new Map();
 const update = (s) => {
  const paused = s.video.paused;
  s.button.textContent = s.failed ? 'Unavailable' : paused ? 'Play animation' : 'Pause animation';
  s.button.setAttribute('aria-label', `${s.failed ? 'Unavailable:' : paused ? 'Play' : 'Pause'} ${s.label}`);
  s.button.disabled = s.failed;
 };
 const sync = (s) => {
  if (s.failed) return;
  const shouldPlay = s.visible && !document.hidden && !s.manualPause && (!reduced.matches || s.explicitPlay);
  if (shouldPlay) {
   s.video.preload = 'auto';
   if (s.video.paused) s.video.play().catch(() => update(s));
  } else {
   s.video.pause();
   if (s.visible) s.video.preload = 'auto';
  }
  update(s);
 };
 const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
   const s = states.get(entry.target);
   s.visible = entry.isIntersecting && entry.intersectionRatio >= .2;
   sync(s);
  }
 }, { threshold: [0, .2] });
 for (const figure of figures) {
  const video = figure.querySelector('video');
  const button = figure.querySelector('.au-env-motion');
  const unavailable = figure.querySelector('.au-env-unavailable');
  const label = video.getAttribute('aria-label');
  const s = {video, button, label, failed: false, visible: false, manualPause: false, explicitPlay: false};
  states.set(figure.querySelector('.au-env-media'), s);
  video.controls = false;
  button.hidden = false;
  const fail = () => { s.failed = true; unavailable.hidden = false; update(s); };
  video.addEventListener('error', fail);
  video.querySelector('source')?.addEventListener('error', fail);
  video.addEventListener('play', () => { if (!s.visible || document.hidden || s.manualPause || (reduced.matches && !s.explicitPlay)) video.pause(); update(s); });
  video.addEventListener('pause', () => update(s));
  button.addEventListener('click', () => {
   if (video.paused) { s.manualPause = false; s.explicitPlay = true; }
   else { s.manualPause = true; s.explicitPlay = false; }
   sync(s);
  });
  if (video.error) fail();
  update(s);
  observer.observe(figure.querySelector('.au-env-media'));
 }
 document.addEventListener('visibilitychange', () => states.forEach(sync));
 reduced.addEventListener('change', () => states.forEach(s => { s.explicitPlay = false; sync(s); }));
})();
