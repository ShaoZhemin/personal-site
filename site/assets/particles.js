/* ==========================================================================
   联系区 · 轻粒子
   ========================================================================== */
(() => {
  'use strict';

  const canvas = document.getElementById('contactParticles');
  if (!canvas) return;
  const section = canvas.closest('.contact');
  if (!section) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const TAU = Math.PI * 2;
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    w: 0, h: 0, dpr: 1, t: 0,
    raf: 0, running: false, last: 0, inView: false,
  };
  let particles = [];

  const rand = (a, b) => a + Math.random() * (b - a);
  const TEAL = [79, 227, 210];
  const VIOLET = [139, 123, 255];
  const PALE = [190, 230, 255];

  function build() {
    const n = Math.max(16, Math.min(46, Math.round(state.w * state.h / 30000)));
    particles = Array.from({ length: n }, () => {
      const depth = rand(0.45, 1);
      const c = Math.random() < 0.58 ? TEAL : (Math.random() < 0.22 ? PALE : VIOLET);
      return {
        x: rand(0, state.w),
        y: rand(0, state.h),
        vx: rand(-7, 7) * depth,
        vy: rand(-13, -2) * depth,
        r: rand(0.6, 2.1) * depth,
        a: rand(0.14, 0.48),
        phase: rand(0, TAU),
        speed: rand(0.35, 1.15),
        glow: Math.random() < 0.16,
        c,
      };
    });
  }

  function resize() {
    const rect = section.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === state.w && h === state.h && dpr === state.dpr) return;
    state.w = w;
    state.h = h;
    state.dpr = dpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
    if (!state.running) draw();
  }

  function draw(time = state.t) {
    const { w, h } = state;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';

    for (const p of particles) {
      const x = p.x + Math.sin(time * p.speed + p.phase) * 7;
      const y = p.y;
      const tw = 0.62 + 0.38 * Math.sin(time * 1.15 + p.phase);
      const alpha = p.a * tw;

      if (p.glow) {
        const grd = ctx.createRadialGradient(x, y, 0, x, y, p.r * 7);
        grd.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${alpha * 0.45})`);
        grd.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
        ctx.globalAlpha = 1;
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(x, y, p.r * 7, 0, TAU);
        ctx.fill();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = `rgb(${p.c[0]},${p.c[1]},${p.c[2]})`;
      ctx.beginPath();
      ctx.arc(x, y, p.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function update(dt) {
    state.t += dt;
    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < -12) {
        p.y = state.h + 12;
        p.x = rand(0, state.w);
      }
      if (p.x < -12) p.x = state.w + 12;
      else if (p.x > state.w + 12) p.x = -12;
    }
  }

  function loop(now) {
    if (!state.running) return;
    const dt = Math.min(0.05, Math.max(0, (now - state.last) / 1000));
    state.last = now;
    update(dt);
    draw();
    state.raf = requestAnimationFrame(loop);
  }

  function start() {
    if (state.running || reduceQuery.matches) return;
    state.running = true;
    state.last = performance.now();
    state.raf = requestAnimationFrame(loop);
  }

  function stop() {
    state.running = false;
    cancelAnimationFrame(state.raf);
  }

  resize();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      state.inView = entries.some(e => e.isIntersecting);
      if (state.inView) start();
      else stop();
    }, { rootMargin: '120px 0px', threshold: 0 }).observe(section);
  } else {
    state.inView = true;
    start();
  }

  if ('ResizeObserver' in window) {
    new ResizeObserver(() => resize()).observe(section);
  } else {
    window.addEventListener('resize', resize);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else if (state.inView) start();
  });

  if (reduceQuery.addEventListener) {
    reduceQuery.addEventListener('change', () => {
      if (reduceQuery.matches) {
        stop();
        draw();
      } else if (state.inView) {
        start();
      }
    });
  }
})();
