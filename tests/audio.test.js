const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element extends EventTarget {
  constructor(id) { super(); this.id = id; this.open = false; this.textContent = id === 'letter-data' ? 'null' : ''; this.dataset = {}; this.classList = { toggle() {} }; }
  showModal() { this.open = true; }
  close() { this.open = false; this.dispatchEvent(new Event('close')); }
  focus() {}
  setAttribute() {}
  querySelector() { return this; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
}
const ids = ['letter-data','letter-recipient','letter-sender','letter-message','recipient-preview','letter-dialog','reveal-dialog','gift-dialog','ascii-tree','close-letter','cancel-reveal','close-gift','status-note','music-note','enable-motion'];
const elements = Object.fromEntries(ids.map(id => [id, new Element(id)]));
elements['reveal-dialog'].style = { setProperty() {} };
const document = new EventTarget();
document.hidden = false;
document.activeElement = elements['ascii-tree'];
document.body = new Element('body');
document.getElementById = id => elements[id] || null;
document.querySelectorAll = () => [];
document.querySelector = () => Object.values(elements).find(element => element.open) || null;
const levels = [], frequencies = [];
let master;
class Param {
  constructor(value = 0) { this.value = value; }
  cancelScheduledValues() {}
  setTargetAtTime(value) { this.value = value; levels.push(value); }
  setValueAtTime() {}
  linearRampToValueAtTime() {}
  exponentialRampToValueAtTime() {}
}
class Audio extends EventTarget {
  constructor() { super(); this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  createGain() {
    const node = { gain: new Param(), connect() {}, disconnect() {} };
    master ||= node;
    return node;
  }
  createOscillator() { return { frequency: new Param(), connect() {}, disconnect() {}, start() { frequencies.push(this.frequency.value); }, stop() {} }; }
  async resume() { this.state = 'running'; }
  async suspend() { this.state = 'suspended'; }
}
const reduced = process.argv.includes('--reduced');
const window = { cardLanguage: { text(el,value) { el.textContent = value; }, aria() {} }, christmasLetter: { recipient: 'Nadia', message: 'Hai', sender: '' }, renderLetter() {}, matchMedia: () => ({ matches: reduced, addEventListener() {} }), AudioContext: Audio };
const sandbox = { window, document, HTMLElement: Element, URLSearchParams, location: { search: '?to=Nadia', pathname: '/index.html' }, localStorage: { getItem: () => null }, AbortController, DOMException, performance, Event, CustomEvent, setTimeout, clearTimeout, setInterval: (...args) => { const timer = setInterval(...args); timer.unref(); return timer; }, clearInterval };
vm.runInNewContext(fs.readFileSync('interactions.js', 'utf8'), sandbox);
const wait = duration => new Promise(resolve => setTimeout(resolve, duration));
(async () => {
  assert.equal(master.gain.value, .85);
  const initialNotes = frequencies.length;
  document.dispatchEvent(new Event('click'));
  assert.equal(frequencies.length, initialNotes);
  assert.ok(frequencies.length >= 3);
  assert.equal(frequencies[0], 659.25);
  elements['ascii-tree'].dispatchEvent(new Event('click'));
  if (!reduced) { assert.equal(levels.at(-1), .4); await wait(3300); }
  assert.equal(elements['letter-dialog'].open, true);
  assert.equal(levels.at(-1), .22);
  elements['close-letter'].dispatchEvent(new Event('click'));
  assert.equal(levels.at(-1), .85);
  if (reduced) console.log('PASS: reduced motion opens letter immediately without envelope travel.');
  console.log('PASS: Jingle Bells begins on E; master gain .85 -> .4 -> .22 -> .85 follows reveal/read/close.');
})().catch(error => { console.error(error); process.exitCode = 1; });
