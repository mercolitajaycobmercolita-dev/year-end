const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const elements = new Map(), documentEvents = {};
let now = 0, nextFrame, draws = 0, lightPasses = 0, revealCallback;
const target = Date.parse('2026-12-31T23:59:59+08:00');
let wallBase = target - 2500;
class TestDate extends Date { static now() { return wallBase + now; } }
const gradient = () => ({ addColorStop() {} });
const context = new Proxy({}, {
  get(target, key) {
    if (key in target) return target[key];
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return gradient;
    if (key === 'drawImage') return () => { draws++; };
    return () => {};
  },
  set(target, key, value) {
    if (key === 'globalCompositeOperation' && value === 'lighter') lightPasses++;
    target[key] = value; return true;
  }
});
function element(selector) {
  if (!elements.has(selector)) {
    const listeners = {}, classes = new Set(), attributes = {};
    elements.set(selector, {
      textContent: '', disabled: false, hidden: false, clientWidth: 1440, clientHeight: 900,
      dataset: {}, attributes,
      classList: { add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c) },
      addEventListener: (name, callback) => { listeners[name] = callback; },
      click() { if (!this.disabled) listeners.click?.(); },
      setAttribute: (name, value) => { attributes[name] = value; },
      getContext: () => context
    });
  }
  return elements.get(selector);
}
const real = element('real-card'), demo = element('demo-card');
real.dataset.mode = 'real'; demo.dataset.mode = 'demo';
const window = { devicePixelRatio: 1, addEventListener() {}, matchMedia: () => ({ matches: false }) };
const document = {
  querySelector: element, querySelectorAll: () => [real, demo],
  createElement: () => ({ getContext: () => context }),
  addEventListener: (name, callback) => { documentEvents[name] = callback; }, documentElement: {}
};
const sandbox = { window, document, Date: TestDate, performance: { now: () => now },
  requestAnimationFrame: cb => { nextFrame = cb; }, Math,
  setTimeout: cb => { revealCallback = cb; return 1; }, clearTimeout() {} };
for (const file of ['countdown.js', 'music.js', 'scene.js'])
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), sandbox);
function advance(ms) {
  const end = now + ms;
  while (now < end) { now = Math.min(end, now + 50); const callback = nextFrame; callback(now); }
}
advance(50);
let before = lightPasses;
advance(50);
assert.equal(lightPasses - before, 1, 'No fireworks launch automatically');
element('#headline').hidden = true;
element('#fire').click();
before = lightPasses;
advance(50);
assert.equal(lightPasses - before, 2, 'Click launches fireworks');
assert.equal(element('#headline').hidden, true);
revealCallback();
assert.equal(element('#headline').hidden, false, 'Headline appears after launch');
element('#fire').click();
advance(3500);
before = lightPasses;
advance(50);
assert.equal(lightPasses - before, 1, 'Fireworks stop after the burst');
element('#fire').click();
before = lightPasses;
advance(50);
assert.equal(lightPasses - before, 2, 'The button can launch again');
assert.ok(draws > 0);
console.log('Manual fireworks, repeat clicks and automatic cleanup passed.');
