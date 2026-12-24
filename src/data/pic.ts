// <img {...pic('/work/x.webp', '400px')} /> : browser apne dabbe ke naap ki photo uthata hai.
// sizes = photo screen pe kitni chaudi dikhegi. src asli badi photo hi rehti hai (lightbox wahi kholta hai).
// width/height bhi saath jaate hain, taaki photo aane se pehle uski jagah bani rahe.
import dims from './pics.json';

export function pic(src: string, sizes: string) {
  const d = (dims as Record<string, number[]>)[src];
  if (!d) return { src };
  const [width, height] = d;
  const small = [240, 480, 960]
    .filter((w) => w <= width * 0.9)
    .map((w) => `/t${src.replace(/\.webp$/, '')}-${w}.webp ${w}w`);
  return { src, srcset: [...small, `${src} ${width}w`].join(', '), sizes, width, height };
}
