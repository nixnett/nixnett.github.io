/* Морозный иней по углам экрана.
   Ветки генерируются один раз и прорисовываются stroke-dashoffset'ом,
   как будто иней нарастает от краёв. */
(() => {
  const host = document.getElementById('frost');
  if (!host) return;

  const NS = 'http://www.w3.org/2000/svg';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const SEED = 0x5eedf00d;

  let w = 0;
  let h = 0;
  let svg = null;
  let resizeTimer = 0;

  const make = (tag, attrs = {}) => {
    const el = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, String(value));
    return el;
  };

  function build(animate) {
    w = Math.max(320, window.innerWidth || 320);
    h = Math.max(320, window.innerHeight || 320);
    if (svg) svg.remove();

    let state = SEED;
    const rnd = () => {
      state |= 0;
      state = (state + 0x6d2b79f5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    svg = make('svg', {
      viewBox: `0 0 ${w} ${h}`,
      preserveAspectRatio: 'none',
      'aria-hidden': 'true',
      focusable: 'false'
    });
    const layer = make('g', {});
    svg.appendChild(layer);
    host.appendChild(svg);

    const min = Math.min(w, h);
    const corners = [
      { x: 0, y: 0, a0: 0.14, a1: 1.42, sx: 1, sy: 1, scale: 1.0 },
      { x: w, y: 0, a0: Math.PI - 1.42, a1: Math.PI - 0.14, sx: -1, sy: 1, scale: 0.92 },
      { x: 0, y: h, a0: -1.42, a1: -0.14, sx: 1, sy: -1, scale: 0.84 },
      { x: w, y: h, a0: Math.PI + 0.14, a1: Math.PI + 1.42, sx: -1, sy: -1, scale: 1.1 }
    ];

    corners.forEach((corner, ci) => {
      const baseLen = min * 0.19 * corner.scale;
      const origins = [
        { x: corner.x, y: corner.y, bias: 0 },
        { x: corner.x + corner.sx * min * 0.05, y: corner.y, bias: -0.12 },
        { x: corner.x, y: corner.y + corner.sy * min * 0.05, bias: 0.12 }
      ];

      origins.forEach((origin, oi) => {
        const count = oi === 0 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const slot = (i + 1) / (count + 1);
          const angle = corner.a0 + (corner.a1 - corner.a0) * (0.2 + slot * 0.6 + (rnd() - 0.5) * 0.18) + origin.bias;
          const len = baseLen * (0.72 + rnd() * 0.5);
          const delay = 110 + ci * 100 + oi * 150 + i * 110 + rnd() * 90;
          branch(layer, origin.x, origin.y, angle, len, 1.05, 3, delay, animate, rnd, 0);
        }
      });
    });
  }

  function branch(parent, x, y, angle, len, width, depth, delay, animate, rnd, level) {
    const bend = (rnd() - 0.5) * 0.5;
    const ex = x + Math.cos(angle + bend) * len;
    const ey = y + Math.sin(angle + bend) * len;
    const cx = x + Math.cos(angle + bend * 0.45) * len * 0.5;
    const cy = y + Math.sin(angle + bend * 0.45) * len * 0.5;
    const alpha = Math.max(0.06, 0.21 - level * 0.035 + rnd() * 0.05);

    const path = make('path', {
      d: `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      fill: 'none',
      stroke: `rgba(214,242,255,${alpha.toFixed(3)})`,
      'stroke-width': width,
      'stroke-linecap': 'round'
    });
    parent.appendChild(path);

    const length = path.getTotalLength() || len;
    const duration = Math.min(1100, 430 + len * 2.4);

    if (animate) {
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = length;
      path.animate(
        [{ strokeDashoffset: length }, { strokeDashoffset: 0 }],
        { duration, delay, easing: 'cubic-bezier(.25,.7,.25,1)', fill: 'both' }
      );
    } else {
      path.style.strokeDasharray = length;
      path.style.strokeDashoffset = 0;
    }

    if (level === 0 && len > 34) {
      for (let i = 0; i < 2; i++) {
        const t = 0.34 + i * 0.3 + rnd() * 0.1;
        const nx = x + (ex - x) * t;
        const ny = y + (ey - y) * t;
        const na = angle + (i === 0 ? 1.02 : -1.02) + (rnd() - 0.5) * 0.2;
        const nl = 3 + rnd() * 5;
        const needle = make('path', {
          d: `M${nx.toFixed(1)} ${ny.toFixed(1)}l${(Math.cos(na) * nl).toFixed(1)} ${(Math.sin(na) * nl).toFixed(1)}`,
          fill: 'none',
          stroke: `rgba(214,242,255,${(alpha * 0.72).toFixed(3)})`,
          'stroke-width': 0.55,
          'stroke-linecap': 'round'
        });
        parent.appendChild(needle);
        if (animate) {
          needle.style.strokeDasharray = nl;
          needle.style.strokeDashoffset = nl;
          needle.animate(
            [{ strokeDashoffset: nl }, { strokeDashoffset: 0 }],
            { duration: 220, delay: delay + 170 + i * 70, easing: 'ease-out', fill: 'both' }
          );
        }
      }
    }

    if (depth <= 0) {
      if (rnd() < 0.3) {
        const dot = make('circle', {
          cx: ex.toFixed(1),
          cy: ey.toFixed(1),
          r: (0.45 + rnd() * 0.7).toFixed(2),
          fill: `rgba(232,249,255,${(alpha * 0.9).toFixed(3)})`
        });
        parent.appendChild(dot);
        if (animate) {
          dot.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 320,
            delay: delay + 260,
            easing: 'ease-out',
            fill: 'both'
          });
        }
      }
      return;
    }

    const childCount = 2;
    for (let i = 0; i < childCount; i++) {
      const side = i === 0 ? 1 : -1;
      const spread = 0.62 + rnd() * 0.3;
      const childAngle = angle + side * spread + (rnd() - 0.5) * 0.2;
      const t = 0.42 + i * 0.28 + rnd() * 0.08;
      const bx = x + (ex - x) * t;
      const by = y + (ey - y) * t;
      const childLen = len * (0.44 + rnd() * 0.14);
      const childDelay = delay + duration * 0.55 + rnd() * 80;
      branch(parent, bx, by, childAngle, childLen, width * 0.68, depth - 1, childDelay, animate, rnd, level + 1);
    }
  }

  function onResize() {
    const nw = window.innerWidth;
    const nh = window.innerHeight;
    if (nw === w && Math.abs(nh - h) < 90) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => build(false), 200);
  }

  window.addEventListener('resize', onResize, { passive: true });

  if (reduce.addEventListener) {
    reduce.addEventListener('change', (event) => {
      if (event.matches) build(false);
    });
  }

  build(!reduce.matches);
})();
