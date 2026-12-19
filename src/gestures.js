/** Heuristic gestures use normalized landmark distances, not biometric identification. */
export const DEFAULT_GESTURE_SETTINGS = Object.freeze({ sensitivity: 50, debounce: 180, cooldown: 900 });
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function classifyHand(p, sensitivity = 50) {
  if (!p || p.length < 21) return 'None';
  const palm = Math.max(distance(p[5], p[17]), .001);
  const ratio = 1.25 - (sensitivity - 50) * .0015;
  const extended = [8, 12, 16, 20].map((tip, i) => distance(p[tip], p[0]) > distance(p[[5, 9, 13, 17][i]], p[0]) * ratio);
  if (distance(p[4], p[8]) < palm * (.38 + (sensitivity - 50) * .002)) return 'Pinch';
  if (extended.every(Boolean)) return 'Open palm';
  if (extended.every(x => !x)) return 'Fist';
  if (extended[0] && extended[1] && !extended[2] && !extended[3]) return 'Victory';
  if (extended[0] && !extended[1] && !extended[2] && !extended[3]) return 'Pointing';
  return 'None';
}

export class GestureRecognizer {
  constructor(settings = {}) { this.configure(settings); this.reset(); }
  configure(settings) { this.settings = { ...DEFAULT_GESTURE_SETTINGS, ...settings }; }
  reset() { this.gesture = 'None'; this.candidate = 'None'; this.since = 0; this.history = []; this.lastEvent = -Infinity; }
  update(hands, now, mirror = true) {
    const raw = classifyHand(hands[0], this.settings.sensitivity);
    if (raw !== this.candidate) { this.candidate = raw; this.since = now; }
    let event = null;
    if (raw !== this.gesture && now - this.since >= this.settings.debounce) {
      this.gesture = raw;
      if (raw !== 'None' && now - this.lastEvent >= this.settings.cooldown) { event = raw; this.lastEvent = now; }
    }
    if (!hands.length) { this.history = []; this.gesture = 'None'; this.candidate = 'None'; return { gesture: 'None', event: null }; }
    const point = hands[0][0];
    this.history.push({ x: mirror ? 1 - point.x : point.x, y: point.y, time: now });
    while (this.history.length && now - this.history[0].time > 500) this.history.shift();
    if (this.history.length > 2 && now - this.lastEvent >= this.settings.cooldown) {
      const first = this.history[0], dx = (mirror ? 1 - point.x : point.x) - first.x, dy = point.y - first.y;
      const threshold = .24 - this.settings.sensitivity * .001;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > threshold) {
        event = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'Swipe right' : 'Swipe left') : (dy > 0 ? 'Swipe down' : 'Swipe up');
        this.lastEvent = now; this.history = [];
      }
    }
    return { gesture: this.gesture, event };
  }
}
