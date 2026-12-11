import { useState, useEffect, useRef } from 'react';
import { useAudioSystem } from '../contexts/AudioContext';
import Station1_BarBuilder from './stations/Station1_BarBuilder';
import Station2_PieSlicer from './stations/Station2_PieSlicer';
import Station3_LineTracer from './stations/Station3_LineTracer';
import Station4_HistogramBins from './stations/Station4_HistogramBins';
import Station5_ScatterLab from './stations/Station5_ScatterLab';

const TOTAL_ROUNDS = 4;

const STATIONS = [
  { id: 1, icon: '📊', name: 'Bar Builder',      desc: 'Build bar charts from real data — 4 rounds of fresh data!',  color: '#3f51b5' },
  { id: 2, icon: '🥧', name: 'Pizza Slicer',     desc: 'Calculate pie angles and slice it right — 4 rounds!',         color: '#e91e63' },
  { id: 3, icon: '📈', name: 'Line Tracer',       desc: 'Plot & connect data points on a line graph — 4 rounds!',      color: '#00bcd4' },
  { id: 4, icon: '📶', name: 'Histogram Bins',    desc: 'Group data into class intervals — 4 rounds of binning!',      color: '#ff9800' },
  { id: 5, icon: '🔵', name: 'Scatter Lab',       desc: 'Plot scatter points & identify correlation — 4 rounds!',      color: '#9c27b0' },
];

const STATION_COMPONENTS = {
  1: Station1_BarBuilder,
  2: Station2_PieSlicer,
  3: Station3_LineTracer,
  4: Station4_HistogramBins,
  5: Station5_ScatterLab,
};

function playTap() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(); osc.stop(ctx.currentTime + 0.1);
  } catch {}
}

function playRoundComplete() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523, 659].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.13);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.13 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.13 + 0.3);
      osc.start(ctx.currentTime + i * 0.13);
      osc.stop(ctx.currentTime + i * 0.13 + 0.3);
    });
  } catch {}
}

// ── Round progress strip ─────────────────────────────────────────────────────
function RoundStrip({ round, total, stationColor }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '10px 20px',
      background: 'rgba(255,255,255,0.04)',
      borderBottom: '1px solid rgba(255,255,255,0.08)',
    }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
        Round
      </span>
      <div style={{ display: 'flex', gap: '8px', flex: 1 }}>
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1, height: '8px', borderRadius: '4px',
              background: i < round
                ? stationColor
                : i === round - 1
                  ? stationColor + 'aa'
                  : 'rgba(255,255,255,0.1)',
              transition: 'background 0.4s ease',
              boxShadow: i === round - 1 ? `0 0 8px ${stationColor}88` : 'none',
            }}
          />
        ))}
      </div>
      <span style={{
        fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.95rem',
        color: stationColor, whiteSpace: 'nowrap',
      }}>
        {round} / {total}
      </span>
    </div>
  );
}

// ── Between-round celebration ─────────────────────────────────────────────────
function RoundComplete({ round, total, onNext, stationColor }) {
  const isLast = round === total;
  return (
    <div style={{
      padding: '40px 32px', textAlign: 'center',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px',
    }}>
      <div style={{ fontSize: '3.5rem', animation: 'bounce 1s ease-in-out' }}>
        {isLast ? '🏆' : '⭐'}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 700, color: 'var(--gold)' }}>
        {isLast ? 'Station Complete!' : `Round ${round} Done!`}
      </div>
      <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
        {isLast
          ? `You completed all ${total} rounds. This station is yours! 🎉`
          : `Great work! Ready for Round ${round + 1}?`}
      </div>

      {/* Mini round dots */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {Array.from({ length: total }, (_, i) => (
          <div key={i} style={{
            width: '14px', height: '14px', borderRadius: '50%',
            background: i < round ? stationColor : 'rgba(255,255,255,0.1)',
            boxShadow: i < round ? `0 0 8px ${stationColor}88` : 'none',
            transition: 'all 0.3s',
          }} />
        ))}
      </div>

      <button
        className={`btn ${isLast ? 'btn-green' : 'btn-primary'}`}
        onClick={onNext}
        id="round-next-btn"
        style={{ minWidth: '200px' }}
      >
        {isLast ? '✅ Back to Stations →' : `▶ Start Round ${round + 1}`}
      </button>
    </div>
  );
}

// ── Main SimulatePhase ────────────────────────────────────────────────────────
export default function SimulatePhase({ onNext, completedStations, markStationComplete }) {
  const [activeStation, setActiveStation]   = useState(null);
  const [round, setRound]                   = useState(1);
  const [roundKey, setRoundKey]             = useState(0);
  const [showRoundDone, setShowRoundDone]   = useState(false);
  const { playNarration, playFeedback }     = useAudioSystem();
  const introPlayedRef                      = useRef(false);

  // Play intro narration ONLY ONCE on first mount
  useEffect(() => {
    if (!introPlayedRef.current) {
      introPlayedRef.current = true;
      playNarration('simulate_intro');
    }
  }, []);

  const station = STATIONS.find(s => s.id === activeStation);

  const handleRoundDone = () => {
    playRoundComplete();
    playFeedback('correct');   // ElevenLabs "Very good!"
    setShowRoundDone(true);
  };

  const handleNextRound = () => {
    playTap();
    if (round >= TOTAL_ROUNDS) {
      // All 4 rounds finished → complete station
      markStationComplete(activeStation);
      setActiveStation(null);
      setRound(1);
      setRoundKey(0);
      setShowRoundDone(false);
    } else {
      setRound(r => r + 1);
      setRoundKey(k => k + 1);
      setShowRoundDone(false);
    }
  };

  const handleBack = () => {
    playTap();
    setActiveStation(null);
    setRound(1);
    setRoundKey(0);
    setShowRoundDone(false);
  };

  const allDone = STATIONS.every(s => completedStations.includes(s.id));

  // ── Active station view ───────────────────────────────────────────────────
  if (activeStation && station) {
    const ActiveComp = STATION_COMPONENTS[activeStation];
    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <button className="back-btn" onClick={handleBack} id="station-back-btn">
          ← Back to Stations
        </button>

        <div className="station-active">
          {/* Station header */}
          <div className="station-header">
            <span style={{ fontSize: '2rem' }}>{station.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Station {station.id}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 700 }}>
                {station.name}
              </div>
            </div>
          </div>

          {/* Round strip */}
          <RoundStrip round={round} total={TOTAL_ROUNDS} stationColor={station.color} />

          {/* Content */}
          <div className="station-body">
            {showRoundDone ? (
              <RoundComplete
                round={round}
                total={TOTAL_ROUNDS}
                onNext={handleNextRound}
                stationColor={station.color}
              />
            ) : (
              <ActiveComp key={roundKey} onComplete={handleRoundDone} />
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Station map ───────────────────────────────────────────────────────────
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="simulate-header">
        <h2 className="simulate-title">🧪 Simulation Station Map</h2>
        <p className="simulate-subtitle">
          Each station has <strong style={{ color: 'var(--gold)' }}>4 rounds</strong> of fresh data. Complete all 5 to unlock Practice!
        </p>
      </div>

      <div className="stations-grid">
        {STATIONS.map(s => {
          const done = completedStations.includes(s.id);
          return (
            <div
              key={s.id}
              className={`station-card ${done ? 'completed' : ''}`}
              onClick={() => { playTap(); setActiveStation(s.id); setRound(1); setRoundKey(0); setShowRoundDone(false); }}
              id={`station-card-${s.id}`}
              role="button"
              tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setActiveStation(s.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div
                  className="station-number"
                  style={{ background: done ? 'var(--green)' : `linear-gradient(135deg, ${s.color}99, ${s.color})` }}
                >
                  {done ? '✓' : s.id}
                </div>
                <span className="station-icon">{s.icon}</span>
              </div>
              <div className="station-name">{s.name}</div>
              <div className="station-desc">{s.desc}</div>

              {/* Round dots preview */}
              <div style={{ display: 'flex', gap: '5px', marginTop: '4px' }}>
                {Array.from({ length: TOTAL_ROUNDS }, (_, i) => (
                  <div key={i} style={{
                    width: '10px', height: '10px', borderRadius: '50%',
                    background: done ? 'var(--green)' : 'rgba(255,255,255,0.12)',
                  }} />
                ))}
              </div>

              <div className={`station-status ${done ? 'done' : ''}`}>
                {done ? `✅ All ${TOTAL_ROUNDS} rounds done` : `▶ Start (${TOTAL_ROUNDS} rounds)`}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        {allDone ? (
          <>
            <div style={{ color: 'var(--green-light)', fontWeight: 700, fontSize: '1.1rem' }}>
              🎉 All stations complete! You're a Simulation Champion!
            </div>
            <button className="btn btn-primary btn-lg" onClick={onNext} id="simulate-done-btn">
              🎯 Go to Practice →
            </button>
          </>
        ) : (
          <>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {completedStations.length} / {STATIONS.length} stations completed
            </div>
            <button className="btn btn-outline btn-sm" onClick={onNext} id="simulate-skip-btn">
              Skip to Practice (not recommended)
            </button>
          </>
        )}
      </div>
    </div>
  );
}
