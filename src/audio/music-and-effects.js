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
  let nextNoteTime = 0;
  const { pitches, songs } = window.christmasMelodies;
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

  window.christmasAudio = {
    setMusicLevel,
    rustlePaper,
    playGiftChime,
    celebrate() {
      if (isPlaying()) playBell(1046.5, 0.045, audioContext.currentTime, 1.4);
    },
  };
})();
