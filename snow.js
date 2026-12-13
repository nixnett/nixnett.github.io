/* Мягкий снег: один canvas, спрайт с градиентом, без теней в кадре.
   Уважает prefers-reduced-motion и Data Saver: в этом случае — статичная крошка. */
(() => {
  const canvas = document.getElementById('snow');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  const still = () => reduce.matches || Boolean(connection && connection.saveData);
  const rand = (min, max) => min + Math.random() * (max - min);

  const sprite = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(245, 252, 255, 0.92)');
    grad.addColorStop(0.55, 'rgba(196, 234, 255, 0.34)');
    grad.addColorStop(1, 'rgba(180, 225, 255, 0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
  })();

  let w = 0;
  let h = 0;
  let dpr = 1;
  let flakes = [];
  let raf = 0;
  let last = 0;
  let resizeTimer = 0;

  function makeFlake(initial) {
    const depth = Math.random();
    const r = 0.8 + depth * 2.6;
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -20,
      r,
      speed: 7 + depth * 30,
      drift: rand(-4, 7),
      sway: 3 + depth * 8,
      swaySpeed: rand(0.3, 0.8),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + depth * 0.45,
      size: r * 3.4
    };
  }

  function paint() {
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (const f of flakes) {
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = now / 1000;

    for (const f of flakes) {
      f.y += f.speed * dt;
      f.x += (f.drift + Math.sin(f.phase + t * f.swaySpeed * 2.2) * f.sway) * dt;

      if (f.y - f.size > h + 12) {
        f.y = -f.size - Math.random() * 40;
        f.x = Math.random() * w;
      }
      if (f.x < -f.size) f.x = w + f.size;
      else if (f.x > w + f.size) f.x = -f.size;
    }

    paint();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function start() {
    if (raf || document.hidden || still()) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function drawStatic() {
    stop();
    paint();
  }

  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = Math.min(110, Math.max(30, Math.round((w * h) / 8000)));
    if (flakes.length < target - 10 || flakes.length > target + 20) {
      flakes = Array.from({ length: target }, () => makeFlake(true));
    } else {
      for (const f of flakes) {
        if (f.x > w + f.size || f.x < -f.size) f.x = Math.random() * w;
        if (f.y > h + f.size) f.y = Math.random() * h;
      }
    }

    if (still()) drawStatic();
    else start();
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 160);
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  /* модалка QR: пока она открыта, снег не тратит кадры */
  document.addEventListener('snow:pause', stop);
  document.addEventListener('snow:resume', start);

  const onModeChange = () => {
    if (still()) drawStatic();
    else start();
  };

  if (reduce.addEventListener) reduce.addEventListener('change', onModeChange);
  else if (reduce.addListener) reduce.addListener(onModeChange);

  if (connection && connection.addEventListener) {
    connection.addEventListener('change', onModeChange);
  }

  resize();
})();
