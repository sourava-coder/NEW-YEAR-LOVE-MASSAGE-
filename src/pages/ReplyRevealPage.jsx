import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MailOpen, Sparkles, ArrowLeft } from 'lucide-react';
import { surpriseConfig } from '../config/surpriseConfig';
import { fetchReplyMessage } from '../services/api';
import { audioEngine } from '../services/audioEngine';
import AmbientBackground from '../components/AmbientBackground';
import GoldenParticles from '../components/GoldenParticles';
import FloatingHearts from '../components/FloatingHearts';
import AudioControl from '../components/AudioControl';
import FireworksCanvas from '../components/FireworksCanvas';

function formatSubmissionDate(iso) {
  if (!iso) return '';
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'long',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function ReplyRevealPage() {
  const { responseId } = useParams();
  const { replyReveal, names } = surpriseConfig;
  const openTimerRef = useRef(null);
  const [phase, setPhase] = useState('sealed'); // sealed | opening | revealed | error
  const [letter, setLetter] = useState(null);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    setPhase('sealed');
    setLetter(null);
    setErrorText('');
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, [responseId]);

  const handleOpen = async () => {
    if (phase === 'opening' || phase === 'revealed') return;
    audioEngine.unlock();
    audioEngine.playSparkle(1);
    setPhase('opening');
    setErrorText('');

    try {
      const data = await fetchReplyMessage(responseId || '');
      // Let the cinematic envelope flap finish opening before unveiling the letter
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
      openTimerRef.current = setTimeout(() => {
        setLetter(data);
        setPhase('revealed');
        audioEngine.playSuccessChord();
      }, 950);
    } catch (err) {
      setErrorText(err.message || replyReveal.invalidSubtitle);
      setPhase('error');
      audioEngine.playError();
    }
  };

  return (
    <div className="app-shell">
      <AmbientBackground />
      <GoldenParticles density={50} speed={0.22} />
      {phase === 'revealed' && (
        <>
          <FireworksCanvas autoLaunch intervalMs={2200} goldPaletteOnly />
          <FloatingHearts count={14} />
        </>
      )}

      <div className="top-hud">
        <div className="stage-progress-pill">
          <Sparkles size={13} color="#f3d98b" />
          <span className="stage-progress-label" style={{ display: 'inline' }}>
            {names.monogram} • PRIVATE REPLY
          </span>
        </div>
        <AudioControl />
      </div>

      <main className="reply-stage">
        <AnimatePresence mode="wait">
          {(phase === 'sealed' || phase === 'opening') && (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: -18 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '1.6rem',
                width: '100%',
              }}
            >
              <span className="eyebrow">{replyReveal.eyebrow}</span>
              <h1 className="display-title gold-text" style={{ fontSize: 'clamp(1.85rem, 4.8vw, 2.75rem)' }}>
                {replyReveal.sealedTitle}
              </h1>
              <p style={{ color: 'var(--muted-ivory)', maxWidth: 440, margin: 0, lineHeight: 1.6 }}>
                {replyReveal.sealedSubtitle}
              </p>

              <div className={`envelope-scene ${phase === 'opening' ? 'open' : ''}`}>
                <div className="envelope-body">
                  <div className="envelope-flap" />
                  <button
                    type="button"
                    className="wax-seal-btn"
                    onClick={handleOpen}
                    aria-label="Break wax seal and open message"
                  >
                    <Heart size={26} fill="#3d0c1f" />
                  </button>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 24,
                      left: 0,
                      right: 0,
                      textAlign: 'center',
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.68rem',
                      letterSpacing: '0.24em',
                      color: 'rgba(247, 227, 163, 0.85)',
                      zIndex: 2,
                    }}
                  >
                    FOR {names.sender.toUpperCase()}
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="btn-gold"
                onClick={handleOpen}
                disabled={phase === 'opening'}
              >
                <MailOpen size={16} />
                <span>{phase === 'opening' ? 'Opening envelope...' : replyReveal.openCta}</span>
              </button>
            </motion.div>
          )}

          {phase === 'revealed' && letter && (
            <motion.article
              key="letter"
              className="letter-reveal-card"
              initial={{ opacity: 0, y: 46, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Priti's secret letter"
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  borderBottom: '1px solid rgba(169, 127, 32, 0.28)',
                  paddingBottom: '0.9rem',
                }}
              >
                <div>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '0.66rem',
                      letterSpacing: '0.24em',
                      color: '#8c6419',
                      textTransform: 'uppercase',
                    }}
                  >
                    To {letter.recipientName || names.sender}
                  </span>
                  <div
                    style={{
                      fontFamily: 'var(--font-script)',
                      fontSize: '2.1rem',
                      color: '#6e1736',
                      lineHeight: 1.15,
                    }}
                  >
                    From {letter.senderName || names.partner}
                  </div>
                </div>
                <Heart size={28} fill="#d4517a" color="#6e1736" />
              </div>

              <div className="letter-reveal-text">{letter.message}</div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  borderTop: '1px solid rgba(169, 127, 32, 0.22)',
                  paddingTop: '1rem',
                }}
              >
                <span style={{ fontSize: '0.8rem', color: '#6f4e45' }}>
                  {formatSubmissionDate(letter.createdAt)}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-script)',
                    fontSize: '1.85rem',
                    color: '#6e1736',
                  }}
                >
                  Always, {letter.senderName || names.partner}
                </span>
              </div>

              <div style={{ marginTop: '1.8rem', textAlign: 'center' }}>
                <Link to="/" className="btn-ghost" style={{ color: '#4a1026', borderColor: 'rgba(110,23,54,0.35)' }}>
                  <ArrowLeft size={15} />
                  <span>{replyReveal.backHomeCta}</span>
                </Link>
              </div>
            </motion.article>
          )}

          {phase === 'error' && (
            <motion.div
              key="error"
              className="glass-panel password-card"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="eyebrow">SECRET LINK</span>
              <h2 className="display-title gold-text" style={{ fontSize: '1.65rem' }}>
                {replyReveal.invalidTitle}
              </h2>
              <p style={{ color: 'var(--muted-ivory)', margin: 0, lineHeight: 1.6 }}>
                {errorText || replyReveal.invalidSubtitle}
              </p>
              <Link to="/" className="btn-gold" style={{ marginTop: '0.6rem' }}>
                <ArrowLeft size={15} />
                <span>{replyReveal.backHomeCta}</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
