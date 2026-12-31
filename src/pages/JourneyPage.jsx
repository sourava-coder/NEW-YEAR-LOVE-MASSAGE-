import { lazy, Suspense, useCallback, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AmbientBackground from '../components/AmbientBackground';
import GoldenParticles from '../components/GoldenParticles';
import AudioControl from '../components/AudioControl';
import StageProgress from '../components/StageProgress';
import StageTransition from '../components/StageTransition';
import Stage01Ticket from './stages/Stage01Ticket';
import Stage02HeartDraw from './stages/Stage02HeartDraw';
import Stage03Password from './stages/Stage03Password';
import { getStoredSessionToken } from '../services/api';

// Code-split post-unlock stages so the initial mobile load stays fast and lean
const Stage04NewYear = lazy(() => import('./stages/Stage04NewYear'));
const Stage05ScratchCard = lazy(() => import('./stages/Stage05ScratchCard'));
const Stage06Memories = lazy(() => import('./stages/Stage06Memories'));
const Stage07Rockets = lazy(() => import('./stages/Stage07Rockets'));
const Stage08HerMessage = lazy(() => import('./stages/Stage08HerMessage'));

function StageLoadingFallback() {
  return (
    <div
      style={{
        minHeight: 180,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--gold-soft)',
        fontFamily: 'var(--font-display)',
        fontSize: '0.72rem',
        letterSpacing: '0.26em',
        textTransform: 'uppercase',
      }}
      role="status"
      aria-live="polite"
    >
      Unfolding next moment...
    </div>
  );
}

export default function JourneyPage() {
  const [stage, setStage] = useState(1);

  const goTo = useCallback((nextStage) => {
    // Guard protected stages (04–08) on the client too; server independently enforces token on /api/messages
    if (nextStage >= 4 && !getStoredSessionToken()) {
      setStage(3);
      return;
    }
    setStage(Math.min(8, Math.max(1, nextStage)));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const renderStage = () => {
    switch (stage) {
      case 1:
        return <Stage01Ticket onNext={() => goTo(2)} />;
      case 2:
        return <Stage02HeartDraw onNext={() => goTo(3)} />;
      case 3:
        return <Stage03Password onNext={() => goTo(4)} />;
      case 4:
        return <Stage04NewYear onNext={() => goTo(5)} />;
      case 5:
        return <Stage05ScratchCard onNext={() => goTo(6)} />;
      case 6:
        return <Stage06Memories onNext={() => goTo(7)} />;
      case 7:
        return <Stage07Rockets onNext={() => goTo(8)} />;
      case 8:
        return <Stage08HerMessage />;
      default:
        return <Stage01Ticket onNext={() => goTo(2)} />;
    }
  };

  return (
    <div className="app-shell">
      <AmbientBackground />
      <GoldenParticles density={stage === 1 ? 68 : 48} speed={stage === 1 ? 0.34 : 0.22} />

      <header className="top-hud">
        <StageProgress currentStage={stage} totalStages={8} />
        <AudioControl />
      </header>

      <main className="stage-viewport">
        <AnimatePresence mode="wait">
          <StageTransition key={`stage-${stage}`} stageKey={`stage-${stage}`}>
            <Suspense fallback={<StageLoadingFallback />}>{renderStage()}</Suspense>
          </StageTransition>
        </AnimatePresence>
      </main>
    </div>
  );
}
