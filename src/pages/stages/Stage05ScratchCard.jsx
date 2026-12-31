import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { audioEngine } from '../../services/audioEngine';
import FireworksCanvas from '../../components/FireworksCanvas';

function paintMetallicFoil(ctx, width, height, label) {
  // Base brushed metallic gold gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#a87d20');
  grad.addColorStop(0.22, '#f3d98b');
  grad.addColorStop(0.45, '#d4af37');
  grad.addColorStop(0.68, '#fae9b3');
  grad.addColorStop(0.86, '#b58927');
  grad.addColorStop(1, '#e8c45e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Fine brushed diagonal grain
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let i = -height; i < width + height; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + height * 0.45, height);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle gold sparkle speckles
  for (let i = 0; i < 160; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const r = Math.random() * 1.8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(110,75,14,0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornamental inner hairline frame
  ctx.save();
  ctx.strokeStyle = 'rgba(72, 46, 8, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(14, 14, width - 28, height - 28);
  ctx.strokeStyle = 'rgba(255, 249, 224, 0.45)';
  ctx.strokeRect(18, 18, width - 36, height - 36);
  ctx.restore();

  // Embossed foil engraving
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(66, 40, 8, 0.75)';
  ctx.font = '600 18px "Cinzel", Georgia, serif';
  ctx.fillText(label, width / 2, height / 2 - 10);
  ctx.font = 'italic 16px "Cormorant Garamond", Georgia, serif';
  ctx.fillStyle = 'rgba(66, 40, 8, 0.62)';
  ctx.fillText('Rub gently with your finger or cursor', width / 2, height / 2 + 20);
  ctx.restore();
}

export default function Stage05ScratchCard({ onNext }) {
  const { scratchCard } = surpriseConfig;
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const fireworksRef = useRef(null);
  const scratchingRef = useRef(false);
  const lastPosRef = useRef(null);
  const moveCounterRef = useRef(0);
  const revealedRef = useRef(false);
  const foilSizeRef = useRef({ width: 0, height: 0 });
  const hasScratchedRef = useRef(false);

  const [percent, setPercent] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const initFoil = useCallback((force = false) => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || revealedRef.current) return;
    const rect = container.getBoundingClientRect();
    // Avoid wiping user progress on mobile URL-bar height shifts or minor resizes
    if (
      !force &&
      foilSizeRef.current.width > 0 &&
      (hasScratchedRef.current || Math.abs(rect.width - foilSizeRef.current.width) < 16)
    ) {
      return;
    }
    foilSizeRef.current = { width: rect.width, height: rect.height };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    paintMetallicFoil(ctx, rect.width, rect.height, scratchCard.foilLabel);
  }, [scratchCard.foilLabel]);

  useEffect(() => {
    initFoil(true);
    const onResize = () => initFoil(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [initFoil]);

  const measureScratched = () => {
    const canvas = canvasRef.current;
    if (!canvas) return 0;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return 0;
    const w = canvas.width;
    const h = canvas.height;
    const data = ctx.getImageData(0, 0, w, h).data;
    // Fast strided sampling across alpha channel
    const step = 20;
    let cleared = 0;
    let total = 0;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const idx = (y * w + x) * 4 + 3;
        total += 1;
        if (data[idx] < 110) cleared += 1;
      }
    }
    return total ? cleared / total : 0;
  };

  const triggerReveal = () => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    setPercent(100);
    audioEngine.playSuccessChord();
    audioEngine.playSparkle(1.1);
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect && fireworksRef.current) {
      fireworksRef.current.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, '#f3d98b', '#fff6dc', 92);
    }
  };

  const scratchAt = (clientX, clientY) => {
    if (revealedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    hasScratchedRef.current = true;

    const last = lastPosRef.current;
    const dist = last ? Math.hypot(x - last.x, y - last.y) : 12;

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 54;
    ctx.beginPath();
    if (last) {
      ctx.moveTo(last.x, last.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 27, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    lastPosRef.current = { x, y };
    audioEngine.playScratch(Math.min(1, dist / 24));

    moveCounterRef.current += 1;
    if (moveCounterRef.current % 6 === 0) {
      const ratio = measureScratched();
      const pct = Math.min(100, Math.round(ratio * 100));
      setPercent(pct);
      if (ratio >= scratchCard.revealThreshold) {
        triggerReveal();
      }
    }
  };

  const handlePointerDown = (e) => {
    if (revealedRef.current) return;
    audioEngine.unlock();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scratchingRef.current = true;
    lastPosRef.current = null;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerMove = (e) => {
    if (!scratchingRef.current || revealedRef.current) return;
    scratchAt(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!scratchingRef.current) return;
    scratchingRef.current = false;
    lastPosRef.current = null;
    if (!revealedRef.current) {
      const ratio = measureScratched();
      setPercent(Math.min(100, Math.round(ratio * 100)));
      if (ratio >= scratchCard.revealThreshold) {
        triggerReveal();
      }
    }
  };

  return (
    <>
      <FireworksCanvas ref={fireworksRef} />
      <section className="scratch-stage" aria-label="Stage 5: Golden Scratch Card">
        <span className="eyebrow">{scratchCard.eyebrow}</span>
        <h2 className="display-title gold-text" style={{ fontSize: 'clamp(1.75rem, 4.4vw, 2.5rem)' }}>
          {scratchCard.title}
        </h2>
        <p style={{ color: 'var(--muted-ivory)', maxWidth: 460, margin: 0, lineHeight: 1.6 }}>
          {scratchCard.subtitle}
        </p>

        <div ref={containerRef} className="scratch-card-frame">
          <div className="scratch-inner">
            <div className="scratch-secret-content">
              <span className="eyebrow" style={{ fontSize: '0.66rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Sparkles size={13} />
                {scratchCard.hiddenEyebrow}
                <Sparkles size={13} />
              </span>
              <p className="scratch-secret-message">{scratchCard.hiddenMessage}</p>
              <span className="script-accent" style={{ fontSize: '1.85rem', color: 'var(--gold-bright)' }}>
                {scratchCard.hiddenFooter}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              className={`scratch-canvas ${revealed ? 'revealed' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              aria-label="Metallic gold scratch card surface"
            />
          </div>
        </div>

        <div className="scratch-meter">
          <span>{revealed ? 'Revealed!' : `Revealed: ${percent}%`}</span>
          <div className="heart-progress-bar" style={{ width: 120 }}>
            <div className="heart-progress-fill" style={{ width: `${revealed ? 100 : percent}%` }} />
          </div>
          {!revealed && <span style={{ color: 'var(--dim-ivory)' }}>Target 55%</span>}
        </div>

        {revealed && (
          <motion.button
            type="button"
            className="btn-next-arrow"
            onClick={() => {
              audioEngine.playSparkle(1);
              onNext();
            }}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
          >
            <span>{scratchCard.nextCta}</span>
            <ArrowRight size={17} />
          </motion.button>
        )}
      </section>
    </>
  );
}
