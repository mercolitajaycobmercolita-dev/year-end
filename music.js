/* Original, synthesized score for Year End. No external recordings. */
(() => {
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const chords = [
    [50, 57, 61, 64, 66], [47, 54, 57, 61, 62],
    [43, 50, 54, 57, 59], [45, 52, 57, 59, 61],
    [50, 57, 61, 64, 69], [42, 49, 54, 57, 61],
    [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]
  ];
  const melody = [
    [74, 73, 69, 66], [69, 66, 64, 62], [67, 71, 69, 66],
    [64, 68, 71, 69], [74, 78, 76, 73], [69, 66, 64, 66],
    [71, 74, 71, 69], [68, 71, 73, 74]
  ];
  function score(section) {
    const events = [];
    const add = (t, type, notes, duration, volume) =>
      events.push({ t, type, notes: Array.isArray(notes) ? notes : [notes], duration, volume });
    if (section === 'intro' || section === 'real') {
      const beat = section === 'real' ? 1 : 60 / 72, length = 4 * 4 * beat;
      for (let bar = 0; bar < 4; bar++) {
        const chord = chords[bar], base = bar * 4 * beat;
        add(base, 'strings', chord.slice(1), 3.9 * beat, .035);
        [0, 1, 2, 3, 2, 1].forEach((n, i) =>
          add(base + i * .5 * beat, 'piano', chord[n] + (i > 3 ? 12 : 0), 1.5, .08));
        add(base + 2 * beat, 'piano', melody[bar][0], 2, .075);
      }
      if (section === 'real')
        for (let second = 0; second < 16; second++) add(second, 'tick', 0, .06, .022);
      return { events: events.sort((a,b) => a.t-b.t), length };
    }
    if (section === 'countdown') {
      for (let second = 0; second < 10; second++) {
        const chord = chords[Math.min(3, Math.floor(second / 2.5))];
        add(second, 'tick', 0, .08, second >= 7 ? .13 : .075);
        add(second, 'piano', chord[1 + second % 4] + 12, .75, .06 + second * .004);
        add(second + .5, 'piano', chord[1 + (second + 1) % 4], .65, .05 + second * .003);
        if (second % 2 === 0 || second === 7)
          add(second, 'strings', chord.slice(1), 1.9, .025 + second * .004);
        if (second >= 7) {
          add(second, 'drum', 0, .35, .08 + (second - 7) * .025);
          add(second + .5, 'tick', 0, .07, .09);
          if (second >= 8) {
            add(second + .25, 'drum', 0, .18, .055);
            add(second + .75, 'drum', 0, .18, .07);
          }
        }
      }
      return { events: events.sort((a,b) => a.t-b.t), length: 10 };
    }
    const beat = 60 / 104, length = 8 * 4 * beat;
    add(0, 'impact', 0, 2.8, .65);
    for (let bar = 0; bar < 8; bar++) {
      const chord = chords[bar], base = bar * 4 * beat;
      add(base, 'strings', chord.slice(1), 3.85 * beat, .047);
      add(base, 'brass', chord.slice(1, 4), 1.8 * beat, .04);
      add(base, 'piano', chord[0], 1.5, .12);
      for (let b = 0; b < 4; b++) {
        add(base + b * beat, 'piano', melody[bar][b], .85, .095);
        add(base + (b + .5) * beat, 'piano', chord[1 + b % 4], .7, .055);
        if (b === 0 || b === 2) add(base + b * beat, 'drum', 0, .35, .12);
        else add(base + b * beat, 'tick', 0, .12, .06);
      }
    }
    return { events: events.sort((a,b) => a.t-b.t), length };
  }
  const scores = { intro: score('intro'), real: score('real'), countdown: score('countdown'), celebrate: score('celebrate') };

  class CelebrationMusic {
    constructor() {
      this.ctx = null;
      this.timer = null;
      this.bus = null;
      this.enabled = false;
      this.voices = new Set();
      this.lastFirework = -Infinity;
    }
    async enable() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) throw new Error('Web Audio is unavailable');
      if (!this.ctx) {
        this.ctx = new Audio();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0;
        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.value = -17;
        compressor.ratio.value = 4;
        this.master.connect(compressor);
        compressor.connect(this.ctx.destination);
        this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 3, this.ctx.sampleRate);
        const data = this.noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      await this.ctx.resume();
      this.enabled = true;
      this.master.gain.setTargetAtTime(.65, this.ctx.currentTime, .06);
    }
    stopTransport() {
      if (this.timer !== null) clearInterval(this.timer);
      this.timer = null;
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.bus) {
        const old = this.bus;
        old.gain.cancelScheduledValues(now);
        old.gain.setTargetAtTime(0, now, .025);
        setTimeout(() => old.disconnect(), 180);
        this.bus = null;
      }
      for (const voice of this.voices) {
        try { voice.stop(now + .1); } catch (_) {}
      }
    }
    mute() {
      this.enabled = false;
      if (!this.ctx) return;
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, .035);
      this.stopTransport();
    }
    setScene(section, offset = 0) {
      if (!this.enabled || !this.ctx) return;
      this.stopTransport();
      this.bus = this.ctx.createGain();
      this.bus.gain.value = 1;
      this.bus.connect(this.master);
      this.section = section;
      this.anchor = this.ctx.currentTime + (section === 'intro' ? .035 : 0) - Math.max(0, offset);
      this.index = 0;
      this.cycle = 0;
      this.pump();
      this.timer = setInterval(() => this.pump(), 25);
    }
    pump() {
      if (!this.enabled || !this.bus) return;
      const now = this.ctx.currentTime;
      // A suspended tab can return several cycles later.
      if (this.section !== 'countdown') {
        const length = scores[this.section].length;
        const elapsed = now - this.anchor;
        if (elapsed > (this.cycle + 2) * length) {
          this.cycle = Math.floor(elapsed / length);
          this.index = 0;
        }
      }
      for (let guard = 0; guard < 250; guard++) {
        const score = scores[this.section];
        if (this.index >= score.events.length) {
          if (this.section === 'countdown') {
            this.anchor += score.length;
            this.section = 'celebrate';
            this.cycle = 0;
          } else this.cycle++;
          this.index = 0;
          continue;
        }
        const event = score.events[this.index];
        const time = this.anchor + this.cycle * score.length + event.t;
        if (time > now + .16) break;
        this.index++;
        if (time >= now - .07) this.play(event.type, event.notes, Math.max(time, now + .003), event.duration, event.volume);
      }
    }
    track(source, nodes, end) {
      this.voices.add(source);
      source.onended = () => {
        this.voices.delete(source);
        for (const node of [source, ...nodes]) { try { node.disconnect(); } catch (_) {} }
      };
      source.stop(end);
    }
    tone(note, t, duration, volume, type) {
      const c = this.ctx, f = hz(note);
      if (type === 'piano') {
        // A struck fundamental with progressively shorter, quieter partials.
        [1, 2, 3.01, 4.02].forEach((partial, i) => {
          const o = c.createOscillator(), g = c.createGain();
          const d = duration / (1 + i * .7);
          o.type = 'sine'; o.frequency.value = f * partial;
          g.gain.setValueAtTime(.0001, t);
          g.gain.exponentialRampToValueAtTime(Math.max(.0002, volume * [1,.32,.13,.06][i]), t + .012);
          g.gain.exponentialRampToValueAtTime(.0001, t + d);
          o.connect(g); g.connect(this.bus); o.start(t); this.track(o, [g], t + d + .02);
        });
      } else {
        const filter = c.createBiquadFilter(), gain = c.createGain();
        filter.type = 'lowpass'; filter.frequency.value = type === 'brass' ? 1100 : 1450;
        filter.Q.value = .65;
        const attack = Math.min(duration * .25, type === 'brass' ? .12 : .32);
        gain.gain.setValueAtTime(.0001, t);
        gain.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), t + attack);
        gain.gain.setValueAtTime(Math.max(.0002, volume * .8), t + duration * .72);
        gain.gain.exponentialRampToValueAtTime(.0001, t + duration);
        filter.connect(gain); gain.connect(this.bus);
        for (const detune of [-7, 7]) {
          const o = c.createOscillator(), level = c.createGain();
          o.type = type === 'brass' ? 'triangle' : 'sawtooth';
          o.frequency.value = f; o.detune.value = detune; level.gain.value = .5;
          o.connect(level); level.connect(filter); o.start(t);
          this.track(o, [level], t + duration + .03);
        }
        // Shared nodes are released after the voices have finished.
        const cleanup = c.createOscillator(), silent = c.createGain();
        silent.gain.value = 0; cleanup.connect(silent); silent.connect(this.bus);
        cleanup.start(t); this.track(cleanup, [silent, filter, gain], t + duration + .05);
      }
    }
    percussion(type, t, duration, volume) {
      const c = this.ctx;
      if (type === 'drum' || type === 'impact') {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(type === 'impact' ? 110 : 95, t);
        o.frequency.exponentialRampToValueAtTime(38, t + Math.min(.3, duration));
        g.gain.setValueAtTime(volume, t);
        g.gain.exponentialRampToValueAtTime(.0001, t + duration);
        o.connect(g); g.connect(this.bus); o.start(t); this.track(o, [g], t + duration + .02);
      }
      if (type === 'tick' || type === 'impact') {
        const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        n.buffer = this.noise; f.type = 'highpass'; f.frequency.value = type === 'impact' ? 1800 : 2200;
        g.gain.setValueAtTime(Math.max(.0002, volume * .5), t);
        g.gain.exponentialRampToValueAtTime(.0001, t + duration);
        n.connect(f); f.connect(g); g.connect(this.bus); n.start(t);
        this.track(n, [f, g], t + duration + .02);
      }
    }
    play(type, notes, t, duration, volume) {
      if (['piano', 'strings', 'brass'].includes(type))
        notes.forEach(n => this.tone(n, t, duration, volume / (type === 'piano' ? 1 : Math.sqrt(notes.length)), type));
      else this.percussion(type, t, duration, volume);
    }
    firework() {
      if (!this.enabled || !this.bus) return;
      const now = this.ctx.currentTime;
      if (now - this.lastFirework < .45) return;
      this.lastFirework = now;
      this.percussion('impact', now + .005, .5, .065);
    }
    cheer() {
      if (!this.enabled || !this.bus) return;
      const c = this.ctx, t = c.currentTime + .01;
      // Layered, filtered swells suggest a distant crowd rising together.
      for (let i = 0; i < 5; i++) {
        const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        const start = t + i * .09, duration = 2.1 + i * .13;
        n.buffer = this.noise; f.type = 'bandpass'; f.Q.value = 1.1;
        f.frequency.setValueAtTime(500 + i * 120, start);
        f.frequency.linearRampToValueAtTime(900 + i * 140, start + .5);
        g.gain.setValueAtTime(.0001, start);
        g.gain.exponentialRampToValueAtTime(.018, start + .3);
        g.gain.exponentialRampToValueAtTime(.0001, start + duration);
        n.connect(f); f.connect(g); g.connect(this.bus);
        n.start(start, i * .07); this.track(n, [f, g], start + duration + .02);
      }
    }
  }
  window.CelebrationMusic = CelebrationMusic;
})();
