import { useState, useCallback, useMemo, useEffect } from 'react';
import { generateQuestion } from '../utils/questionGenerators';
import { useAudioSystem } from '../contexts/AudioContext';

const WORLDS = [
  { id: 1, icon: '📊', name: 'Bar Charts',         color: '#3f51b5', topic: 'bar' },
  { id: 2, icon: '🥧', name: 'Pie Charts',         color: '#e91e63', topic: 'pie' },
  { id: 3, icon: '📈', name: 'Line Graphs',        color: '#00bcd4', topic: 'line' },
  { id: 4, icon: '📶', name: 'Histograms',         color: '#ff9800', topic: 'histogram' },
  { id: 5, icon: '⚖️', name: 'Averages',           color: '#4caf50', topic: 'averages' },
  { id: 6, icon: '🔵', name: 'Scatter Graphs',     color: '#9c27b0', topic: 'scatter' },
  { id: 7, icon: '🎨', name: 'Choose the Graph',   color: '#795548', topic: 'choose' },
  { id: 8, icon: '🩺', name: 'Misleading Graphs',  color: '#f44336', topic: 'misleading' },
];

const TOTAL_QUESTIONS = 10;
const MAX_HEARTS = 3;

function playCorrect() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523, 659, 784].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + i * 0.1 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 0.3);
    });
  } catch {}
}

function playWrong() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.type = 'sawtooth';
    osc.frequency.value = 200;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch {}
}

function playTap() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 900;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.start(); osc.stop(ctx.currentTime + 0.08);
  } catch {}
}

// Mini bar chart for questions
function MiniBarChart({ bars }) {
  const maxV = Math.max(...bars.map(b => b.value));
  return (
    <div className="question-chart">
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '80px', justifyContent: 'center' }}>
        {bars.map((b, i) => {
          const h = maxV > 0 ? Math.max(4, (b.value / maxV) * 70) : 4;
          const colors = ['#3f51b5', '#e91e63', '#4caf50', '#ff9800', '#9c27b0', '#00bcd4'];
          return (
            <div key={b.label} className="mini-bar-group">
              <div className="mini-bar" style={{ height: `${h}px`, background: b.highlight ? 'var(--gold)' : colors[i % colors.length] }}>
                <span className="mini-bar-val">{b.value}</span>
              </div>
              <div className="mini-bar-label">{b.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Mini line graph for questions
function MiniLineGraph({ points }) {
  const W = 200, H = 80, PAD = 16;
  const vals = points.map(p => p.y);
  const minV = Math.min(...vals), maxV = Math.max(...vals);
  const range = maxV - minV || 1;
  const toX = i => PAD + (i / (points.length - 1)) * (W - PAD * 2);
  const toY = v => H - PAD - ((v - minV) / range) * (H - PAD * 2);
  const lineD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(p.y)}`).join(' ');
  return (
    <div className="question-chart">
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        <polyline points={points.map((p, i) => `${toX(i)},${toY(p.y)}`).join(' ')} fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round" />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={toX(i)} cy={toY(p.y)} r="4" fill="var(--gold)" />
            <text x={toX(i)} y={H - 2} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">{p.x}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

// Mini pie chart for questions
function MiniPieChart({ slices }) {
  const W = 100, cx = 50, cy = 50, r = 38;
  const COLORS = ['#e91e63', '#ff9800', '#4caf50', '#2196f3', '#9c27b0'];
  let cum = -90;
  return (
    <div className="question-chart" style={{ display: 'flex', justifyContent: 'center' }}>
      <svg width={W} height={W} viewBox={`0 0 ${W} ${W}`}>
        {slices.map((s, i) => {
          const startA = cum * Math.PI / 180;
          cum += s.angle;
          const endA = cum * Math.PI / 180;
          const x1 = cx + r * Math.cos(startA), y1 = cy + r * Math.sin(startA);
          const x2 = cx + r * Math.cos(endA), y2 = cy + r * Math.sin(endA);
          const large = s.angle > 180 ? 1 : 0;
          return (
            <path key={i} d={`M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`}
              fill={s.highlight ? 'var(--gold)' : COLORS[i % COLORS.length]}
              stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          );
        })}
      </svg>
    </div>
  );
}

// Mini scatter for questions
function MiniScatter({ points }) {
  const W = 180, H = 100, PAD = 20;
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const toX = x => PAD + ((x - xMin) / (xMax - xMin || 1)) * (W - PAD * 2);
  const toY = y => H - PAD - ((y - yMin) / (yMax - yMin || 1)) * (H - PAD * 2);
  return (
    <div className="question-chart">
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
        <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        {points.map((p, i) => (
          <circle key={i} cx={toX(p.x)} cy={toY(p.y)} r={p.outlier ? 6 : 4}
            fill={p.outlier ? 'var(--red)' : 'var(--gold)'} stroke="white" strokeWidth="1.5" />
        ))}
      </svg>
    </div>
  );
}

export { MiniBarChart, MiniLineGraph, MiniPieChart, MiniScatter };

// =================== WORLD GAME SCREEN ===================
function WorldScreen({ world, onComplete, onBack, playFeedback }) {
  const [qIndex, setQIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedbackState, setFeedbackState] = useState(null); // null | 'correct' | 'wrong'
  const [attempts, setAttempts] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [usedSignatures, setUsedSignatures] = useState(new Set());

  // Generate all 10 questions upfront (no repeats via signature tracking)
  const questions = useMemo(() => {
    const qs = [];
    const sigs = new Set();
    let tries = 0;
    while (qs.length < TOTAL_QUESTIONS && tries < 200) {
      const q = generateQuestion(world.topic);
      if (!sigs.has(q.signature)) {
        sigs.add(q.signature);
        qs.push(q);
      }
      tries++;
    }
    return qs;
  }, [world.topic]);

  const currentQ = questions[qIndex];
  const isLastQ = qIndex === TOTAL_QUESTIONS - 1;

  const handleOption = useCallback((optIndex) => {
    if (feedbackState !== null) return;
    playTap();
    setSelected(optIndex);
    const isCorrect = optIndex === currentQ.correctIndex;

    if (isCorrect) {
      const earned = attempts === 0 ? 10 : attempts === 1 ? 7 : 5;
      const bonus = streak >= 4 ? 5 : 0;
      setXp(x => x + earned + bonus);
      setScore(s => s + 1);
      setStreak(s => s + 1);
      setFeedbackState('correct');
      playFeedback('correct');   // ElevenLabs "Very good!"
    } else {
      setAttempts(a => a + 1);
      setStreak(0);
      if (attempts >= 2) {
        setHearts(h => Math.max(0, h - 1));
        setFeedbackState('wrong');
        playFeedback('incorrect');  // ElevenLabs "Incorrect"
      } else {
        setFeedbackState('wrong');
        setTimeout(() => {
          setFeedbackState(null);
          setSelected(null);
          setHintLevel(h => Math.min(h + 1, currentQ.hints.length - 1));
          playFeedback('incorrect'); // ElevenLabs "Incorrect"
        }, 900);
        return;
      }
    }
  }, [feedbackState, currentQ, attempts, streak, playFeedback]);

  const handleNext = useCallback(() => {
    playTap();
    if (isLastQ) {
      onComplete({ score, xp, hearts });
    } else {
      setQIndex(i => i + 1);
      setSelected(null);
      setFeedbackState(null);
      setAttempts(0);
      setHintLevel(0);
    }
  }, [isLastQ, onComplete, score, xp, hearts]);

  const progress = ((qIndex) / TOTAL_QUESTIONS) * 100;

  if (!currentQ) return <div style={{ padding: '40px', textAlign: 'center' }}>Generating questions…</div>;

  return (
    <div className="question-wrapper">
      {/* HUD */}
      <div className="question-hud">
        <div className="hud-item">
          <div className="hearts">
            {Array.from({ length: MAX_HEARTS }, (_, i) => (
              <span key={i} className={`heart ${i >= hearts ? 'lost' : ''}`}>❤️</span>
            ))}
          </div>
        </div>
        <div className="hud-item" style={{ color: 'var(--gold)' }}>⚡ {xp} XP</div>
        <div className="hud-item">
          {streak >= 2 && <span>🔥 {streak}</span>}
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{qIndex + 1}/{TOTAL_QUESTIONS}</span>
        </div>
      </div>

      <div className="question-card">
        {/* Progress */}
        <div className="question-progress">
          <div className="question-progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="question-body">
          {/* World badge */}
          <div className="question-world-badge">
            {world.icon} {world.name}
          </div>

          {/* Visual (chart if present) */}
          {currentQ.chart?.type === 'bar' && <MiniBarChart bars={currentQ.chart.data} />}
          {currentQ.chart?.type === 'line' && <MiniLineGraph points={currentQ.chart.data} />}
          {currentQ.chart?.type === 'pie' && <MiniPieChart slices={currentQ.chart.data} />}
          {currentQ.chart?.type === 'scatter' && <MiniScatter points={currentQ.chart.data} />}

          {/* Question text */}
          <div className="question-text">{currentQ.question}</div>

          {/* Hint */}
          {hintLevel > 0 && feedbackState !== 'correct' && (
            <div className="hint-area">
              💡 Hint: {currentQ.hints[Math.min(hintLevel - 1, currentQ.hints.length - 1)]}
            </div>
          )}

          {/* Options */}
          <div className="options-grid">
            {currentQ.options.map((opt, i) => {
              let cls = 'option-btn';
              if (feedbackState && selected === i) {
                cls += feedbackState === 'correct' || i === currentQ.correctIndex ? ' correct' : ' wrong';
              }
              if (feedbackState === 'wrong' && i === currentQ.correctIndex && attempts >= 2) {
                cls = 'option-btn correct';
              }
              return (
                <button
                  key={i}
                  id={`option-${qIndex}-${i}`}
                  className={cls}
                  onClick={() => handleOption(i)}
                  disabled={feedbackState === 'correct' || (feedbackState === 'wrong' && attempts >= 2)}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {feedbackState === 'correct' && (
            <div className="feedback-banner correct" style={{ animation: 'slideUp 0.3s ease' }}>
              ✅ {currentQ.correctFeedback}
              <span className="xp-popup" style={{ marginLeft: '12px' }}>+{attempts === 0 ? 10 : 7} XP</span>
              {streak >= 5 && <span style={{ marginLeft: '8px' }}>🔥 Streak Bonus +5!</span>}
            </div>
          )}
          {feedbackState === 'wrong' && attempts >= 2 && (
            <div className="feedback-banner wrong" style={{ animation: 'slideUp 0.3s ease' }}>
              ❌ {currentQ.wrongFeedback}
            </div>
          )}

          {/* Next button */}
          {feedbackState && (feedbackState === 'correct' || attempts >= 2) && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={handleNext} id={`next-btn-${qIndex}`}>
                {isLastQ ? '🏁 Finish World' : 'Next Question →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// =================== WORLD COMPLETE ===================
function WorldComplete({ world, score, xp, hearts, onContinue, onRetry }) {
  const stars = score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0;
  return (
    <div className="world-complete glass-card" style={{ maxWidth: '500px', width: '100%' }}>
      <div style={{ fontSize: '3rem' }}>{world.icon}</div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--gold)' }}>
        {world.name} Complete!
      </h2>
      <div className="stars-display">
        {[1, 2, 3].map(i => (
          <span key={i} className="star-icon" style={{ filter: i <= stars ? 'none' : 'grayscale(1) opacity(0.3)' }}>⭐</span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <div className="hud-item">🎯 Score: {score}/{TOTAL_QUESTIONS}</div>
        <div className="hud-item">⚡ XP: +{xp}</div>
        <div className="hud-item">❤️ Hearts left: {hearts}</div>
      </div>
      <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '360px' }}>
        {stars === 3 ? '🏆 Outstanding! You mastered this topic!' :
         stars === 2 ? '🎉 Great work! You know this topic well.' :
         stars === 1 ? '👍 Good start! Practice makes perfect.' :
         '💪 Keep practising — you\'ve got this!'}
      </div>
      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <button className="btn btn-outline btn-sm" onClick={onRetry} id="retry-world-btn">🔄 Retry</button>
        <button className="btn btn-primary" onClick={onContinue} id="continue-btn">Next World →</button>
      </div>
    </div>
  );
}

// =================== PRACTICE PHASE ===================
export default function PracticePhase({ onRestart }) {
  const [activeWorld, setActiveWorld]     = useState(null);
  const [completedWorlds, setCompletedWorlds] = useState({});
  const [worldResult, setWorldResult]     = useState(null);
  const [totalXP, setTotalXP]             = useState(0);
  const { playNarration, playFeedback }   = useAudioSystem();

  // Play practice intro when the world map is shown
  useEffect(() => {
    if (!activeWorld && !worldResult) playNarration('practice_intro');
  }, [activeWorld, worldResult]);

  const handleWorldComplete = useCallback((result) => {
    const world = WORLDS.find(w => w.id === activeWorld);
    const stars = result.score >= 9 ? 3 : result.score >= 7 ? 2 : result.score >= 5 ? 1 : 0;
    setCompletedWorlds(prev => ({
      ...prev,
      [activeWorld]: { ...result, stars }
    }));
    setTotalXP(x => x + result.xp);
    setWorldResult(result);
  }, [activeWorld]);

  const handleContinue = useCallback(() => {
    playTap();
    const nextWorld = WORLDS.find(w => w.id === activeWorld + 1);
    if (nextWorld) {
      setWorldResult(null);
      setActiveWorld(nextWorld.id);
    } else {
      setWorldResult(null);
      setActiveWorld(null);
    }
  }, [activeWorld]);

  const handleRetry = useCallback(() => {
    playTap();
    setWorldResult(null);
    // activeWorld stays the same, which re-mounts WorldScreen with new questions
  }, []);

  const allComplete = WORLDS.every(w => completedWorlds[w.id]);

  // ---- World Map ----
  if (!activeWorld) {
    return (
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px' }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--gold)' }}>🎯 Practice Worlds</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            8 worlds · 10 questions each · Every question is unique!
          </p>
          {totalXP > 0 && (
            <div style={{ marginTop: '8px', color: 'var(--gold)', fontWeight: 700 }}>⚡ Total XP: {totalXP}</div>
          )}
        </div>

        <div className="practice-worlds">
          {WORLDS.map((world, i) => {
            const done = completedWorlds[world.id];
            const unlocked = i === 0 || completedWorlds[WORLDS[i - 1]?.id];
            return (
              <div
                key={world.id}
                id={`world-card-${world.id}`}
                className={`world-card ${!unlocked ? 'locked' : ''} ${activeWorld === world.id ? 'active' : ''} ${done ? 'completed' : ''}`}
                onClick={() => { if (unlocked) { playTap(); setActiveWorld(world.id); setWorldResult(null); } }}
                role="button"
                tabIndex={unlocked ? 0 : -1}
                style={{ borderColor: done ? 'var(--green)' : unlocked ? `${world.color}66` : undefined }}
              >
                {!unlocked && <div className="world-lock">🔒</div>}
                <div className="world-icon">{world.icon}</div>
                <div className="world-name">{world.name}</div>
                {done && (
                  <div className="world-stars">
                    {[1, 2, 3].map(s => (
                      <span key={s} style={{ filter: s <= done.stars ? 'none' : 'grayscale(1) opacity(0.3)' }}>⭐</span>
                    ))}
                  </div>
                )}
                {!done && unlocked && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>▶ Start</div>
                )}
              </div>
            );
          })}
        </div>

        {allComplete && (
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--green-light)' }}>
              🏆 All worlds complete! You're a Data Ranger Champion!
            </div>
            <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: '1.2rem' }}>
              Total XP: {totalXP} ⚡
            </div>
            <button className="btn btn-outline" onClick={onRestart} id="restart-btn">🏠 Back to Home</button>
          </div>
        )}
      </div>
    );
  }

  // ---- World Complete screen ----
  if (worldResult) {
    const world = WORLDS.find(w => w.id === activeWorld);
    return (
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <WorldComplete
          world={world}
          score={worldResult.score}
          xp={worldResult.xp}
          hearts={worldResult.hearts}
          onContinue={handleContinue}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  // ---- Active World ----
  const world = WORLDS.find(w => w.id === activeWorld);
  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <button className="back-btn" onClick={() => { playTap(); setActiveWorld(null); setWorldResult(null); }} id="back-to-worlds-btn">
        ← Back to Worlds
      </button>
      <WorldScreen
        key={`${world.id}-${Object.keys(completedWorlds).length}`}
        world={world}
        onComplete={handleWorldComplete}
        onBack={() => { setActiveWorld(null); setWorldResult(null); }}
        playFeedback={playFeedback}
      />
    </div>
  );
}
