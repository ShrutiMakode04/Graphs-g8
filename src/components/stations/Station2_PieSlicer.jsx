import { useState, useRef, useEffect, useCallback } from 'react';

const PIZZA_COLORS = ['#e91e63', '#ff9800', '#4caf50', '#2196f3', '#9c27b0', '#00bcd4'];
const TOTALS = [36, 40, 45, 60, 72, 90]; // divisors of 360
const TOPPINGS = [
  ['Cheese', 'Pepperoni', 'Mushroom', 'Olives'],
  ['Margherita', 'BBQ Chicken', 'Veggie', 'Hawaiian'],
  ['Tomato', 'Pesto', 'Garlic', 'Spicy'],
];

function generatePizzaData() {
  const total = TOTALS[Math.floor(Math.random() * TOTALS.length)];
  const names = TOPPINGS[Math.floor(Math.random() * TOPPINGS.length)];
  const n = 3 + Math.floor(Math.random() * 2);
  // generate frequencies that sum to total
  let remaining = total;
  const freqs = [];
  for (let i = 0; i < n - 1; i++) {
    const max = Math.floor(remaining / (n - i) * 1.5);
    const min = Math.ceil(remaining / (n - i) * 0.5);
    const val = min + Math.floor(Math.random() * (max - min + 1));
    freqs.push(val);
    remaining -= val;
  }
  freqs.push(remaining);
  return names.slice(0, n).map((name, i) => ({
    name,
    freq: freqs[i],
    color: PIZZA_COLORS[i],
    angle: Math.round((freqs[i] / total) * 360),
  }));
}

function playClick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 800;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(); osc.stop(ctx.currentTime + 0.1);
  } catch {}
}

function PieChart({ data }) {
  const size = 180;
  const cx = size / 2, cy = size / 2, r = 75;
  let cumAngle = -90; // start from top

  const slices = data.map(d => {
    const startAngle = (cumAngle * Math.PI) / 180;
    cumAngle += d.angle;
    const endAngle = (cumAngle * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const large = d.angle > 180 ? 1 : 0;
    const mid = ((cumAngle - d.angle / 2) * Math.PI) / 180;
    const lx = cx + (r * 0.65) * Math.cos(mid);
    const ly = cy + (r * 0.65) * Math.sin(mid);
    return { ...d, path: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`, lx, ly };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map(s => (
        <g key={s.name}>
          <path d={s.path} fill={s.color} stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <text x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="10" fontWeight="bold">
            {s.angle}°
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function Station2_PieSlicer({ onComplete }) {
  const [data] = useState(generatePizzaData);
  const [userAngles, setUserAngles] = useState(() => data.map(() => 0));
  const [checked, setChecked] = useState(false);
  const total = data.reduce((s, d) => s + d.freq, 0);
  const sumAngles = userAngles.reduce((s, v) => s + Number(v), 0);

  const handleInput = useCallback((i, val) => {
    playClick();
    setUserAngles(prev => {
      const next = [...prev];
      next[i] = val === '' ? 0 : parseInt(val) || 0;
      return next;
    });
  }, []);

  const feedback = checked ? data.map((d, i) => Math.abs(userAngles[i] - d.angle) <= 1) : [];
  const allCorrect = checked && feedback.every(Boolean) && Math.abs(sumAngles - 360) <= 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="station-instruction">
        🥧 Sarah's pizza vote data is below. Calculate each slice's angle and type it in!
        <br />
        <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>Angle = (votes ÷ {total}) × 360°</span>
      </div>

      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start' }}>
        {/* Live pie chart */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <PieChart data={data.map((d, i) => ({ ...d, angle: Number(userAngles[i]) || 0 }))} />
          <div style={{
            padding: '8px 16px', borderRadius: 'var(--radius-full)',
            background: Math.abs(sumAngles - 360) <= 1 ? 'rgba(76,175,80,0.2)' : 'rgba(255,255,255,0.08)',
            color: Math.abs(sumAngles - 360) <= 1 ? 'var(--green-light)' : 'var(--gold)',
            fontWeight: 700, fontSize: '0.9rem'
          }}>
            Total: {sumAngles}° / 360°
          </div>
        </div>

        {/* Data & inputs */}
        <div style={{ flex: 1, minWidth: '220px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ color: 'var(--gold)', fontWeight: 700 }}>
                <th style={{ padding: '8px 4px', textAlign: 'left' }}>Topping</th>
                <th style={{ padding: '8px 4px', textAlign: 'right' }}>Votes</th>
                <th style={{ padding: '8px 4px', textAlign: 'right' }}>Your Angle</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d, i) => {
                const ok = checked ? feedback[i] : null;
                return (
                  <tr key={d.name} style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <td style={{ padding: '10px 4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: d.color, display: 'inline-block', flexShrink: 0 }} />
                      {d.name}
                    </td>
                    <td style={{ padding: '10px 4px', textAlign: 'right', fontWeight: 700 }}>{d.freq}</td>
                    <td style={{ padding: '10px 4px', textAlign: 'right' }}>
                      <input
                        id={`angle-input-${i}`}
                        type="number"
                        min={0} max={360}
                        value={userAngles[i] || ''}
                        onChange={e => handleInput(i, e.target.value)}
                        style={{
                          width: '72px', padding: '6px 8px', borderRadius: '8px',
                          background: checked
                            ? ok ? 'rgba(76,175,80,0.2)' : 'rgba(239,83,80,0.2)'
                            : 'rgba(255,255,255,0.1)',
                          border: checked
                            ? ok ? '1.5px solid var(--green)' : '1.5px solid var(--red)'
                            : '1.5px solid rgba(255,255,255,0.2)',
                          color: 'var(--text-primary)', fontFamily: 'var(--font-body)',
                          fontWeight: 700, textAlign: 'right',
                        }}
                      />
                      {checked && <span style={{ marginLeft: '4px' }}>{ok ? '✅' : `❌(${d.angle}°)`}</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Hint */}
          <div style={{ marginTop: '12px', fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
            💡 Hint: Multiply votes by {(360 / total).toFixed(1)} to get degrees.
          </div>
        </div>
      </div>

      {checked && (
        <div className={`feedback-banner ${allCorrect ? 'correct' : 'wrong'}`}>
          {allCorrect
            ? '🎉 Perfect! All angles correct and they sum to 360°!'
            : `Not quite — check the angles above. Your total is ${sumAngles}°.`}
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        {!checked ? (
          <button className="btn btn-primary" onClick={() => { playClick(); setChecked(true); }} id="pie-check-btn">
            ✅ Check Angles!
          </button>
        ) : allCorrect ? (
          <button className="btn btn-green" onClick={onComplete} id="pie-done-btn">
            🎉 Station Complete! →
          </button>
        ) : (
          <button className="btn btn-outline" onClick={() => { setChecked(false); setUserAngles(data.map(() => 0)); }} id="pie-retry-btn">
            🔄 Try Again
          </button>
        )}
      </div>
    </div>
  );
}
