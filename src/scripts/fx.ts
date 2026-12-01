// FX — site ka saara "zinda" hissa ek jagah.
//   1. smooth scroll (Lenis) + upar progress line
//   2. (background ab CSS ka hai: global.css me #bg — glossy, cursor se nahi hilta)
//   3. custom cursor: video pe "Play", kitaab pe "Open", image pe "Zoom"
//   4. magnetic buttons, 3D tilt cards (chamak ke saath)
//   5. headline ke akshar cursor ke paas aate hi phailte hain
//   6. scroll ki raftaar se chalne wali patti (marquee)
//   7. cheezein screen pe aate hi ubharti hain, numbers ginte hain
//   8. pehli baar aane pe chhota loader
// Jisne "kam motion" maanga ho (prefers-reduced-motion) uske liye sab band.
import gsap from 'gsap';
import Lenis from 'lenis';


const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let undo: (() => void)[] = [];

function teardown() {
  undo.forEach((f) => { try { f(); } catch { /* koi baat nahi */ } });
  undo = [];
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const $$ = <T extends HTMLElement = HTMLElement>(s: string, p: ParentNode = document) => [...p.querySelectorAll<T>(s)];

// ---------- shabd / akshar todna ----------
function splitWords(el: HTMLElement) {
  if (el.dataset.split) return;
  el.dataset.split = '1';
  const text = el.textContent!.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/\s+/).forEach((w, i) => {
    const outer = document.createElement('span');
    outer.className = 'w';
    outer.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.textContent = w;
    inner.style.setProperty('--i', String(i));
    outer.appendChild(inner);
    el.append(outer, ' ');
  });
}
function splitChars(el: HTMLElement) {
  if (el.dataset.split) return $$('.ch', el);
  el.dataset.split = '1';
  if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent!.replace(/\s+/g, ' ').trim());
  const walk = (node: Node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent!.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const word = document.createElement('span');
          word.className = 'wd';
          word.setAttribute('aria-hidden', 'true');
          [...part].forEach((c) => {
            const s = document.createElement('span');
            s.className = 'ch';
            s.textContent = c;
            word.appendChild(s);
          });
          frag.append(word);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  return $$('.ch', el);
}

function init() {
  teardown();
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const passive = { signal: ac.signal, passive: true } as const;
  undo.push(() => ac.abort());

  if (reduce.matches) {
    root.classList.remove('fx-on', 'loading');
    root.classList.add('ready');
    return;
  }
  root.classList.add('fx-on');
  const isFine = fine.matches;

  // ================= 1. smooth scroll =================
  const lenis = new Lenis({ lerp: 0.11 });
  const raf = (t: number) => lenis.raf(t * 1000);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  undo.push(() => { gsap.ticker.remove(raf); lenis.destroy(); });
  $$('#vplayer, #lightbox').forEach((el) => el.setAttribute('data-lenis-prevent', ''));

  // Isi page ke #links (header ke Videos / Illustration…, hero ke buttons, chapter chips):
  // hum khud smooth scroll karte hain, taaki har baar sahi jagah ruke.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as HTMLElement).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank') return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const bar = document.querySelector<HTMLElement>('.chips-bar');
    const head = document.querySelector<HTMLElement>('.site-head');
    const headH = head && getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0;
    const off = headH + (bar && target.classList.contains('part') ? bar.offsetHeight : 0) + 16;
    // jagah khud naapte hain (number), taaki CSS ka scroll-padding do baar na jude
    const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - off);
    lenis.scrollTo(y, { duration: 1.1, force: true });
    history.pushState(null, '', url.hash);
  }, { signal: ac.signal, capture: true });

  const prog = document.getElementById('prog');
  if (prog) lenis.on('scroll', () => { prog.style.transform = `scaleX(${lenis.progress || 0})`; });

  // ================= 3. custom cursor =================
  const cur = document.getElementById('cur');
  const curLabel = document.getElementById('cur-label');
  if (cur && curLabel && isFine) {
    root.classList.add('fx-cursor');
    gsap.set(cur, { xPercent: -50, yPercent: -50 });
    const cx = gsap.quickTo(cur, 'x', { duration: 0.28, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.28, ease: 'power3' });
    let shown = false;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (!shown) { shown = true; gsap.set(cur, { x: e.clientX, y: e.clientY }); cur.classList.add('on'); }
      cx(e.clientX); cy(e.clientY);
    }, passive);
    document.addEventListener('pointerover', (e) => {
      const t = e.target as HTMLElement;
      if (!t.closest) return;
      let label = '';
      if (t.closest('.vcard, .reel')) label = 'Play';
      else if (t.closest('.proj-card')) label = t.closest('.proj-card')!.getAttribute('data-kind') === 'comics' ? 'Read' : 'Open';
      else if (t.closest('.plate-btn')) label = 'Zoom';
      else if (t.closest('.exp-pics')) label = 'Open';
      const link = !label && t.closest('a, button, .chip, summary, [role="button"]');
      cur.dataset.state = label ? 'label' : link ? 'link' : '';
      if (label) curLabel.textContent = label;
    }, sig);
    root.addEventListener('pointerleave', () => cur.classList.remove('on'), sig);
    root.addEventListener('pointerenter', () => { if (shown) cur.classList.add('on'); }, sig);
    window.addEventListener('pointerdown', () => cur.classList.add('down'), passive);
    window.addEventListener('pointerup', () => cur.classList.remove('down'), passive);
    undo.push(() => { cur.classList.remove('on'); cur.dataset.state = ''; });
  }

  // ================= 4a. magnetic buttons =================
  if (isFine) {
    $$('.btn, .ig, .brand, .lb-btn, .vp-close, .back').forEach((el) => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3' });
      const my = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3' });
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.28);
        my((e.clientY - (r.top + r.height / 2)) * 0.4);
      }, sig);
      el.addEventListener('pointerenter', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--bx', `${e.clientX - r.left}px`);
        el.style.setProperty('--by', `${e.clientY - r.top}px`);
      }, sig);
      el.addEventListener('pointerleave', () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true });
      }, sig);
    });

    // ================= 4b. 3D tilt + chamak =================
    $$('.proj-card, .vframe, .exp, .plate-btn').forEach((el) => {
      const glare = document.createElement('span');
      glare.className = 'glare';
      glare.setAttribute('aria-hidden', 'true');
      el.appendChild(glare);
      undo.push(() => glare.remove());
      gsap.set(el, { transformPerspective: 1000 });
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointerenter', () => {
        el.classList.add('is-tilt');
        gsap.to(el, { scale: 1.025, duration: 0.45, ease: 'power3', overwrite: 'auto' });
      }, sig);
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const max = r.width > 520 ? 5 : 10;
        ry((px - 0.5) * 2 * max);
        rx(-(py - 0.5) * 2 * max);
        el.style.setProperty('--gx', `${px * 100}%`);
        el.style.setProperty('--gy', `${py * 100}%`);
      }, sig);
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-tilt');
        gsap.to(el, { rotationX: 0, rotationY: 0, scale: 1, duration: 0.8, ease: 'elastic.out(1, 0.6)', overwrite: true });
      }, sig);
      undo.push(() => gsap.set(el, { clearProps: 'transform' }));
    });

    // hero ki reels: cursor ke saath ghoomti aur khisakti hain (gehraai ka ehsaas)
    const hero = document.querySelector<HTMLElement>('.hero');
    const reels = $$('.stage .reel');
    if (hero && reels.length) {
      const mid = (reels.length - 1) / 2;
      const setters = reels.map((el, i) => {
        const side = (i - mid) / mid;                       // -1 (baayein) … +1 (daayein)
        gsap.set(el, { transformPerspective: 1100, rotationY: -side * 16, z: -Math.abs(side) * 30 });
        return {
          side,
          ry: gsap.quickTo(el, 'rotationY', { duration: 0.9, ease: 'power3' }),
          x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
          y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
        };
      });
      hero.addEventListener('pointermove', (e) => {
        const px = e.clientX / innerWidth - 0.5;
        const py = e.clientY / innerHeight - 0.5;
        setters.forEach((s) => {
          const depth = 1 - Math.abs(s.side) * 0.55;        // beech wali zyada hilti hai
          s.ry(-s.side * 16 + px * 14);
          s.x(px * -34 * depth);
          s.y(py * -18 * depth);
        });
      }, sig);
      hero.addEventListener('pointerleave', () => setters.forEach((s) => { s.ry(-s.side * 16); s.x(0); s.y(0); }), sig);
      undo.push(() => reels.forEach((el) => gsap.set(el, { clearProps: 'transform' })));
    }

    // logo: akshar ghul ke wapas bante hain
    const brandTx = document.querySelector<HTMLElement>('.brand-tx');
    if (brandTx) {
      const real = brandTx.textContent!;
      const pool = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/<>';
      let timer = 0;
      brandTx.closest('a')!.addEventListener('pointerenter', () => {
        let frame = 0;
        clearInterval(timer);
        timer = window.setInterval(() => {
          frame++;
          brandTx.textContent = [...real].map((c, i) =>
            c === ' ' || i < frame / 2 ? c : pool[Math.floor(Math.random() * pool.length)]).join('');
          if (frame / 2 >= real.length) { clearInterval(timer); brandTx.textContent = real; }
        }, 28);
      }, sig);
      undo.push(() => { clearInterval(timer); brandTx.textContent = real; });
    }
  }

  // ================= 5. akshar jo cursor ke paas phailte hain =================
  const proxEls = $$('[data-prox]');
  const groups = proxEls.map((el) => ({ el, chars: splitChars(el), live: false, hot: false }));
  if (isFine && groups.length) {
    let mx = -9999, my = -9999, dirty = false;
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; dirty = true; }, passive);
    lenis.on('scroll', () => { dirty = true; });
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      const g = groups.find((x) => x.el === en.target);
      if (g) g.live = en.isIntersecting;
    }));
    groups.forEach((g) => io.observe(g.el));
    const tick = () => {
      if (!dirty) return;
      dirty = false;
      for (const g of groups) {
        if (!g.live) continue;
        const box = g.el.getBoundingClientRect();
        const R = clamp(box.height * 0.9, 150, 300);
        const near = mx > box.left - R && mx < box.right + R && my > box.top - R && my < box.bottom + R;
        if (!near && !g.hot) continue;
        const rects = g.chars.map((c) => c.getBoundingClientRect());
        let any = false;
        g.chars.forEach((c, i) => {
          const r = rects[i];
          const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
          let t = near ? clamp(1 - d / R, 0, 1) : 0;
          t = t * t * (3 - 2 * t);
          if (t > 0.004) { any = true; c.style.setProperty('--t', t.toFixed(3)); }
          else if (c.style.getPropertyValue('--t')) c.style.removeProperty('--t');
        });
        g.hot = any;
      }
    };
    gsap.ticker.add(tick);
    undo.push(() => { gsap.ticker.remove(tick); io.disconnect(); });
  }

  // ================= 6. marquee =================
  $$('.mq').forEach((mq, idx) => {
    const track = mq.querySelector<HTMLElement>('.mq-track');
    if (!track) return;
    let x = 0, dir = idx % 2 ? 1 : -1, skew = 0, on = false;
    const io = new IntersectionObserver(([en]) => { on = en.isIntersecting; }, { rootMargin: '200px' });
    io.observe(mq);
    const tick = (_t: number, dt: number) => {
      if (!on) return;
      const half = track.scrollWidth / 2;
      if (!half) return;
      const v = lenis.velocity || 0;
      if (Math.abs(v) > 0.5) dir = (v > 0 ? -1 : 1) * (idx % 2 ? -1 : 1);
      x += dir * (0.06 * dt + Math.abs(v) * 0.9);
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      skew += (clamp(v * 0.35, -9, 9) - skew) * 0.12;
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0) skewX(${skew.toFixed(2)}deg)`;
    };
    gsap.ticker.add(tick);
    undo.push(() => { gsap.ticker.remove(tick); io.disconnect(); });
  });

  // ================= 7. ubharna + ginti =================
  $$('.h-section, .p-title, .contact-h, .sub-head').forEach(splitWords);
  const revealEls = $$('.h-section, .p-title, .contact-h, .sub-head, .vcard, .proj-card, .exp, .plate, .chips-list li, .stats > div, .sec-head p, .about-text, .facts > div, .era, .mq');
  revealEls.forEach((el) => el.classList.add('rv'));
  const rvIO = new IntersectionObserver((entries) => {
    let n = 0;
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target as HTMLElement;
      rvIO.unobserve(el);
      el.style.setProperty('--d', `${Math.min(n++, 8) * 70}ms`);
      el.classList.add('in');
      window.setTimeout(() => { el.classList.remove('rv', 'in'); el.classList.add('rv-done'); el.style.removeProperty('--d'); }, 1500 + n * 70);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  revealEls.forEach((el) => rvIO.observe(el));
  undo.push(() => rvIO.disconnect());

  $$('.stats dd, .exp-nums dd').forEach((dd) => {
    const m = dd.textContent!.trim().match(/^([\d,]+)(.*)$/);
    if (!m) return;
    const end = parseInt(m[1].replace(/,/g, ''), 10);
    if (!(end >= 10)) return;
    const o = { v: 0 };
    const final = dd.textContent!;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      io.disconnect();
      gsap.to(o, {
        v: end, duration: 1.6, ease: 'power3.out',
        onUpdate: () => { dd.textContent = Math.round(o.v).toLocaleString('en-US') + m[2]; },
        onComplete: () => { dd.textContent = final; },
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    io.observe(dd);
    undo.push(() => { io.disconnect(); gsap.killTweensOf(o); dd.textContent = final; });
  });

  // images thodi dheere chalti hain (parallax) — bade cards ke andar
  const par = $$('.bento .is-feature .thumb img, .bento .is-full .thumb img').map((img) => ({ img, card: img.closest<HTMLElement>('.proj-card')! }));
  if (par.length) {
    const move = () => par.forEach(({ img, card }) => {
      const r = card.getBoundingClientRect();
      if (r.bottom < -50 || r.top > innerHeight + 50) return;
      const t = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);   // 0 = neeche se aaya, 1 = upar nikal gaya
      img.style.translate = `0 ${((t - 0.5) * 8).toFixed(2)}%`;
    });
    par.forEach(({ img }) => { img.style.scale = '1.1'; });
    lenis.on('scroll', move);
    move();
    undo.push(() => par.forEach(({ img }) => { img.style.translate = ''; img.style.scale = ''; }));
  }

  // ================= 8. loader =================
  const loader = document.getElementById('loader');
  const done = () => { root.classList.remove('loading'); root.classList.add('ready'); };
  if (loader && root.classList.contains('loading')) {
    try { sessionStorage.setItem('kv-seen', '1'); } catch { /* private mode */ }
    const num = document.getElementById('loader-n')!;
    const bar = document.getElementById('loader-bar')!;
    const o = { v: 0 };
    lenis.stop();
    const tl = gsap.timeline({ onComplete: () => { lenis.start(); done(); gsap.set(loader, { clearProps: 'all' }); } });
    tl.to(o, {
      v: 100, duration: 1.15, ease: 'power2.inOut',
      onUpdate: () => { num.textContent = String(Math.round(o.v)).padStart(3, '0'); bar.style.transform = `scaleX(${o.v / 100})`; },
    })
      .to(loader, { yPercent: -100, duration: 0.85, ease: 'power4.inOut' }, '+=0.1')
      .add(() => root.classList.add('ready'), '-=0.6');   // parda uthte-uthte hero andar aata hai
    undo.push(() => { tl.kill(); done(); });
  } else {
    requestAnimationFrame(done);
  }

}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', teardown);
