import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/* ---------------- text splitting ---------------- */

// Split a word element's text into per-letter .char spans (for mask reveal).
export function splitChars(el) {
  const text = el.textContent;
  el.textContent = '';
  const frag = document.createDocumentFragment();
  [...text].forEach((ch) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? ' ' : ch;
    frag.appendChild(span);
  });
  el.appendChild(frag);
  return el.querySelectorAll('.char');
}

// Split a heading into words wrapped for a mask reveal.
export function splitWords(el) {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  const frag = document.createDocumentFragment();
  words.forEach((w) => {
    const outer = document.createElement('span');
    outer.className = 'word-outer';
    const inner = document.createElement('span');
    inner.className = 'word-inner';
    inner.textContent = w;
    outer.appendChild(inner);
    frag.appendChild(outer);
    frag.appendChild(document.createTextNode(' '));
  });
  el.appendChild(frag);
  return el.querySelectorAll('.word-inner');
}

/* ---------------- initial hidden states ---------------- */

export function setInitialStates() {
  // hero pieces
  document.querySelectorAll('.hero__title [data-split]').forEach(splitChars);
  document.querySelectorAll('.contact__title [data-split]').forEach(splitChars);

  gsap.set('.hero__title .char', { yPercent: 115 });
  gsap.set('.hero__eyebrow span, .hero__sub span', { yPercent: 115 });
  gsap.set('.hero__actions .btn', { y: 30, opacity: 0 });
  gsap.set('.hero__socials li', { y: 20, opacity: 0 });
  gsap.set('.hero__side, .hero__scroll', { opacity: 0 });
  gsap.set('.nav', { y: -40, opacity: 0 });
}

/* ---------------- hero intro (after preloader) ---------------- */

export function heroIntro() {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.to('.nav', { y: 0, opacity: 1, duration: 1 }, 0.1)
    .to('.hero__eyebrow span', { yPercent: 0, duration: 0.9 }, 0.2)
    .to('.hero__title .char', { yPercent: 0, duration: 1.1, stagger: 0.035 }, 0.3)
    .to('.hero__sub span', { yPercent: 0, duration: 0.9 }, 0.7)
    .to('.hero__actions .btn', { y: 0, opacity: 1, duration: 0.8, stagger: 0.1 }, 0.85)
    .to('.hero__socials li', { y: 0, opacity: 1, duration: 0.7, stagger: 0.06 }, 1.0)
    .to('.hero__side, .hero__scroll', { opacity: 1, duration: 1 }, 1.1);
  return tl;
}

/* ---------------- scroll-triggered reveals ---------------- */

export function initReveals() {
  // section headings split into words
  document.querySelectorAll('[data-splt]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(words, { yPercent: 115 });
    gsap.to(words, {
      yPercent: 0,
      duration: 1,
      ease: 'power4.out',
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // contact big words (already split into chars) + eyebrow
  gsap.set('.contact__title .char', { yPercent: 115 });
  gsap.to('.contact__title .char', {
    yPercent: 0,
    duration: 1.1,
    ease: 'power4.out',
    stagger: 0.04,
    scrollTrigger: { trigger: '.contact', start: 'top 60%' },
  });

  // generic reveal-line spans in sections
  document.querySelectorAll('.section .reveal-line > span').forEach((span) => {
    gsap.set(span, { yPercent: 115 });
    gsap.to(span, {
      yPercent: 0,
      duration: 0.9,
      ease: 'power4.out',
      scrollTrigger: { trigger: span, start: 'top 90%' },
    });
  });

  // fade-up paragraphs
  gsap.utils.toArray('.reveal-fade').forEach((el) => {
    gsap.from(el, {
      y: 40,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    });
  });

  // skill cards stagger
  gsap.from('.skill-card', {
    y: 60,
    opacity: 0,
    duration: 0.9,
    ease: 'power3.out',
    stagger: 0.12,
    scrollTrigger: { trigger: '.skills__grid', start: 'top 82%' },
  });

  // project rows
  gsap.utils.toArray('.project').forEach((row) => {
    gsap.from(row, {
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 90%' },
    });
  });

  // stat counters
  document.querySelectorAll('[data-count]').forEach((el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          v: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = Math.round(obj.v) + suffix;
          },
        });
      },
    });
  });

  // subtle parallax on section index labels
  gsap.utils.toArray('.section__head').forEach((head) => {
    gsap.from(head, {
      x: -30,
      opacity: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: { trigger: head, start: 'top 92%' },
    });
  });
}
