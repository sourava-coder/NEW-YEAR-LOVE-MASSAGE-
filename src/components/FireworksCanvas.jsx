import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const MAX_ACTIVE_PARTICLES = 560;

const FireworksCanvas = forwardRef(function FireworksCanvas(
  { autoLaunch = false, intervalMs = 1550, goldPaletteOnly = false },
  ref
) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const ringsRef = useRef([]);
  const flashesRef = useRef([]);
  const timersRef = useRef([]);
  const reducedMotionRef = useRef(false);

  const spawnTrailSpark = (x, y, color = '#ffe59c') => {
    const arr = particlesRef.current;
    if (arr.length > MAX_ACTIVE_PARTICLES) return;
    for (let i = 0; i < 3; i++) {
      arr.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0.9 + Math.random() * 1.8,
        life: 0.85,
        decay: 0.032 + Math.random() * 0.025,
        size: 1.1 + Math.random() * 1.4,
        color: i === 0 ? '#fff9e0' : color,
        gravity: 0.045,
        streak: false,
      });
    }
  };

  const spawnBurst = (x, y, primary = '#f3d98b', secondary = '#fff7df', count = 90) => {
    const arr = particlesRef.current;
    const scale = reducedMotionRef.current ? 0.4 : 1;
    const actualCount = Math.max(22, Math.round(count * scale));

    if (arr.length > MAX_ACTIVE_PARTICLES) {
      arr.splice(0, arr.length - MAX_ACTIVE_PARTICLES + actualCount);
    }

    // Expanding glowing flash & shockwave rings right where the rocket explodes
    flashesRef.current.push({
      x,
      y,
      r: 18,
      maxR: 130 * (reducedMotionRef.current ? 0.6 : 1),
      life: 1,
      color: secondary,
    });
    ringsRef.current.push({
      x,
      y,
      r: 8,
      speed: 5.2,
      life: 1,
      color: primary,
      lineWidth: 3.2,
    });
    ringsRef.current.push({
      x,
      y,
      r: 4,
      speed: 3.2,
      life: 0.9,
      color: secondary,
      lineWidth: 1.8,
    });

    // Outer chrysanthemum starburst with glowing streak tails
    for (let i = 0; i < actualCount; i++) {
      const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.14;
      const speed = 2.0 + Math.random() * 5.6;
      arr.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.0085 + Math.random() * 0.01,
        size: 1.5 + Math.random() * 2.1,
        color: i % 3 === 0 ? secondary : primary,
        gravity: 0.044,
        streak: true,
      });
    }

    // Inner bright core shimmer
    const coreCount = Math.floor(actualCount * 0.36);
    for (let i = 0; i < coreCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.7 + Math.random() * 2.5;
      arr.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.015 + Math.random() * 0.014,
        size: 1.2 + Math.random() * 1.5,
        color: i % 2 === 0 ? '#fff9e6' : secondary,
        gravity: 0.03,
        streak: false,
      });
    }
  };

  /** Romantic heart-shaped burst + outer sparkle explosion */
  const spawnHeartBurst = (x, y, primary = '#f28ca8', secondary = '#fff2c2') => {
    spawnBurst(x, y, primary, secondary, 88);
    if (reducedMotionRef.current) return;
    const arr = particlesRef.current;
    const pts = 38;
    for (let i = 0; i < pts; i++) {
      const t = (i / pts) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      arr.push({
        x,
        y,
        px: x,
        py: y,
        vx: hx * 0.24,
        vy: hy * 0.24,
        life: 1,
        decay: 0.0095,
        size: 2.1,
        color: i % 2 === 0 ? '#ffe6ee' : primary,
        gravity: 0.016,
        streak: true,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    burst(x, y, primary, secondary, count) {
      spawnBurst(x, y, primary, secondary, count);
    },
    heartBurst(x, y, primary, secondary) {
      spawnHeartBurst(x, y, primary, secondary);
    },
    trail(x, y, color) {
      spawnTrailSpark(x, y, color);
    },
    celebrateVolley() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const palette = [
        ['#f3d98b', '#fff9e6'],
        ['#f28ca8', '#ffe3ec'],
        ['#cbb7f5', '#f3eeff'],
        ['#ff5e8a', '#fff0c8'],
        ['#d4af37', '#fff4cf'],
      ];
      palette.forEach(([c1, c2], idx) => {
        const id = setTimeout(() => {
          spawnHeartBurst(w * (0.16 + idx * 0.17), h * (0.18 + (idx % 2) * 0.15), c1, c2);
        }, idx * 240);
        timersRef.current.push(id);
      });
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    reducedMotionRef.current =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let rafId = 0;
    let running = true;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let intervalId = null;
    if (autoLaunch) {
      const fireRandom = () => {
        if (document.hidden) return;
        const palettes = goldPaletteOnly
          ? [
              ['#f3d98b', '#fff8df'],
              ['#d4af37', '#f9e7ab'],
              ['#f2c97d', '#fff0cf'],
            ]
          : [
              ['#f3d98b', '#fff8df'],
              ['#f28ca8', '#ffe3eb'],
              ['#cbb7f5', '#f4efff'],
            ];
        const [p, s] = palettes[Math.floor(Math.random() * palettes.length)];
        spawnBurst(
          width * (0.12 + Math.random() * 0.76),
          height * (0.12 + Math.random() * 0.34),
          p,
          s,
          64
        );
      };
      const initId = setTimeout(fireRandom, 280);
      timersRef.current.push(initId);
      intervalId = setInterval(fireRandom, reducedMotionRef.current ? intervalMs * 2 : intervalMs);
    }

    const render = () => {
      if (!running) return;
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);

        // 1. Expanding warm explosion flashes
        const flashes = flashesRef.current;
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i];
          f.r += (f.maxR - f.r) * 0.18;
          f.life -= 0.055;
          if (f.life <= 0) {
            flashes.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          grad.addColorStop(0, f.color);
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = f.life * 0.55;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Shockwave rings
        const rings = ringsRef.current;
        for (let i = rings.length - 1; i >= 0; i--) {
          const rg = rings[i];
          rg.r += rg.speed;
          rg.speed *= 0.96;
          rg.life -= 0.028;
          if (rg.life <= 0) {
            rings.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = rg.life * 0.65;
          ctx.strokeStyle = rg.color;
          ctx.lineWidth = rg.lineWidth * rg.life;
          ctx.beginPath();
          ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 3. Firework sparks & streaks
        const list = particlesRef.current;
        ctx.lineCap = 'round';
        for (let i = list.length - 1; i >= 0; i--) {
          const pt = list[i];
          pt.px = pt.x;
          pt.py = pt.y;
          pt.vx *= 0.982;
          pt.vy = pt.vy * 0.982 + pt.gravity;
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life -= pt.decay;

          if (pt.life <= 0) {
            list.splice(i, 1);
            continue;
          }

          const radius = pt.size * (0.45 + pt.life * 0.55);

          if (pt.streak) {
            ctx.globalAlpha = Math.max(0, pt.life * 0.72);
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = radius * 1.15;
            ctx.beginPath();
            ctx.moveTo(pt.px, pt.py);
            ctx.lineTo(pt.x, pt.y);
            ctx.stroke();
          }

          ctx.globalAlpha = Math.max(0, pt.life * 0.28);
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius * 2.3, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = Math.max(0, pt.life);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      rafId = requestAnimationFrame(render);
    };

    render();
    window.addEventListener('resize', resize);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      if (intervalId) clearInterval(intervalId);
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
      window.removeEventListener('resize', resize);
    };
  }, [autoLaunch, intervalMs, goldPaletteOnly]);

  return (
    <canvas
      ref={canvasRef}
      className="canvas-fullscreen"
      style={{ zIndex: 2 }}
      aria-hidden="true"
    />
  );
});

export default FireworksCanvas;
