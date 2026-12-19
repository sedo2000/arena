// Normalized hand coordinates are kept local; no camera frames are stored.
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const DEFAULT_RANGE = Object.freeze({ minX: .15, maxX: .85, minY: .12, maxY: .88 });
export function normalizePoint(point, range = DEFAULT_RANGE, mirrored = true) {
  const x = mirrored ? 1 - point.x : point.x;
  return { x: clamp((x - range.minX) / Math.max(.01, range.maxX - range.minX), 0, 1), y: clamp((point.y - range.minY) / Math.max(.01, range.maxY - range.minY), 0, 1) };
}
export function measuredRange(samples) {
  if (samples.length < 20) return null;
  const xs = samples.map(p => p.x).sort((a,b) => a-b), ys = samples.map(p => p.y).sort((a,b) => a-b);
  const lo = Math.floor(samples.length * .05), hi = Math.floor((samples.length - 1) * .95);
  const range = { minX: xs[lo], maxX: xs[hi], minY: ys[lo], maxY: ys[hi] };
  return range.maxX - range.minX >= .18 && range.maxY - range.minY >= .18 ? range : null;
}
export class HandPointer {
  constructor(range = DEFAULT_RANGE) { this.range = range; this.reset(); }
  reset() { this.point = null; this.pinched = false; this.pinchSince = null; }
  update(hand, now, mirrored = true) {
    if (!hand || !hand[8] || !hand[4] || !hand[5] || !hand[17]) { const wasPressed = this.pinched; this.reset(); return { visible:false, cancel:wasPressed }; }
    const next = normalizePoint(hand[8], this.range, mirrored);
    if (!this.point) this.point = next;
    else {
      // A small dead zone reduces jitter; large moves catch up faster.
      const d = Math.hypot(next.x-this.point.x, next.y-this.point.y);
      if (d > .004) { const alpha = clamp(.22 + d * 2.2, .22, .8); this.point = { x:this.point.x+(next.x-this.point.x)*alpha, y:this.point.y+(next.y-this.point.y)*alpha }; }
    }
    const palm = Math.max(.001, Math.hypot(hand[5].x-hand[17].x, hand[5].y-hand[17].y));
    const pinch = Math.hypot(hand[4].x-hand[8].x, hand[4].y-hand[8].y) / palm;
    let down = false, up = false;
    if (!this.pinched && pinch < .52) {
      if (this.pinchSince === null) this.pinchSince = now;
      if (now - this.pinchSince >= 120) { this.pinched = true; down = true; }
    } else if (!this.pinched) this.pinchSince = null;
    if (this.pinched && pinch > .72) { this.pinched = false; this.pinchSince = null; up = true; }
    return { visible:true, ...this.point, pressed:this.pinched, down, up };
  }
}
