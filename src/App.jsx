import { useState } from 'react';
import FloatingSymbols from './components/FloatingSymbols';
import IntroScreen from './components/IntroScreen';
import WonderPhase from './components/WonderPhase';
import StoryPhase from './components/StoryPhase';
import SimulatePhase from './components/SimulatePhase';
import PracticePhase from './components/PracticePhase';
import ReflectPhase from './components/ReflectPhase';
import { AudioProvider, useAudioSystem } from './contexts/AudioContext';

const PHASES = ['intro', 'wonder', 'story', 'simulate', 'practice', 'reflect'];
const JOURNEY_ITEMS = [
  { icon: '🔍', label: 'Wonder' },
  { icon: '📖', label: 'Story' },
  { icon: '🧪', label: 'Simulate' },
  { icon: '🎯', label: 'Practice' },
  { icon: '🪞', label: 'Reflect' },
];

function AppInner() {
  const [phase, setPhase] = useState('intro');
  const [completedStations, setCompletedStations] = useState([]);
  const { isMuted, toggleMute, stopNarration } = useAudioSystem();

  const phaseIndex  = PHASES.indexOf(phase);
  const journeyIndex = phaseIndex - 1;

  const markStationComplete = (id) =>
    setCompletedStations(prev => prev.includes(id) ? prev : [...prev, id]);

  const goHome = () => { stopNarration(); setPhase('intro'); };

  return (
    <>
      <FloatingSymbols />
      <div className="app-container">

        {/* JOURNEY BAR */}
        {phase !== 'intro' && (
          <nav className="journey-bar">
            {JOURNEY_ITEMS.map((item, i) => {
              const isActive = journeyIndex === i;
              const isDone   = journeyIndex > i;
              return (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center' }}>
                  <div className={`journey-step ${isActive ? 'active' : ''} ${isDone ? 'completed' : ''}`}>
                    <div className="journey-step-dot">{isDone ? '✓' : item.icon}</div>
                    <span className="journey-step-label">{item.label}</span>
                  </div>
                  {i < JOURNEY_ITEMS.length - 1 && (
                    <div className={`journey-connector ${isDone ? 'filled' : ''}`} />
                  )}
                </div>
              );
            })}
          </nav>
        )}

        {/* HOME BUTTON */}
        {phase !== 'intro' && (
          <button className="home-btn" onClick={goHome} id="home-btn">🏠 Home</button>
        )}

        {/* AUDIO TOGGLE — speaker icon */}
        {phase !== 'intro' && (
          <button
            className="audio-toggle-btn"
            onClick={toggleMute}
            id="audio-toggle"
            title={isMuted ? 'Unmute — restart page audio' : 'Mute audio'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        )}

        {/* PHASES */}
        {phase === 'intro' && (
          <div className="phase-wrapper" style={{ paddingTop: '32px' }}>
            <IntroScreen
              onStart={() => { stopNarration(); setPhase('wonder'); }}
              isMuted={isMuted}
              toggleMute={toggleMute}
            />
          </div>
        )}
        {phase === 'wonder' && (
          <div className="phase-wrapper">
            <WonderPhase onNext={() => { stopNarration(); setPhase('story'); }} />
          </div>
        )}
        {phase === 'story' && (
          <div className="phase-wrapper">
            <StoryPhase onNext={() => { stopNarration(); setPhase('simulate'); }} />
          </div>
        )}
        {phase === 'simulate' && (
          <div className="phase-wrapper">
            <SimulatePhase
              onNext={() => { stopNarration(); setPhase('practice'); }}
              completedStations={completedStations}
              markStationComplete={markStationComplete}
            />
          </div>
        )}
        {phase === 'practice' && (
          <div className="phase-wrapper">
            <PracticePhase onRestart={() => { stopNarration(); setPhase('reflect'); }} />
          </div>
        )}
        {phase === 'reflect' && (
          <div className="phase-wrapper">
            <ReflectPhase onRestart={() => { stopNarration(); setPhase('intro'); }} />
          </div>
        )}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AudioProvider>
      <AppInner />
    </AudioProvider>
  );
}
