import { useEffect } from 'react';
import { useAudioSystem } from '../contexts/AudioContext';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder',   desc: 'Spot a mystery graph!' },
  { icon: '📖', label: 'Story',    desc: 'See graphs in action' },
  { icon: '🧪', label: 'Simulate', desc: 'Build real graphs' },
  { icon: '🎯', label: 'Practice', desc: 'Master the challenges' },
  { icon: '🪞', label: 'Reflect',  desc: 'Rate & earn certificate' },
];

export default function IntroScreen({ onStart, isMuted, toggleMute }) {
  const { playNarration } = useAudioSystem();

  // Auto-play welcome audio on load
  useEffect(() => {
    playNarration('welcome_intro');
  }, []);

  return (
    <div className="intro-screen">
      <div className="intro-badge">📊 · Grade 8 Mathematics</div>

      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Graphs</span>{' '}from{' '}
        <span style={{ color: 'var(--purple-light)' }}>Statistics</span>
      </h1>

      <div className="intro-mascot">🤖</div>

      <div className="intro-bubble">
        "Hey there! I'm LearnFlow. Today we're going on an adventure to Chartopia — where every graph tells a story. Ready to become a Data Ranger?"
      </div>

      {/* 5 phase cards in one row */}
      <div className="intro-features">
        {JOURNEY_PHASES.map((p, i) => (
          <div className="feature-card" key={p.label}>
            <div style={{
              width: '26px', height: '26px', borderRadius: '50%',
              background: 'rgba(255,193,7,0.15)', border: '1.5px solid rgba(255,193,7,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.72rem', fontWeight: 800, color: 'var(--gold)',
              margin: '0 auto 5px',
            }}>
              {i + 1}
            </div>
            <div className="feature-icon">{p.icon}</div>
            <div className="feature-title">{p.label}</div>
            <div className="feature-desc">{p.desc}</div>
          </div>
        ))}
      </div>

      {/* Buttons */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '8px' }}>
        <button className="btn btn-primary btn-lg" onClick={onStart} id="start-btn">
          🚀 Start Adventure
        </button>
        <button className="btn btn-outline" onClick={toggleMute} id="intro-mute-btn">
          {isMuted ? '🔇 Muted' : '🔊 Sound On'}
        </button>
      </div>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', textAlign: 'center', marginTop: '4px' }}>
        Grade 8 · Statistics · 5 phases · Mobile & tablet friendly
      </p>
    </div>
  );
}
