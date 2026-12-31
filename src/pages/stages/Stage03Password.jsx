import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, Lock } from 'lucide-react';
import { surpriseConfig } from '../../config/surpriseConfig';
import { verifySecretPassword } from '../../services/api';
import { shakeElement } from '../../animations/gsapHelpers';
import { audioEngine } from '../../services/audioEngine';

const PIN_LENGTH = 4;
const DIGIT_REVEAL_MS = 400;
const KEYPAD_DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export default function Stage03Password({ onNext }) {
  const { password: cfg } = surpriseConfig;
  const cardRef = useRef(null);
  const maskTimerRef = useRef(null);
  const resetTimerRef = useRef(null);
  const pressTimerRef = useRef(null);
  const successTimerRef = useRef(null);

  const [digits, setDigits] = useState([]);
  const [revealedIndex, setRevealedIndex] = useState(-1);
  const [pressedKey, setPressedKey] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | verifying | error | unlocked
  const [error, setError] = useState('');

  const clearTimer = (ref) => {
    if (ref.current) {
      clearTimeout(ref.current);
      ref.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer(maskTimerRef);
      clearTimer(resetTimerRef);
      clearTimer(pressTimerRef);
      clearTimer(successTimerRef);
    };
  }, []);

  const flashPressedKey = useCallback((key) => {
    setPressedKey(key);
    clearTimer(pressTimerRef);
    pressTimerRef.current = setTimeout(() => {
      setPressedKey(null);
    }, 180);
  }, []);

  const verifyPin = useCallback(
    async (candidatePin) => {
      setStatus('verifying');
      setError('');

      try {
        await verifySecretPassword(candidatePin);
        clearTimer(maskTimerRef);
        setRevealedIndex(-1);
        setStatus('unlocked');
        audioEngine.playSuccessChord();
        audioEngine.playSparkle(1.08);
        successTimerRef.current = setTimeout(() => {
          onNext();
        }, 1650);
      } catch (err) {
        clearTimer(maskTimerRef);
        setRevealedIndex(-1);
        setStatus('error');
        setError(err.message || 'That wasn’t quite right, my love. Try again.');
        audioEngine.playError();
        shakeElement(cardRef.current);

        // Reset all 4 PIN dots gracefully after the shake
        resetTimerRef.current = setTimeout(() => {
          setDigits([]);
          setStatus('idle');
        }, 620);
      }
    },
    [onNext]
  );

  const handleDigit = useCallback(
    (digit) => {
      if (status !== 'idle' || digits.length >= PIN_LENGTH) return;
      audioEngine.unlock();
      audioEngine.playKeypadTap();
      flashPressedKey(digit);
      if (error) setError('');

      const nextDigits = [...digits, digit];
      const newestIdx = nextDigits.length - 1;
      setDigits(nextDigits);
      // Show only the newest digit; previously entered digits remain masked
      setRevealedIndex(newestIdx);

      clearTimer(maskTimerRef);
      maskTimerRef.current = setTimeout(() => {
        setRevealedIndex(-1);
      }, DIGIT_REVEAL_MS);

      if (nextDigits.length === PIN_LENGTH) {
        verifyPin(nextDigits.join(''));
      }
    },
    [digits, error, flashPressedKey, status, verifyPin]
  );

  const handleBackspace = useCallback(() => {
    if (status !== 'idle' || digits.length === 0) return;
    audioEngine.unlock();
    audioEngine.playKeypadBackspace();
    flashPressedKey('backspace');
    clearTimer(maskTimerRef);
    setRevealedIndex(-1);
    setDigits((prev) => prev.slice(0, -1));
    if (error) setError('');
  }, [digits.length, error, flashPressedKey, status]);

  // Optional physical keyboard support on desktop (never opens mobile keyboard since there is no <input>)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (status !== 'idle') return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleBackspace, handleDigit, status]);

  const isLocked = status === 'verifying' || status === 'unlocked';

  return (
    <section
      aria-label="Stage 3: Secret PIN Vault"
      style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
    >
      <div ref={cardRef} className="glass-panel password-card pin-vault-card">
        <div
          className={`vault-emblem ${status === 'unlocked' ? 'unlocked' : ''} ${
            status === 'verifying' ? 'verifying' : ''
          }`}
        >
          {status === 'unlocked' ? (
            <svg width="34" height="34" viewBox="0 0 38 38" fill="none" aria-label="Verified">
              <motion.path
                d="M9 19.5L16 26.5L29.5 12"
                stroke="#1b0e13"
                strokeWidth="3.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
          ) : (
            <Lock size={25} strokeWidth={1.65} />
          )}
        </div>

        <span className="eyebrow">{cfg.eyebrow}</span>
        <h2 className="display-title gold-text" style={{ fontSize: 'clamp(1.45rem, 4.2vw, 1.95rem)' }}>
          {status === 'unlocked' ? cfg.successTitle : cfg.title}
        </h2>

        <p style={{ color: 'var(--muted-ivory)', margin: 0, lineHeight: 1.5, fontSize: '0.92rem' }}>
          {status === 'unlocked' ? cfg.successSubtitle : cfg.subtitle}
        </p>

        {/* Exactly 4 minimalist dots — no boxes or containers */}
        <div
          className="pin-dots-row"
          role="status"
          aria-live="polite"
          aria-label={`${digits.length} of ${PIN_LENGTH} digits entered`}
        >
          {Array.from({ length: PIN_LENGTH }, (_, idx) => {
            const filled = idx < digits.length;
            const showDigit = filled && idx === revealedIndex && status !== 'unlocked' && status !== 'error';
            return (
              <span key={idx} className="pin-slot">
                <AnimatePresence mode="wait" initial={false}>
                  {showDigit ? (
                    <motion.span
                      key={`digit-${idx}-${digits[idx]}`}
                      className="pin-digit-flash"
                      initial={{ opacity: 0, scale: 0.65, y: 4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.5 }}
                      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    >
                      {digits[idx]}
                    </motion.span>
                  ) : (
                    <motion.span
                      key={`dot-${idx}-${filled ? 'on' : 'off'}`}
                      className={`pin-dot ${filled ? 'filled' : ''} ${
                        status === 'error' ? 'error' : ''
                      } ${status === 'unlocked' ? 'unlocked' : ''}`}
                      initial={{ scale: filled ? 0.65 : 1 }}
                      animate={{ scale: filled ? 1.18 : 1 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </AnimatePresence>
              </span>
            );
          })}
        </div>

        <div className="pin-status-slot">
          <AnimatePresence mode="wait">
            {status === 'verifying' && (
              <motion.span
                key="verifying"
                initial={{ opacity: 0, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: '0.8rem', letterSpacing: '0.16em', color: 'var(--gold-soft)', textTransform: 'uppercase', fontFamily: 'var(--font-display)' }}
              >
                Checking our secret...
              </motion.span>
            )}
            {error && status !== 'verifying' && status !== 'unlocked' && (
              <motion.p
                key="error"
                role="alert"
                className="password-error-text"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{ fontSize: '0.83rem' }}
              >
                {error}
              </motion.p>
            )}
            {status === 'unlocked' && (
              <motion.span
                key="unlocked"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ color: 'var(--gold-bright)', fontFamily: 'var(--font-editorial)', fontSize: '1.12rem' }}
              >
                Opening the midnight sky for you...
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* Custom 3-column circular keypad (0–9 + Backspace only — NO Enter/Submit button) */}
        <AnimatePresence>
          {status !== 'unlocked' && (
            <motion.div
              className="pin-keypad"
              role="group"
              aria-label="Custom numeric keypad"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              {KEYPAD_DIGITS.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className={`pin-key-btn ${pressedKey === digit ? 'pressed' : ''}`}
                  onClick={() => handleDigit(digit)}
                  disabled={isLocked || status === 'error'}
                  aria-label={`Digit ${digit}`}
                >
                  <span className="pin-key-label">{digit}</span>
                </button>
              ))}

              <span className="pin-keypad-spacer" aria-hidden="true" />

              <button
                type="button"
                className={`pin-key-btn ${pressedKey === '0' ? 'pressed' : ''}`}
                onClick={() => handleDigit('0')}
                disabled={isLocked || status === 'error'}
                aria-label="Digit 0"
              >
                <span className="pin-key-label">0</span>
              </button>

              <button
                type="button"
                className={`pin-key-btn pin-key-backspace ${
                  pressedKey === 'backspace' ? 'pressed' : ''
                }`}
                onClick={handleBackspace}
                disabled={isLocked || status === 'error' || digits.length === 0}
                aria-label="Backspace"
              >
                <Delete size={22} strokeWidth={1.7} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {cfg.hint && status !== 'unlocked' && (
          <p style={{ fontSize: '0.76rem', color: 'var(--dim-ivory)', margin: '0.25rem 0 0', fontStyle: 'italic' }}>
            {cfg.hint}
          </p>
        )}
      </div>
    </section>
  );
}
