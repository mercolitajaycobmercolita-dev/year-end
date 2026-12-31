const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const elements = new Map();
function element(selector) {
  if (!elements.has(selector)) {
    const listeners = {};
    const classes = new Set();
    elements.set(selector, {
      textContent: '', disabled: false, clientWidth: 1440, clientHeight: 900,
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      click: () => listeners.click?.(),
      setAttribute() {},
      getContext: () => context
    });
  }
  return elements.get(selector);
}
let draws = 0;
const gradient = () => ({ addColorStop() {} });
const context = new Proxy({}, {
  get(target, key) {
    if (key in target) return target[key];
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return gradient;
    if (key === 'drawImage') return () => { draws++; };
    return () => {};
  },
  set(target, key, value) { target[key] = value; return true; }
});
let now = 0, nextFrame;
const window = { devicePixelRatio: 1, addEventListener() {}, matchMedia: () => ({ matches: false }) };
const document = { querySelector: element, createElement: () => ({ getContext: () => context }), addEventListener() {}, documentElement: {} };
const source = fs.readFileSync(path.join(__dirname, '..', 'scene.js'), 'utf8');
const sandbox = { window, document, performance: { now: () => now }, requestAnimationFrame: cb => { nextFrame = cb; }, Math };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'music.js'), 'utf8'), sandbox);
vm.runInNewContext(source, sandbox);
function advance(ms) {
  const end = now + ms;
  while (now < end) { now = Math.min(end, now + 50); const callback = nextFrame; callback(now); }
}
advance(50);
element('#start').click();
assert.equal(element('#count').textContent, '10');
assert.equal(element('#start').disabled, true);
for (let remaining = 9; remaining >= 0; remaining--) {
  advance(1000);
  assert.equal(Number(element('#count').textContent), remaining);
}
assert.equal(element('#headline').textContent, 'HAPPY NEW YEAR 2027!');
assert.equal(element('.experience').classList.contains('celebrating'), true);
assert.equal(element('#start').disabled, false);
const previousDraws = draws;
advance(5000);
assert.ok(draws > previousDraws, 'Celebration continues rendering');
element('#start').click();
assert.equal(element('#count').textContent, '10');
assert.equal(element('.experience').classList.contains('celebrating'), false);
console.log('Countdown, celebration, continuous rendering and replay passed.');
