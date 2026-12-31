import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { staggerPolaroids } from '../../animations/gsapHelpers';
import { audioEngine } from '../../services/audioEngine';

export default function Stage06Memories({ onNext }) {
  const { memories } = surpriseConfig;
  const gridRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(null);

  useEffect(() => {
    staggerPolaroids(gridRef.current);
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) => (idx + 1) % memories.items.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) => (idx - 1 + memories.items.length) % memories.items.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, memories.items.length]);

  const active = selectedIndex !== null ? memories.items[selectedIndex] : null;

  return (
    <section className="memories-stage" aria-label="Stage 6: Our Memories Gallery">
      <span className="eyebrow">{memories.eyebrow}</span>
      <h2 className="display-title gold-text" style={{ fontSize: 'clamp(1.85rem, 4.6vw, 2.7rem)' }}>
        {memories.title}
      </h2>
      <p style={{ color: 'var(--muted-ivory)', maxWidth: 480, margin: 0, lineHeight: 1.6 }}>
        {memories.subtitle}
      </p>

      <div ref={gridRef} className="polaroid-grid">
        {memories.items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="polaroid-card"
            style={{ '--rot': `${item.rotation}deg` }}
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playSparkle(0.95 + idx * 0.04);
              setSelectedIndex(idx);
            }}
            aria-label={`Open memory: ${item.title}`}
          >
            <div className="polaroid-img-wrap">
              <img src={item.image} alt={item.title} loading="lazy" />
            </div>
            <div className="polaroid-caption">{item.caption}</div>
            <span className="polaroid-date">{item.date}</span>
          </button>
        ))}
      </div>

      <motion.button
        type="button"
        className="btn-next-arrow"
        onClick={() => {
          audioEngine.playSparkle(1.05);
          onNext();
        }}
        whileHover={{ scale: 1.03 }}
      >
        <span>{memories.nextCta}</span>
        <ArrowRight size={17} />
      </motion.button>

      <AnimatePresence>
        {active && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
          >
            <motion.div
              className="lightbox-card"
              initial={{ opacity: 0, scale: 0.9, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="icon-pill-btn lightbox-close"
                onClick={() => setSelectedIndex(null)}
                aria-label="Close memory"
              >
                <X size={18} />
              </button>

              <div className="lightbox-photo">
                <img src={active.image} alt={active.title} />
              </div>

              <div className="lightbox-body">
                <span className="eyebrow" style={{ fontSize: '0.66rem' }}>
                  {active.date}
                </span>
                <h3 className="editorial-title gold-text" style={{ fontSize: '2.15rem' }}>
                  {active.title}
                </h3>
                <p
                  className="script-accent"
                  style={{ fontSize: '1.6rem', color: 'var(--rose-pink)', margin: '-0.3rem 0 0' }}
                >
                  {active.caption}
                </p>
                <p style={{ color: 'var(--cream)', lineHeight: 1.72, margin: 0, fontSize: '0.96rem' }}>
                  {active.story}
                </p>

                <div style={{ display: 'flex', gap: '0.7rem', marginTop: '0.9rem' }}>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() =>
                      setSelectedIndex((i) => (i - 1 + memories.items.length) % memories.items.length)
                    }
                    aria-label="Previous memory"
                  >
                    <ArrowLeft size={16} />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setSelectedIndex((i) => (i + 1) % memories.items.length)}
                    aria-label="Next memory"
                  >
                    <span>Next</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
