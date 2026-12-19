(() => {
  'use strict';
  const system = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.getElementById('enable-animation');
  const key = 'christmas-card-allow-motion';
  const motion = window.cardMotion = new EventTarget();
  const fixed = window.cardSettings?.motion;
  let preference = null;
  function sync() {
    // Only an explicit request to reduce animation travels with the link.
    // An automatic card still respects the reader's device accessibility setting.
    motion.setting = fixed || (preference === 'false' ? 'reduce' : 'auto');
    const reduce = motion.setting === 'reduce' || (system.matches && preference !== 'true');
    document.documentElement.classList.toggle('reduce-motion', reduce);
    if (control) {
      control.hidden = false;
      window.cardLanguage.text(control, reduce ? 'Aktifkan animasi' : 'Kurangi gerak');
    }
    if (motion.matches === reduce) return;
    motion.matches = reduce;
    motion.dispatchEvent(new Event('change'));
  }
  function restore() {
    try { preference = localStorage.getItem(key); } catch (_) {}
    sync();
  }
  control?.addEventListener('click', () => {
    preference = String(motion.matches);
    try { localStorage.setItem(key, preference); } catch (_) {}
    sync();
  });
  if (!fixed) {
    window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) restore();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  }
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
