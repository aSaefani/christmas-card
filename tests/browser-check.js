async () => {
  const passed = [];
  const failures = [];
  const runtimeErrors = [];
  const catchError = event => runtimeErrors.push(event.message);
  window.addEventListener('error', catchError);
  const check = (condition, name) => { (condition ? passed : failures).push(name); };
  const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
  const until = async (condition, timeout = 4000) => { const start = performance.now(); while (!condition() && performance.now() - start < timeout) await wait(30); return condition(); };
  const find = id => document.getElementById(id);
  const tree = find('ascii-tree');

  // A detached host preview can report visible while delivering no frames.
  // Report that environment failure instead of mislabeling every animation.
  let probeFrames = 0;
  let probeId;
  const probe = () => { probeFrames++; if (probeFrames < 3) probeId = requestAnimationFrame(probe); };
  probeId = requestAnimationFrame(probe);
  for (let attempt = 0; attempt < 40 && probeFrames < 3; attempt++) await wait(50);
  cancelAnimationFrame(probeId);
  if (probeFrames < 3) {
    window.removeEventListener('error', catchError);
    return { blocked: 'Preview is not delivering animation frames', probeFrames, passed, failures, runtimeErrors };
  }

  check(!document.querySelector('#open-letter,#motion-toggle,#edit-letter'), 'Removed controls stay absent');
  check(document.querySelectorAll('[data-gift]').length === 3, 'Three accessible gift controls');
  const orbitContext = find('orbit-lights').getContext('2d');
  const originalPaint = orbitContext.fillText;
  const orbitPositions = [];
  orbitContext.fillText = function (glyph, x, y, ...rest) {
    orbitPositions.push({ glyph, x, y });
    return originalPaint.call(this, glyph, x, y, ...rest);
  };
  try { await until(() => orbitPositions.length >= 48); } finally { orbitContext.fillText = originalPaint; }
  check(orbitPositions.length >= 48 && orbitPositions.every(point => ['*', '+', 'o'].includes(point.glyph)) && orbitPositions[0].y !== orbitPositions[24].y, 'Spiral ornaments move, including behind branches');
  document.dispatchEvent(new PointerEvent('pointerdown', { clientX: 120, clientY: 170, pointerType: 'touch', bubbles: true }));
  const dust = find('stardust');
  await until(() => dust.getContext('2d').getImageData(0, 0, dust.width, dust.height).data.some((value, index) => index % 4 === 3 && value > 0));
  check(dust.getContext('2d').getImageData(0, 0, dust.width, dust.height).data.some((value, index) => index % 4 === 3 && value > 0), 'Touch produces bounded stardust');
  document.dispatchEvent(new PointerEvent('pointermove', { clientX: innerWidth - 10, clientY: 100, pointerType: 'mouse', bubbles: true }));
  await until(() => parseFloat(getComputedStyle(document.querySelector('.christmas-scene')).getPropertyValue('--tilt-x')) > 0);
  check(parseFloat(getComputedStyle(document.querySelector('.christmas-scene')).getPropertyValue('--tilt-x')) > 0, 'Pointer parallax moves scene');
  window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { gamma: 0, beta: 30 }));
  window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { gamma: -15, beta: 35 }));
  await until(() => parseFloat(getComputedStyle(document.querySelector('.christmas-scene')).getPropertyValue('--tilt-x')) < 0);
  check(parseFloat(getComputedStyle(document.querySelector('.christmas-scene')).getPropertyValue('--tilt-x')) < 0, 'Simulated phone tilt moves scene');

  tree.focus();
  tree.click();
  await until(() => find('reveal-dialog').open);
  find('cancel-reveal').click();
  await wait(100);
  check(document.body.dataset.reveal === 'idle' && !find('reveal-dialog').open, 'Cancelling the envelope restores the scene');
  await wait(850);
  check(!find('letter-dialog').open, 'Cancelled reveal never opens a delayed letter');

  tree.click(); tree.click();
  check(document.body.dataset.reveal === 'gathering', 'Repeated trigger starts only one light/snow sequence');
  await until(() => document.body.dataset.reveal === 'envelope');
  check(find('reveal-dialog').open && document.body.dataset.reveal === 'envelope', 'Envelope arrives after gathering');
  await until(() => document.body.dataset.reveal === 'opening');
  check(document.body.dataset.reveal === 'opening', 'Envelope opens before letter');
  await until(() => find('letter-dialog').open);
  check(find('letter-dialog').open && !find('reveal-dialog').open, 'Letter replaces envelope');
  find('close-letter').click();
  await until(() => !find('constellation').hidden);
  check(!find('constellation').hidden && find('constellation-name').textContent === find('letter-recipient').textContent, 'Closing letter reveals recipient constellation');
  const stars = find('name-stars');
  await until(() => stars.width > 0 && stars.height > 0 && stars.getContext('2d').getImageData(0, 0, stars.width, stars.height).data.some((value, index) => index % 4 === 3 && value > 0));
  check(stars.getContext('2d').getImageData(0, 0, stars.width, stars.height).data.some((value, index) => index % 4 === 3 && value > 0), 'Name is rendered as visible star points');

  find('return-to-tree').click();
  document.querySelector('[data-gift="wish"]').click();
  check(find('gift-dialog').open && find('gift-title').textContent.includes('kuat'), 'Red gift opens encouragement');
  find('close-gift').click();
  await wait(70);
  document.querySelector('[data-gift="rudolph"]').click();
  check(find('gift-dialog').open && find('gift-title').textContent.includes('Rudolf') && find('gift-art').textContent.includes('@') && find('gift-art').querySelector('.rudolph-nose'), 'Green gift opens Rudolph ASCII with a glowing red nose');
  find('close-gift').click();
  await wait(70);
  document.querySelector('[data-gift="star"]').click();
  await wait(70);
  check(find('gift-dialog').open && find('gift-title').textContent.includes('cahaya') && find('gift-art').textContent.trimEnd().endsWith('_|___|_') && find('gift-art').querySelector('.gift-sparkle') && find('gift-art').querySelectorAll('.gift-bauble').length >= 6, 'Gold gift opens a sparkling ASCII tree with ornaments');
  find('close-gift').click();
  check(await until(() => document.body.classList.contains('star-wish'), 1000), 'Closing the gold gift sends a wish to the visible star');

  const repeatStart = performance.now();
  tree.click();
  await until(() => find('letter-dialog').open, 1500);
  check(find('letter-dialog').open && performance.now() - repeatStart < 1500 && !find('reveal-dialog').open, 'Repeat reading skips the envelope sequence');
  check(document.body.classList.contains('reading-letter'), 'Reading calms the background');
  find('close-letter').click();
  check(!document.body.classList.contains('reading-letter') && find('tree-hint').textContent.includes('baca ulang'), 'Closing restores the scene and contextual hint immediately');
  check([...document.querySelectorAll('[data-gift]')].every(button => button.dataset.opened === 'true'), 'All opened gifts have a persistent visit marker');
  // Phone shaking is covered in the touch-enabled browser context in test_card.py.
  find('return-to-tree').click();
  check(!document.querySelector('.site-header'), 'Shared card has no editor menu');
  document.querySelector('[data-gift="star"]').click();
  const mute = document.querySelector('#gift-dialog .dialog-sound');
  if (!mute.hidden) {
    const initialMute = mute.textContent;
    mute.click();
    check(mute.textContent !== initialMute, 'Mute changes state');
    mute.click();
    check(mute.textContent === initialMute, 'Audio state restores');
  }
  find('close-gift').click();

  const responsive = [];
  for (const width of [320, 390, 768]) {
    const iframe = document.createElement('iframe');
    iframe.style.cssText = `position:fixed;left:-5000px;top:0;width:${width}px;height:900px;border:0`;
    iframe.src = `${location.pathname}?to=Nadia&test-width=${width}`;
    const loaded = new Promise((resolve, reject) => { iframe.onload = resolve; iframe.onerror = reject; });
    document.body.append(iframe);
    await loaded;
    const child = iframe.contentDocument;
    const fits = child.documentElement.scrollWidth <= iframe.contentWindow.innerWidth;
    responsive.push({ width, fits });
    iframe.remove();
  }
  check(responsive.every(result => result.fits), 'No overflow in real 320/390/768px iframe viewports');
  check(runtimeErrors.length === 0, 'No page runtime errors during checks');
  window.removeEventListener('error', catchError);
  return { passed, failures, responsive, runtimeErrors, total: passed.length + failures.length };
}
