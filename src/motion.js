// Movimento: revelação na rolagem e contagem de números. Respeita prefers-reduced-motion.
import { brl, fmtPct } from './lib.js';

const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FMT = { brl, pct: fmtPct, int: (v) => String(Math.round(v)) };

export function splitWords(text) {
  return text.split(' ').map((w, i) => '<span class="w"><span style="--i:' + i + '">' + w + '</span></span>').join(' ');
}

function countUp(el) {
  const to = Number(el.dataset.count), fmt = FMT[el.dataset.fmt] || FMT.int;
  if (!isFinite(to) || reduce()) return;
  const t0 = performance.now(), dur = 900;
  const step = (now) => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(to * e);
    if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to);
  };
  el.textContent = fmt(0);
  requestAnimationFrame(step);
}

// animate=false: mostra tudo já no estado final (atualizações da mesma tela não repetem a animação).
export function initMotion(scope, animate = true) {
  const items = scope.querySelectorAll('[data-reveal], [data-count]');
  if (!animate || reduce() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  document.documentElement.classList.add('motion');
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      if (e.target.hasAttribute('data-count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  items.forEach((el) => io.observe(el));
}
