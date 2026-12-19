(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const giftDialog = $('gift-dialog');
  const label = (button, text) => {
    if (!button) return;
    const target = button.querySelector('[data-label]');
    (target || button).textContent = text;
  };
  let soundActive = false;
  let audioContext = null;
  let musicGain = null;
  let musicLevel = .85;
  const soundControls = document.querySelectorAll('#sound-toggle, .dialog-sound');
  const muteKey = 'sepucuk-natal-muted';
  let muted = false;
  try { muted = localStorage.getItem(muteKey) === 'true'; } catch (_) {}
  function isPlaying() {
    return !muted && audioContext?.state === 'running';
  }
  function updateSoundToggle() {
    const playing = isPlaying();
    const action = playing ? 'Bisukan' : muted ? 'Bunyikan' : 'Putar musik';
    for (const button of soundControls) {
      if (button.id === 'sound-toggle') {
        button.setAttribute('aria-label', action);
        if (muted || playing) button.setAttribute('aria-pressed', String(muted));
        else button.removeAttribute('aria-pressed');
        label(button, muted ? 'Dibisukan' : playing ? 'Suara aktif' : action);
      } else {
        label(button, action);
      }
    }
  }
  let melodyTimer = 0;
  let noteIndex = 0;
  const pitches = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99 };
  const opening = [['E',1],['E',1],['E',2],['E',1],['E',1],['E',2],['E',1],['G',1],['C',1.5],['D',.5],['E',4],['F',1],['F',1],['F',1.5],['F',.5],['F',1],['E',1],['E',1],['E',.5],['E',.5]];
  const notes = [...opening, ['E',1],['D',1],['D',1],['E',1],['D',2],['G',2], ...opening, ['G',1],['G',1],['F',1],['D',1],['C',4], [null,2]];
  let nextNoteTime = 0;
  const beat = 60 / 108;
  function setMusicLevel(level) {
    musicLevel = level;
    if (!audioContext || !musicGain) return;
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(muted ? 0 : level, audioContext.currentTime, muted ? .025 : .25);
  }
  function playBell(frequency, volume, when = audioContext?.currentTime, duration = 1.1) {
    if (muted || !audioContext || audioContext.state !== 'running') return;
    const now = when;
    for (const [ratio, strength] of [[1, 1], [2, 0.22], [3, 0.065]]) {
      const tone = audioContext.createOscillator();
      const gain = audioContext.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume * strength, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + .3);
      tone.connect(gain);
      gain.connect(musicGain);
      tone.start(now);
      tone.stop(now + duration + .4);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    }
  }
  function rustlePaper() {
    if (muted || audioContext?.state !== 'running' || !audioContext.createBuffer) return;
    const rate = audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, Math.floor(rate * .42), rate);
    const samples = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / samples.length;
      previous = .8 * previous + .2 * (Math.random() * 2 - 1);
      const envelope = Math.sin(Math.PI * t) ** 2 * (.6 + .4 * Math.cos(t * 14));
      samples[i] = previous * envelope * .065;
    }
    const paper = audioContext.createBufferSource();
    paper.buffer = buffer;
    paper.connect(musicGain);
    paper.onended = () => paper.disconnect();
    paper.start();
  }
  document.addEventListener('sleigh-pass', () => {
    if (muted || audioContext?.state !== 'running' || document.hidden) return;
    playBell(1567.98, .009, audioContext.currentTime, .15);
    playBell(2093, .006, audioContext.currentTime + .15, .13);
  });
  function startMelody() {
    updateSoundToggle();
    clearInterval(melodyTimer);
    melodyTimer = 0;
    if (audioContext?.state !== 'running' || document.hidden || muted) return;
    if (!soundActive && musicLevel === .85) {
      const now = audioContext.currentTime;
      musicGain.gain.setValueAtTime(0, now);
      musicGain.gain.setTargetAtTime(musicLevel, now, .26);
    }
    soundActive = true;
    const schedule = () => {
      if (audioContext.state !== 'running' || document.hidden) return;
      if (nextNoteTime < audioContext.currentTime) nextNoteTime = audioContext.currentTime + .04;
      while (nextNoteTime < audioContext.currentTime + .25) {
        const [pitch, beats] = notes[noteIndex];
        if (pitch) {
          playBell(pitches[pitch], .031, nextNoteTime, beats * beat * .95);
          if (beats >= 2) playBell(pitches[pitch] / 4, .014, nextNoteTime + .045, beats * beat);
        }
        nextNoteTime += beats * beat;
        noteIndex = (noteIndex + 1) % notes.length;
      }
    };
    schedule();
    melodyTimer = setInterval(schedule, 80);
  }
  async function startMusic() {
    if (muted || document.hidden || (isPlaying() && melodyTimer)) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!audioContext || audioContext.state === 'closed') {
        nextNoteTime = 0;
        audioContext = new Audio();
        musicGain = audioContext.createGain();
        musicGain.gain.value = musicLevel;
        musicGain.connect(audioContext.destination);
        audioContext.addEventListener('statechange', startMelody);
      }
      if (audioContext.state !== 'running') await audioContext.resume();
      if (!melodyTimer) startMelody();
    } catch (_) { /* Music can retry on the next touch. */ }
  }
  const chimes = {
    wish: [1046.5, 1318.51, 1567.98],
    rudolph: [783.99, 659.25, 1046.5],
    star: [783.99, 1174.66, 1567.98]
  };
  async function playGiftChime(kind) {
    await startMusic();
    if (muted || document.hidden || !giftDialog.open || audioContext?.state !== 'running') return;
    const when = audioContext.currentTime;
    chimes[kind].forEach((pitch, index) => {
      playBell(pitch, .074 - index * .013, when + index * .085, .32);
    });
  }
  function stopSchedule() {
    clearInterval(melodyTimer);
    melodyTimer = 0;
    nextNoteTime = 0;
  }
  function applyMute(value) {
    muted = value;
    setMusicLevel(musicLevel);
    if (muted) stopSchedule();
    else if (!document.hidden) startMusic();
    updateSoundToggle();
  }
  function toggleSound(event) {
    event.stopPropagation();
    applyMute(isPlaying());
    try { localStorage.setItem(muteKey, String(muted)); } catch (_) {}
  }
  window.addEventListener?.('storage', event => {
    if (event.key === muteKey) applyMute(event.newValue === 'true');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSchedule();
      if (audioContext?.state === 'running') audioContext.suspend().catch(() => {});
    } else startMusic();
  });
  window.addEventListener?.('pageshow', event => {
    if (!event.persisted) return;
    try { muted = localStorage.getItem(muteKey) === 'true'; } catch (_) {}
    applyMute(muted);
  });
  if (window.AudioContext || window.webkitAudioContext) {
    updateSoundToggle();
    for (const button of soundControls) {
      button.hidden = false;
      button.addEventListener('click', toggleSound);
    }
  }
  // A blocked resume can stay pending. Retry on a gesture using the same context.
  function unlockMusic(event) {
    if (muted || isPlaying() || event.target.closest?.('#sound-toggle, .dialog-sound')) return;
    startMusic();
  }
  document.addEventListener('pointerup', unlockMusic, { passive: true });
  document.addEventListener('click', unlockMusic);
  startMusic();

  if (window.writing) {
    document.addEventListener('scene-reading', event => setMusicLevel(event.detail.active ? .22 : .85));
    return;
  }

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

  const status = (message) => { if ($('status-note')) $('status-note').textContent = message; };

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
        timer = setTimeout(() => {
          cleanup();
          resolve();
        }, Math.max(0, remaining));
      }
      if (signal.aborted) return aborted();
      signal.addEventListener('abort', aborted, {once:true});
      document.addEventListener('visibilitychange', syncTimer);
      syncTimer();
    });
  }
  function cancelReveal() {
    if (revealState === 'idle' || revealState === 'letter') return;
    revealController?.abort();
    setReveal('idle');
    if (revealDialog.open) revealDialog.close();
    setMusicLevel(.85);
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
    setMusicLevel(.4);
    status('');
    try {
      if (!reduceMotion.matches && !hasReadLetter) await waitForReveal(390, signal);
      if (!reduceMotion.matches && !hasReadLetter) {
        revealDialog.showModal();
        const star = $('ascii-tree').querySelector('.star-core').getBoundingClientRect();
        const stage = revealDialog.querySelector('.envelope-stage').getBoundingClientRect();
        revealDialog.style.setProperty('--launch-x', `${star.left + star.width / 2 - stage.left - stage.width / 2}px`);
        revealDialog.style.setProperty('--launch-y', `${star.top + star.height / 2 - stage.top - stage.height / 2}px`);
        setReveal('envelope');
        await waitForReveal(520, signal);
        setReveal('opening');
        rustlePaper();
        await waitForReveal(680, signal);
      }
      if (signal.aborted) return;
      setReveal('letter');
      if (revealDialog.open) revealDialog.close();
      letterDialog.showModal();
      letterDialog.scrollTop = 0;
      setMusicLevel(.22);
      document.dispatchEvent(new CustomEvent('letter-open'));
    } catch (error) {
      if (error.name !== 'AbortError') { cancelReveal(); status(motionEnabled ? 'Goyangkan HP sekali lagi untuk membuka surat.' : 'Klik pohon sekali lagi untuk membuka surat.'); }
    }
  }
  function closeLetter() { letterDialog.close(); finishReading(); }
  $('close-letter')?.addEventListener('click', closeLetter);
  $('cancel-reveal').addEventListener('click', cancelReveal);
  revealDialog.addEventListener('cancel', event => { event.preventDefault(); cancelReveal(); });
  revealDialog.addEventListener('close', () => {
    if (!revealDialog.open && (revealState === 'envelope' || revealState === 'opening')) cancelReveal();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && revealState === 'gathering') cancelReveal(); });
  function finishReading() {
    if (letterDialog.open || revealState !== 'letter') return;
    hasReadLetter = true;
    setReveal('idle');
    setMusicLevel(.85);
    resetMotionTracking();
    cooldownUntil = Math.max(cooldownUntil, performance.now() + 1200);
    if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
    if (motionEnabled && !desktopTreeEnabled) $('tree-hint').textContent = 'Goyangkan HP lagi untuk baca ulang.';
    else if (desktopTreeEnabled && hint) hint.textContent = isTouchDevice ? 'Ketuk pohon untuk baca ulang.' : 'Klik pohon lagi untuk baca ulang.';
    status('');
    document.dispatchEvent(new CustomEvent('constellation-reveal', { detail: { name: letter.recipient } }));
  }
  letterDialog.addEventListener('close', finishReading);
  for (const dialog of [letterDialog, giftDialog]) {
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        if (dialog === letterDialog) closeLetter(); else dialog.close();
      }
    });
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gifts = {
    wish: {
      title: 'Tidak perlu kuat setiap waktu.',
      message: 'Kalau hari ini kamu hanya sanggup beristirahat, itu juga cukup. Besok boleh dimulai dari satu langkah kecil.',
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
`.trimEnd()
    },
    rudolph: {
      title: 'Rudolf, teman kecilmu.',
      message: 'Rudolf tidak banyak bicara. Ia duduk menemanimu, dengan hidung merah yang menyala kecil.',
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
         '---'`
    },
    star: {
      title: 'Satu cahaya untukmu.',
      message: 'Kamu tidak perlu menemukan semua jawaban malam ini. Simpan satu harapan kecil untuk besok.',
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
        _|___|_`
    }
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
          const delay = kind === 'star' ? (lines.length - lineIndex) * .055 : -distance * .17;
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
    giftArt.animate([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '3deg' }, { rotate: '0deg' }],
      { duration: 550, easing: 'ease-in-out' });
  });
  const giftButtons = [...document.querySelectorAll('[data-gift]')];
  const visitKey = storageKey + '-gifts-' + stableKey(letter.recipient);
  const opened = new Set();
  try {
    const previous = JSON.parse(localStorage.getItem(visitKey));
    if (Array.isArray(previous)) {
      for (const kind of previous) if (Object.hasOwn(gifts, kind)) opened.add(kind);
    }
  } catch (_) { /* A private session can still track this visit. */ }
  function markOpened(button) {
    button.dataset.opened = 'true';
    button.setAttribute('aria-label', button.getAttribute('aria-label') + '. Sudah dibuka');
  }
  let celebrateOnClose = false;
  giftButtons.forEach(button => {
    if (opened.has(button.dataset.gift)) markOpened(button);
    button.addEventListener('click', () => {
      if (revealState !== 'idle' || document.querySelector('dialog[open]')) return;
      const kind = button.dataset.gift;
      if (!opened.has(kind)) {
        opened.add(kind);
        markOpened(button);
        celebrateOnClose = opened.size === giftButtons.length;
        try { localStorage.setItem(visitKey, JSON.stringify([...opened])); } catch (_) {}
      }
      giftFocus = button;
      renderGiftArt(gifts[kind].art, kind);
      giftDialog.dataset.giftKind = kind;
      $('gift-title').textContent = gifts[kind].title;
      $('gift-message').textContent = gifts[kind].message;
      giftDialog.showModal();
      giftDialog.scrollTop = 0;
      calmScene(true);
      setMusicLevel(.4);
      playGiftChime(kind);
    });
  });
  $('close-gift').addEventListener('click', () => giftDialog.close());
  giftDialog.addEventListener('close', () => {
    if (giftDialog.open || revealState !== 'idle') return;
    calmScene(false);
    setMusicLevel(.85);
    giftFocus?.focus({ preventScroll: true });
    if (celebrateOnClose) {
      celebrateOnClose = false;
      document.body.classList.add('all-gifts');
      setTimeout(() => document.body.classList.remove('all-gifts'), 2000);
      if (audioContext?.state === 'running') playBell(1046.5, .045, audioContext.currentTime, 1.4);
    }
    if (giftFocus?.dataset.gift === 'star' && revealState === 'idle') {
      const rect = giftFocus.getBoundingClientRect();
      document.dispatchEvent(new CustomEvent('gift-star', {
        detail: { x: rect.left + rect.width / 2, y: rect.top }
      }));
    }
  });
  let paused = reduceMotion.matches;
  function setPaused(next) {
    paused = next;
    document.body.classList.toggle('paused', paused);
    const control = $('motion-toggle');
    control?.setAttribute('aria-pressed', String(paused));
    label(control, paused ? 'Lanjutkan animasi' : 'Jeda animasi');
    document.dispatchEvent(new CustomEvent('scene-motion', { detail: { paused } }));
  }
  setPaused(paused);
  reduceMotion.addEventListener?.('change', (event) => setPaused(event.matches));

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
    const valid = (sample) => sample && ['x', 'y', 'z'].every((axis) => Number.isFinite(sample[axis]));
    const gravityFree = valid(event.acceleration);
    const acceleration = gravityFree ? event.acceleration : event.accelerationIncludingGravity;
    if (!valid(acceleration)) return;
    if (!acceleration) return;
    if (!sawMotionData) {
      sawMotionData = true;
      hint.textContent = hasReadLetter ? 'Goyangkan HP lagi untuk baca ulang.' : 'Goyangkan HP 3 kali untuk membuka surat.';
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
      const alpha = Math.min(200, Math.max(1, elapsed)) / (800 + Math.min(200, Math.max(1, elapsed)));
      gravityEstimate = gravityEstimate.map((value, index) => value + alpha * (current[index] - value));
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
  tree?.addEventListener('keydown', event => {
    if (event.key !== ' ' || tree.getAttribute('role') !== 'button') return;
    event.preventDefault();
    if (!event.repeat) tree.click();
  });
  let requestingMotion = false;
  let desktopTreeEnabled = false;
  function enableDesktopTree() {
    if (desktopTreeEnabled) return;
    desktopTreeEnabled = true;
    const desktopPrompt = isTouchDevice && !isFineDesktop ? 'Ketuk pohon Natal untuk membuka suratmu.' : 'Klik pohon Natal untuk membuka suratmu.';
    if (hint) hint.textContent = desktopPrompt;
    if (tree) {
      tree.setAttribute('role', 'button');
      tree.setAttribute('tabindex', '0');
      tree.setAttribute('aria-label', desktopPrompt);
      tree.setAttribute('aria-keyshortcuts','Space');
      tree.addEventListener('click', openLetter);
    }
  }
  document.addEventListener('tree-restored', () => {
    resetMotionTracking();
    status('');
    if (motionEnabled && !sawMotionData) {
      enableDesktopTree();
      hint.textContent = 'Ketuk pohon untuk baca ulang.';
    }
  });
  function watchForMotion() {
    clearTimeout(motionDataTimer);
    sawMotionData = false;
    motionDataTimer = setTimeout(() => {
      if (!document.hidden && !sawMotionData && constellation.hidden && revealState === 'idle') {
        enableDesktopTree();
        hint.textContent = 'Ketuk pohon untuk membuka surat.';
      }
    }, 4000);
  }
  function enableMotion() {
    motionEnabled = true;
    resetMotionTracking();
    window.addEventListener('devicemotion', handleMotion, { passive: true });
    hint.textContent = 'Goyangkan HP 3 kali untuk membuka surat.';
    tree.setAttribute('role', 'img');
    tree.setAttribute('aria-label', 'Pohon Natal berhias lampu dan ornamen');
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
      if (await Motion.requestPermission() === 'granted') { enableMotion(); return; }
      if (event) status('Izin gerak belum diberikan. Kamu bisa buka tanpa goyangan.');
    } catch {
      if (event) status('Izin sensor belum tersedia. Ketuk pohon untuk mencoba lagi.');
    } finally { requestingMotion = false; }
    hint.textContent = 'Ketuk pohon sekali untuk mengizinkan sensor gerak.';
    tree.setAttribute('role', 'button');
    tree.setAttribute('tabindex', '0');
    tree.setAttribute('aria-label', hint.textContent);
    tree.setAttribute('aria-keyshortcuts','Space');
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
