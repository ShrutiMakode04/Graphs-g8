import { useState, useRef, useCallback } from 'react';

// ── Richer dataset contexts ────────────────────────────────────────────────────
const CONTEXTS = [
  { x: 'Study Hours', y: 'Test Score (%)', type: 'positive',
    story: 'Sarah tracked how much students studied vs their test scores.' },
  { x: 'Fuel Burn (s)', y: 'Altitude (m)', type: 'positive',
    story: 'Mike recorded rocket fuel burn time vs altitude reached.' },
  { x: 'Temperature (°C)', y: 'Ice Cream Sales (£)', type: 'positive',
    story: 'John logged daily temperature vs ice cream shop earnings.' },
  { x: 'Age of Car (yrs)', y: 'Resale Price (£00)', type: 'negative',
    story: 'Sarah collected data on car age vs its resale value.' },
  { x: 'Screen Time (hrs)', y: 'Sleep Quality (%)', type: 'negative',
    story: 'Mike studied if more screen time means worse sleep quality.' },
];

// ── Correlation options ───────────────────────────────────────────────────────
const CORR_OPTIONS = [
  { label: '↗ Positive',   value: 'positive',  desc: 'As X rises, Y rises',  color: '#4caf50' },
  { label: '↘ Negative',   value: 'negative',  desc: 'As X rises, Y falls',  color: '#ef5350' },
  { label: '→ None',       value: 'none',      desc: 'No pattern visible',   color: '#9e9e9e' },
];

// ── Strength options ──────────────────────────────────────────────────────────
const STRENGTH_OPTIONS = [
  { label: '💪 Strong',  value: 'strong'  },
  { label: '🤏 Moderate',value: 'moderate'},
  { label: '🫥 Weak',    value: 'weak'    },
];

function generateScatterData() {
  const ctx   = CONTEXTS[Math.floor(Math.random() * CONTEXTS.length)];
  const n     = 9 + Math.floor(Math.random() * 5);   // 9–13 points
  const slope = ctx.type === 'positive' ? 1 : -1;
  const noise = 2.8;   // moderate scatter → "strong" is correct
  const points = Array.from({ length: n }, (_, i) => {
    const x = 1 + i * (9 / n) + Math.random() * 1.2;
    const y = slope * (x * 3.5 + 2) + (Math.random() - 0.5) * noise * 2 + 12;
    return { x: Math.round(x * 10) / 10, y: Math.max(1, Math.round(y * 10) / 10) };
  });
  // Shuffle so user can't predict order
  for (let i = points.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [points[i], points[j]] = [points[j], points[i]];
  }
  return { ...ctx, points, n };
}

function playClick() {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 680;
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
    osc.start(); osc.stop(ctx.currentTime + 0.09);
  } catch {}
}

// ── Step indicator ─────────────────────────────────────────────────────────────
function StepDots({ step }) {
  const steps = ['Plot', 'Best Fit', 'Classify', 'Predict'];
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', marginBottom: '6px' }}>
      {steps.map((s, i) => (
        <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <div style={{
            width: '24px', height: '24px', borderRadius: '50%', fontSize: '0.65rem',
            fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: step > i ? 'var(--green)' : step === i ? 'var(--gold)' : 'rgba(255,255,255,0.1)',
            color: step >= i ? '#000' : 'var(--text-muted)',
            transition: 'all 0.3s',
          }}>
            {step > i ? '✓' : i + 1}
          </div>
          <span style={{ fontSize: '0.68rem', color: step === i ? 'var(--gold)' : step > i ? 'var(--green-light)' : 'var(--text-muted)', fontWeight: step === i ? 800 : 500 }}>{s}</span>
          {i < steps.length - 1 && <div style={{ width: '20px', height: '1px', background: step > i ? 'var(--green)' : 'rgba(255,255,255,0.15)' }} />}
        </div>
      ))}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────
export default function Station5_ScatterLab({ onComplete }) {
  const [data]         = useState(generateScatterData);
  const [plotted, setPlotted]     = useState([]);
  const [lineDrawn, setLineDrawn] = useState(false);
  const [corrChoice, setCorrChoice] = useState(null);   // 'positive'|'negative'|'none'
  const [strengthChoice, setStrengthChoice] = useState(null);
  const [predictX, setPredictX]   = useState('');
  const [predictResult, setPredictResult] = useState(null);
  const [finalChecked, setFinalChecked] = useState(false);
  const svgRef = useRef(null);

  const W = 320, H = 250, PAD = 44;

  // Data bounds
  const allX = data.points.map(p => p.x);
  const allY = data.points.map(p => p.y);
  const xMin = Math.min(...allX) - 0.8, xMax = Math.max(...allX) + 0.8;
  const yMin = Math.min(...allY) - 2,   yMax = Math.max(...allY) + 2;

  const toSvgX = x => PAD + ((x - xMin) / (xMax - xMin)) * (W - PAD * 2);
  const toSvgY = y => H - PAD - ((y - yMin) / (yMax - yMin)) * (H - PAD * 2);

  // Least-squares best fit
  const meanX    = allX.reduce((s, x) => s + x, 0) / allX.length;
  const meanY    = allY.reduce((s, y) => s + y, 0) / allY.length;
  const slopeVal = allX.reduce((s, x, i) => s + (x - meanX) * (allY[i] - meanY), 0) /
                   (allX.reduce((s, x) => s + (x - meanX) ** 2, 0) || 1);
  const intercept = meanY - slopeVal * meanX;
  const fitY  = x => slopeVal * x + intercept;

  // Steps: 0=plot, 1=best-fit, 2=classify, 3=predict
  const allPlotted = plotted.length === data.n;
  const step = !allPlotted ? 0 : !lineDrawn ? 1 : !corrChoice ? 2 : 3;

  // Click on SVG to plot nearest point
  const handleSvgClick = useCallback((e) => {
    if (lineDrawn) return;
    const rect   = svgRef.current.getBoundingClientRect();
    const scaleX = W / rect.width, scaleY = H / rect.height;
    const sx = (e.clientX - rect.left) * scaleX;
    const sy = (e.clientY - rect.top)  * scaleY;

    let nearest = -1, nearestDist = Infinity;
    data.points.forEach((p, i) => {
      if (plotted.includes(i)) return;
      const dist = Math.hypot(sx - toSvgX(p.x), sy - toSvgY(p.y));
      if (dist < nearestDist) { nearestDist = dist; nearest = i; }
    });
    if (nearest >= 0 && nearestDist < 28) {
      playClick();
      setPlotted(prev => [...prev, nearest]);
    }
  }, [lineDrawn, data, plotted, toSvgX, toSvgY]);

  // Predict
  const handlePredict = () => {
    const xVal = parseFloat(predictX);
    if (isNaN(xVal)) return;
    const yVal = fitY(xVal);
    setPredictResult(Math.round(yVal * 10) / 10);
    playClick();
  };

  const isCorrectCorr     = corrChoice === data.type;
  const isCorrectStrength = strengthChoice === 'strong'; // noise=2.8 → strong

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Story banner */}
      <div style={{
        background: 'rgba(124,92,191,0.12)', border: '1px solid rgba(124,92,191,0.3)',
        borderRadius: 'var(--radius-md)', padding: '10px 14px',
        fontSize: '0.88rem', color: 'var(--text-secondary)', fontStyle: 'italic',
      }}>
        📖 {data.story}
      </div>

      {/* Step dots */}
      <StepDots step={step} />

      {/* Instruction */}
      <div className="station-instruction">
        {step === 0 && <>🔵 Tap near each dot on the chart to plot it! <span style={{ color: 'var(--gold)', fontWeight: 800 }}>{plotted.length}/{data.n} plotted</span></>}
        {step === 1 && <>✅ All plotted! Now draw the <strong>Line of Best Fit</strong>.</>}
        {step === 2 && <>📏 Line drawn! What type of <strong>correlation</strong> does this show?</>}
        {step === 3 && <>🎯 Last step: <strong>Classify strength</strong> and use the line to <strong>predict</strong>!</>}
      </div>

      {/* Data table — compact horizontal scroll */}
      <div style={{ overflowX: 'auto', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', padding: '8px' }}>
        <table style={{ borderCollapse: 'collapse', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
          <tbody>
            <tr>
              <td style={{ padding: '4px 8px', fontWeight: 700, color: 'var(--gold)' }}>{data.x}</td>
              {data.points.map((p, i) => (
                <td key={i} style={{ padding: '4px 6px', textAlign: 'center', color: plotted.includes(i) ? 'var(--green-light)' : 'var(--text-muted)', fontWeight: plotted.includes(i) ? 700 : 400 }}>
                  {p.x}
                </td>
              ))}
            </tr>
            <tr>
              <td style={{ padding: '4px 8px', fontWeight: 700, color: 'var(--purple-light)' }}>{data.y}</td>
              {data.points.map((p, i) => (
                <td key={i} style={{ padding: '4px 6px', textAlign: 'center', color: plotted.includes(i) ? 'var(--green-light)' : 'var(--text-secondary)' }}>
                  {plotted.includes(i) ? <span style={{ fontSize: '0.85rem' }}>✓</span> : p.y}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* SVG scatter plot */}
      <div style={{
        background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)',
        padding: '10px', border: '1px solid rgba(255,255,255,0.08)',
        position: 'relative',
      }}>
        <svg
          ref={svgRef}
          width="100%" viewBox={`0 0 ${W} ${H}`}
          style={{ cursor: lineDrawn ? 'default' : 'crosshair', display: 'block' }}
          onClick={handleSvgClick}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(f => (
            <g key={f}>
              <line x1={PAD} y1={PAD + f * (H - PAD * 2)} x2={W - PAD} y2={PAD + f * (H - PAD * 2)}
                stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <line x1={PAD + f * (W - PAD * 2)} y1={PAD} x2={PAD + f * (W - PAD * 2)} y2={H - PAD}
                stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
            </g>
          ))}

          {/* Axes */}
          <line x1={PAD} y1={PAD} x2={PAD} y2={H - PAD} stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
          <line x1={PAD} y1={H - PAD} x2={W - PAD} y2={H - PAD} stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />

          {/* Axis tick labels */}
          {[0, 0.5, 1].map(f => {
            const xVal = xMin + f * (xMax - xMin);
            const yVal = yMin + (1 - f) * (yMax - yMin);
            return (
              <g key={f}>
                <text x={toSvgX(xVal)} y={H - PAD + 12} textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="8">
                  {Math.round(xVal * 10) / 10}
                </text>
                <text x={PAD - 6} y={toSvgY(yVal) + 3} textAnchor="end" fill="rgba(255,255,255,0.4)" fontSize="8">
                  {Math.round(yVal * 10) / 10}
                </text>
              </g>
            );
          })}

          {/* Snap zones for unplotted */}
          {!lineDrawn && data.points.map((p, i) =>
            !plotted.includes(i) ? (
              <circle key={i} cx={toSvgX(p.x)} cy={toSvgY(p.y)} r="14"
                fill="rgba(255,193,7,0.07)" stroke="rgba(255,193,7,0.22)" strokeDasharray="3,3" />
            ) : null
          )}

          {/* Residual lines (dashed from point to fit line) */}
          {lineDrawn && plotted.map(i => {
            const p = data.points[i];
            return (
              <line key={i}
                x1={toSvgX(p.x)} y1={toSvgY(p.y)}
                x2={toSvgX(p.x)} y2={toSvgY(fitY(p.x))}
                stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,2" />
            );
          })}

          {/* Line of best fit */}
          {lineDrawn && (
            <>
              <line
                x1={toSvgX(xMin)} y1={toSvgY(fitY(xMin))}
                x2={toSvgX(xMax)} y2={toSvgY(fitY(xMax))}
                stroke="var(--gold)" strokeWidth="2.5" strokeDasharray="7,3" opacity="0.9"
              />
              {/* Mean point crosshair */}
              <circle cx={toSvgX(meanX)} cy={toSvgY(meanY)} r="5" fill="none" stroke="white" strokeWidth="2" opacity="0.7" />
              <line x1={toSvgX(meanX)-7} y1={toSvgY(meanY)} x2={toSvgX(meanX)+7} y2={toSvgY(meanY)} stroke="white" strokeWidth="1.5" opacity="0.7" />
              <line x1={toSvgX(meanX)} y1={toSvgY(meanY)-7} x2={toSvgX(meanX)} y2={toSvgY(meanY)+7} stroke="white" strokeWidth="1.5" opacity="0.7" />
            </>
          )}

          {/* Prediction marker */}
          {predictResult !== null && !isNaN(parseFloat(predictX)) && (
            <g>
              <line
                x1={toSvgX(parseFloat(predictX))} y1={H - PAD}
                x2={toSvgX(parseFloat(predictX))} y2={toSvgY(predictResult)}
                stroke="var(--purple-light)" strokeWidth="1.5" strokeDasharray="4,2" />
              <line
                x1={PAD} y1={toSvgY(predictResult)}
                x2={toSvgX(parseFloat(predictX))} y2={toSvgY(predictResult)}
                stroke="var(--purple-light)" strokeWidth="1.5" strokeDasharray="4,2" />
              <circle cx={toSvgX(parseFloat(predictX))} cy={toSvgY(predictResult)} r="7"
                fill="var(--purple-light)" stroke="white" strokeWidth="2" />
            </g>
          )}

          {/* Plotted points */}
          {plotted.map(i => (
            <g key={i}>
              <circle cx={toSvgX(data.points[i].x)} cy={toSvgY(data.points[i].y)} r="7"
                fill="var(--gold)" stroke="white" strokeWidth="2" />
            </g>
          ))}

          {/* Axis labels */}
          <text x={PAD + (W - PAD * 2) / 2} y={H - 4} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9">{data.x}</text>
          <text transform={`rotate(-90) translate(${-(H / 2)}, 13)`} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9">{data.y}</text>
        </svg>
      </div>

      {/* Step 1: Draw line of best fit */}
      {allPlotted && !lineDrawn && (
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => { playClick(); setLineDrawn(true); }} id="bestfit-btn">
            📏 Draw Line of Best Fit
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => { playClick(); setPlotted([]); }} id="scatter-reset-btn">
            🔄 Reset Points
          </button>
        </div>
      )}

      {/* Step 2: Classify correlation */}
      {lineDrawn && !corrChoice && (
        <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
          <div style={{ fontWeight: 700, marginBottom: '12px', color: 'var(--gold)', fontSize: '0.95rem' }}>
            What type of correlation does this scatter graph show?
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {CORR_OPTIONS.map(opt => (
              <button
                key={opt.value}
                id={`corr-${opt.value}`}
                className="btn btn-outline btn-sm"
                style={{ borderColor: opt.color + '66', flex: 1 }}
                onClick={() => { playClick(); setCorrChoice(opt.value); }}
              >
                <span style={{ display: 'block', fontWeight: 800 }}>{opt.label}</span>
                <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Correlation result + Strength + Predict */}
      {corrChoice && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

          {/* Correlation feedback */}
          <div className={`feedback-banner ${isCorrectCorr ? 'correct' : 'wrong'}`} style={{ animation: 'slideUp 0.3s ease' }}>
            {isCorrectCorr
              ? `✅ Correct! This is ${data.type} correlation — as ${data.x} increases, ${data.y} ${data.type === 'positive' ? 'increases' : 'decreases'} too.`
              : `❌ Not quite! The correct answer is ${data.type} correlation. ${data.type === 'positive' ? `As ${data.x} rises, ${data.y} rises too!` : `As ${data.x} rises, ${data.y} falls!`}`}
          </div>

          {/* Correlation ≠ causation callout */}
          <div style={{
            background: 'rgba(255,152,0,0.12)', border: '1px solid rgba(255,152,0,0.3)',
            borderRadius: 'var(--radius-md)', padding: '10px 14px',
            fontSize: '0.85rem', color: 'var(--text-secondary)',
          }}>
            ⚠️ <strong style={{ color: '#ff9800' }}>Remember Mike's rule:</strong> Correlation does <em>not</em> mean causation! Just because two things move together doesn't mean one causes the other.
          </div>

          {/* Strength classification */}
          {!strengthChoice && (
            <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-md)', padding: '14px' }}>
              <div style={{ fontWeight: 700, marginBottom: '10px', fontSize: '0.9rem' }}>
                How <strong>strong</strong> is this correlation?
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {STRENGTH_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    id={`strength-${opt.value}`}
                    className="btn btn-outline btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => { playClick(); setStrengthChoice(opt.value); }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Strength result */}
          {strengthChoice && (
            <div className={`feedback-banner ${isCorrectStrength ? 'correct' : 'wrong'}`} style={{ animation: 'slideUp 0.3s ease' }}>
              {isCorrectStrength
                ? '✅ Strong correlation! The points cluster closely around the line of best fit.'
                : `❌ This is a strong correlation — the points follow the trend closely. Look at how close they are to the dashed line!`}
            </div>
          )}

          {/* Prediction tool */}
          {strengthChoice && (
            <div style={{ background: 'rgba(124,92,191,0.12)', border: '1px solid rgba(124,92,191,0.3)', borderRadius: 'var(--radius-md)', padding: '16px' }}>
              <div style={{ fontWeight: 700, marginBottom: '10px', color: 'var(--purple-light)', fontSize: '0.9rem' }}>
                🔮 Use the Line of Best Fit to Predict!
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
                The equation is: <strong style={{ color: 'var(--gold)', fontFamily: 'monospace' }}>
                  {data.y} ≈ {slopeVal.toFixed(2)} × {data.x} {intercept >= 0 ? '+' : ''} {intercept.toFixed(2)}
                </strong>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>If {data.x} =</div>
                <input
                  id="predict-input"
                  type="number"
                  step="0.1"
                  value={predictX}
                  onChange={e => { setPredictX(e.target.value); setPredictResult(null); }}
                  placeholder="enter value…"
                  style={{
                    width: '110px', padding: '7px 10px', borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid rgba(255,255,255,0.2)',
                    background: 'rgba(255,255,255,0.08)', color: 'var(--text-primary)',
                    fontFamily: 'var(--font-body)', fontSize: '0.9rem', outline: 'none',
                  }}
                />
                <button className="btn btn-outline btn-sm" onClick={handlePredict} id="predict-btn">
                  Predict →
                </button>
              </div>
              {predictResult !== null && (
                <div style={{
                  marginTop: '12px', padding: '10px 14px',
                  background: 'rgba(124,92,191,0.18)', borderRadius: 'var(--radius-sm)',
                  fontWeight: 700, color: 'var(--purple-light)', animation: 'slideUp 0.3s ease',
                  fontSize: '0.92rem',
                }}>
                  🎯 Predicted {data.y}: <span style={{ color: 'var(--gold)', fontSize: '1.05rem' }}>{predictResult}</span>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 400, marginTop: '4px' }}>
                    (Look for the purple marker on the graph!)
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Complete button */}
          {strengthChoice && !finalChecked && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '4px' }}>
              <button className="btn btn-green" onClick={() => { playClick(); setFinalChecked(true); onComplete(); }} id="scatter-complete-btn">
                🎉 Station Complete! →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
