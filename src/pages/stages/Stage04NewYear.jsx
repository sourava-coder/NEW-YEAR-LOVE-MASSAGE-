import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, FastForward } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { audioEngine } from '../../services/audioEngine';
import FireworksCanvas from '../../components/FireworksCanvas';
import FloatingHearts from '../../components/FloatingHearts';

function splitGraphemes(text) {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

export default function Stage04NewYear({ onNext }) {
  const { newYear } = surpriseConfig;
  const fullText = useMemo(() => newYear.greetingParagraphs.join('\n\n'), [newYear]);
  const graphemes = useMemo(() => splitGraphemes(fullText), [fullText]);
  const [typedCount, setTypedCount] = useState(0);
  const done = typedCount >= graphemes.length;

  useEffect(() => {
    if (done) return;
    const ch = graphemes[typedCount];
    const delay =
      ch === '\n' ? 210 : ch === '.' || ch === '!' || ch === '?' ? 180 : ch === ',' ? 105 : 28;

    const timer = setTimeout(() => {
      if (ch && ch !== ' ' && ch !== '\n') {
        audioEngine.playTypeTick();
      }
      setTypedCount((c) => c + 1);
    }, delay);

    return () => clearTimeout(timer);
  }, [typedCount, graphemes, done]);

  const handleNext = () => {
    audioEngine.playSparkle(1);
    onNext();
  };

  return (
    <>
      <FireworksCanvas autoLaunch intervalMs={1400} goldPaletteOnly />
      <FloatingHearts count={16} />

      <section className="newyear-stage" aria-label="Stage 4: New Year Message">
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          {newYear.eyebrow}
        </motion.span>

        <motion.h1
          className="display-title gold-text newyear-headline"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          {newYear.headline}
        </motion.h1>

        <motion.div
          className="newyear-names"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.25 }}
        >
          {newYear.namesLine}
        </motion.div>

        <motion.div
          className="glass-panel newyear-letter-card"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
        >
          <p className="typewriter-text">
            {graphemes.slice(0, typedCount).join('')}
            {!done && <span className="typewriter-cursor" aria-hidden="true" />}
          </p>

          {done && (
            <motion.div
              className="newyear-signature"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              {newYear.signature}
            </motion.div>
          )}
        </motion.div>

        <div style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          {!done ? (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setTypedCount(graphemes.length)}
            >
              <FastForward size={15} />
              <span>Reveal full letter</span>
            </button>
          ) : (
            <motion.button
              type="button"
              className="btn-next-arrow"
              onClick={handleNext}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <span>{newYear.nextCta}</span>
              <ArrowRight size={17} />
            </motion.button>
          )}
        </div>
      </section>
    </>
  );
}
