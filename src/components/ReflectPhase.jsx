import { useState, useEffect } from 'react';
import { useAudioSystem } from '../contexts/AudioContext';

const CONCEPTS = [
  { icon: '📊', name: 'Bar Chart',    emoji: '😊', hint: 'Compares categories with vertical bars starting at zero.' },
  { icon: '🥧', name: 'Pie Chart',    emoji: '😊', hint: 'Shows parts of a whole. Each slice = (freq ÷ total) × 360°.' },
  { icon: '📈', name: 'Line Graph',   emoji: '😊', hint: 'Shows change over time. Connect points when in-between values exist.' },
  { icon: '📶', name: 'Histogram',    emoji: '😊', hint: 'Groups continuous data into equal-width class intervals. Bars touch!' },
  { icon: '🔵', name: 'Scatter',      emoji: '😊', hint: 'Two variables. Shows correlation. Line of best fit for predictions.' },
  { icon: '⚠️', name: 'Misleading',  emoji: '😊', hint: 'Watch for truncated axes, 3D effects, cherry-picked data.' },
];

const EMOJIS = [
  { e: '😕', label: 'Confused',      color: '#ef5350' },
  { e: '😐', label: 'Getting there', color: '#ff9800' },
  { e: '😊', label: 'Confident',     color: '#4caf50' },
  { e: '🤩', label: 'Mastered it!',  color: '#ffc107' },
];

const BADGES = [
  { min: 0,  icon: '📊', name: 'Graph Explorer',    desc: 'You started your data journey!' },
  { min: 10, icon: '📈', name: 'Trend Tracker',     desc: 'You can spot patterns!' },
  { min: 18, icon: '🏆', name: 'Data Ranger',       desc: 'Full confidence achieved — champion!' },
];

function playClick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 700;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
  } catch {}
}

function playSuccess() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [440, 550, 660, 880].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.35);
      osc.start(ctx.currentTime + i * 0.12);
      osc.stop(ctx.currentTime + i * 0.12 + 0.35);
    });
  } catch {}
}

export default function ReflectPhase({ onRestart }) {
  const [ratings, setRatings]     = useState({});
  const [step, setStep]           = useState('rate');
  const [favouriteGraph, setFavouriteGraph] = useState('');
  const [tip, setTip]             = useState('');
  const { playNarration }         = useAudioSystem();

  // Play reflect intro when first shown
  useEffect(() => {
    playNarration('reflect_intro');
  }, []);

  const totalRated  = Object.keys(ratings).length;
  const totalScore  = Object.values(ratings).reduce((s, v) => s + v, 0);
  const maxScore    = CONCEPTS.length * 3;
  const pct         = Math.round((totalScore / maxScore) * 100);
  const badge       = [...BADGES].reverse().find(b => totalScore >= b.min) || BADGES[0];
  const allRated    = totalRated === CONCEPTS.length;

  const handleRate = (conceptName, idx) => {
    playClick();
    setRatings(r => ({ ...r, [conceptName]: idx }));
  };

  const handleNext = () => {
    playClick();
    if (step === 'rate') setStep('summary');
    else if (step === 'summary') { playSuccess(); setStep('certificate'); }
  };

  // ── STEP 1: Rate each concept ──────────────────────────────────────────────
  if (step === 'rate') {
    return (
      <div style={{ width: '100%', maxWidth: '680px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>🪞</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--gold)' }}>
            Reflect & Review
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '6px' }}>
            How confident are you with each graph type? Tap an emoji for each one.
          </p>
        </div>

        {CONCEPTS.map(c => {
          const selected = ratings[c.name];
          return (
            <div
              key={c.name}
              style={{
                background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
                border: `1px solid ${selected !== undefined ? EMOJIS[selected].color + '55' : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 'var(--radius-md)', padding: '16px 20px',
                transition: 'border-color 0.3s',
              }}
            >
              {/* Top row */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.6rem' }}>{c.icon}</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem' }}>{c.name}</span>
                </div>
                {/* Emoji buttons */}
                <div style={{ display: 'flex', gap: '8px' }}>
                  {EMOJIS.map((em, idx) => (
                    <button
                      key={em.label}
                      id={`reflect-${c.name}-${idx}`}
                      onClick={() => handleRate(c.name, idx)}
                      title={em.label}
                      style={{
                        fontSize: '1.5rem', width: '42px', height: '42px',
                        borderRadius: '50%', border: selected === idx
                          ? `2px solid ${em.color}`
                          : '2px solid rgba(255,255,255,0.12)',
                        background: selected === idx ? em.color + '25' : 'rgba(255,255,255,0.05)',
                        cursor: 'pointer', transition: 'all 0.2s',
                        transform: selected === idx ? 'scale(1.15)' : 'scale(1)',
                      }}
                    >
                      {em.e}
                    </button>
                  ))}
                </div>
              </div>

              {/* Hint (shown after rating) */}
              {selected !== undefined && (
                <div style={{
                  marginTop: '10px', fontSize: '0.82rem', color: 'var(--text-secondary)',
                  padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                  background: 'rgba(255,255,255,0.04)',
                  borderLeft: `3px solid ${EMOJIS[selected].color}`,
                  animation: 'slideUp 0.25s ease',
                }}>
                  💡 {c.hint}
                  {selected <= 1 && (
                    <span style={{ color: 'var(--coral)', fontWeight: 700, marginLeft: '8px' }}>
                      — Go back and practise this one more!
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!allRated}
            id="reflect-next-btn"
            style={{ opacity: allRated ? 1 : 0.4 }}
          >
            {allRated ? '📋 See My Summary →' : `Rate all ${CONCEPTS.length} topics first`}
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 2: Summary ────────────────────────────────────────────────────────
  if (step === 'summary') {
    const strong  = CONCEPTS.filter(c => (ratings[c.name] ?? 0) >= 2).map(c => c.name);
    const improve = CONCEPTS.filter(c => (ratings[c.name] ?? 0) <= 1).map(c => c.name);

    return (
      <div style={{ width: '100%', maxWidth: '620px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '8px' }}>📋</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--gold)' }}>
            Your Learning Summary
          </h2>
        </div>

        {/* Confidence score */}
        <div style={{
          background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)', padding: '28px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '8px' }}>{badge.icon}</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--gold)', fontWeight: 700 }}>
            {badge.name}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '6px 0 16px' }}>
            {badge.desc}
          </div>
          {/* Progress bar */}
          <div className="progress-bar-track" style={{ maxWidth: '300px', margin: '0 auto', height: '10px' }}>
            <div
              className="progress-bar-fill"
              style={{ width: `${pct}%`, transition: 'width 0.8s ease' }}
            />
          </div>
          <div style={{ marginTop: '8px', fontWeight: 700, color: 'var(--gold)' }}>
            Confidence score: {pct}%
          </div>
        </div>

        {/* Concept breakdown */}
        <div style={{
          background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)', padding: '24px',
          display: 'flex', flexDirection: 'column', gap: '10px',
        }}>
          {CONCEPTS.map(c => {
            const r = ratings[c.name] ?? 0;
            const em = EMOJIS[r];
            return (
              <div key={c.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '1.2rem' }}>{c.icon}</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: '0.95rem' }}>{c.name}</span>
                <span style={{ fontSize: '1.3rem' }}>{em.e}</span>
                <span style={{
                  fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: em.color + '25', color: em.color,
                }}>
                  {em.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Strengths & Gaps */}
        {strong.length > 0 && (
          <div style={{
            padding: '16px 20px', borderRadius: 'var(--radius-md)',
            background: 'rgba(76,175,80,0.12)', border: '1px solid rgba(76,175,80,0.25)',
          }}>
            <div style={{ fontWeight: 800, color: 'var(--green-light)', marginBottom: '6px' }}>💪 You're strong in:</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{strong.join(' · ')}</div>
          </div>
        )}
        {improve.length > 0 && (
          <div style={{
            padding: '16px 20px', borderRadius: 'var(--radius-md)',
            background: 'rgba(255,112,67,0.12)', border: '1px solid rgba(255,112,67,0.25)',
          }}>
            <div style={{ fontWeight: 800, color: 'var(--coral)', marginBottom: '6px' }}>🎯 Keep practising:</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{improve.join(' · ')}</div>
          </div>
        )}

        {/* Favourite graph pick */}
        <div style={{
          background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)', padding: '20px',
        }}>
          <div style={{ fontWeight: 700, marginBottom: '12px', color: 'var(--text-primary)' }}>
            ⭐ Which graph is your favourite?
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {CONCEPTS.map(c => (
              <button
                key={c.name}
                id={`fav-${c.name}`}
                onClick={() => { playClick(); setFavouriteGraph(c.name); }}
                style={{
                  padding: '8px 16px', borderRadius: 'var(--radius-full)',
                  border: favouriteGraph === c.name ? '2px solid var(--gold)' : '2px solid rgba(255,255,255,0.15)',
                  background: favouriteGraph === c.name ? 'rgba(255,193,7,0.2)' : 'rgba(255,255,255,0.05)',
                  color: favouriteGraph === c.name ? 'var(--gold)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.9rem',
                  transition: 'all 0.2s',
                }}
              >
                {c.icon} {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Pro tip */}
        <div style={{
          background: 'var(--bg-card)', backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-lg)', padding: '20px',
        }}>
          <div style={{ fontWeight: 700, marginBottom: '8px' }}>💬 What's one thing you'll remember?</div>
          <textarea
            id="reflect-tip"
            value={tip}
            onChange={e => setTip(e.target.value)}
            placeholder="e.g. Bar charts must start at zero..."
            rows={2}
            style={{
              width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
              background: 'rgba(255,255,255,0.07)', border: '1.5px solid rgba(255,255,255,0.15)',
              color: 'var(--text-primary)', fontFamily: 'var(--font-body)', fontSize: '0.95rem',
              resize: 'none', outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={handleNext} id="reflect-certificate-btn">
            🏆 Get My Certificate →
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 3: Certificate ────────────────────────────────────────────────────
  return (
    <div style={{ width: '100%', maxWidth: '560px' }}>
      <div style={{
        background: 'linear-gradient(135deg, rgba(255,193,7,0.12) 0%, rgba(124,92,191,0.18) 50%, rgba(33,150,243,0.12) 100%)',
        border: '2px solid rgba(255,193,7,0.45)',
        borderRadius: 'var(--radius-xl)', padding: '44px 36px',
        textAlign: 'center', display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: '16px',
        boxShadow: '0 0 60px rgba(255,193,7,0.15)',
      }}>
        {/* Sparkles */}
        <div style={{ fontSize: '2rem', letterSpacing: '8px' }}>✨🎓✨</div>

        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', color: 'var(--text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Certificate of Achievement
        </div>

        <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--gold)', fontWeight: 700, lineHeight: 1.2 }}>
          Graphs from Statistics
        </div>

        <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
          This certifies that
        </div>

        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', borderBottom: '2px solid rgba(255,193,7,0.4)', paddingBottom: '8px', minWidth: '180px' }}>
          Data Ranger 🏆
        </div>

        <div style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          has successfully completed the <strong>Grade 8 Statistics Module</strong>
        </div>

        {/* Badge */}
        <div style={{ fontSize: '4rem', margin: '4px 0' }}>{badge.icon}</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: 'var(--gold)', fontWeight: 700 }}>
          {badge.name}
        </div>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center', margin: '8px 0' }}>
          {[
            { label: 'Confidence', val: `${pct}%` },
            { label: 'Topics', val: `${CONCEPTS.length}/6` },
            { label: 'Favourite', val: favouriteGraph || 'All!' },
          ].map(s => (
            <div key={s.label} style={{
              background: 'rgba(255,255,255,0.08)', borderRadius: 'var(--radius-md)',
              padding: '10px 18px', textAlign: 'center',
            }}>
              <div style={{ fontWeight: 800, color: 'var(--gold)', fontSize: '1.1rem' }}>{s.val}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Personal note */}
        {tip && (
          <div style={{
            background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)',
            padding: '12px 16px', fontStyle: 'italic', color: 'var(--text-secondary)',
            fontSize: '0.88rem', maxWidth: '360px', textAlign: 'center',
            border: '1px solid rgba(255,255,255,0.1)',
          }}>
            🗒️ "{tip}"
          </div>
        )}

        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Grade 8 Mathematics · Graphs from Statistics · {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '8px' }}>
          <button className="btn btn-outline btn-sm" onClick={() => setStep('rate')} id="reflect-redo-btn">
            🔄 Re-rate Topics
          </button>
          <button className="btn btn-primary" onClick={onRestart} id="reflect-home-btn">
            🏠 Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
