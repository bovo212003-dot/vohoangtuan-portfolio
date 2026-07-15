import { gsap } from 'gsap';

/** Neon trailing cursor with a lagging ring + snappy dot, plus hover states. */
export function initCursor() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const ring = document.getElementById('cursor');
  const dot = document.getElementById('cursorDot');
  const label = ring.querySelector('.cursor__label');
  if (!ring || !dot) return;

  const ringX = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' });
  const ringY = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
  const dotX = gsap.quickTo(dot, 'x', { duration: 0.12, ease: 'power3' });
  const dotY = gsap.quickTo(dot, 'y', { duration: 0.12, ease: 'power3' });

  window.addEventListener('pointermove', (e) => {
    ringX(e.clientX);
    ringY(e.clientY);
    dotX(e.clientX);
    dotY(e.clientY);
  });

  // hover targets
  const selector = 'a, button, .magnetic, [data-cursor]';
  document.querySelectorAll(selector).forEach((el) => {
    el.addEventListener('pointerenter', () => {
      ring.classList.add('is-hover');
      const txt = el.getAttribute('data-cursor');
      if (label) label.textContent = txt || '';
    });
    el.addEventListener('pointerleave', () => {
      ring.classList.remove('is-hover');
      if (label) label.textContent = '';
    });
  });

  // hide when leaving the window
  document.addEventListener('mouseleave', () => ring.classList.add('is-hidden'));
  document.addEventListener('mouseenter', () => ring.classList.remove('is-hidden'));
}

/** Magnetic pull for elements with .magnetic */
export function initMagnetic() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  document.querySelectorAll('.magnetic').forEach((el) => {
    const strength = 0.4;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    });
    el.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}
