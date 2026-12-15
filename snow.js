/* Мягкий снег на фоне: один canvas, спрайт с мягким краем, без свечения.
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

  /* Спрайт: белая снежинка с мягким краем, без яркого ореола. */
  const sprite = (() => {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.42, 'rgba(252, 254, 255, 0.95)');
    grad.addColorStop(0.66, 'rgba(233, 246, 255, 0.4)');
    grad.addColorStop(0.86, 'rgba(222, 240, 255, 0.09)');
    grad.addColorStop(1, 'rgba(216, 236, 255, 0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    g.fill();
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
    const r = 0.5 + Math.pow(depth, 1.15) * 1.5;
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : -rand(6, 70),
      r,
      speed: 10 + depth * 28,
      drift: rand(-3, 5),
      sway: 3 + depth * 7,
      swaySpeed: rand(0.28, 0.62),
      phase: Math.random() * Math.PI * 2,
      alpha: 0.24 + depth * 0.56,
      size: r * 3.2
    };
  }

  function paint() {
    ctx.clearRect(0, 0, w, h);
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
    const wind = Math.sin(t * 0.16) * 2.4;

    for (const f of flakes) {
      f.y += f.speed * dt;
      f.x += (f.drift + wind + Math.sin(f.phase + t * f.swaySpeed * 2.2) * f.sway) * dt;

      if (f.y - f.size > h + 12) {
        f.y = -f.size - Math.random() * 50;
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

    const target = Math.min(190, Math.max(36, Math.round((w * h) / 3000)));
    if (flakes.length < target - 12 || flakes.length > target + 24) {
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
