import { useState, useEffect } from 'react';
import { useAudioSystem } from '../contexts/AudioContext';

// ── Truncated bar chart (Y starts at 90) ─────────────────────────────────────
const BAR_DATA = [
  { label: 'Team Red',  val: 97, color: '#ef5350' },
  { label: 'Team Blue', val: 93, color: '#42a5f5' },
];
const Y_MIN = 90, Y_MAX = 100;

function TruncatedBarChart() {
  const maxH = 140;
  return (
    <div className="wonder-chart" style={{ padding: '20px 24px' }}>
      <div className="wonder-chart-title">🏆 Team Scores — Championship Final</div>
      <div style={{ fontSize: '0.7rem', color: 'var(--coral)', textAlign: 'right', marginBottom: '6px', fontWeight: 700 }}>
        ⚠️ Y-axis starts at 90 ↑
      </div>
      <div style={{ display: 'flex', gap: '48px', alignItems: 'flex-end', justifyContent: 'center', height: `${maxH + 36}px` }}>
        {BAR_DATA.map(d => {
          const h = ((d.val - Y_MIN) / (Y_MAX - Y_MIN)) * maxH;
          return (
            <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1rem', fontWeight: 800, color: d.color }}>{d.val}</span>
              <div style={{
                width: '68px', height: `${h}px`, borderRadius: '10px 10px 0 0',
                background: `linear-gradient(to top, ${d.color}cc, ${d.color})`,
                boxShadow: `0 0 20px ${d.color}55`, transition: 'height 0.6s ease',
              }} />
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{d.label}</span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '8px', fontStyle: 'italic' }}>
        Prof. Fudge's Chart #47
      </div>
    </div>
  );
}

const POLL_OPTIONS = [
  'Yes — Team Red is clearly much better!',
  'No — the difference looks bigger than it is.',
  "I'm not sure — something seems off.",
  'The graph is perfectly fine.',
];
const CORRECT_POLL = 1;

// ── Page 1 ── "Why Graphs?" ───────────────────────────────────────────────────
function Page1({ onNext }) {
  const { playNarration } = useAudioSystem();
  useEffect(() => { playNarration('wonder_1'); }, []);

  const STATS = [
    { icon: '📊', title: '5 Graph Types', body: 'Bar · Pie · Line · Histogram · Scatter — you\'ll master them all!' },
    { icon: '⚡', title: '60,000× Faster', body: 'Our brains process visuals 60,000 times faster than plain numbers.' },
    { icon: '🕵️', title: 'Spot the Tricks', body: 'Some graphs are designed to deceive. You\'ll learn to catch every one.' },
    { icon: '🚀', title: 'Predict the Future', body: 'Lines of best fit let you predict values you\'ve never even measured.' },
  ];

  return (
    <div className="wonder-card" style={{ maxWidth: '700px' }}>
      <div className="wonder-header">
        <div className="wonder-emoji">💡</div>
        <div className="wonder-title">Why Do Graphs Exist?</div>
        <p style={{ color: 'var(--text-secondary)', marginTop: '10px', fontSize: '1.13rem', lineHeight: 1.8 }}>
          Imagine someone hands you <strong style={{ color: 'var(--gold)' }}>200 numbers</strong> and says
          "make sense of this." You'd be lost! But draw the right graph and the story jumps out instantly.
          By the end of this module, <strong>John, Mike, and Sarah</strong> will show you exactly how.
        </p>
      </div>

      <div className="wonder-body">
        {/* 4 stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '24px' }}>
          {STATS.map(s => (
            <div key={s.title} style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 'var(--radius-md)', padding: '16px 14px',
            }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '8px' }}>{s.icon}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--gold)', marginBottom: '4px' }}>{s.title}</div>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.58 }}>{s.body}</div>
            </div>
          ))}
        </div>

        {/* Characters intro strip */}
        <div style={{
          display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap',
          padding: '14px 16px', background: 'rgba(255,193,7,0.08)',
          border: '1px solid rgba(255,193,7,0.2)', borderRadius: 'var(--radius-md)',
          marginBottom: '24px',
        }}>
          {[['👦', 'John', 'Australia'], ['👧', 'Sarah', 'Canada'], ['👦', 'Mike', 'UK']].map(([e, n, f]) => (
            <div key={n} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.8rem' }}>{e}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--gold)' }}>{n}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{f}</div>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '260px', fontStyle: 'italic' }}>
            "Follow us through Chartopia — we'll make every graph make sense!"
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={onNext} id="wonder-page2-btn">
            🔍 See the Mystery Graph →
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Page 2 ── Mystery graph + poll ───────────────────────────────────────────
function Page2({ onNext }) {
  const { playNarration, playFeedback } = useAudioSystem();
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => { playNarration('wonder_2'); }, []);

  const handlePick = (i) => {
    if (revealed) return;
    setSelected(i);
    setRevealed(true);
    const isCorrect = i === CORRECT_POLL;
    setTimeout(() => playFeedback(isCorrect ? 'correct' : 'incorrect'), 300);
  };

  return (
    <div className="wonder-card" style={{ maxWidth: '680px' }}>
      <div className="wonder-header">
        <div className="wonder-emoji">🔍</div>
        <div className="wonder-title">The Mystery Graph</div>
        <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '1.1rem', lineHeight: 1.7 }}>
          John found this graph on the school notice board.{' '}
          <strong style={{ color: 'var(--gold)' }}>Something feels… off.</strong>
        </p>
      </div>

      <div className="wonder-body">
        <div className="wonder-question" style={{ fontSize: '1.15rem', lineHeight: 1.65 }}>
          This graph says Team Red is{' '}
          <strong style={{ color: 'var(--gold)' }}>twice as dominant</strong> as Team Blue.<br />
          Do you agree?
        </div>

        <TruncatedBarChart />

        <div className="wonder-poll">
          {POLL_OPTIONS.map((opt, i) => (
            <button
              key={i}
              id={`poll-option-${i}`}
              className={`poll-option ${selected === i ? 'selected' : ''}`}
              onClick={() => handlePick(i)}
              style={revealed && i === CORRECT_POLL
                ? { borderColor: 'var(--green)', background: 'rgba(76,175,80,0.15)', color: 'var(--green-light)' }
                : {}
              }
            >
              {opt}
            </button>
          ))}
        </div>

        {revealed && (
          <div className="poll-reveal" style={{ animation: 'slideUp 0.3s ease' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🎉</div>
            <strong>The Y-axis starts at 90, not zero!</strong><br />
            <span style={{ fontSize: '0.9rem', marginTop: '6px', display: 'block', lineHeight: 1.7 }}>
              Team Red scored 97, Team Blue scored 93. The real difference is only{' '}
              <strong style={{ color: 'var(--gold)' }}>4 points</strong> — but on this chart it looks massive.
              This is called a <strong>truncated axis</strong> — a sneaky trick used to mislead.
              By the end of this lesson, you'll spot it every time!
            </span>
          </div>
        )}

        {revealed && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
            <button className="btn btn-primary btn-lg" onClick={onNext} id="wonder-next-btn">
              📖 Start the Story →
            </button>
          </div>
        )}

        {!revealed && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            👆 Tap your answer above to reveal the truth!
          </p>
        )}
      </div>
    </div>
  );
}

// ── Main WonderPhase ─────────────────────────────────────────────────────────
export default function WonderPhase({ onNext }) {
  const [page, setPage] = useState(1);
  const { stopNarration } = useAudioSystem();

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
      {/* Page dots */}
      <div style={{ display: 'flex', gap: '10px' }}>
        {[1, 2].map(p => (
          <div key={p} style={{
            width: '10px', height: '10px', borderRadius: '50%',
            background: page === p ? 'var(--gold)' : 'rgba(255,255,255,0.2)',
            transition: 'background 0.3s',
          }} />
        ))}
      </div>

      {page === 1 && (
        <Page1 onNext={() => { stopNarration(); setPage(2); }} />
      )}
      {page === 2 && (
        <Page2 onNext={onNext} />
      )}
    </div>
  );
}
