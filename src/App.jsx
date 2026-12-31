import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import JourneyPage from './pages/JourneyPage';

const ReplyRevealPage = lazy(() => import('./pages/ReplyRevealPage'));

function RouteFallback() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-midnight)',
        color: 'var(--gold-soft)',
        fontFamily: 'var(--font-display)',
        fontSize: '0.75rem',
        letterSpacing: '0.26em',
        textTransform: 'uppercase',
      }}
      role="status"
      aria-live="polite"
    >
      Opening your envelope...
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<JourneyPage />} />
        <Route
          path="/reply/:responseId"
          element={
            <Suspense fallback={<RouteFallback />}>
              <ReplyRevealPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
