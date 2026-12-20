const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

// Exercise the actual renderer at deterministic times, including the wrap.
const source = fs.readFileSync('scene.js', 'utf8');
const start = source.indexOf('  function drawOrbits(time) {');
const end = source.indexOf('  const flightCanvas =', start);
const geometry = source.slice(source.indexOf('  const canopyStart ='), source.indexOf('  const fringe ='));
assert(start >= 0 && end > start);
for (const [width, line, character] of [[286, 6.02, 5.2], [342, 9.8, 6.95], [530, 11, 8.4]]) {
  let marks = [];
  const context = {
    clearRect() { marks = []; },
    save() {}, restore() {}, beginPath() {}, rect() {}, lineTo() {}, moveTo() {}, closePath() {}, clip() {},
    fillText(glyph, x, y) { marks.push({ glyph, x, y, alpha: this.globalAlpha }); }
  };
  const sandbox = {
    palette: {orbitA:'#f2d494', orbitB:'#a5dfd1'},
    orbitContext: context, orbitWidth: width, orbitHeight: line * 35, orbitLine: line, orbitCharacter: character,
    glass: [], crown: { length: 7 }, crownCenterRow: 3, gatheringSince: null
  };
  vm.createContext(sandbox);
  vm.runInContext(geometry + source.slice(start, end), sandbox);
  // The necklace descends on one side of the loop and returns on the other.
  const positions = [];
  for (let step = 0; step <= 200; step++) {
    sandbox.drawOrbits(step / 10);
    assert.equal(marks.length, 24, '24 bounded ornaments, no unbounded trail');
    for (const point of marks) {
      assert(['*', '+', 'o'].includes(point.glyph));
      assert(point.x >= 0 && point.x <= width, 'Fits narrow viewports');
      assert(point.y >= 7 * line && point.y <= 32 * line, 'Stays on the canopy');
      assert(point.alpha >= 0 && point.alpha <= 1);
    }
    const sorted = marks.toSorted((a, b) => a.y - b.y);
    positions.push(sorted);
    for (let i = 2; i < sorted.length; i++) {
      const spacing = sorted[i].y - sorted[i - 2].y;
      assert(Math.abs(spacing - 24.5 * line / 12) < .001, 'Even spacing on each pass');
    }
    if (step > 0) {
      const previous = positions[step - 1];
      sorted.forEach((point, i) => {
        assert(Math.abs(point.y - previous[i].y) <= .245 * line + .001, 'No vertical jump');
      });
    }
  }
  const initial = positions[0];
  assert.equal(initial[0].alpha, 0, 'Fade at the top');
  assert(initial.at(-1).y - initial[0].y > 24 * line, 'Spans the canopy');
  assert(positions[1][0].y > initial[0].y, 'Lights move');
  const loop = positions.at(-1);
  assert.equal(loop[0].alpha, 0);
  for (const point of initial) {
    assert(loop.some(other => Math.abs(point.x - other.x) < .001 && Math.abs(point.y - other.y) < .001), 'Loop returns to its starting positions');
  }
  sandbox.gatheringSince = 20;
  sandbox.drawOrbits(20.39);
  assert(marks.every(point => Math.abs(point.x - width / 2) < .001 && Math.abs(point.y - 3.5 * line) < .001), 'Lights gather at the star');
}
console.log('PASS: 24 ornaments, both spiral passes, responsive bounds, loop reset and gathering.');
