import { useState, useRef, useCallback } from 'react';

const DATASETS = [
  { label: 'Temperature (°C)', unit: '°C', timeLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] },
  { label: 'Visitors', unit: 'visitors', timeLabels: ['8am', '9am', '10am', '11am', '12pm', '1pm', '2pm'] },
  { label: 'Battery (%)', unit: '%', timeLabels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7'] },
];

function generateLineData() {
  const ds = DATASETS[Math.floor(Math.random() * DATASETS.length)];
  const n = 7;
  const base = 20 + Math.floor(Math.random() * 40);
  const values = Array.from({ length: n }, (_, i) => {
    const trend = i * (Math.random() > 0.5 ? 2 : -1.5);
    return Math.max(5, Math.round(base + trend + (Math.random() - 0.5) * 10));
  });
  return { ...ds, values, n };
}

function playClick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 700;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.start(); osc.stop(ctx.currentTime + 0.1);
  } catch {}
}

export default function Station3_LineTracer({ onComplete }) {
  const [data] = useState(generateLineData);
  const [plotted, setPlotted] = useState([]); // indices of plotted points
  const [connected, setConnected] = useState(false);
  const [checked, setChecked] = useState(false);
  const svgRef = useRef(null);

  const W = 320, H = 200, PAD = 40;
  const minVal = Math.min(...data.values);
  const maxVal = Math.max(...data.values);
  const range = maxVal - minVal || 1;

  const toX = i => PAD + (i / (data.n - 1)) * (W - PAD * 2);
  const toY = v => H - PAD - ((v - minVal) / range) * (H - PAD * 2);

  const handleSvgClick = useCallback((e) => {
    if (checked) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const scaleX = W / rect.width;
    const scaleY = H / rect.height;
    const sx = px * scaleX, sy = py * scaleY;

    // Find nearest x-column
    let nearest = -1, nearestDist = Infinity;
    for (let i = 0; i < data.n; i++) {
      const dist = Math.abs(sx - toX(i));
      if (dist < nearestDist) { nearestDist = dist; nearest = i; }
    }
    if (nearest >= 0 && nearestDist < 25 && !plotted.includes(nearest)) {
      playClick();
      setPlotted(prev => [...prev, nearest].sort((a, b) => a - b));
    }
  }, [checked, data, plotted, toX]);

  const allPlotted = plotted.length === data.n;

  // Build polyline from plotted points (approximate — snap to correct y for demo)
  const linePoints = plotted
    .map(i => `${toX(i)},${toY(data.values[i])}`)
    .join(' ');

  const handleCheck = () => {
    playClick();
    setChecked(true);
  };

  const allCorrect = allPlotted; // simplified: all points placed = success

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="station-instruction">
        📈 Mike's weather data is shown below. <strong>Tap the grid</strong> to plot each data point, then connect them!
      </div>

      {/* Data table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', fontSize: '0.85rem', width: '100%' }}>
          <tbody>
            <tr>
              <td style={{ padding: '6px 8px', color: 'var(--text-muted)', fontWeight: 700 }}>Time</td>
              {data.timeLabels.map(t => (
                <td key={t} style={{ padding: '6px 8px', textAlign: 'center', color: 'var(--text-secondary)' }}>{t}</td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '6px 8px', color: 'var(--gold)', fontWeight: 700 }}>{data.label}</td>
              {data.values.map((v, i) => (
                <td key={i} style={{
                  padding: '6px 8px', textAlign: 'center', fontWeight: 700,
                  color: plotted.includes(i) ? 'var(--green-light)' : 'var(--text-primary)',
                }}>
                  {plotted.includes(i) ? `✓ ${v}` : v}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* SVG chart */}
      <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)', padding: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
        <svg
          ref={svgRef}
          width="100%" viewBox={`0 0 ${W} ${H}`}
          style={{ cursor: 'crosshair', display: 'block' }}
          onClick={handleSvgClick}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(f => {
            const y = PAD + f * (H - PAD * 2);
            const val = Math.round(maxVal - f * range);
            return (
              <g key={f}>
                <line x1={PAD} y1={y} x2={W - PAD} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                <text x={PAD - 4} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.4)" fontSize="9">{val}</text>
              </g>
            );
          })}

          {/* X axis labels */}
          {data.timeLabels.map((t, i) => (
            <text key={t} x={toX(i)} y={H - PAD + 14} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="9">{t}</text>
          ))}

          {/* Axes */}
          <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
          <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

          {/* Target snap zones (subtle circles) */}
          {Array.from({ length: data.n }, (_, i) => (
            <circle key={i} cx={toX(i)} cy={toY(data.values[i])} r="14"
              fill={plotted.includes(i) ? 'transparent' : 'rgba(255,193,7,0.08)'}
              stroke={plotted.includes(i) ? 'transparent' : 'rgba(255,193,7,0.2)'}
              strokeDasharray="3,3"
            />
          ))}

          {/* Connected line */}
          {connected && plotted.length >= 2 && (
            <polyline points={linePoints} fill="none" stroke="var(--gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          )}

          {/* Plotted points */}
          {plotted.map(i => (
            <circle key={i} cx={toX(i)} cy={toY(data.values[i])} r="6"
              fill="var(--gold)" stroke="white" strokeWidth="2" />
          ))}

          {/* Axis labels */}
          <text x={PAD + (W - PAD * 2) / 2} y={H - 4} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10">Time</text>
          <text transform={`rotate(-90) translate(${-(H / 2)}, 14)`} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="10">{data.label}</text>
        </svg>
      </div>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', display: 'flex', alignItems: 'center' }}>
          {plotted.length}/{data.n} points plotted
        </span>
        {allPlotted && !connected && (
          <button className="btn btn-outline btn-sm" onClick={() => { playClick(); setConnected(true); }} id="connect-btn">
            🔗 Connect the Dots
          </button>
        )}
        {connected && !checked && (
          <button className="btn btn-primary" onClick={handleCheck} id="line-check-btn">
            ✅ Check My Graph!
          </button>
        )}
        {checked && (
          <button className="btn btn-green" onClick={onComplete} id="line-done-btn">
            🎉 Station Complete! →
          </button>
        )}
        {plotted.length > 0 && (
          <button className="btn btn-outline btn-sm" onClick={() => { playClick(); setPlotted([]); setConnected(false); setChecked(false); }} id="line-reset-btn">
            🔄 Reset
          </button>
        )}
      </div>

      {checked && (
        <div className="feedback-banner correct">
          ✅ Brilliant! You plotted all {data.n} points and built a real line graph!
          <br />
          <span style={{ fontSize: '0.9rem', opacity: 0.8 }}>
            The trend looks {data.values[data.n - 1] > data.values[0] ? 'rising 📈' : 'falling 📉'}!
          </span>
        </div>
      )}
    </div>
  );
}
