(() => {
  'use strict';
  const tree = document.getElementById('ascii-tree');
  // Read colors on theme changes, never inside an animation frame.
  function getPalette() {
    const css = getComputedStyle(document.documentElement);
    const color = (name) => css.getPropertyValue('--' + name).trim();
    return {
      orbitA: color('orbit-a'),
      orbitB: color('orbit-b'),
      snow: color('snowfall'),
      flakeScale: document.documentElement.dataset.theme === 'snow' ? 1.35 : 1,
      stars: color('sky-stars'),
      classic: document.documentElement.dataset.theme === 'midnight',
    };
  }
  let palette = getPalette();
  const width = 49;
  const rows = [];
  let seed = 2512;

  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }
  const cell = (char, type = '') => ({ char, type });
  const centered = (text, type) => {
    const left = Math.floor((width - text.length) / 2);
    return Array.from(' '.repeat(left) + text + ' '.repeat(width - left - text.length), (char) =>
      cell(char, char === ' ' ? '' : type),
    );
  };
  const crown = ['^', '/ \\', '____/   \\____', "'.    *    .'", '/  .^.  \\', "/.-'   '-.\\", '|'];
  const crownCenterRow = crown.findIndex((line) => line.includes('*'));
  crown.forEach((line) => {
    const row = centered(line, 'star');
    for (const glyph of row) {
      if (glyph.char === '*') glyph.type = 'star star-core';
    }
    rows.push(row);
  });
  const canopyStart = crown.length;

  function foliageWidth(row) {
    return [
      1, 2, 3, 4, 5, 7, 8, 6, 8, 9, 11, 12, 10, 12, 13, 15, 17, 13, 15, 17, 19, 21, 17, 19, 21, 23,
    ][row];
  }
  const fringe = new Set([6, 11, 16, 21, 25]);
  const baubles = [
    [5, -2, 'O', 'red', 'ruby'],
    [8, 4, '@', 'gold'],
    [10, -6, 'o', 'ice'],
    [13, 2, 'O', 'red'],
    [15, 9, '<>', 'gold', 'diamond'],
    [16, -9, '@', 'gold'],
    [18, -4, 'o', 'ice'],
    [19, 12, 'O', 'red'],
    [21, 4, '@', 'gold'],
    [23, -14, '()', 'ice', 'drop'],
    [24, -5, 'O', 'gold'],
    [24, 14, 'o', 'ice'],
  ];
  for (let y = 0; y < 26; y++) {
    const row = Array.from({ length: width }, () => cell(' '));
    const half = foliageWidth(y);
    for (let x = -half; x <= half; x++) {
      const i = 24 + x;
      const n = (y * 43 + (x + 40) * 29 + x * x * 7) % 17;
      const edge = Math.abs(x) === half;
      const branch = x < 0 ? '/' : x > 0 ? '\\' : '|';
      const snowy = !edge && Math.abs(x) >= half - 3 && (y + Math.abs(x)) % 5 <= 1;
      const shadow = (x > 2 && n > 6) || (y > 0 && fringe.has(y - 1) && n > 8);
      const needle = edge
        ? branch
        : snowy
          ? n % 2
            ? "'"
            : '_'
          : fringe.has(y)
            ? n % 4
              ? '~'
              : 'v'
            : n % 3
              ? branch
              : ':';
      row[i] = cell(
        needle,
        snowy
          ? 'branch-snow'
          : edge
            ? 'tree-edge'
            : shadow
              ? 'needle-dark'
              : n < 4
                ? 'needle-bright'
                : 'needle',
      );
    }
    rows.push(row);
  }
  for (const [y, x, glyph, tone, shape] of baubles) {
    rows[canopyStart + y - 1][24 + x] = cell('|', 'ornament-hook');
    const type = 'bauble-' + tone + (shape ? ' glass-' + shape : '');
    Array.from(glyph).forEach((character, offset) => {
      rows[canopyStart + y][24 + x + offset] = cell(character, type);
    });
  }
  rows.push(centered('|:|', 'trunk'), centered('/_::_\\', 'trunk'));
  const fragment = document.createDocumentFragment();
  rows.forEach((row, idx) => {
    let text = '',
      type = row[0].type,
      column = 0;
    const flush = () => {
      const span = document.createElement('span');
      span.className = type;
      if (type.startsWith('bauble-')) {
        span.style.setProperty('--light-delay', `${Math.max(0, 31 - idx) * 0.035}s`);
        for (const character of type.includes(' glass-') ? [text] : text) {
          const glyph = document.createElement('span');
          glyph.className = 'ornament-motion';
          glyph.textContent = character;
          glyph.style.setProperty('--phase', `${-(idx * 0.27 + column * 0.13).toFixed(2)}s`);
          glyph.style.setProperty(
            '--swing-duration',
            `${(3.4 + ((idx + column) % 7) * 0.37).toFixed(2)}s`,
          );
          span.append(glyph);
          column += character.length;
        }
      } else {
        span.textContent = text;
        column += text.length;
      }
      fragment.append(span);
    };
    row.forEach((c) => {
      if (c.type !== type) {
        flush();
        type = c.type;
        text = '';
      }
      text += c.char;
    });
    flush();
    if (idx < rows.length - 1) fragment.append(document.createTextNode('\n'));
  });
  tree.querySelector('.tree-art').replaceChildren(fragment);
  const glass = baubles
    .filter((item) => item[4])
    .map(([row, column, glyph, , shape]) => ({
      row: row + canopyStart + 0.5,
      column: column + (glyph.length - 1) / 2,
      element: tree.querySelector('.glass-' + shape),
    }));

  const orbitCanvas = document.getElementById('orbit-lights');
  const orbitContext = orbitCanvas?.getContext('2d');
  let orbitWidth = 0,
    orbitHeight = 0,
    orbitLine = 0,
    orbitCharacter = 0;
  let gatheringSince = null;
  let constellationVisible = false;

  let perimeter = [];

  function sizeOrbits() {
    if (!orbitContext) return;
    const style = getComputedStyle(tree);
    orbitWidth = tree.clientWidth;
    orbitHeight = tree.clientHeight;
    orbitLine = parseFloat(style.lineHeight);
    orbitContext.font = `${style.fontSize} ${style.fontFamily}`;
    orbitCharacter = orbitContext.measureText('M').width + parseFloat(style.letterSpacing || 0);
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    orbitCanvas.width = Math.round(orbitWidth * ratio);
    orbitCanvas.height = Math.round(orbitHeight * ratio);
    orbitCanvas.style.height = `${orbitHeight}px`;
    orbitContext.setTransform(ratio, 0, 0, ratio, 0, 0);

    // The clipping outline only changes when the tree is resized.
    const center = orbitWidth / 2;
    const silhouette = [];
    for (let row = 0; row < 26; row++) {
      const half = (foliageWidth(row) + 1) * orbitCharacter;
      silhouette.push([center - half, (row + canopyStart) * orbitLine]);
    }
    perimeter = [...silhouette, ...silhouette.map(([x, y]) => [center * 2 - x, y]).reverse()];
  }

  function drawOrbits(time) {
    if (!orbitContext || !orbitWidth) return;
    const context = orbitContext;
    const center = orbitWidth / 2;
    const gather =
      gatheringSince === null ? 0 : Math.min(1, Math.max(0, (time - gatheringSince) / 0.39));
    const pull = gather * gather * (3 - 2 * gather);
    // The necklace winds down and back up in one continuous loop.
    const lights = Array.from({ length: 24 }, (_, index) => {
      const phase = (time / 20 + index / 24) % 1;
      const progress = phase < 0.5 ? phase * 2 : 2 - phase * 2;
      const row = 0.5 + progress * 24.5;
      const angle = phase * Math.PI * 8 + Math.PI / 2;
      const depth = Math.sin(angle);
      const radius = (2.5 + row * 0.82) * orbitCharacter;
      const sparkle = Math.pow((Math.cos((index / 24) * Math.PI * 2 - time * 0.65) + 1) / 2, 4);
      const fade = Math.min(1, phase / 0.025, (1 - phase) / 0.025);
      return {
        x: center + Math.cos(angle) * radius * (1 - pull),
        y: ((row + canopyStart) * (1 - pull) + (crownCenterRow + 0.5) * pull) * orbitLine,
        depth: gather > 0 ? 1 : depth,
        alpha: (0.7 + sparkle * 0.3) * fade * (1 - pull * 0.65),
        size: (orbitWidth < 400 ? 10 : 12) * (0.86 + (depth + 1) * 0.1),
        color: phase < 0.5 ? palette.orbitA : palette.orbitB,
        glyph: index % 6 === 0 ? 'o' : index % 3 === 0 ? '+' : '*',
      };
    });
    context.clearRect(0, 0, orbitWidth, orbitHeight);
    for (const ornament of glass) {
      const near = lights.some(
        (light) =>
          light.depth >= 0 &&
          light.alpha > 0.3 &&
          ((light.x - center) / orbitCharacter - ornament.column) ** 2 +
            (light.y / orbitLine - ornament.row) ** 2 <
            9,
      );
      ornament.element.classList.toggle('reflecting', near);
    }
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    function paint(light) {
      context.globalAlpha = light.alpha * (light.depth < 0 ? 0.6 : 1);
      context.font = `${Math.round(light.size)}px Consolas, monospace`;
      context.fillStyle = light.color;
      context.fillText(light.glyph, light.x, light.y);
    }
    context.save();
    context.beginPath();
    context.rect(0, 0, orbitWidth, orbitHeight);
    perimeter.forEach(([x, y], index) => (index ? context.lineTo(x, y) : context.moveTo(x, y)));
    context.closePath();
    context.clip('evenodd');
    lights.filter((light) => light.depth < 0).forEach(paint);
    context.restore();
    lights
      .filter((light) => light.depth >= 0)
      .sort((a, b) => a.depth - b.depth)
      .forEach(paint);
    context.globalAlpha = 1;
  }

  // Keep the sleigh between the greeting and the gifts on narrow screens.
  const flightCanvas = document.getElementById('santa-flight');
  const flight = window.writing ? null : flightCanvas?.getContext('2d');
  const flightLayer = flightCanvas?.parentElement;
  const flightMargin = 12;
  const compactFlight = window.matchMedia(
    '(max-width:700px), (orientation:landscape) and (max-height:500px)',
  );
  // Four strides per cycle. Rasterize each pose only once per canvas size.
  const poses = [];
  let flightBottom = 0,
    lastPass = 0;
  const wakeWidth = 70;
  let flightWidth = 0,
    flightHeight = 0,
    flightTop = 12,
    flightScale = 0,
    flightPose = -1;
  let lastMaskTilt = null;

  function maskTree(tiltX = 0, tiltY = 0) {
    if (!flight || !flightLayer || !orbitCharacter || !orbitLine) return;
    const layer = flightLayer.getBoundingClientRect();
    const wrap = tree.parentElement;
    const scene = wrap.parentElement;
    if (scene.classList.contains('show-constellation')) return;
    const sceneRect = scene.getBoundingClientRect();
    const center = sceneRect.left - layer.left + sceneRect.width / 2 + tiltX;
    const top = tree.getBoundingClientRect().top - layer.top + tiltY;
    const left = [],
      right = [];
    const halfWidths = [
      ...crown.map((line) => (line.length - 1) / 2),
      ...Array.from({ length: 26 }, (_, i) => foliageWidth(i)),
      1,
      3,
    ];
    halfWidths.forEach((half, i) => {
      const radius = (half + 0.6) * orbitCharacter + (i > canopyStart ? 4 : 2);
      const y = top + i * orbitLine;
      left.push(`${center - radius}px ${y}px`, `${center - radius}px ${y + orbitLine}px`);
      right.push(`${center + radius}px ${y}px`, `${center + radius}px ${y + orbitLine}px`);
    });
    const outline = [...left, ...right.reverse(), left[0]];
    flightLayer.style.clipPath = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${outline.join(', ')}, 0 0)`;
    lastMaskTilt = [tiltX, tiltY];
  }
  document.addEventListener('constellation-reveal', () => {
    constellationVisible = true;
    flightCanvas.hidden = true;
    flightLayer.style.clipPath = '';
  });
  document.addEventListener('tree-restored', () => {
    constellationVisible = false;
    flightCanvas.hidden = false;
    sizeFlight();
    maskTree(Math.round(parallax.x * 7), Math.round(parallax.y * 5));
    draw();
  });

  function sizeFlight() {
    if (!flight) return;
    flightCanvas.hidden = constellationVisible;
    // Use the scene's own column in landscape. Keep the sleigh below the name.
    const rect = flightLayer.getBoundingClientRect();
    flightWidth = rect.width;
    flightHeight = rect.height;
    flightTop = tree.closest('.christmas-scene').getBoundingClientRect().top - rect.top;
    flightBottom = tree.getBoundingClientRect().bottom - rect.top;
    const art = window.ChristmasFlight;
    flightScale = Math.max(
      0,
      Math.min(
        0.76,
        (compactFlight.matches ? Math.min(flightWidth * 0.53, 260) : flightWidth * 0.7) / art.width,
        (flightWidth - flightMargin * 2) / art.width,
        (flightHeight - flightTop - flightMargin) / art.height,
      ),
    );
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.ceil((art.width + wakeWidth) * flightScale);
    const height = Math.ceil(art.height * flightScale);
    if (
      flightPose !== -1 &&
      flightCanvas.width === Math.ceil(width * ratio) &&
      flightCanvas.height === Math.ceil(height * ratio) &&
      flight.getTransform().a === ratio
    )
      return;
    flightCanvas.style.width = `${width}px`;
    flightCanvas.style.height = `${height}px`;
    flightCanvas.width = Math.ceil(width * ratio);
    flightCanvas.height = Math.ceil(height * ratio);
    flight.setTransform(ratio, 0, 0, ratio, 0, 0);
    flightPose = -1;
    poses.length = 0;
  }

  function drawFlight(time) {
    if (!flight || !flightScale) return;
    if (flightCanvas.hidden) return;
    const art = window.ChristmasFlight;
    const scale = flightScale,
      margin = flightMargin;
    // Different horizontal and vertical periods sweep the edges and interior.
    const phase = (time / 26) * Math.PI * 2;
    // Slip off the right edge between passes, then reappear on the left.
    const cycle = time % 26;
    const exit = Math.max(0, Math.min(1, (cycle - 22) / 2));
    const entry = Math.max(0, Math.min(1, (cycle - 24.5) / 1.5));
    const travelX = Math.max(0, flightWidth - art.width * scale - margin * 2);
    const top = flightTop;
    const travelY = Math.max(0, flightBottom - art.height * scale - margin - top);
    let x = margin + travelX * (0.5 - 0.5 * Math.cos(phase * 2 + 0.55)) - wakeWidth * scale;
    if (cycle >= 24.5) x -= (x + (art.width + wakeWidth) * scale) * (1 - entry) ** 2;
    else x += (flightWidth - x) * exit ** 2;
    const y = top + travelY * (0.5 - 0.5 * Math.cos(phase));
    const pass = Math.floor(time / 26);
    if (pass > lastPass) {
      lastPass = pass;
      if (!motionQuery.matches && !reading && !revealing && !constellationVisible)
        document.dispatchEvent(new Event('sleigh-pass'));
    }
    flightCanvas.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
    // Ping-pong the cached poses to avoid a visible jump at the loop seam.
    const step = Math.floor(time / 0.095) % 14;
    const pose = step <= 7 ? step : 14 - step;
    if (pose === flightPose) return;
    flightPose = pose;
    if (!poses[pose]) {
      const image = document.createElement('canvas');
      image.width = flightCanvas.width;
      image.height = flightCanvas.height;
      const ink = image.getContext('2d');
      ink.setTransform(flight.getTransform());
      art.draw(ink, pose * 155, wakeWidth * scale, 41 * scale, scale);
      // Deepen the tiny strokes once per cached pose on light paper.
      if (document.documentElement.dataset.theme === 'snow') {
        ink.resetTransform();
        ink.drawImage(image, 0, 0);
      }
      poses[pose] = image;
    }
    flight.save();
    flight.resetTransform();
    flight.clearRect(0, 0, flightCanvas.width, flightCanvas.height);
    flight.drawImage(poses[pose], 0, 0);
    flight.restore();
  }

  const sky = document.getElementById('cosmos');
  const skyContext = sky.getContext('2d');
  const snow = document.getElementById('snowfall');
  const flakes = snow.getContext('2d');
  const motionQuery = window.cardMotion;
  const paused = motionQuery.still;
  let w = 0,
    h = 0,
    snowflakes = [];
  let last = 0,
    elapsed = 0,
    frame = 0,
    paintedAt = -1;
  // Use the same 26-second route as the original mobile card, independent
  // of the slower snow and ornament clock on reduced-motion devices.
  let flightTime = 0;
  let parallax = { x: 0, y: 0 };
  let reading = false,
    revealing = false,
    titleBottom = 280;

  function drawSnow() {
    flakes.clearRect(0, 0, w, h);
    if (paused) return;
    flakes.fillStyle = palette.snow;
    const gentle = motionQuery.matches;
    for (const flake of snowflakes) {
      if (gentle && flake.r > 1.35) continue;
      const y = ((flake.y + elapsed * flake.speed) % (h + 10)) - 5;
      const x = flake.x + flake.drift * Math.sin(elapsed * flake.wind + flake.y);
      flakes.globalAlpha = flake.alpha * Math.max(0.16, Math.min(1, (y - titleBottom + 90) / 160));
      flakes.beginPath();
      flakes.arc(x, y, flake.r * palette.flakeScale, 0, Math.PI * 2);
      flakes.fill();
    }
  }
  const skyMotifs = [
    {
      x: 0.83,
      y: 0.17,
      ink: '#dfbe86',
      alpha: 0.38,
      art: [' *---.     *', '      \\   /', '       *-*', '       |', '       +'],
    },
    {
      x: 0.86,
      y: 0.58,
      ink: '#a2a9d1',
      alpha: 0.34,
      art: ['      .    +', '   .-:~=-.', ' .:~+=*+=~:.', "    '-=~:-'", ' +     .'],
    },
    {
      x: 0.15,
      y: 0.76,
      ink: '#a2c5be',
      alpha: 0.34,
      art: ['       +', '   *--/', '  /', ' *----*'],
    },
  ];

  function decorateSky() {
    skyContext.save();
    const size = w < 600 ? 8 : 11;
    const advance = size * 0.6;
    skyContext.font = size + 'px monospace';
    skyContext.textAlign = 'left';
    for (const { x, y, ink, alpha, art } of skyMotifs) {
      const width = Math.max(...art.map((line) => line.length)) * advance;
      const left = Math.max(4, Math.min(w - width - 4, w * x - width / 2));
      skyContext.fillStyle = palette.classic ? ink : palette.stars;
      skyContext.globalAlpha = alpha * (h * y < titleBottom + 12 ? 0.25 : 0.85);
      art.forEach((line, i) => skyContext.fillText(line, left, h * y + i * (size + 1)));
    }
    skyContext.restore();
  }
  let treeVisible = true;
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(
      (entries) => {
        treeVisible = entries[0].isIntersecting;
      },
      { rootMargin: '100px' },
    );
    visibility.observe(document.querySelector('.christmas-scene'));
  }
  let skyStars = [];

  function resize() {
    if (
      w === window.innerWidth &&
      h === window.innerHeight &&
      sky.width === Math.round(w * Math.min(window.devicePixelRatio || 1, 1.5))
    )
      return;
    w = window.innerWidth;
    h = window.innerHeight;
    titleBottom =
      document.querySelector('.greeting').getBoundingClientRect().bottom + window.scrollY;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    sky.width = Math.round(w * dpr);
    sky.height = Math.round(h * dpr);
    snow.width = w;
    snow.height = h;
    snowflakes = Array.from({ length: Math.min(38, Math.ceil((w * h) / 15000)) }, () => {
      const depth = random();
      return {
        x: random() * w,
        y: random() * h,
        speed: 15 + depth * 29,
        drift: 5 + depth * 10,
        wind: 0.35 + depth * 0.27,
        r: 0.6 + depth * 1.22,
        alpha: 0.32 + depth * 0.53,
      };
    });
    skyStars = Array.from({ length: Math.min(190, Math.floor((w * h) / 5500)) }, () => ({
      x: random() * w,
      y: random() * h,
      glyph: random() > 0.85 ? '+' : '.',
      size: 7 + random() * 7,
      phase: random() * 6.28,
      alpha: 0.12 + random() * 0.45,
    }));
    skyContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintSky();
    sizeFlight();
    sizeOrbits();
    maskTree(Math.round(parallax.x * 7), Math.round(parallax.y * 5));
    draw();
  }

  function paintSky() {
    skyContext.clearRect(0, 0, w, h);
    skyContext.textAlign = 'center';
    skyContext.textBaseline = 'middle';
    skyContext.fillStyle = palette.stars;
    skyStars.forEach((star) => {
      skyContext.font = `${star.size}px monospace`;
      skyContext.globalAlpha = star.alpha * 0.78;
      skyContext.fillText(star.glyph, star.x, star.y);
    });
    skyContext.font = '8px monospace';
    skyContext.fillStyle = palette.classic ? '#8e9bb8' : palette.stars;
    for (let i = 0; i < 75; i++) {
      const x = (i * 127.3) % w;
      skyContext.globalAlpha = 0.06 + (i % 4) * 0.015;
      skyContext.fillText('.', x, h * (0.25 + (x / w) * 0.35) + Math.sin(i * 5.1) * 110);
    }
    decorateSky();
    skyContext.globalAlpha = 1;
  }
  document.addEventListener('card-theme', () => {
    palette = getPalette();
    paintSky();
    draw();
  });

  function draw() {
    drawFlight(flightTime);
    if (treeVisible && !constellationVisible) drawOrbits(elapsed);
    drawSnow();
    paintedAt = elapsed;
  }

  function tick(now) {
    frame = 0;
    if (paused || reading || document.hidden) return;
    const delta = last ? Math.min((now - last) / 1000, 0.1) : 0;
    const speed = motionQuery.matches ? 0.45 : 1;
    flightTime += delta;
    elapsed += delta * speed;
    last = now;
    // Slow the travel distance, not the refresh rate.
    const hz =
      window.writing && !treeVisible ? 12 : window.writing && compactFlight.matches ? 24 : 30;
    const step = speed / hz;
    const due = elapsed - paintedAt >= step - 0.001;
    if (treeVisible && !constellationVisible && due) drawOrbits(elapsed);
    if (flight && treeVisible && !revealing) drawFlight(flightTime);
    if (due) {
      drawSnow();
      paintedAt += Math.max(1, Math.floor((elapsed - paintedAt + 0.001) / step)) * step;
    }
    // When the writer scrolls beyond the tree only slow background snow remains.
    if (window.writing && !treeVisible)
      frame = { timer: setTimeout(() => tick(performance.now()), 84) };
    else frame = motionQuery.request(tick);
  }

  function sync() {
    if (frame) motionQuery.cancel(frame);
    frame = 0;
    last = 0;
    if (paused) flakes.clearRect(0, 0, w, h);
    else if (!reading && !document.hidden) frame = motionQuery.request(tick);
  }
  document.addEventListener('scene-parallax', (event) => {
    parallax = event.detail;
    tree.style.setProperty('--star-tilt', String(1 + Math.abs(parallax.x) * 0.35));
    const x = Math.round(parallax.x * 7);
    const y = Math.round(parallax.y * 5);
    if (lastMaskTilt && (lastMaskTilt[0] !== x || lastMaskTilt[1] !== y)) maskTree(x, y);
  });
  document.addEventListener('letter-sequence', (event) => {
    const gathering = event.detail.phase === 'gathering';
    gatheringSince = gathering ? elapsed : null;
    revealing = event.detail.phase !== 'idle';
  });
  document.addEventListener('scene-reading', (event) => {
    if (reading === event.detail.active) return;
    reading = event.detail.active;
    document.body.classList.toggle('reading-letter', reading);
    sync();
  });

  function resumeScene() {
    document.body.classList.toggle('scene-idle', document.hidden);
    sync();
  }
  motionQuery.addEventListener('change', resumeScene);
  document.addEventListener('visibilitychange', resumeScene);
  window.addEventListener('pageshow', resumeScene);
  window.addEventListener('focus', resumeScene);
  if (flight && 'ResizeObserver' in window) {
    // The centered scene can move even when the viewport size stays the same
    // (sensor permission, a wrapped name, font loading or a changed hint).
    const observer = new ResizeObserver(() => {
      sizeFlight();
      maskTree(Math.round(parallax.x * 7), Math.round(parallax.y * 5));
      drawFlight(flightTime);
    });
    observer.observe(flightLayer);
    observer.observe(document.querySelector('.greeting'));
    observer.observe(document.querySelector('.invitation'));
    observer.observe(tree);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();
  sync();
})();
