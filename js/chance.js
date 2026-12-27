// Chance. A seed gives the same choices every time, so today's trail stays the same all day.
let source = Math.random;
export const chance = () => source();
export function seeded(seed, make) {
  let a = 2166136261; for (const c of seed) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  source = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return make(); } finally { source = Math.random; }
}
export const pick = a => a[Math.floor(chance() * a.length)], int = (a, b) => a + Math.floor(chance() * (b - a + 1));
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// The numbers to times a table by on the stepping stones. Bigger tables only get easy partners, so every answer can be worked out in his head.
// The 0 is left out. It keeps both lists the same length, so the rest of a Daily Trail stays as it was.
export const partners = (table, n) => shuffle(table > 5 ? [2, 3, 4, 5, 10, 0] : [3, 4, 6, 7, 8, 9]).filter(Boolean).slice(0, n);
