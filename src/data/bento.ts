import type { CollectionEntry } from 'astro:content';

// Naya pehle. Tareekh barabar ho to jisme zyada panne hain wo pehle, phir naam:
// warna har build me kram badal jaata tha aur bada card kabhi koi, kabhi koi ban jaata.
type P = CollectionEntry<'projects'>;
export const newest = (a: P, b: P) =>
  b.data.date.getTime() - a.data.date.getTime()
  || b.data.gallery.length - a.data.gallery.length
  || a.id.localeCompare(b.id);

// Bento: pehla card bada (2x2). Desktop pe 4 khaane: bada + 4 chhote se 2 lines bharti hain;
// uske baad aakhri line me jitne card bache, unhe chauda kar do taaki khaali jagah na rahe.
export function bento(n: number) {
  const out = Array<string>(n).fill('');
  out[0] = 'is-feature';
  const rest = n - 5;
  if (rest > 0) {
    const k = rest % 4;
    if (k === 1) out[n - 1] = 'is-full';
    if (k === 2) { out[n - 1] = 'is-wide'; out[n - 2] = 'is-wide'; }
    if (k === 3) out[n - 1] = 'is-wide';
  }
  // phone (2 khaane): bade card ke baad agar odd card bache to aakhri poora chauda
  if ((n - 1) % 2 === 1) out[n - 1] += ' is-wide-sm';
  return out;
}
