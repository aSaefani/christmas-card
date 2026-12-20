(() => {
  'use strict';
  const ui = window.cardLanguage;
  if (window.writing) return;
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue('--' + name).trim();
  const stars = color('star-rgb');
  const starColor = (alpha) => 'rgba(' + stars + ',' + alpha + ')';
  const compact = window.matchMedia('(max-width:700px), (pointer:coarse)');
  const reduced = window.cardMotion;
  const scene = document.querySelector('.christmas-scene');
  const globe = document.getElementById('gift-dialog');
  const dust = document.getElementById('stardust');
  const context = dust.getContext('2d');
  const constellation = document.getElementById('constellation');
  const returnToTree = document.getElementById('return-to-tree');
  const nameCanvas = document.getElementById('name-stars');
  const nameContext = nameCanvas.getContext('2d');
  let width = 0,
    height = 0,
    particles = [],
    frame = 0,
    previous = 0;
  let tiltX = 0,
    tiltY = 0,
    targetX = 0,
    targetY = 0;
  let namePoints = [],
    nameText = '',
    nameWidth = 0,
    nameHeight = 0,
    revealTime = 0;
  let lastNameFrame = 0,
    paintedPoints = 0;
  let nameVisible = false;
  let nameLayout = null,
    hiddenAt = null;
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;

  // Each trial reflows the words. Shrinking a fixed set of lines made long
  // names tiny in landscape even though there was space on the sides.
  function layoutName(ctx) {
    const maxWidth = Math.max(1, nameWidth - 24);
    const words = nameText.split(/\s+/).map((text) => ({
      text,
      parts: segmenter ? Array.from(segmenter.segment(text), (p) => p.segment) : Array.from(text),
    }));
    let size = Math.min(50, Math.floor(nameWidth / 7));
    while (size > 0) {
      const font = size + 'px Georgia, serif';
      const spacing = size * 1.22;
      ctx.font = font;
      const lines = [''];
      for (const { text, parts } of words) {
        const i = lines.length - 1;
        const candidate = (lines[i] + ' ' + text).trim();
        if (ctx.measureText(candidate).width <= maxWidth) {
          lines[i] = candidate;
          continue;
        }
        if (lines[i]) lines.push('');
        for (const part of parts) {
          const row = lines.length - 1;
          if (lines[row] && ctx.measureText(lines[row] + part).width > maxWidth) lines.push(part);
          else lines[row] += part;
        }
      }
      if (lines.length * spacing <= nameHeight - 14 || size <= 7) return { lines, font, spacing };
      size--;
    }
    return null;
  }

  function traceName(ctx, color) {
    const { lines, font, spacing } = nameLayout;
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    lines.forEach((line, i) =>
      ctx.fillText(line, nameWidth / 2, nameHeight / 2 + (i - (lines.length - 1) / 2) * spacing),
    );
    ctx.restore();
  }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver((entries) => {
      nameVisible = entries[0].isIntersecting;
      if (nameVisible) wake();
    });
    visibility.observe(constellation);
  }
  let orientationBaseline = null;
  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 1.5);

  function sizeName() {
    if (!nameContext || constellation.hidden) return;
    paintedPoints = 0;
    lastNameFrame = 0;
    nameWidth = nameCanvas.clientWidth;
    nameHeight = nameCanvas.clientHeight;
    const ratio = pixelRatio();
    nameCanvas.width = Math.round(nameWidth * ratio);
    nameCanvas.height = Math.round(nameHeight * ratio);
    nameContext.setTransform(ratio, 0, 0, ratio, 0, 0);
    const sample = document.createElement('canvas');
    sample.width = Math.max(1, Math.round(nameWidth));
    sample.height = Math.max(1, Math.round(nameHeight));
    const ink = sample.getContext('2d', { willReadFrequently: true });
    if (!ink) return;
    nameLayout = layoutName(ink);
    if (!nameLayout) return;
    traceName(ink, '#fff');
    const pixels = ink.getImageData(0, 0, sample.width, sample.height).data;
    const points = [];
    for (let top = 4; top < sample.height; top += 2) {
      for (let left = 4; left < sample.width; left += 2) {
        if (pixels[(top * sample.width + left) * 4 + 3] > 85)
          points.push({ x: left, y: top, phase: (left * 7 + top * 11) % 31 });
      }
    }
    const count = Math.min(720, points.length);
    namePoints = Array.from(
      { length: count },
      (_, i) => points[Math.floor((i * points.length) / count)],
    );
  }

  function paintStars(ctx, visible, now, still, start = 0) {
    ctx.lineWidth = 0.45;
    ctx.strokeStyle = starColor(0.23);
    if (still) ctx.fillStyle = starColor(0.85);
    for (let index = start; index < visible; index++) {
      const point = namePoints[index];
      const previousPoint = namePoints[index - 1];
      if (previousPoint && Math.hypot(point.x - previousPoint.x, point.y - previousPoint.y) < 3) {
        ctx.beginPath();
        ctx.moveTo(previousPoint.x, previousPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();
      }
      if (!still) ctx.fillStyle = starColor(0.6 + Math.sin(now * 0.0011 + point.phase) * 0.25);
      ctx.beginPath();
      ctx.arc(point.x, point.y, index % 13 === 0 ? 1.22 : 0.73, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawName(now) {
    if (!nameContext || !nameLayout || constellation.hidden) return;
    if (!reduced.matches && lastNameFrame && now - lastNameFrame < 32) return;
    lastNameFrame = now;
    const progress = reduced.matches ? 1 : Math.min(1, (now - revealTime) / 1700);
    const visible = Math.floor(namePoints.length * progress);
    // Trace a faint baseline for small strokes that fall between star samples.
    // Mobile draws it once, after the reveal, instead of on every frame.
    if (compact.matches && !reduced.matches) {
      if (progress === 1 && paintedPoints < namePoints.length)
        traceName(nameContext, starColor(0.44));
      paintStars(nameContext, visible, now, true, paintedPoints);
      paintedPoints = visible;
    } else {
      nameContext.clearRect(0, 0, nameWidth, nameHeight);
      traceName(nameContext, starColor(0.44 * progress));
      paintStars(nameContext, visible, now, reduced.matches);
      paintedPoints = 0;
    }
  }
  // Use the same ASCII rows and colors on the printed keepsake as on the tree.
  function paintTree(ink, x, y) {
    ink.save();
    ink.font = '18px Consolas, monospace';
    ink.textAlign = 'center';
    const advance = ink.measureText('M').width;
    const colors = new Map();
    let row = 0;
    let column = 0;
    for (const node of document.querySelector('.tree-art').childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        row++;
        column = 0;
        continue;
      }
      if (!node.className) {
        column += node.textContent.length;
        continue;
      }
      if (!colors.has(node.className)) colors.set(node.className, getComputedStyle(node).color);
      ink.fillStyle = colors.get(node.className);
      for (const glyph of node.textContent) {
        if (glyph !== ' ') ink.fillText(glyph, x + (column - 24) * advance, y + row * 16);
        column++;
      }
    }
    ink.restore();
  }
  const saveStars = document.getElementById('save-stars');
  const saveNote = document.getElementById('save-note');
  saveStars.addEventListener('click', async () => {
    ui.text(saveNote, '');
    const card = document.createElement('canvas');
    card.width = 900;
    card.height = 1200;
    const ink = card.getContext('2d');
    if (!ink || !namePoints.length) {
      ui.text(saveNote, 'Gambar belum siap. Coba simpan lagi.');
      return;
    }
    const horizon = color('horizon');
    if (horizon) {
      const sky = ink.createLinearGradient(0, 0, 0, 1200);
      sky.addColorStop(0, color('night'));
      sky.addColorStop(1, horizon);
      ink.fillStyle = sky;
    } else {
      ink.fillStyle = color('night');
    }
    ink.fillRect(0, 0, 900, 1200);
    ink.strokeStyle = color('print-frame');
    ink.strokeRect(42, 42, 816, 1116);
    ink.fillStyle = color('print-dots');
    ink.font = '18px monospace';
    for (let i = 0; i < 150; i++) {
      const x = 60 + ((i * 137) % 780),
        y = 80 + ((i * 197) % 1040);
      if (Math.abs(x - 450) > 355 || (y > 410 && y < 1020 && Math.abs(x - 450) > 310))
        ink.fillText(['.', '+', '*'][i % 3], x, y);
    }
    ink.textAlign = 'center';
    ink.fillStyle = color('print-text');
    ink.font = 'italic 54px Georgia';
    ink.fillText('Merry Christmas,', 450, 165);
    const xs = namePoints.map((point) => point.x),
      ys = namePoints.map((point) => point.y);
    const left = Math.min(...xs),
      right = Math.max(...xs),
      top = Math.min(...ys),
      bottom = Math.max(...ys);
    const scale = Math.min(680 / Math.max(1, right - left), 152 / Math.max(1, bottom - top));
    ink.save();
    ink.translate(450, 295);
    ink.scale(scale, scale);
    ink.translate(-(left + right) / 2, -(top + bottom) / 2);
    traceName(ink, starColor(0.44));
    paintStars(ink, namePoints.length, 0, true);
    ink.restore();
    paintTree(ink, 450, 450);
    ink.fillStyle = color('print-text');
    ink.font = '28px Georgia';
    ink.fillText(ui.t('25 Desember'), 450, 1095);
    const download = document.createElement('a');
    download.download =
      (document.documentElement.lang === 'en' ? 'Constellation-' : 'Rasi-') +
      nameText.replace(/[^\p{L}\p{N}-]+/gu, '-') +
      '.png';
    saveStars.disabled = true;
    try {
      const blob = await new Promise((resolve) => card.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('PNG export unavailable');
      const url = URL.createObjectURL(blob);
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      download.href = url;
      document.body.append(download);
      download.click();
    } catch {
      ui.text(saveNote, 'Gambar belum tersimpan. Coba lagi.');
    } finally {
      download.remove();
      saveStars.disabled = false;
    }
  });

  function resize() {
    if (
      width === innerWidth &&
      height === innerHeight &&
      dust.width === Math.round(width * pixelRatio())
    )
      return;
    width = innerWidth;
    height = innerHeight;
    if (context) {
      const ratio = pixelRatio();
      dust.width = Math.round(width * ratio);
      dust.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    sizeName();
    drawName(performance.now());
    if (!constellation.hidden) wake();
  }

  function addDust(x, y, count = 10, destination = null) {
    if (reduced.matches || !context || document.hidden) return;
    for (let index = 0; index < count; index++) {
      particles.push({
        x,
        y,
        startX: x,
        startY: y,
        vx: (Math.random() - 0.5) * 100,
        vy: -25 - Math.random() * 65,
        age: 0,
        life: destination ? 1.25 : 0.7 + Math.random() * 0.5,
        glyph: ['+', '.', '*'][index % 3],
        destination,
      });
    }
    particles = particles.slice(-100);
    wake();
  }

  function setTilt(x, y) {
    if (reduced.matches || compact.matches || globe.open) return;
    targetX = Math.max(-1, Math.min(1, x));
    targetY = Math.max(-1, Math.min(1, y));
    wake();
  }

  function tick(now) {
    frame = 0;
    if (document.hidden) {
      previous = 0;
      return;
    }
    const delta = previous ? Math.min(0.05, (now - previous) / 1000) : 0;
    previous = now;
    const moving = Math.abs(targetX - tiltX) + Math.abs(targetY - tiltY) > 0.005;
    if (moving) {
      tiltX += (targetX - tiltX) * Math.min(1, delta * 7);
      tiltY += (targetY - tiltY) * Math.min(1, delta * 7);
      scene.style.setProperty('--tilt-x', `${(tiltX * 7).toFixed(2)}px`);
      scene.style.setProperty('--tilt-y', `${(tiltY * 5).toFixed(2)}px`);
      document.dispatchEvent(new CustomEvent('scene-parallax', { detail: { x: tiltX, y: tiltY } }));
    }
    if (context && particles.length) {
      context.clearRect(0, 0, width, height);
      context.textAlign = 'center';
      context.font = '14px Consolas, monospace';
      particles = particles.filter((particle) => particle.age < particle.life);
      for (const particle of particles) {
        particle.age += delta;
        const progress = Math.min(1, particle.age / particle.life);
        if (particle.destination) {
          const ease = progress * progress * (3 - 2 * progress);
          particle.x =
            particle.startX +
            (particle.destination.x - particle.startX) * ease +
            Math.sin(progress * Math.PI) * particle.vx;
          particle.y =
            particle.startY +
            (particle.destination.y - particle.startY) * ease +
            Math.sin(progress * Math.PI) * particle.vy * 0.35;
        } else {
          particle.x += particle.vx * delta;
          particle.y += particle.vy * delta;
          particle.vy += 35 * delta;
        }
        context.fillStyle = starColor(1 - progress);
        context.fillText(particle.glyph, particle.x, particle.y);
      }
    }
    if (nameVisible) drawName(now);
    const drawingName =
      !constellation.hidden &&
      nameVisible &&
      (!compact.matches || lastNameFrame < revealTime + 1700);
    if (!reduced.matches && (particles.length || moving || drawingName))
      frame = reduced.request(tick);
    else previous = 0;
  }

  function wake() {
    if (!frame && !document.hidden && !reduced.matches) frame = reduced.request(tick);
  }
  compact.addEventListener('change', () => {
    if (!compact.matches) return;
    targetX = targetY = 0;
    wake();
  });
  let lastTrail = 0;

  function overControl(event) {
    return event.target.closest?.(
      'button, dialog, .site-header, .greeting, .scene-caption, .invitation',
    );
  }
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!overControl(event)) addDust(event.clientX, event.clientY, compact.matches ? 5 : 14);
    },
    { passive: true },
  );
  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse')
        setTilt((event.clientX / width - 0.5) * 2, (event.clientY / height - 0.5) * 2);
      if (
        !compact.matches &&
        (event.buttons || event.pointerType === 'touch') &&
        !overControl(event) &&
        performance.now() - lastTrail > 55
      ) {
        lastTrail = performance.now();
        addDust(event.clientX, event.clientY, 3);
      }
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => setTilt(0, 0));
  window.addEventListener(
    'deviceorientation',
    (event) => {
      if (compact.matches && !globe.open) return;
      if (!Number.isFinite(event.gamma) || !Number.isFinite(event.beta)) return;
      if (!orientationBaseline) orientationBaseline = { gamma: event.gamma, beta: event.beta };
      if (globe.open && globe.dataset.giftKind === 'wish' && !reduced.matches) {
        const drift = Math.max(-10, Math.min(10, (event.gamma - orientationBaseline.gamma) * 0.5));
        globe.style.setProperty('--snow-drift', drift + 'px');
      }
      setTilt(
        (event.gamma - orientationBaseline.gamma) / 22,
        (event.beta - orientationBaseline.beta) / 22,
      );
    },
    { passive: true },
  );
  const wishStar = document.getElementById('wish-star');
  const secret = document.getElementById('hidden-wish');
  const wishHint = document.getElementById('wish-hint');
  let starTaps = 0;

  function resetWish() {
    starTaps = 0;
    secret.hidden = true;
    wishHint.hidden = false;
    ui.text(wishHint, 'Ketuk bintang tiga kali untuk membaca pesan.');
    wishStar.setAttribute('aria-expanded', 'false');
    ui.aria(wishStar, 'Ketuk tiga kali untuk membaca pesan rahasia');
    wishStar.textContent = '*';
  }
  wishStar.addEventListener('click', () => {
    if (!secret.hidden) return resetWish();
    starTaps++;
    wishStar.textContent = '*'.repeat(starTaps);
    ui.text(wishHint, starTaps === 1 ? 'Dua ketukan lagi.' : 'Satu ketukan lagi.');
    if (starTaps === 3) {
      wishHint.hidden = true;
      secret.hidden = false;
      wishStar.setAttribute('aria-expanded', 'true');
      ui.aria(wishStar, 'Tutup pesan rahasia');
    }
  });
  document.addEventListener('constellation-reveal', (event) => {
    resetWish();
    ui.text(saveNote, '');
    nameText = String(event.detail.name).slice(0, 60);
    document.getElementById('constellation-name').textContent = nameText;
    constellation.hidden = false;
    nameVisible = true;
    revealTime = performance.now();
    lastNameFrame = 0;
    scene.classList.add('show-constellation');
    sizeName();
    drawName(performance.now());
    wake();
    constellation.focus({ preventScroll: true });
    constellation.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  returnToTree.addEventListener('click', () => {
    constellation.hidden = true;
    scene.classList.remove('show-constellation');
    document.dispatchEvent(new Event('tree-restored'));
    const trigger =
      document.querySelector('#ascii-tree[role=button]') || document.getElementById('read-direct');
    trigger.focus({ preventScroll: true });
    scene.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  let wishTimer;
  document.addEventListener('gift-star', (event) => {
    const star = document.querySelector('#ascii-tree .star-core').getBoundingClientRect();
    addDust(event.detail.x, event.detail.y, 12, {
      x: star.left + star.width / 2,
      y: star.top + star.height / 2,
    });
    clearTimeout(wishTimer);
    document.body.classList.add('star-wish');
    wishTimer = setTimeout(() => document.body.classList.remove('star-wish'), 1600);
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      reduced.cancel(frame);
      frame = 0;
      previous = 0;
      targetX = tiltX = targetY = tiltY = 0;
      particles = [];
      scene.style.setProperty('--tilt-x', '0px');
      scene.style.setProperty('--tilt-y', '0px');
      document.dispatchEvent(new CustomEvent('scene-parallax', { detail: { x: 0, y: 0 } }));
      context?.clearRect(0, 0, width, height);
      drawName(performance.now());
    } else wake();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (!constellation.hidden && hiddenAt === null) hiddenAt = performance.now();
      reduced.cancel(frame);
      frame = 0;
      previous = 0;
    } else {
      if (hiddenAt !== null) revealTime += performance.now() - hiddenAt;
      hiddenAt = null;
      wake();
    }
  });
  window.addEventListener('orientationchange', () => {
    orientationBaseline = null;
  });
  window.addEventListener('resize', resize, { passive: true });
  resize();
})();
