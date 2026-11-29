// Movimento: revelação na rolagem e contagem de números. Respeita prefers-reduced-motion.
import { brl, fmtPct } from './lib.js';

const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FMT = { brl, pct: fmtPct, int: (v) => String(Math.round(v)) };

export function splitWords(text, from = 0) {
  return text.split(' ').map((w, i) => '<span class="w"><span style="--i:' + (i + from) + '">' + w + '</span></span>').join(' ');
}

// Rolagem: barra de progresso, seção ativa no menu e leve paralaxe do topo. Um único ouvinte, limpo a cada render.
let offScroll = null;
function bindScroll(scope) {
  if (offScroll) { offScroll(); offScroll = null; }
  const bar = scope.querySelector('.sp');
  if (!bar) return;
  const hero = scope.querySelector('.site-hero'), rm = reduce();
  const pairs = [...scope.querySelectorAll('.site-nav a[data-scroll]')].map((a) => [a, document.getElementById(a.dataset.scroll)]).filter((p) => p[1]);
  let queued = false;
  const update = () => {
    queued = false;
    const y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--sp', max > 0 ? Math.min(1, y / max).toFixed(4) : '0');
    if (hero && !rm) hero.style.setProperty('--hp', Math.min(1, Math.max(0, y / (hero.offsetHeight || 1))).toFixed(3));
    let cur = null;
    pairs.forEach((p) => { if (p[1].getBoundingClientRect().top <= window.innerHeight * 0.4) cur = p[0]; });
    pairs.forEach((p) => { p[0].classList.toggle('on', p[0] === cur); if (p[0] === cur) p[0].setAttribute('aria-current', 'true'); else p[0].removeAttribute('aria-current'); });
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  offScroll = () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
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
  bindScroll(scope);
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
