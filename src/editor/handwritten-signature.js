window.cardInk = (() => {
  'use strict';
  // Two bytes per sample. A reserved x coordinate separates strokes.
  const limit = 560;
  const byId = (id) => document.getElementById(id);
  let strokes = [];

  function decode(value) {
    if (!value) return [];
    if (typeof value !== 'string' || value.length > 1536 || !/^[\w-]+$/.test(value)) throw Error();
    const binary = atob(value.replaceAll('-', '+').replaceAll('_', '/'));
    if (binary.length % 2 || binary.length > limit * 2) throw Error();
    const result = [];
    let line;
    for (let i = 0; i < binary.length; i += 2) {
      const x = binary.charCodeAt(i);
      const y = binary.charCodeAt(i + 1);
      if (x === 255) {
        if (y !== 0 || (line && !line.length)) throw Error();
        line = [];
        result.push(line);
      } else {
        if (!line || y > 89) throw Error();
        line.push([x, y]);
      }
    }
    if (!line?.length) throw Error();
    return result;
  }

  function valid(value) {
    try {
      decode(value);
      return true;
    } catch {
      return false;
    }
  }

  function encode() {
    const bytes = strokes.flatMap((line) => [255, 0, ...line.flat()]);
    return btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '');
  }

  function paint(canvas, lines) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(3, 0, 0, 3, 0, 0);
    ctx.clearRect(0, 0, 256, 90);
    ctx.lineWidth = 1.8;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = '#243c51';
    for (const line of lines) {
      const [x, y] = line[0];
      ctx.beginPath();
      ctx.moveTo(x, y);
      if (line.length === 1) ctx.lineTo(x + 0.01, y);
      for (let i = 1; i < line.length; i++) {
        const [px, py] = line[i - 1];
        const [nx, ny] = line[i];
        ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
      }
      ctx.lineTo(...line.at(-1));
      ctx.stroke();
    }
  }

  function refresh() {
    byId('undo-ink').disabled = byId('clear-ink').disabled = !strokes.length;
    paint(byId('ink-pad'), strokes);
  }

  function bind(input) {
    const pad = byId('ink-pad');
    const status = byId('ink-status');
    let pointer = null;
    let samples = 0;
    function commit() {
      refresh();
      input.value = encode();
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function trace(event) {
      if (event.pointerId !== pointer) return;
      if (samples >= limit) {
        window.cardLanguage.text(status, 'Ruang penuh. Urungkan goresan terakhir.');
        return;
      }
      const box = pad.getBoundingClientRect();
      const x = Math.max(
        1,
        Math.min(254, Math.round((256 * (event.clientX - box.left)) / box.width)),
      );
      const y = Math.max(
        1,
        Math.min(89, Math.round((90 * (event.clientY - box.top)) / box.height)),
      );
      const line = strokes.at(-1);
      const prev = line.at(-1);
      if (prev && Math.hypot(x - prev[0], y - prev[1]) < 2) return;
      line.push([x, y]);
      samples++;
      paint(pad, strokes);
    }

    pad.onpointerdown = (event) => {
      if (event.button !== 0 || pointer !== null) return;
      samples = strokes.reduce((sum, line) => sum + 1 + line.length, 0);
      if (samples + 2 > limit) {
        window.cardLanguage.text(status, 'Ruang penuh. Urungkan goresan terakhir.');
        return;
      }
      pad.setPointerCapture(event.pointerId);
      pointer = event.pointerId;
      strokes.push([]);
      samples++;
      trace(event);
    };
    pad.onpointermove = trace;
    pad.onpointerup =
      pad.onpointercancel =
      pad.onlostpointercapture =
        (event) => {
          if (event.pointerId !== pointer) return;
          if (event.type === 'pointerup') trace(event);
          pointer = null;
          commit();
        };
    for (const id of ['undo-ink', 'clear-ink']) {
      const button = byId(id);
      function changeInk() {
        if (pointer !== null || button.disabled) return;
        if (id === 'undo-ink') strokes.pop();
        else strokes = [];
        window.cardLanguage.text(status, '');
        commit();
      }

      // A browser may suppress the click immediately following a drawing gesture.
      // Handle a direct touch release once, keeping native mouse and keyboard clicks.
      let touchRelease = -Infinity;
      button.onpointerup = (event) => {
        if (event.pointerType !== 'touch' || !event.isPrimary) return;
        if (document.elementFromPoint(event.clientX, event.clientY) !== button) return;
        touchRelease = performance.now();
        changeInk();
      };
      button.onclick = (event) => {
        if (event.detail && performance.now() - touchRelease < 600) return;
        changeInk();
      };
    }
  }
  return {
    valid,
    bind,
    draw(canvas, value) {
      paint(canvas, decode(value));
    },
    restore(value) {
      strokes = decode(value);
      refresh();
    },
  };
})();
