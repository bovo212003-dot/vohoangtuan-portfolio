import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { createScene } from './three/scene.js';
import { initCursor, initMagnetic } from './modules/cursor.js';
import { setInitialStates, heroIntro, initReveals } from './modules/animations.js';

gsap.registerPlugin(ScrollTrigger);

/* ---------- lock initial states before first paint reveals ---------- */
setInitialStates();

/* ---------- Lenis smooth scroll, synced with GSAP ---------- */
const lenis = new Lenis({
  lerp: 0.09,
  wheelMultiplier: 1.05,
  smoothWheel: true,
  touchMultiplier: 1.6,
});
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
window.__lenis = lenis; // exposed for tooling / debugging

/* ---------- 3D scene + preloader progress ---------- */
const canvas = document.getElementById('webgl');
const fill = document.getElementById('preloaderFill');
const pct = document.getElementById('preloaderPct');
const preloader = document.getElementById('preloader');

let progress = 0;
const scene = createScene({
  canvas,
  onProgress: (p) => {
    progress = Math.max(progress, p);
    const v = Math.round(progress * 100);
    if (fill) fill.style.width = v + '%';
    if (pct) pct.textContent = v + '%';
  },
  onLoaded: () => finishLoading(),
});

// drive the model from scroll progress
lenis.on('scroll', ({ scroll, limit }) => {
  scene.setScroll(limit > 0 ? scroll / limit : 0);
});

/* ---------- preloader -> hero intro ---------- */
let started = false;
function finishLoading() {
  if (started) return;
  started = true;
  if (fill) fill.style.width = '100%';
  if (pct) pct.textContent = '100%';

  initReveals();

  const tl = gsap.timeline();
  tl.to('.preloader__inner', { y: -20, opacity: 0, duration: 0.55, ease: 'power2.in' }, 0.25)
    .to(preloader, { yPercent: -100, duration: 1.0, ease: 'power4.inOut' }, 0.5)
    .add(() => {
      preloader.style.display = 'none';
      ScrollTrigger.refresh();
    })
    .add(heroIntro(), '-=0.45');
}

// safety net if the model stalls
setTimeout(finishLoading, 9000);

/* ---------- cursor + magnetic ---------- */
initCursor();
initMagnetic();

/* ---------- nav: shrink + hide-on-scroll-down ---------- */
const nav = document.getElementById('nav');
let lastScroll = 0;
lenis.on('scroll', ({ scroll }) => {
  nav.classList.toggle('scrolled', scroll > 60);
  if (scroll > lastScroll && scroll > 320) nav.classList.add('hide');
  else nav.classList.remove('hide');
  lastScroll = scroll;
});

/* ---------- smooth anchor navigation ---------- */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
function closeMenu() {
  burger?.classList.remove('open');
  mobileMenu?.classList.remove('open');
}
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id && id.length > 1) {
      e.preventDefault();
      lenis.scrollTo(id, { duration: 1.4 });
      closeMenu();
    }
  });
});

/* ---------- mobile menu ---------- */
burger?.addEventListener('click', () => {
  burger.classList.toggle('open');
  mobileMenu.classList.toggle('open');
});

/* ---------- back to top ---------- */
document.getElementById('toTop')?.addEventListener('click', () => lenis.scrollTo(0, { duration: 1.4 }));

/* ---------- copy email helper ---------- */
document.querySelector('.contact__mail')?.addEventListener('click', () => {
  navigator.clipboard?.writeText('bovo212003@gmail.com').catch(() => {});
});
