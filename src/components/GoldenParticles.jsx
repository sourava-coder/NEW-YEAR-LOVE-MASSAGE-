import { useEffect, useRef } from 'react';

export default function GoldenParticles({ density = 58, speed = 0.28 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    let rafId = 0;
    let running = true;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const actualDensity = width < 640 ? Math.min(density, 38) : density;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const colors = ['#f9e9b5', '#d4af37', '#f28ca8', '#e2d4fb', '#fff8e5'];
    const particles = Array.from({ length: actualDensity }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.7 + Math.random() * 2.0,
      vx: (Math.random() - 0.5) * speed * 0.6,
      vy: -(0.12 + Math.random() * speed),
      phase: Math.random() * Math.PI * 2,
      phaseSpeed: 0.01 + Math.random() * 0.02,
      color: colors[Math.floor(Math.random() * colors.length)],
      baseAlpha: 0.25 + Math.random() * 0.55,
    }));

    const drawFrame = (animate) => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        if (animate) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.phaseSpeed;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }
        const twinkle = 0.5 + 0.5 * Math.sin(p.phase);
        const alpha = p.baseAlpha * (0.45 + 0.55 * twinkle);

        // Soft halo + crisp core (much faster than canvas shadowBlur on mobile GPUs)
        ctx.fillStyle = p.color;
        ctx.globalAlpha = alpha * 0.22;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReduced) {
      drawFrame(false);
      const onReducedResize = () => {
        resize();
        drawFrame(false);
      };
      window.addEventListener('resize', onReducedResize);
      return () => {
        window.removeEventListener('resize', onReducedResize);
      };
    }

    const render = () => {
      if (!running) return;
      if (!document.hidden) {
        drawFrame(true);
      }
      rafId = requestAnimationFrame(render);
    };

    render();
    window.addEventListener('resize', resize);
    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [density, speed]);

  return <canvas ref={canvasRef} className="canvas-fullscreen" aria-hidden="true" />;
}
