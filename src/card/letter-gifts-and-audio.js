(() => {
  'use strict';
  const ui = window.cardLanguage;

  const $ = (id) => document.getElementById(id);
  const giftDialog = $('gift-dialog');
  let soundActive = false;
  let audioContext = null;
  let musicGain = null;
  let musicLevel = 0.85;
  const soundControls = document.querySelectorAll('.dialog-sound');
  const muteKey = 'sepucuk-natal-muted';
  const fixedAudio = window.writing ? 'music' : window.cardSettings?.audio;
  let muted = fixedAudio === 'muted';
  if (!fixedAudio) {
    try {
      muted = localStorage.getItem(muteKey) === 'true';
    } catch (_) {}
  }

  function isPlaying() {
    return !muted && audioContext?.state === 'running';
  }

  function updateSoundToggle() {
    const playing = isPlaying();
    const action = playing ? 'Bisukan' : muted ? 'Bunyikan' : 'Putar musik';
    for (const button of soundControls) ui.text(button, action);
  }
  let melodyTimer = 0;
  let noteIndex = 0;
  const pitches = {
    B: 493.88,
    A: 440,
    a: 880,
    b: 987.77,
    c: 1046.5,
    d: 1174.66,
    C: 523.25,
    D: 587.33,
    E: 659.25,
    F: 698.46,
    G: 783.99,
  };
  const opening = [
    ['E', 1],
    ['E', 1],
    ['E', 2],
    ['E', 1],
    ['E', 1],
    ['E', 2],
    ['E', 1],
    ['G', 1],
    ['C', 1.5],
    ['D', 0.5],
    ['E', 4],
    ['F', 1],
    ['F', 1],
    ['F', 1.5],
    ['F', 0.5],
    ['F', 1],
    ['E', 1],
    ['E', 1],
    ['E', 0.5],
    ['E', 0.5],
  ];
  const jingle = [
    ...opening,
    ['E', 1],
    ['D', 1],
    ['D', 1],
    ['E', 1],
    ['D', 2],
    ['G', 2],
    ...opening,
    ['G', 1],
    ['G', 1],
    ['F', 1],
    ['D', 1],
    ['C', 4],
    [null, 2],
  ];
  let nextNoteTime = 0;
  const score = (line) =>
    line
      .split(' ')
      .map((token) => [token[0] === '-' ? null : token[0], Number(token.slice(1)) || 1]);
  const songs = [
    [jingle, 108],
    [
      score(
        'G1.5 a0.5 G E3 G1.5 a0.5 G E3 d2 d b3 c2 c G3 a2 a c1.5 b0.5 a G1.5 a0.5 G E3 a2 a c1.5 b0.5 a G1.5 a0.5 G E3 d2 d F1.5 D0.5 B C3 -2',
      ),
      76,
    ],
    [
      score(
        'c2 b1.5 a0.5 G3 F E2 D2 C3 G a2 a b c3 c b a G G1.5 F0.5 E c c b a G G1.5 F0.5 E E E E E0.5 F0.5 G2 F0.5 E0.5 D D D D0.5 E0.5 F2 E0.5 D0.5 C c2 a G1.5 F0.5 E F E2 D2 C4 -2',
      ),
      112,
    ],
  ];
  let [notes, tempo] = songs[window.cardSong || 0];
  let beat = 60 / tempo;
  document.addEventListener('song-choice', () => {
    const choice = songs[window.cardSong];
    if (!choice || choice[0] === notes) return;
    [notes, tempo] = choice;
    beat = 60 / tempo;
    noteIndex = 0;
    stopSchedule();
    startMusic();
  });

  function setMusicLevel(level) {
    musicLevel = level;
    if (!audioContext || !musicGain) return;
    musicGain.gain.cancelScheduledValues(audioContext.currentTime);
    musicGain.gain.setTargetAtTime(
      muted ? 0 : level,
      audioContext.currentTime,
      muted ? 0.025 : 0.25,
    );
  }

  function playBell(frequency, volume, when = audioContext?.currentTime, duration = 1.1) {
    if (muted || !audioContext || audioContext.state !== 'running') return;
    const now = when;
    for (const [ratio, strength] of [
      [1, 1],
      [2, 0.22],
      [3, 0.065],
    ]) {
      const tone = audioContext.createOscillator();
      const gain = audioContext.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency * ratio;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(volume * strength, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.3);
      tone.connect(gain);
      gain.connect(musicGain);
      tone.start(now);
      tone.stop(now + duration + 0.4);
      tone.onended = () => {
        tone.disconnect();
        gain.disconnect();
      };
    }
  }

  function rustlePaper() {
    if (muted || audioContext?.state !== 'running' || !audioContext.createBuffer) return;
    const rate = audioContext.sampleRate;
    const buffer = audioContext.createBuffer(1, Math.floor(rate * 0.42), rate);
    const samples = buffer.getChannelData(0);
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / samples.length;
      previous = 0.8 * previous + 0.2 * (Math.random() * 2 - 1);
      const envelope = Math.sin(Math.PI * t) ** 2 * (0.6 + 0.4 * Math.cos(t * 14));
      samples[i] = previous * envelope * 0.065;
    }
    const paper = audioContext.createBufferSource();
    paper.buffer = buffer;
    paper.connect(musicGain);
    paper.onended = () => paper.disconnect();
    paper.start();
  }
  document.addEventListener('sleigh-pass', () => {
    if (muted || audioContext?.state !== 'running' || document.hidden) return;
    playBell(1567.98, 0.009, audioContext.currentTime, 0.15);
    playBell(2093, 0.006, audioContext.currentTime + 0.15, 0.13);
  });

  function startMelody() {
    updateSoundToggle();
    clearInterval(melodyTimer);
    melodyTimer = 0;
    if (audioContext?.state !== 'running' || document.hidden || muted) return;
    if (!soundActive && musicLevel === 0.85) {
      const now = audioContext.currentTime;
      musicGain.gain.setValueAtTime(0, now);
      musicGain.gain.setTargetAtTime(musicLevel, now, 0.26);
    }
    soundActive = true;
    const schedule = () => {
      if (audioContext.state !== 'running' || document.hidden) return;
      if (nextNoteTime < audioContext.currentTime) nextNoteTime = audioContext.currentTime + 0.04;
      while (nextNoteTime < audioContext.currentTime + 0.25) {
        const [pitch, beats] = notes[noteIndex];
        if (pitch) {
          playBell(pitches[pitch], 0.031, nextNoteTime, beats * beat * 0.95);
          if (beats >= 2) playBell(pitches[pitch] / 4, 0.014, nextNoteTime + 0.045, beats * beat);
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
    } catch (_) {
      /* Music can retry on the next touch. */
    }
  }
  const chimes = {
    wish: [1046.5, 1318.51, 1567.98],
    rudolph: [783.99, 659.25, 1046.5],
    star: [783.99, 1174.66, 1567.98],
  };

  async function playGiftChime(kind) {
    await startMusic();
    if (muted || document.hidden || !giftDialog.open || audioContext?.state !== 'running') return;
    const when = audioContext.currentTime;
    chimes[kind].forEach((pitch, index) => {
      playBell(pitch, 0.074 - index * 0.013, when + index * 0.085, 0.32);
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
    if (fixedAudio) return; // Dialog mute applies only to this playback.
    try {
      localStorage.setItem(muteKey, String(muted));
    } catch (_) {}
  }
  window.addEventListener?.('storage', (event) => {
    if (!fixedAudio && event.key === muteKey) applyMute(event.newValue === 'true');
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopSchedule();
      if (audioContext?.state === 'running') audioContext.suspend().catch(() => {});
    } else startMusic();
  });
  window.addEventListener?.('pageshow', (event) => {
    if (!event.persisted || fixedAudio) return;
    try {
      muted = localStorage.getItem(muteKey) === 'true';
    } catch (_) {}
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
    if (muted || isPlaying() || event.target.closest?.('.dialog-sound')) return;
    startMusic();
  }
  document.addEventListener('pointerup', unlockMusic, { passive: true });
  document.addEventListener('click', unlockMusic);
  startMusic();

  if (window.writing) {
    document.addEventListener('scene-reading', (event) =>
      setMusicLevel(event.detail.active ? 0.22 : 0.85),
    );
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
      if (!reduceMotion.matches && !hasReadLetter) await waitForReveal(390, signal);
      if (!reduceMotion.matches && !hasReadLetter) {
        revealDialog.showModal();
        const star = $('ascii-tree').querySelector('.star-core').getBoundingClientRect();
        const stage = revealDialog.querySelector('.envelope-stage').getBoundingClientRect();
        revealDialog.style.setProperty(
          '--launch-x',
          `${star.left + star.width / 2 - stage.left - stage.width / 2}px`,
        );
        revealDialog.style.setProperty(
          '--launch-y',
          `${star.top + star.height / 2 - stage.top - stage.height / 2}px`,
        );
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
      if (audioContext?.state === 'running') playBell(1046.5, 0.045, audioContext.currentTime, 1.4);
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
