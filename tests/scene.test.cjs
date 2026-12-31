const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const elements = new Map(), documentEvents = {};
let now = 0, nextFrame, draws = 0;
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
  set(target, key, value) { target[key] = value; return true; }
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
  requestAnimationFrame: cb => { nextFrame = cb; }, Math };
for (const file of ['countdown.js', 'music.js', 'scene.js'])
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), sandbox);
function advance(ms) {
  const end = now + ms;
  while (now < end) { now = Math.min(end, now + 50); const callback = nextFrame; callback(now); }
}
assert.equal(element('#start').disabled, true, 'No mode starts on load');
real.click();
assert.equal(element('#seconds').textContent, '03');
assert.equal(element('#start').disabled, false);
element('#start').click();
assert.equal(element('.experience').classList.contains('celebrating'), false);
// Simulate an inactive tab returning after the target.
now += 5000; documentEvents.visibilitychange();
assert.equal(element('#seconds').textContent, '00');
assert.equal(element('#headline').textContent, 'HAPPY NEW YEAR 2027!');
element('#start').click();
assert.equal(element('#start-label').textContent, 'View celebration');
assert.equal(element('.experience').classList.contains('celebrating'), false);
demo.click(); element('#start').click();
assert.equal(element('#count').textContent, '10');
for (let remaining = 9; remaining >= 0; remaining--) {
  advance(1000);
  assert.equal(Number(element('#count').textContent), remaining);
}
assert.equal(element('#headline').textContent, 'HAPPY NEW YEAR 2027!');
const previousDraws = draws;
advance(5000);
assert.ok(draws > previousDraws, 'Celebration keeps rendering');
element('#start').click();
assert.equal(element('#count').textContent, '10', 'Demo replays independently');
assert.equal(window.YearEndTime.real(target + 100000), 0, 'Real countdown never goes negative');
console.log('Real time, inactive tab, demo, celebration and replay passed.');
