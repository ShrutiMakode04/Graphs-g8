import { useState, useMemo, useCallback } from 'react';

const DATA_SETS = [
  { context: 'Robot lap times (seconds)', min: 10, max: 60 },
  { context: 'Student heights (cm)', min: 140, max: 190 },
  { context: 'Reaction times (ms)', min: 150, max: 450 },
  { context: 'Plant growth (mm)', min: 5, max: 75 },
];

function generateRawData() {
  const ds = DATA_SETS[Math.floor(Math.random() * DATA_SETS.length)];
  const n = 30 + Math.floor(Math.random() * 20);
  const center = ds.min + Math.floor(Math.random() * (ds.max - ds.min) * 0.4);
  const spread = (ds.max - ds.min) * 0.15;
  const values = Array.from({ length: n }, () =>
    Math.max(ds.min, Math.min(ds.max, Math.round(center + (Math.random() - 0.5) * 2 * spread * 2)))
  ).sort((a, b) => a - b);
  return { ...ds, values, n };
}

function playClick() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 500;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.start(); osc.stop(ctx.currentTime + 0.12);
  } catch {}
}

const BIN_WIDTHS = [5, 10, 15, 20];

export default function Station4_HistogramBins({ onComplete }) {
  const [data] = useState(generateRawData);
  const [binWidth, setBinWidth] = useState(10);
  const [checked, setChecked] = useState(false);

  const { min, max, values } = data;
  const start = Math.floor(min / binWidth) * binWidth;

  const bins = useMemo(() => {
    const result = [];
    for (let lo = start; lo < max; lo += binWidth) {
      const hi = lo + binWidth;
      const count = values.filter(v => v >= lo && v < hi).length;
      result.push({ lo, hi, count, label: `${lo}–${hi}` });
    }
    return result.filter(b => b.count > 0 || (b.lo <= Math.max(...values) && b.hi > Math.min(...values)));
  }, [binWidth, values, start, max]);

  const maxCount = Math.max(...bins.map(b => b.count));
  const chartH = 140;

  const handleBinChange = (w) => {
    playClick();
    setBinWidth(w);
    setChecked(false);
  };

  const isGoodBinning = bins.length >= 4 && bins.length <= 10;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="station-instruction">
        📶 <strong>{data.n} data points</strong> for "{data.context}". Choose a good bin width to reveal the shape of the data!
      </div>

      {/* Bin width selector */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>Bin Width:</span>
        {BIN_WIDTHS.map(w => (
          <button
            key={w}
            id={`bin-width-${w}`}
            onClick={() => handleBinChange(w)}
            style={{
              padding: '8px 18px', borderRadius: 'var(--radius-full)',
              border: binWidth === w ? '2px solid var(--gold)' : '2px solid rgba(255,255,255,0.2)',
              background: binWidth === w ? 'rgba(255,193,7,0.2)' : 'rgba(255,255,255,0.05)',
              color: binWidth === w ? 'var(--gold)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)', fontWeight: 700, cursor: 'pointer', fontSize: '0.95rem',
            }}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Histogram */}
      <div className="chart-container">
        <div style={{ textAlign: 'center', fontWeight: 700, marginBottom: '12px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          HISTOGRAM — {data.context}
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: `${chartH}px` }}>
          {bins.map((b, i) => {
            const barH = maxCount > 0 ? (b.count / maxCount) * (chartH - 20) : 0;
            const hue = 200 + i * 15;
            return (
              <div key={b.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {b.count > 0 && (
                  <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginBottom: '2px' }}>{b.count}</span>
                )}
                <div style={{
                  width: '100%', height: `${barH}px`, minHeight: b.count > 0 ? '4px' : 0,
                  background: `hsl(${hue}, 70%, 55%)`,
                  borderRadius: '2px 2px 0 0', transition: 'height 0.3s ease',
                }} />
              </div>
            );
          })}
        </div>
        {/* X axis */}
        <div style={{ display: 'flex', gap: '2px', marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          {bins.map(b => (
            <div key={b.label} style={{ flex: 1, fontSize: '0.6rem', color: 'var(--text-muted)', textAlign: 'center', paddingTop: '4px' }}>
              {b.lo}
            </div>
          ))}
          <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', paddingTop: '4px', minWidth: '20px', textAlign: 'right' }}>
            {bins[bins.length - 1]?.hi}
          </div>
        </div>

        {/* Bin count indicator */}
        <div style={{ textAlign: 'center', marginTop: '8px', fontSize: '0.85rem', fontWeight: 600,
          color: isGoodBinning ? 'var(--green-light)' : 'var(--coral)' }}>
          {bins.length} bins — {isGoodBinning ? '✅ Great! Clear shape visible.' : '⚠️ Too few/many bins. Try adjusting.'}
        </div>
      </div>

      {/* Shape question */}
      {isGoodBinning && !checked && (
        <div>
          <div style={{ fontWeight: 700, marginBottom: '12px', color: 'var(--gold)' }}>
            🔍 What shape does the histogram show?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {['Bell-shaped (symmetric)', 'Skewed right', 'Skewed left', 'Bimodal (two peaks)'].map(shape => (
              <button
                key={shape}
                id={`shape-${shape.replace(/\s+/g, '-')}`}
                className="btn btn-outline btn-sm"
                onClick={() => { playClick(); setChecked(true); }}
                style={{ textAlign: 'left', minWidth: 'auto', padding: '12px', fontSize: '0.9rem' }}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>
      )}

      {checked && (
        <div className="feedback-banner correct">
          ✅ Well done! You found a good binning with {bins.length} bins and identified the shape.
          <br />
          <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            Remember: bars touch in a histogram (no gaps!), and the x-axis is a number line.
          </span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
        {checked && (
          <button className="btn btn-green" onClick={onComplete} id="hist-done-btn">
            🎉 Station Complete! →
          </button>
        )}
      </div>
    </div>
  );
}
