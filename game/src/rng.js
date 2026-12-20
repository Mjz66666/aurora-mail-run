// Independent random streams let the weather change without moving a single tree.
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const { sin, cos, atan2, hypot, abs, floor, round, min, max, sqrt } = Math;
const clamp = (v, lo, hi) => max(lo, min(hi, v));
const mix = (a, b, t) => a + (b - a) * t;
const wrap = (v, n) => ((v % n) + n) % n;
const angle = a => wrap(a + Math.PI, TAU) - Math.PI;
const pad = (n, count = 2) => String(n).padStart(count, '0');

function randomStream(seed) {
  let state = seed | 0;
  return function next() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function distance(a, b) {
  return hypot(a.x - b.x, a.z - b.z);
}

function bearing(from, to) {
  return atan2(to.x - from.x, to.z - from.z);
}
