(() => {
  'use strict';
  const system = window.matchMedia('(prefers-reduced-motion: reduce)');
  const motion = window.cardMotion = new EventTarget();
  // Only an explicit legacy card setting freezes the scene. A device preference
  // limits ambient motion and still skips the envelope and particle sequences.
  motion.still = window.cardSettings?.motion === 'reduce';
  function sync() {
    const reduce = motion.still || system.matches;
    document.documentElement.classList.toggle('gentle-scene', reduce && !motion.still);
    document.documentElement.classList.toggle('reduce-motion', reduce);
    if (motion.matches === reduce) return;
    motion.matches = reduce;
    motion.dispatchEvent(new Event('change'));
  }
  if (system.addEventListener) system.addEventListener('change', sync);
  else system.addListener(sync);
  sync();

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
