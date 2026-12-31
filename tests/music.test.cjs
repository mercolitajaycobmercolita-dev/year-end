const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
let time = 0;
class Param {
  constructor() { this.value = 0; }
  setValueAtTime() {}
  exponentialRampToValueAtTime() {}
  linearRampToValueAtTime() {}
  setTargetAtTime() {}
  cancelScheduledValues() {}
}
class Node {
  constructor() {
    for (const key of ['gain', 'frequency', 'detune', 'Q', 'threshold', 'ratio']) this[key] = new Param();
  }
  connect() {}
  disconnect() {}
  start() {}
  stop() {}
}
class AudioContext {
  constructor() { this.sampleRate = 100; this.destination = new Node(); }
  get currentTime() { return time; }
  async resume() {}
  createGain() { return new Node(); }
  createDynamicsCompressor() { return new Node(); }
  createOscillator() { return new Node(); }
  createBiquadFilter() { return new Node(); }
  createBufferSource() { return new Node(); }
  createBuffer() { return { getChannelData: () => new Float32Array(300) }; }
}
const window = { AudioContext };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'music.js'), 'utf8'), {
  window, Math, setInterval: () => 1, clearInterval() {}, setTimeout() {}
});
(async () => {
  const music = new window.CelebrationMusic();
  await music.enable();
  const events = [];
  const play = music.play.bind(music);
  music.play = (...args) => { events.push({ type: args[0], time: args[2] }); play(...args); };
  music.setScene('intro');
  assert.ok(events.some(e => e.type === 'piano'));
  const introBus = music.bus;
  music.setScene('countdown');
  assert.notEqual(music.bus, introBus);
  for (let i = 1; i <= 210; i++) { time = i * .05; music.pump(); }
  assert.ok(events.some(e => e.type === 'tick' && Math.abs(e.time) < .05));
  assert.ok(events.some(e => e.type === 'impact' && Math.abs(e.time - 10) < .05));
  assert.equal(music.section, 'celebrate');
  music.mute();
  assert.equal(music.enabled, false);
  assert.equal(music.bus, null);
  assert.equal(music.timer, null);
  console.log('Music intro, countdown, zero impact, transition and mute passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
