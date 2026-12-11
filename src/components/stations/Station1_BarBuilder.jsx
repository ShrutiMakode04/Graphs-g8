import { useState, useCallback } from 'react';

// Random data generator
function generateBarData() {
  const categories = [
    ['Cricket', 'Football', 'Swimming', 'Tennis', 'Basketball'],
    ['Mango', 'Apple', 'Banana', 'Orange', 'Grapes'],
    ['Red', 'Blue', 'Green', 'Yellow', 'Purple'],
    ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi'],
  ];
  const COLORS = ['#3f51b5', '#e91e63', '#4caf50', '#ff9800', '#9c27b0'];
  const set = categories[Math.floor(Math.random() * categories.length)];
  const n = 4 + Math.floor(Math.random() * 2); // 4-5 bars
  return set.slice(0, n).map((label, i) => ({
    label,
    value: 5 + Math.floor(Math.random() * 30),
    color: COLORS[i],
    userValue: 0,
  }));
}

function playClick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 600;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
  } catch {}
}

export default function Station1_BarBuilder({ onComplete }) {
  const [data] = useState(generateBarData);
  const [userValues, setUserValues] = useState(() => data.map(() => 0));
  const [checked, setChecked] = useState(false);
  const [feedback, setFeedback] = useState([]);

  const maxVal = Math.max(...data.map(d => d.value));
  const chartH = 180;

  const handleSlider = useCallback((i, val) => {
    playClick();
    setUserValues(prev => {
      const next = [...prev];
      next[i] = parseInt(val);
      return next;
    });
  }, []);

  const handleCheck = () => {
    playClick();
    const fb = data.map((d, i) => {
      const diff = Math.abs(userValues[i] - d.value);
      return diff === 0 ? 'exact' : diff <= 2 ? 'close' : 'wrong';
    });
    setFeedback(fb);
    setChecked(true);
  };

  const allCorrect = feedback.length > 0 && feedback.every(f => f === 'exact' || f === 'close');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="station-instruction">
        📊 Use the sliders to set each bar to the correct height. Then tap <strong>Check!</strong>
      </div>

      {/* Data table */}
      <div style={{
        background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)', padding: '16px',
        border: '1px solid rgba(255,255,255,0.08)'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
          <thead>
            <tr style={{ color: 'var(--gold)', fontWeight: 700 }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Category</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Frequency</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Your Bar</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={d.label} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <td style={{ padding: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: 12, height: 12, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                  {d.label}
                </td>
                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: 'var(--gold)' }}>{d.value}</td>
                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 700, color: userValues[i] === d.value ? 'var(--green-light)' : 'var(--text-primary)' }}>
                  {userValues[i]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Visual bar chart with sliders */}
      <div className="chart-container">
        <div style={{ textAlign: 'center', fontWeight: 700, marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          SURVEY RESULTS — Build the chart!
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: `${chartH}px`, justifyContent: 'center', paddingBottom: '8px' }}>
          {data.map((d, i) => {
            const targetH = (d.value / (maxVal + 5)) * chartH;
            const userH = (userValues[i] / (maxVal + 5)) * chartH;
            const status = feedback[i];
            const barColor = !checked ? d.color
              : status === 'exact' ? 'var(--green)'
              : status === 'close' ? 'var(--gold)'
              : 'var(--red)';
            return (
              <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flex: 1 }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: barColor }}>{userValues[i]}</div>
                <div style={{ width: '100%', maxWidth: '52px', position: 'relative', height: `${chartH - 20}px`, display: 'flex', alignItems: 'flex-end' }}>
                  {/* Target line (visible after check) */}
                  {checked && (
                    <div style={{
                      position: 'absolute', bottom: `${targetH}px`, left: 0, right: 0,
                      height: '2px', background: 'rgba(255,255,255,0.5)', borderRadius: '2px',
                      zIndex: 2
                    }} />
                  )}
                  {/* User bar */}
                  <div
                    className="draggable-bar"
                    style={{
                      width: '100%', height: `${Math.max(userH, 4)}px`,
                      background: barColor, borderRadius: '4px 4px 0 0',
                      transition: 'height 0.1s, background 0.3s',
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '60px' }}>{d.label}</div>
              </div>
            );
          })}
        </div>

        {/* Sliders */}
        <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
          {data.map((d, i) => (
            <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <input
                type="range"
                id={`bar-slider-${i}`}
                min={0}
                max={maxVal + 5}
                step={1}
                value={userValues[i]}
                onChange={e => handleSlider(i, e.target.value)}
                style={{ width: '100%', accentColor: d.color, writingMode: 'vertical-lr', direction: 'rtl', height: '80px' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Feedback */}
      {checked && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {data.map((d, i) => {
            const status = feedback[i];
            return (
              <div key={d.label} style={{
                padding: '10px 16px', borderRadius: 'var(--radius-md)',
                background: status === 'exact' ? 'rgba(76,175,80,0.15)' : status === 'close' ? 'rgba(255,193,7,0.15)' : 'rgba(239,83,80,0.15)',
                border: `1px solid ${status === 'exact' ? 'rgba(76,175,80,0.3)' : status === 'close' ? 'rgba(255,193,7,0.3)' : 'rgba(239,83,80,0.3)'}`,
                color: status === 'exact' ? 'var(--green-light)' : status === 'close' ? 'var(--gold)' : 'var(--red-light)',
                fontWeight: 600, fontSize: '0.9rem'
              }}>
                {status === 'exact' ? `✅ ${d.label}: Perfect! (${d.value})` :
                 status === 'close' ? `🟡 ${d.label}: Close! (your: ${userValues[i]}, correct: ${d.value})` :
                 `❌ ${d.label}: Off by ${Math.abs(userValues[i] - d.value)} (correct: ${d.value})`}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {!checked ? (
          <button className="btn btn-primary" onClick={handleCheck} id="bar-check-btn">
            ✅ Check My Chart!
          </button>
        ) : allCorrect ? (
          <button className="btn btn-green" onClick={onComplete} id="bar-done-btn">
            🎉 Station Complete! →
          </button>
        ) : (
          <button className="btn btn-outline" onClick={() => { setChecked(false); setFeedback([]); setUserValues(data.map(() => 0)); }} id="bar-retry-btn">
            🔄 Try Again
          </button>
        )}
      </div>
    </div>
  );
}
