import { useEffect, useState } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

export default function AudioControl() {
  const [state, setState] = useState({
    muted: audioEngine.muted,
    bgMusicActive: audioEngine.bgMusicActive,
  });

  useEffect(() => audioEngine.subscribe(setState), []);

  return (
    <div className="audio-controls" role="group" aria-label="Audio controls">
      <button
        type="button"
        className={`icon-pill-btn ${state.bgMusicActive && !state.muted ? 'active' : ''}`}
        onClick={() => audioEngine.toggleBgMusic()}
        title={state.bgMusicActive ? 'Pause soft background music' : 'Play soft background music'}
        aria-label={state.bgMusicActive ? 'Pause background music' : 'Play background music'}
        aria-pressed={state.bgMusicActive}
      >
        <Music size={17} />
      </button>
      <button
        type="button"
        className={`icon-pill-btn ${!state.muted ? 'active' : ''}`}
        onClick={() => audioEngine.toggleMute()}
        title={state.muted ? 'Unmute sounds' : 'Mute sounds'}
        aria-label={state.muted ? 'Unmute sounds' : 'Mute sounds'}
        aria-pressed={state.muted}
      >
        {state.muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
      </button>
    </div>
  );
}
