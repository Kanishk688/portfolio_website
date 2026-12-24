// Halki tasveerein: public ki har webp ke chhote roop banata hai (public/t/...),
// aur sabki asli chaudai-oonchai src/data/pics.json me likhta hai.
// Kyun: 50px ke dabbe ke liye 1900px ki photo jaati thi, home page pe 8 MB sirf photo.
// Build aur dev se pehle apne aap chalta hai; jo ban chuki hai use chhod deta hai.
// Dono cheezein .gitignore me hain, dobara ban jaati hain.
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const SIZES = [240, 480, 960];
const DIRS = ['work', 'systems', 'video', 'ads'];
sharp.concurrency(1);
const time = (f) => stat(f).then((s) => s.mtimeMs, () => 0);

const files = [];
for (const d of DIRS) for (const f of await readdir(`public/${d}`)) if (f.endsWith('.webp')) files.push(`/${d}/${f}`);
for (const d of DIRS) await mkdir(`public/t/${d}`, { recursive: true });

const pics = {};
let made = 0;
async function one(src) {
  const file = path.join('public', src);
  const { width, height } = await sharp(file).metadata();
  pics[src] = [width, height];
  for (const w of SIZES) {
    if (w > width * 0.9) continue;                       // itni chhoti hi hai, naya roop bekaar
    const out = `public/t${src.replace(/\.webp$/, '')}-${w}.webp`;
    if ((await time(out)) >= (await time(file))) continue;
    await sharp(file).resize({ width: w }).webp({ quality: 80, effort: 4 }).toFile(out);
    made++;
  }
}
const queue = [...files];
await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) await one(queue.shift()); }));
const sorted = Object.fromEntries(Object.entries(pics).sort(([a], [b]) => a.localeCompare(b)));
await writeFile('src/data/pics.json', JSON.stringify(sorted));
console.log(`thumbs: ${files.length} tasveerein, ${made} nayi bani`);
