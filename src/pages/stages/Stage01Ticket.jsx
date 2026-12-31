import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { animateTicketOpening } from '../../animations/gsapHelpers';
import { audioEngine } from '../../services/audioEngine';

export default function Stage01Ticket({ onNext }) {
  const { ticket, names } = surpriseConfig;
  const ticketRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [opening, setOpening] = useState(false);

  const handleMove = (e) => {
    if (opening || !ticketRef.current) return;
    const rect = ticketRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10, ry: x * 12 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleAccept = () => {
    if (opening) return;
    audioEngine.unlock();
    audioEngine.playSparkle(1);
    setOpening(true);
    setTilt({ rx: 0, ry: 0 });
    animateTicketOpening(ticketRef.current, () => {
      onNext();
    });
  };

  return (
    <section className="ticket-stage" aria-label="Stage 1: Golden Ticket Invitation">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="eyebrow">{ticket.eyebrow}</span>
      </motion.div>

      <div
        className="ticket-perspective"
        onMouseMove={handleMove}
        onMouseLeave={resetTilt}
      >
        <motion.div
          ref={ticketRef}
          className="golden-ticket"
          initial={{ opacity: 0, y: 34, rotateX: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
        >
          <div className="ticket-main">
            <div className="ticket-foil-sweep" aria-hidden="true" />
            <div className="ticket-inner-border" aria-hidden="true" />
            <span className="ticket-notch top" aria-hidden="true" />
            <span className="ticket-notch bottom" aria-hidden="true" />

            <div className="eyebrow" style={{ fontSize: '0.64rem', marginBottom: '0.9rem' }}>
              {ticket.badge}
            </div>

            <h1
              className="display-title gold-text"
              style={{ fontSize: 'clamp(1.55rem, 3.8vw, 2.25rem)', letterSpacing: '0.09em' }}
            >
              {ticket.title}
            </h1>

            <p
              style={{
                fontFamily: 'var(--font-editorial)',
                fontSize: '1.16rem',
                color: 'var(--muted-ivory)',
                marginTop: '0.95rem',
                marginBottom: 0,
                lineHeight: 1.55,
              }}
            >
              {ticket.subtitle}
            </p>

            <div className="ticket-meta-row">
              <div>
                <span className="ticket-meta-label">OCCASION</span>
                <span className="ticket-meta-value">{ticket.dateLabel}</span>
              </div>
              <div>
                <span className="ticket-meta-label">DESTINATION</span>
                <span className="ticket-meta-value">{ticket.venueLabel}</span>
              </div>
              <div>
                <span className="ticket-meta-label">ADMIT</span>
                <span className="ticket-meta-value">{names.partner} Only</span>
              </div>
            </div>
          </div>

          <div className="ticket-stub">
            <span className="ticket-stub-vertical">PRIVATE PASS • {names.year}</span>
            <div className="ticket-seal" aria-label={names.monogram}>
              {names.monogram}
            </div>
            <span className="ticket-stub-vertical">NO. 0001</span>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <button
          type="button"
          className="btn-gold"
          onClick={handleAccept}
          disabled={opening}
        >
          <Sparkles size={16} />
          <span>{opening ? 'Opening your world...' : ticket.cta}</span>
          <ArrowRight size={16} />
        </button>
      </motion.div>
    </section>
  );
}
