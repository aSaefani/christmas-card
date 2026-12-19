(() => {
  'use strict';
  const system = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.getElementById('enable-animation');
  const key = 'christmas-card-allow-motion';
  const motion = window.cardMotion = new EventTarget();
  let optedIn = false;

  function sync() {
    const reduce = system.matches && !optedIn;
    document.documentElement.classList.toggle('allow-motion', system.matches && optedIn);
    control.hidden = !system.matches;
    window.cardLanguage.text(control, reduce ? 'Aktifkan animasi' : 'Kurangi gerak');
    if (motion.matches === reduce) return;
    motion.matches = reduce;
    motion.dispatchEvent(new Event('change'));
  }
  function restore() {
    try { optedIn = localStorage.getItem(key) === 'true'; } catch (_) {}
    sync();
  }
  control.addEventListener('click', () => {
    optedIn = !optedIn;
    try { localStorage.setItem(key, String(optedIn)); } catch (_) {}
    sync();
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  if (system.addEventListener) system.addEventListener('change', sync);
  else system.addListener(sync);
  restore();

  // Some embedded tabs report visible but never deliver a frame. Race a
  // watchdog against each request and return to native timing as soon as it works.
  let stalled = false;
  motion.request = callback => {
    const job = {};
    const run = fallback => {
      if (job.done) return;
      motion.cancel(job);
      stalled = fallback;
      callback(performance.now());
    };
    job.frame = window.requestAnimationFrame?.(() => run(false));
    job.timer = setTimeout(() => run(true), stalled ? 34 : 400);
    return job;
  };
  motion.cancel = job => {
    if (!job || job.done) return;
    job.done = true;
    clearTimeout(job.timer);
    window.cancelAnimationFrame?.(job.frame);
  };
})();
