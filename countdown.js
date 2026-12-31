/* Wall-clock and demo timing, shared with the browser and Node tests. */
(() => {
  const TARGET = Date.parse('2026-12-31T23:59:59+08:00');
  const DEMO_MS = 10000;
  const secondsLeft = (deadline, now) => Math.max(0, Math.ceil((deadline - now) / 1000));
  function units(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor(s / 3600) % 24,
      minutes: Math.floor(s / 60) % 60,
      seconds: s % 60
    };
  }
  const timing = {
    TARGET, DEMO_MS, units,
    real: now => secondsLeft(TARGET, now),
    demo: (deadline, monotonicNow) => secondsLeft(deadline, monotonicNow)
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = timing;
  else window.YearEndTime = timing;
})();
