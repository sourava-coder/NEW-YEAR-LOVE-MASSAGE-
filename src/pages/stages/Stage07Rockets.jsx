import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import gsap from 'gsap';
import { surpriseConfig } from '../../config/surpriseConfig';
import { audioEngine } from '../../services/audioEngine';
import FireworksCanvas from '../../components/FireworksCanvas';

/** Detailed ruby-cone, diagonal-striped starry firework rocket matching the luxury box aesthetic */
function LuxuryRocketSvg({ id, color, secondary }) {
  const stripeId = `rocket-stripe-${id}`;
  const coneId = `rocket-cone-${id}`;
  const clipId = `rocket-clip-${id}`;

  return (
    <svg viewBox="0 0 64 166" width="58" height="150" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={coneId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6c0a19" />
          <stop offset="32%" stopColor="#e12c48" />
          <stop offset="56%" stopColor="#ff7385" />
          <stop offset="82%" stopColor="#a71026" />
          <stop offset="100%" stopColor="#4c0612" />
        </linearGradient>
        <linearGradient id={stripeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#140c14" />
          <stop offset="32%" stopColor="#261522" />
          <stop offset="68%" stopColor="#160c14" />
          <stop offset="100%" stopColor="#090509" />
        </linearGradient>
        <linearGradient id={`stick-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8d5e31" />
          <stop offset="45%" stopColor="#e2bc86" />
          <stop offset="100%" stopColor="#6b431e" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="15" y="42" width="34" height="78" rx="2" />
        </clipPath>
      </defs>

      {/* Wooden launch stick */}
      <rect x="29.2" y="114" width="5.6" height="50" rx="2" fill={`url(#stick-${id})`} />

      {/* Cylindrical rocket body */}
      <rect x="15" y="42" width="34" height="78" rx="2" fill={`url(#stripe-${id})`} />

      {/* Diagonal luxury crimson / rose / gold spiral stripes */}
      <g clipPath={`url(#${clipId})`}>
        <path d="M5 62 L60 28 L60 41 L5 75 Z" fill="#c91d3e" opacity="0.95" />
        <path d="M5 75 L60 41 L60 44.5 L5 78.5 Z" fill="#f6d884" />
        <path d="M5 90 L60 56 L60 70 L5 104 Z" fill={color} opacity="0.92" />
        <path d="M5 104 L60 70 L60 73.5 L5 107.5 Z" fill="#f6d884" />
        <path d="M5 119 L60 85 L60 98 L5 132 Z" fill="#c91d3e" opacity="0.9" />
        <path d="M5 132 L60 98 L60 101.5 L5 135.5 Z" fill="#f6d884" />

        {/* Gold stars scattered along the wrap */}
        <text x="20" y="64" fill="#ffe8a3" fontSize="9">★</text>
        <text x="38" y="88" fill="#ffe8a3" fontSize="8">★</text>
        <text x="22" y="108" fill={secondary} fontSize="7">★</text>

        {/* Cylindrical highlight sheen */}
        <rect x="21" y="42" width="8" height="78" fill="rgba(255,255,255,0.16)" />
        <rect x="43" y="42" width="6" height="78" fill="rgba(0,0,0,0.28)" />
      </g>

      {/* Top & bottom gold collar rings */}
      <rect x="14.5" y="41" width="35" height="3.2" rx="1.2" fill="#f3d98b" />
      <rect x="14.5" y="117" width="35" height="3.2" rx="1.2" fill="#d4af37" />

      {/* Glossy metallic ruby-red pointed nose cone */}
      <path d="M32 4 L52 41.5 Q32 45 12 41.5 Z" fill={`url(#${coneId})`} />
      <path d="M32 6 L23 41 L28 41.5 Z" fill="rgba(255,255,255,0.28)" />
      <ellipse cx="32" cy="41.5" rx="20" ry="2.2" fill="rgba(0,0,0,0.28)" />

      {/* Fuse cord */}
      <path d="M27 120 Q23 128 24 134" stroke="#d9b27a" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Decorative golden swirling heart flourish flanking the heading */
function TitleFlourish({ side = 'left' }) {
  return (
    <svg
      className={`rockets-flourish ${side}`}
      viewBox="0 0 110 38"
      width="92"
      height="32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 21 C24 21, 34 29, 52 24 C66 20, 68 8, 58 8 C50 8, 49 18, 58 24 C66 30, 82 22, 106 20"
        stroke="#f3d98b"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.88"
      />
      <path
        d="M78 16 C78 10, 85 8, 88 13 C91 8, 98 10, 98 16 C98 22, 88 28, 88 28 C88 28, 78 22, 78 16 Z"
        stroke="#f7e3a3"
        strokeWidth="1.6"
        fill="rgba(243,217,139,0.16)"
      />
    </svg>
  );
}

/** Warm glowing golden heart lantern sitting at left and right sides of the tray */
function HeartLantern({ className = '' }) {
  return (
    <div className={`heart-lantern ${className}`} aria-hidden="true">
      <svg viewBox="0 0 70 104" width="66" height="98" fill="none">
        <circle cx="35" cy="10" r="5" stroke="#d4af37" strokeWidth="2.2" />
        <path d="M18 30 L35 14 L52 30 Z" fill="#3a2310" stroke="#e5bd5a" strokeWidth="1.6" />
        <rect x="14" y="30" width="42" height="54" rx="4" fill="rgba(248,185,78,0.2)" stroke="#e5bd5a" strokeWidth="2" />
        <rect x="18" y="34" width="34" height="46" rx="2" fill="url(#lanternGlow)" opacity="0.92" />
        <path
          d="M35 66 C35 66, 22 57, 22 49 C22 44.5, 25.5 41.5, 29.5 41.5 C32 41.5, 34 43, 35 45 C36 43, 38 41.5, 40.5 41.5 C44.5 41.5, 48 44.5, 48 49 C48 57, 35 66, 35 66 Z"
          fill="#fff7dc"
        />
        <rect x="10" y="84" width="50" height="8" rx="3" fill="#3a2310" stroke="#d4af37" strokeWidth="1.5" />
        <defs>
          <radialGradient id="lanternGlow" cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="#fff3c4" />
            <stop offset="55%" stopColor="#f5a623" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#6c3008" stopOpacity="0.45" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}

/** Ornate crimson rose cluster framing the table corners */
function RoseCorner({ side = 'left' }) {
  return (
    <div className={`rose-corner ${side}`} aria-hidden="true">
      <svg viewBox="0 0 110 92" width="110" height="92" fill="none">
        <ellipse cx="48" cy="60" rx="30" ry="26" fill="#4f0716" />
        <path d="M22 58 C24 30, 74 28, 76 58 C78 80, 20 82, 22 58 Z" fill="#8f0d2b" />
        <path d="M31 54 C33 36, 65 36, 67 54 C69 68, 29 69, 31 54 Z" fill="#be183b" />
        <path d="M40 50 C42 41, 56 41, 58 50 C59 58, 39 59, 40 50 Z" fill="#e6395a" />
        <path d="M45 48 C48 44, 53 45, 52 50 C50 53, 45 52, 45 48 Z" fill="#ff738f" />
        <circle cx="88" cy="68" r="14" fill="#6b0a22" />
        <circle cx="88" cy="66" r="9" fill="#b51738" />
        <ellipse cx="18" cy="76" rx="11" ry="6" transform="rotate(-18 18 76)" fill="#a81434" />
        <circle cx="72" cy="82" r="3" fill="#ffe7a0" opacity="0.9" />
        <circle cx="24" cy="40" r="2.2" fill="#ffe7a0" opacity="0.8" />
      </svg>
    </div>
  );
}

export default function Stage07Rockets({ onNext }) {
  const { rockets, names } = surpriseConfig;
  const fireworksRef = useRef(null);
  const finaleTimerRef = useRef(null);
  const revealTimerRef = useRef(null);
  const tweenRef = useRef(null);
  const flyingRef = useRef(null);
  const celebratedRef = useRef(false);

  const [launchedIds, setLaunchedIds] = useState([]);
  const [launchingRocket, setLaunchingRocket] = useState(null);
  const [activeMessage, setActiveMessage] = useState(null);

  const allLaunched = launchedIds.length === rockets.items.length;

  useEffect(() => {
    return () => {
      if (finaleTimerRef.current) clearTimeout(finaleTimerRef.current);
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      if (tweenRef.current) tweenRef.current.kill();
    };
  }, []);

  useEffect(() => {
    if (!launchingRocket || !flyingRef.current) return;
    const { startX, startY, targetX, targetY } = launchingRocket;
    if (tweenRef.current) tweenRef.current.kill();

    const pos = { x: startX, y: startY };
    tweenRef.current = gsap.to(pos, {
      x: targetX,
      y: targetY,
      duration: 0.92,
      ease: 'power2.in',
      onUpdate: () => {
        if (flyingRef.current) {
          flyingRef.current.style.left = `${pos.x}px`;
          flyingRef.current.style.top = `${pos.y}px`;
        }
        // Live golden spark trail climbing behind the rocket
        fireworksRef.current?.trail(pos.x, pos.y + 42, launchingRocket.color);
      },
      onComplete: () => {
        const doneRocket = launchingRocket;
        setLaunchingRocket(null);

        // Big romantic explosion right at peak!
        audioEngine.playFireworkBurst(doneRocket.pitchOffset);
        fireworksRef.current?.heartBurst(
          targetX,
          targetY,
          doneRocket.color,
          doneRocket.secondary
        );

        // Let the user watch the explosion for ~720ms before revealing the message card
        revealTimerRef.current = setTimeout(() => {
          setLaunchedIds((prev) => {
            const next = prev.includes(doneRocket.id) ? prev : [...prev, doneRocket.id];
            if (next.length === rockets.items.length && !celebratedRef.current) {
              celebratedRef.current = true;
              finaleTimerRef.current = setTimeout(() => {
                fireworksRef.current?.celebrateVolley();
                audioEngine.playSuccessChord();
              }, 700);
            }
            return next;
          });
          setActiveMessage(doneRocket);
        }, 720);
      },
    });
  }, [launchingRocket, rockets.items.length]);

  const launchRocket = (rocket, event) => {
    audioEngine.unlock();

    if (launchedIds.includes(rocket.id)) {
      audioEngine.playSparkle(1 + rocket.id * 0.04);
      setActiveMessage(rocket);
      return;
    }
    if (launchingRocket) return;

    const btnRect = event.currentTarget.getBoundingClientRect();
    const startX = btnRect.left + btnRect.width / 2;
    const startY = btnRect.top + btnRect.height / 2;
    const targetX =
      Math.min(
        window.innerWidth - 90,
        Math.max(90, startX + (Math.random() - 0.5) * 140)
      );
    const targetY = window.innerHeight * (0.2 + (rocket.id % 2) * 0.11);

    // Subtle puff burst from the velvet box when igniting
    fireworksRef.current?.trail(startX, startY + 24, '#ffe9a6');
    audioEngine.playRocketLaunch(rocket.pitchOffset);
    setLaunchingRocket({ ...rocket, startX, startY, targetX, targetY });
  };

  return (
    <>
      <FireworksCanvas ref={fireworksRef} autoLaunch intervalMs={2400} />

      {/* Atmospheric night horizon mist & silhouette treeline */}
      <div className="rocket-scene-atmosphere" aria-hidden="true">
        <div className="rocket-sky-mist" />
        <div className="rocket-treeline" />
      </div>

      {/* Flying rocket with animated trail */}
      {launchingRocket && (
        <div
          ref={flyingRef}
          className="flying-rocket"
          style={{ left: launchingRocket.startX, top: launchingRocket.startY }}
        >
          <LuxuryRocketSvg
            id={`fly-${launchingRocket.id}`}
            color={launchingRocket.color}
            secondary={launchingRocket.secondary}
          />
          <div className="flying-rocket-flame" />
        </div>
      )}

      <section className="rockets-scene-stage" aria-label="Stage 7: Six Romantic Surprises">
        {/* Heading with golden heart flourishes */}
        <div className="rockets-header">
          <div className="rockets-title-row">
            <TitleFlourish side="left" />
            <h2 className="script-accent gold-text rockets-script-title">
              {allLaunched ? rockets.allDoneTitle : rockets.title}
            </h2>
            <TitleFlourish side="right" />
          </div>

          <p className="rockets-subtitle">
            {allLaunched ? (
              rockets.allDoneSubtitle
            ) : (
              <>
                {rockets.subtitle}{' '}
                <strong className="rockets-partner-name">{names.partner}</strong>{' '}
                <span aria-hidden="true">💗</span>
              </>
            )}
          </p>
        </div>

        {/* Single ornate red-velvet & gold box holding all 6 rockets, flanked by lanterns & roses */}
        <div className="rocket-table-area">
          <RoseCorner side="left" />
          <HeartLantern className="left" />

          <div className="velvet-tray-wrap">
            {/* Rockets standing upright from inside the velvet cushion */}
            <div className="velvet-rockets-row" role="group" aria-label="Six romantic rockets">
              {rockets.items.map((r) => {
                const launched = launchedIds.includes(r.id);
                const isLaunching = launchingRocket?.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={`luxury-rocket-btn ${launched ? 'launched' : ''}`}
                    onClick={(e) => launchRocket(r, e)}
                    disabled={Boolean(launchingRocket && !isLaunching)}
                    aria-label={
                      launched
                        ? `Re-read wish ${r.numeral}`
                        : `Launch rocket ${r.numeral}`
                    }
                  >
                    <div
                      className="luxury-rocket-body"
                      style={{ opacity: isLaunching ? 0 : undefined }}
                    >
                      <LuxuryRocketSvg id={r.id} color={r.color} secondary={r.secondary} />
                      {!launched && !isLaunching && (
                        <span className="fuse-spark-burst" aria-hidden="true" />
                      )}
                      {launched && <span className="launched-ember-dot" aria-hidden="true" />}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Ornate mahogany-gold velvet tray front */}
            <div className="velvet-tray-box" aria-hidden="true">
              <div className="velvet-cushion-lip" />
              <div className="velvet-tray-front">
                <span className="tray-scroll left" />
                <span className="tray-heart-emblem">♡</span>
                <span className="tray-scroll right" />
              </div>
              <div className="tray-fairy-lights">
                <span /><span /><span /><span /><span /><span />
              </div>
            </div>
          </div>

          <HeartLantern className="right" />
          <RoseCorner side="right" />
        </div>

        {/* Clean footer line (no spoilers / no pre-shown wish messages!) */}
        <div className="rockets-footer">
          {allLaunched ? (
            <motion.button
              type="button"
              className="btn-next-arrow"
              onClick={() => {
                audioEngine.playSparkle(1.1);
                onNext();
              }}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span>{rockets.nextCta}</span>
              <ArrowRight size={17} />
            </motion.button>
          ) : (
            <div className="rockets-magic-hint">
              <span className="magic-line" />
              <span>
                {rockets.footerHint} <Sparkles size={14} style={{ verticalAlign: '-2px', color: '#f7e3a3' }} />
              </span>
              <span className="magic-line" />
            </div>
          )}
        </div>
      </section>

      {/* Romantic message modal — appears ONLY AFTER the rocket explodes in the sky */}
      <AnimatePresence>
        {activeMessage && (
          <motion.div
            className="lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveMessage(null)}
            role="dialog"
            aria-modal="true"
            aria-label={activeMessage.title}
          >
            <motion.div
              className="glass-panel rocket-modal-card"
              initial={{ opacity: 0, scale: 0.84, y: 28 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{ borderColor: activeMessage.color }}
            >
              <button
                type="button"
                className="icon-pill-btn lightbox-close"
                onClick={() => setActiveMessage(null)}
                aria-label="Close message"
              >
                <X size={18} />
              </button>

              <span className="eyebrow" style={{ color: activeMessage.color }}>
                {activeMessage.title}
              </span>
              <div
                className="script-accent"
                style={{ fontSize: '2.25rem', color: activeMessage.secondary, lineHeight: 1.4, padding: '0.08em 0.15em' }}
              >
                {activeMessage.label}
              </div>
              <p
                style={{
                  fontFamily: 'var(--font-editorial)',
                  fontSize: '1.32rem',
                  lineHeight: 1.65,
                  color: 'var(--warm-white)',
                  margin: 0,
                }}
              >
                “{activeMessage.message}”
              </p>
              <button
                type="button"
                className="btn-gold"
                onClick={() => setActiveMessage(null)}
                style={{ marginTop: '0.6rem' }}
              >
                <Sparkles size={15} />
                <span>{allLaunched ? 'Keep it in my heart' : 'Launch the next rocket'}</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
