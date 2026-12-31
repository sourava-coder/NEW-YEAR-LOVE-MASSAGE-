import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, Sparkles, ArrowRight, Heart } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { evaluateHeartDrawing, sampleHeartPoints } from '../../services/heartRecognition';
import { audioEngine } from '../../services/audioEngine';

export default function Stage02HeartDraw({ onNext }) {
  const { heartDraw } = surpriseConfig;
  const canvasRef = useRef(null);
  const frameRef = useRef(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef([]);
  const currentStrokeRef = useRef([]);
  const targetPointsRef = useRef([]);
  const sizeRef = useRef({ width: 340, height: 320 });
  const guideAnimRef = useRef(null);
  const phaseRef = useRef(0);

  const [status, setStatus] = useState('idle'); // idle | drawing | retry | success
  const [matchScore, setMatchScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  const drawScene = useCallback((pulseSuccess = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = sizeRef.current;
    const target = targetPointsRef.current;
    ctx.clearRect(0, 0, width, height);

    if (target.length > 0) {
      // Soft glowing heart guide outline
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(target[0].x, target[0].y);
      for (let i = 1; i < target.length; i++) {
        ctx.lineTo(target[i].x, target[i].y);
      }
      ctx.closePath();

      if (pulseSuccess) {
        const grad = ctx.createRadialGradient(
          width / 2,
          height / 2,
          10,
          width / 2,
          height / 2,
          width * 0.45
        );
        grad.addColorStop(0, 'rgba(249, 232, 168, 0.52)');
        grad.addColorStop(0.55, 'rgba(242, 140, 168, 0.34)');
        grad.addColorStop(1, 'rgba(242, 140, 168, 0.04)');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#f9e7a8';
        ctx.lineWidth = 4.5;
        ctx.shadowColor = '#f28ca8';
        ctx.shadowBlur = 28;
      } else {
        ctx.setLineDash([7, 8]);
        ctx.strokeStyle = 'rgba(243, 217, 139, 0.55)';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = 'rgba(242, 140, 168, 0.7)';
        ctx.shadowBlur = 16;
      }
      ctx.stroke();
      ctx.restore();

      // Animated guiding spark moving along the heart outline before completion
      if (!pulseSuccess) {
        const idx = Math.floor(phaseRef.current) % target.length;
        const pt = target[idx];
        ctx.save();
        ctx.fillStyle = '#fff5d1';
        ctx.shadowColor = '#f28ca8';
        ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw user's strokes in radiant rose-gold ink
    const allStrokes = strokesRef.current;
    if (allStrokes.length > 0 && !pulseSuccess) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#ff9bb7';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#f3d98b';
      ctx.shadowBlur = 14;

      for (const stroke of allStrokes) {
        if (stroke.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i++) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    const setupCanvas = () => {
      const frame = frameRef.current;
      const canvas = canvasRef.current;
      if (!frame || !canvas) return;
      const rect = frame.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width: rect.width, height: rect.height };
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      targetPointsRef.current = sampleHeartPoints(rect.width, rect.height, 128);
      drawScene(status === 'success');
    };

    setupCanvas();
    window.addEventListener('resize', setupCanvas);
    return () => window.removeEventListener('resize', setupCanvas);
  }, [drawScene, status]);

  useEffect(() => {
    if (status === 'success') {
      drawScene(true);
      return;
    }
    const tick = () => {
      phaseRef.current = (phaseRef.current + 0.45) % 128;
      drawScene(false);
      guideAnimRef.current = requestAnimationFrame(tick);
    };
    guideAnimRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(guideAnimRef.current);
  }, [drawScene, status]);

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const evaluateNow = () => {
    const flatPoints = strokesRef.current.flat();
    const result = evaluateHeartDrawing(
      flatPoints,
      targetPointsRef.current,
      sizeRef.current.width,
      sizeRef.current.height,
      {
        minCoverage: heartDraw.minCoverage,
        minPrecision: heartDraw.minPrecision,
      }
    );
    setMatchScore(result.score);

    if (result.matched) {
      setStatus('success');
      setFeedback('');
      audioEngine.playSuccessChord();
      audioEngine.playSparkle(1.12);
      return true;
    }
    return false;
  };

  const handlePointerDown = (e) => {
    if (status === 'success') return;
    audioEngine.unlock();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = getPointerPos(e);
    currentStrokeRef.current = [pt];
    strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
    setStatus('drawing');
    setFeedback('');
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current || status === 'success') return;
    const pt = getPointerPos(e);
    const stroke = currentStrokeRef.current;
    const last = stroke[stroke.length - 1];
    if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 3.5) {
      stroke.push(pt);
      const flat = strokesRef.current.flat();
      if (flat.length % 4 === 0) {
        const preview = evaluateHeartDrawing(
          flat,
          targetPointsRef.current,
          sizeRef.current.width,
          sizeRef.current.height,
          { minCoverage: heartDraw.minCoverage, minPrecision: heartDraw.minPrecision }
        );
        setMatchScore(preview.score);
      }
    }
  };

  const handlePointerUp = () => {
    if (!drawingRef.current || status === 'success') return;
    drawingRef.current = false;
    const matched = evaluateNow();
    if (!matched) {
      const flatLen = strokesRef.current.flat().length;
      if (flatLen >= 16) {
        setStatus('retry');
        setFeedback(heartDraw.retryHint);
      }
    }
  };

  const handleReset = () => {
    strokesRef.current = [];
    currentStrokeRef.current = [];
    setMatchScore(0);
    setFeedback('');
    setStatus('idle');
    drawScene(false);
  };

  return (
    <section className="heart-stage" aria-label="Stage 2: Draw the Heart">
      <span className="eyebrow">{heartDraw.eyebrow}</span>
      <h2 className="display-title gold-text" style={{ fontSize: 'clamp(1.75rem, 4.4vw, 2.5rem)' }}>
        {heartDraw.title}
      </h2>
      <p style={{ color: 'var(--muted-ivory)', maxWidth: 460, margin: 0, lineHeight: 1.6 }}>
        {heartDraw.instruction}
      </p>

      <div ref={frameRef} className="heart-canvas-frame">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          aria-label="Heart drawing canvas"
        />
        <AnimatePresence>
          {status === 'success' && (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <Heart
                size={68}
                fill="#f9e6a8"
                color="#f28ca8"
                style={{ filter: 'drop-shadow(0 0 28px rgba(242,140,168,0.85))' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="heart-progress-ring">
        <span>Match</span>
        <div className="heart-progress-bar">
          <div className="heart-progress-fill" style={{ width: `${matchScore}%` }} />
        </div>
        <strong style={{ color: 'var(--gold-bright)', minWidth: 36 }}>{matchScore}%</strong>
      </div>

      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            className="heart-success-banner"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div
              className="editorial-title gold-text"
              style={{ fontSize: '1.55rem', display: 'flex', alignItems: 'center', gap: '0.45rem', justifyContent: 'center' }}
            >
              <Sparkles size={18} color="#f7e3a3" />
              <span>{heartDraw.successTitle}</span>
            </div>
            <p style={{ margin: '0.35rem 0 1.1rem', color: 'var(--cream)', fontSize: '0.92rem' }}>
              {heartDraw.successSubtitle}
            </p>
            <button type="button" className="btn-gold" onClick={onNext}>
              <span>Continue</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="controls"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.85rem' }}
          >
            {feedback && (
              <p style={{ color: '#ffb4c8', fontSize: '0.88rem', margin: 0, maxWidth: 390 }}>
                {feedback}
              </p>
            )}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button type="button" className="btn-ghost" onClick={handleReset}>
                <RotateCcw size={15} />
                <span>Reset &amp; Retry</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
