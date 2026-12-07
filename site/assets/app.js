/* ==========================================================================
   邵哲敏 · Portfolio 2026 — 三屏极简版
   ========================================================================== */
(() => {
  'use strict';

  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- 入场 ---------- */
  const hero = $('#hero');
  const heroMain = $('#heroMain');
  function boot() {
    body.classList.add('is-loaded');
    if (hero) {
      requestAnimationFrame(() => {
        hero.classList.add('is-in');
        $$('[data-reveal]', hero).forEach(el => el.classList.add('is-in'));
      });
    }
    applyScroll();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    requestAnimationFrame(boot);
  }

  /* ---------- 滚动揭示 ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.16, rootMargin: '0px 0px -6% 0px' });

  $$('[data-reveal],[data-lines]').forEach(el => {
    if (el.closest('#hero')) return;
    io.observe(el);
  });

  /* ---------- 导航 / 背景视差 ---------- */
  const nav = $('#nav');
  const bgPhoto = $('#bgPhoto');
  const bgDim = $('#bgDim');
  let ticking = false;

  function applyScroll() {
    ticking = false;
    const y = window.scrollY;

    if (nav) nav.classList.toggle('is-scrolled', y > 40);

    // 背景：随滚动缓慢下移，同时被压暗，进入内容区后接近纯黑
    if (bgDim) bgDim.style.opacity = String((clamp(y / (window.innerHeight * 0.75), 0, 1) * 0.96).toFixed(3));
    if (!reduce && bgPhoto) {
      const shift = Math.min(y, window.innerHeight) * 0.05;
      bgPhoto.style.transform = `translate3d(0,${shift.toFixed(1)}px,0)`;
    }

    // 首屏文字视差
    if (!reduce && heroMain) {
      const t = clamp(y / (window.innerHeight * 0.9), 0, 1);
      heroMain.style.transform = `translate3d(0,${(y * 0.14).toFixed(1)}px,0)`;
      heroMain.style.opacity = String((1 - t * 0.9).toFixed(3));
    }
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(applyScroll);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- 移动端菜单 ---------- */
  const toggle = $('#navToggle');
  const menu = $('#menu');
  let open = false;
  function setMenu(v) {
    open = v;
    if (menu) menu.classList.toggle('is-open', v);
    if (toggle) {
      toggle.classList.toggle('is-open', v);
      toggle.setAttribute('aria-expanded', String(v));
    }
    body.style.overflow = v ? 'hidden' : '';
  }
  if (toggle) toggle.addEventListener('click', () => setMenu(!open));
  if (menu) $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', e => { if (e.key === 'Escape' && open) setMenu(false); });

  /* ---------- 锚点 ---------- */
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      const top = target.getBoundingClientRect().top + window.scrollY - 60;
      window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      try { history.replaceState(null, '', id); } catch (err) { /* file:// */ }
    });
  });
})();
