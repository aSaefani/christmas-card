(() => {
  'use strict';
  const ui = window.cardLanguage;

  const $ = (id) => document.getElementById(id);
  const giftDialog = $('gift-dialog');
  if (window.writing) return;
  const { setMusicLevel, rustlePaper, playGiftChime, celebrate } = window.christmasAudio;

  function stableKey(text) {
    // Content identity only, not a security or cryptographic boundary.
    let first = 2166136261;
    let second = 2246822519;
    for (let index = 0; index < text.length; index++) {
      first = Math.imul(first ^ text.charCodeAt(index), 16777619);
      second = Math.imul(second ^ text.charCodeAt(index), 3266489917);
    }
    return (first >>> 0).toString(36) + '-' + (second >>> 0).toString(36);
  }
  const letter = window.christmasLetter;
  const storageKey = 'sepucuk-gifts-' + stableKey(JSON.stringify(letter));

  const status = (message) => {
    if ($('status-note')) ui.text($('status-note'), message);
  };

  const letterDialog = $('letter-dialog');
  const revealDialog = $('reveal-dialog');
  let revealState = 'idle';
  let hasReadLetter = false;

  function calmScene(active) {
    document.body.classList.toggle('reading-letter', active);
    document.dispatchEvent(new CustomEvent('scene-reading', { detail: { active } }));
  }
  let revealController = null;
  let returnFocus = null;

  function setReveal(phase) {
    revealState = phase;
    document.body.dataset.reveal = phase;
    calmScene(phase === 'letter');
    document.dispatchEvent(new CustomEvent('letter-sequence', { detail: { phase } }));
  }

  function waitForReveal(milliseconds, signal) {
    return new Promise((resolve, reject) => {
      // Count only foreground time, just as the CSS animation does.
      let remaining = milliseconds;
      let started = 0;
      let timer = null;
      function cleanup() {
        clearTimeout(timer);
        document.removeEventListener('visibilitychange', syncTimer);
        signal.removeEventListener('abort', aborted);
      }
      function aborted() {
        cleanup();
        reject(new DOMException('Cancelled', 'AbortError'));
      }
      function syncTimer() {
        if (timer !== null) {
          clearTimeout(timer);
          remaining -= performance.now() - started;
          timer = null;
        }
        if (document.hidden) return;
        started = performance.now();
        timer = setTimeout(
          () => {
            cleanup();
            resolve();
          },
          Math.max(0, remaining),
        );
      }
      if (signal.aborted) return aborted();
      signal.addEventListener('abort', aborted, { once: true });
      document.addEventListener('visibilitychange', syncTimer);
      syncTimer();
    });
  }

  function cancelReveal() {
    if (revealState === 'idle' || revealState === 'letter') return;
    revealController?.abort();
    setReveal('idle');
    if (revealDialog.open) revealDialog.close();
    setMusicLevel(0.85);
    status('Suratmu tetap di sini. Buka lagi saat kamu siap.');
    if (motionEnabled && !sawMotionData) watchForMotion();
    if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
  }

  async function openLetter() {
    if (document.querySelector('dialog[open]') || revealState !== 'idle') return;
    clearTimeout(motionDataTimer);
    returnFocus = document.activeElement;
    revealController = new AbortController();
    const signal = revealController.signal;
    setReveal('gathering');
    setMusicLevel(0.4);
    status('');
    try {
      if (!reduceMotion.matches && !hasReadLetter) await waitForReveal(260, signal);
      if (!reduceMotion.matches && !hasReadLetter) {
        revealDialog.showModal();
        const sleigh = $('delivery-sleigh');
        if (sleigh && window.ChristmasFlight) {
          const ink = sleigh.getContext('2d');
          ink.clearRect(0, 0, sleigh.width, sleigh.height);
          window.ChristmasFlight.draw(ink, 310, 0, 82, 2);
        }
        setReveal('envelope');
        await waitForReveal(1120, signal);
        setReveal('opening');
        rustlePaper();
        await waitForReveal(680, signal);
      }
      if (signal.aborted) return;
      setReveal('letter');
      if (revealDialog.open) revealDialog.close();
      letterDialog.showModal();
      letterDialog.scrollTop = 0;
      setMusicLevel(0.22);
      document.dispatchEvent(new CustomEvent('letter-open'));
    } catch (error) {
      if (error.name !== 'AbortError') {
        cancelReveal();
        status(
          motionEnabled
            ? 'Goyangkan HP sekali lagi untuk membuka surat.'
            : 'Klik pohon sekali lagi untuk membuka surat.',
        );
      }
    }
  }

  function closeLetter() {
    letterDialog.close();
    finishReading();
  }
  $('close-letter')?.addEventListener('click', closeLetter);
  $('cancel-reveal').addEventListener('click', cancelReveal);
  revealDialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    cancelReveal();
  });
  revealDialog.addEventListener('close', () => {
    if (!revealDialog.open && (revealState === 'envelope' || revealState === 'opening'))
      cancelReveal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && revealState === 'gathering') cancelReveal();
  });

  function finishReading() {
    if (letterDialog.open || revealState !== 'letter') return;
    hasReadLetter = true;
    setReveal('idle');
    setMusicLevel(0.85);
    resetMotionTracking();
    cooldownUntil = Math.max(cooldownUntil, performance.now() + 1200);
    if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
    if (motionEnabled && !desktopTreeEnabled)
      ui.text($('tree-hint'), 'Goyangkan HP lagi untuk baca ulang.');
    else if (desktopTreeEnabled && hint)
      ui.text(
        hint,
        isTouchDevice ? 'Ketuk pohon untuk baca ulang.' : 'Klik pohon lagi untuk baca ulang.',
      );
    status('');
    document.dispatchEvent(
      new CustomEvent('constellation-reveal', { detail: { name: letter.recipient } }),
    );
  }
  letterDialog.addEventListener('close', finishReading);
  for (const dialog of [letterDialog, giftDialog]) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        if (dialog === letterDialog) closeLetter();
        else dialog.close();
      }
    });
  }

  const reduceMotion = window.cardMotion || window.matchMedia('(prefers-reduced-motion: reduce)');
  const gifts = {
    wish: {
      name: 'Bola salju',
      title: 'Tidak perlu kuat setiap waktu.',
      message:
        'Kalau hari ini kamu hanya sanggup beristirahat, itu juga cukup. Besok boleh dimulai dari satu langkah kecil.',
      art: String.raw`         . * .
      .-'''''''-.
    .'           '.
   /   .       .   \
  /        *        \
 |     .   ^   .     |
 |        /|\        |
 |  *    /___\    *  |
 |      / o o \      |
 |   . /_______\ .   |
  \      |   |      /
   '.  __|___|__  .'
     '-----------'
      /=========\
     /___________\
`.trimEnd(),
    },
    rudolph: {
      name: 'Rudolf',
      title: 'Rudolf, teman kecilmu.',
      message:
        'Rudolf tidak banyak bicara. Ia duduk menemanimu, dengan hidung merah yang menyala kecil.',
      art: String.raw`   \  |         |  /
    \ | |     | | /
 \   \|/       \|/   /
  '---\         /---'
       |       |
 .--.  | .---. |  .--.
 \   '-''     ''-'   /
  '.__/         \__.'
     /  o     o  \
    |             |
    |  .-''@''-.  |
     \ |       | /
      '._' v '_.'
         '---'`,
    },
    star: {
      name: 'Pohon Natal',
      title: 'Satu cahaya untukmu.',
      message:
        'Kamu tidak perlu menemukan semua jawaban malam ini. Simpan satu harapan kecil untuk besok.',
      art: String.raw`           *
          /|\
        --<+>--
          \|/
          /^\
         /   \
        / o o \
       /__._.__\
        / * * \
       / o o o \
      /..  *  ..\
     /___.._..___\
      / *     * \
     /   o o o   \
    / o         o \
   /___...._....___\
         |   |
        _|___|_`,
    },
  };

  function renderGiftArt(art, kind) {
    const output = document.createDocumentFragment();
    const lines = art.split('\n');
    lines.forEach((line, lineIndex) => {
      let text = '';
      for (let column = 0; column < line.length; column++) {
        const character = line[column];
        const isNose = kind === 'rudolph' && character === '@';
        const isSparkle = (kind === 'star' || kind === 'wish') && character === '*';
        const isBauble = kind === 'star' && character === 'o';
        const isEye = kind === 'rudolph' && character === 'o';
        if (isNose || isEye || isSparkle || isBauble) {
          if (text) output.append(document.createTextNode(text));
          const distance = Math.abs(column - 11);
          text = '';
          const detail = document.createElement('span');
          if (isNose) detail.className = 'rudolph-nose';
          else if (isEye) detail.className = 'rudolph-eye';
          else if (isBauble) {
            const color = (lineIndex + distance) % 2 ? 'ice' : 'ruby';
            detail.className = 'gift-bauble gift-bauble-' + color;
          } else detail.className = 'gift-sparkle';
          detail.textContent = character;
          const delay = kind === 'star' ? (lines.length - lineIndex) * 0.055 : -distance * 0.17;
          detail.style.setProperty('--sparkle-delay', delay + 's');
          output.append(detail);
        } else text += character;
      }
      if (text) output.append(document.createTextNode(text));
      if (lineIndex < lines.length - 1) output.append(document.createTextNode('\n'));
    });
    $('gift-art').replaceChildren(output);
  }
  let giftFocus = null;
  const giftArt = $('gift-art');
  giftArt?.addEventListener('click', () => {
    if (giftDialog.dataset.giftKind !== 'rudolph' || reduceMotion.matches) return;
    giftArt.animate(
      [{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '3deg' }, { rotate: '0deg' }],
      { duration: 550, easing: 'ease-in-out' },
    );
  });
  const giftButtons = [...document.querySelectorAll('[data-gift]')];
  const visitKey = storageKey + '-gifts-' + stableKey(letter.recipient);
  const opened = new Set();
  try {
    const previous = JSON.parse(localStorage.getItem(visitKey));
    if (Array.isArray(previous)) {
      for (const kind of previous) if (Object.hasOwn(gifts, kind)) opened.add(kind);
    }
  } catch (_) {
    /* A private session can still track this visit. */
  }

  function markOpened(button) {
    button.dataset.opened = 'true';
    ui.aria(button);
  }
  let celebrateOnClose = false;
  giftButtons.forEach((button) => {
    const kind = button.dataset.gift;
    if (letter.art && letter.art[kind] !== kind) {
      ui.aria(button, ['Merah', 'Kotak emas', 'Biru'][giftButtons.indexOf(button)]);
    }
    if (opened.has(kind)) markOpened(button);
    button.addEventListener('click', () => {
      if (revealState !== 'idle' || document.querySelector('dialog[open]')) return;
      const kind = button.dataset.gift;
      if (!opened.has(kind)) {
        opened.add(kind);
        markOpened(button);
        celebrateOnClose = opened.size === giftButtons.length;
        try {
          localStorage.setItem(visitKey, JSON.stringify([...opened]));
        } catch (_) {}
      }
      giftFocus = button;
      const art = letter.art?.[kind] || kind;
      renderGiftArt(gifts[art].art, art);
      giftDialog.dataset.giftKind = art;
      const note = letter.giftNotes?.[kind];
      const title = $('gift-title');
      title.parentElement.classList.toggle('personal', Boolean(note));
      title.classList.toggle('sr-only', Boolean(note));
      ui.text(title, note ? gifts[art].name : gifts[art].title);
      // User text stays literal even if it matches a translated interface label.
      $('gift-message').textContent = note || ui.t(gifts[art].message);
      $('bonus').hidden = opened.size !== giftButtons.length || !celebrateOnClose;
      giftDialog.showModal();
      if (!reduceMotion.matches && giftArt.animate) {
        for (let i = 0; i < 9; i++) {
          const spark = document.createElement('i');
          spark.className = 'gift-dust';
          spark.setAttribute('aria-hidden', 'true');
          spark.textContent = i % 2 ? '*' : '·';
          giftArt.parentElement.append(spark);
          const angle = (i * 2 * Math.PI) / 9;
          const flight = spark.animate(
            [
              { opacity: 0 },
              { opacity: 1, offset: 0.25 },
              {
                transform:
                  'translate(' +
                  Math.round(95 * Math.cos(angle)) +
                  'px,' +
                  Math.round(94 * Math.sin(angle) - 20) +
                  'px)',
                opacity: 0,
              },
            ],
            { duration: 730 + i * 19, easing: 'ease-out' },
          );
          flight.onfinish = () => spark.remove();
        }
      }
      giftDialog.scrollTop = 0;
      calmScene(true);
      setMusicLevel(0.4);
      playGiftChime(kind);
    });
  });
  $('close-gift').addEventListener('click', () => giftDialog.close());
  giftDialog.addEventListener('close', () => {
    if (giftDialog.open || revealState !== 'idle') return;
    giftDialog.querySelectorAll('.gift-dust').forEach((spark) => spark.remove());
    calmScene(false);
    setMusicLevel(0.85);
    giftFocus?.focus({ preventScroll: true });
    if (celebrateOnClose) {
      celebrateOnClose = false;
      document.body.classList.add('all-gifts');
      setTimeout(() => document.body.classList.remove('all-gifts'), 2000);
      celebrate();
    }
    if (giftFocus?.dataset.gift === 'star' && revealState === 'idle') {
      const rect = giftFocus.getBoundingClientRect();
      document.dispatchEvent(
        new CustomEvent('gift-star', {
          detail: { x: rect.left + rect.width / 2, y: rect.top },
        }),
      );
    }
  });
  let motionEnabled = false;
  let gravityEstimate = null;
  let previousSampleTime = null;
  let peakArmed = true;
  let peaks = [];
  let lastPeak = -1000;
  let cooldownUntil = 0;
  let motionDataTimer = 0;
  let sawMotionData = false;
  const shakeThreshold = 14;
  const rearmThreshold = 7;

  function resetMotionTracking() {
    gravityEstimate = null;
    previousSampleTime = null;
    peakArmed = true;
    peaks = [];
    lastPeak = -1000;
  }

  function handleMotion(event) {
    if (!motionEnabled || document.hidden) return;
    const valid = (sample) =>
      sample && ['x', 'y', 'z'].every((axis) => Number.isFinite(sample[axis]));
    const gravityFree = valid(event.acceleration);
    const acceleration = gravityFree ? event.acceleration : event.accelerationIncludingGravity;
    if (!valid(acceleration)) return;
    if (!acceleration) return;
    if (!sawMotionData) {
      sawMotionData = true;
      ui.text(
        hint,
        hasReadLetter
          ? 'Goyangkan HP lagi untuk baca ulang.'
          : 'Goyangkan HP 3 kali untuk membuka surat.',
      );
      clearTimeout(motionDataTimer);
      status('');
    }
    const current = [acceleration.x, acceleration.y, acceleration.z];
    if (!constellation.hidden || revealState !== 'idle' || giftDialog.open) {
      resetMotionTracking();
      return;
    }
    const now = performance.now();
    const elapsed = previousSampleTime === null ? 16 : now - previousSampleTime;
    previousSampleTime = now;
    let magnitude;
    if (gravityFree) {
      magnitude = Math.hypot(...current);
    } else {
      // Estimate slow gravity/orientation changes rather than differencing adjacent
      // samples: a smooth shake must work at both 30 Hz and 120 Hz sensor rates.
      if (!gravityEstimate || elapsed > 1000) gravityEstimate = [...current];
      const alpha =
        Math.min(200, Math.max(1, elapsed)) / (800 + Math.min(200, Math.max(1, elapsed)));
      gravityEstimate = gravityEstimate.map(
        (value, index) => value + alpha * (current[index] - value),
      );
      magnitude = Math.hypot(...current.map((value, index) => value - gravityEstimate[index]));
    }
    if (magnitude < rearmThreshold) peakArmed = true;
    if (now < cooldownUntil || !peakArmed || magnitude < shakeThreshold) return;
    peakArmed = false;
    if (now - lastPeak < 130) return;
    lastPeak = now;
    peaks = peaks.filter((time) => now - time < 1600);
    peaks.push(now);
    if (peaks.length >= 3) {
      peaks = [];
      cooldownUntil = now + 3500;
      openLetter();
    }
  }
  const Motion = window.DeviceMotionEvent;
  const hint = $('tree-hint');
  const tree = $('ascii-tree');
  const constellation = $('constellation');
  // Retain click/tap activation and allow keyboard users to use Space on this control only.
  tree?.addEventListener('keydown', (event) => {
    if (event.key !== ' ' || tree.getAttribute('role') !== 'button') return;
    event.preventDefault();
    if (!event.repeat) tree.click();
  });
  let requestingMotion = false;
  let desktopTreeEnabled = false;

  function enableDesktopTree() {
    if (desktopTreeEnabled) return;
    desktopTreeEnabled = true;
    const desktopPrompt =
      isTouchDevice && !isFineDesktop
        ? 'Ketuk pohon Natal untuk membuka suratmu.'
        : 'Klik pohon Natal untuk membuka suratmu.';
    if (hint) ui.text(hint, desktopPrompt);
    if (tree) {
      tree.setAttribute('role', 'button');
      tree.setAttribute('tabindex', '0');
      ui.aria(tree, desktopPrompt);
      tree.setAttribute('aria-keyshortcuts', 'Space');
      tree.addEventListener('click', openLetter);
    }
  }
  document.addEventListener('tree-restored', () => {
    resetMotionTracking();
    status('');
    if (motionEnabled && !sawMotionData) {
      enableDesktopTree();
      ui.text(hint, 'Ketuk pohon untuk baca ulang.');
    }
  });

  function watchForMotion() {
    clearTimeout(motionDataTimer);
    sawMotionData = false;
    motionDataTimer = setTimeout(() => {
      if (!document.hidden && !sawMotionData && constellation.hidden && revealState === 'idle') {
        enableDesktopTree();
        ui.text(hint, 'Ketuk pohon untuk membuka surat.');
      }
    }, 4000);
  }

  function enableMotion() {
    motionEnabled = true;
    resetMotionTracking();
    window.addEventListener('devicemotion', handleMotion, { passive: true });
    ui.text(hint, 'Goyangkan HP 3 kali untuk membuka surat.');
    tree.setAttribute('role', 'img');
    ui.aria(tree, 'Pohon Natal berhias lampu dan ornamen');
    tree.removeAttribute('tabindex');
    tree.removeAttribute('aria-keyshortcuts');
    tree.removeEventListener('click', requestMotion);
    status('');
    watchForMotion();
  }

  async function requestMotion(event) {
    if (requestingMotion || motionEnabled) return;
    requestingMotion = true;
    try {
      if ((await Motion.requestPermission()) === 'granted') {
        enableMotion();
        return;
      }
      if (event) status('Izin gerak belum diberikan. Kamu bisa buka tanpa goyangan.');
    } catch {
      if (event) status('Izin sensor belum tersedia. Ketuk pohon untuk mencoba lagi.');
    } finally {
      requestingMotion = false;
    }
    ui.text(hint, 'Ketuk pohon sekali untuk mengizinkan sensor gerak.');
    tree.setAttribute('role', 'button');
    tree.setAttribute('tabindex', '0');
    ui.aria(tree, 'Ketuk pohon sekali untuk mengizinkan sensor gerak.');
    tree.setAttribute('aria-keyshortcuts', 'Space');
    tree.addEventListener('click', requestMotion);
  }
  const isTouchDevice = window.navigator?.maxTouchPoints > 0;
  // Desktop browsers may expose both fine and coarse pointers (for example
  // touch-enabled PCs). The primary pointer decides whether a click opens the
  // letter directly; touch-only devices keep the shake interaction.
  const isFineDesktop = Boolean(window.matchMedia?.('(pointer: fine)').matches);
  if (hint && window.isSecureContext && Motion && isTouchDevice && !isFineDesktop) {
    const direct = $('read-direct');
    direct.hidden = false;
    direct.addEventListener('click', openLetter);
    if (typeof Motion.requestPermission === 'function') {
      requestMotion();
    } else enableMotion();
  } else {
    enableDesktopTree();
  }

  document.addEventListener('visibilitychange', () => {
    resetMotionTracking();
    if (document.hidden) {
      clearTimeout(motionDataTimer);
    } else {
      if (motionEnabled && constellation.hidden && revealState === 'idle') watchForMotion();
    }
  });
})();
