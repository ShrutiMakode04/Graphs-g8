import { useState, useEffect } from 'react';
import { useAudioSystem } from '../contexts/AudioContext';

const SLIDES = [
  {
    chapter: 'CHAPTER 1 · BAR CHARTS',
    title: "John's Suspicious Graph",
    image: '/images/story_bar_chart.png',
    character: { emoji: '👦', name: 'John', from: 'Australia' },
    quote: '"The axis starts at 90 — not zero! That\'s a sneaky trick!"',
    text: (
      <>
        John spotted a <strong>bar chart</strong> on the school notice board making
        Team Red look twice as dominant as Team Blue. But the Y-axis started at 90!
        The real difference was only 4 points.{' '}
        <strong>Bar charts must always start at zero</strong> — with equal-width bars,
        equal gaps, and labelled axes.
      </>
    ),
    audio: 'story_1',
    concept: { title: '📊 Bar Chart Rule', text: 'Y-axis starts at 0. Equal-width bars compare categories. Label both axes and the title.' },
  },
  {
    chapter: 'CHAPTER 2 · PIE CHARTS',
    title: "Sarah's Pizza Vote",
    image: '/images/story_pie_chart.png',
    character: { emoji: '👧', name: 'Sarah', from: 'Canada' },
    quote: '"Every vote gets its fair slice — (freq ÷ total) × 360°!"',
    text: (
      <>
        Sarah organised a school lunch vote with 60 students. 20 chose pizza,
        15 burgers, 15 pasta, 10 salad. She needed a <strong>pie chart</strong>.
        Each slice angle = <strong>(frequency ÷ total) × 360°</strong>.
        Pizza: (20÷60)×360 = <strong>120°</strong>. All slices must add up to 360°.
      </>
    ),
    audio: 'story_2',
    concept: { title: '🥧 Pie Chart Rule', text: 'Angle = (freq ÷ total) × 360°. All angles sum to 360°. Shows parts of a whole.' },
  },
  {
    chapter: 'CHAPTER 3 · LINE GRAPHS',
    title: "Mike's Weather Station",
    image: '/images/story_line_graph.png',
    character: { emoji: '👦', name: 'Mike', from: 'United Kingdom' },
    quote: '"The graph tells me what happened even at 2:30 AM!"',
    text: (
      <>
        Mike logged temperature every hour for 7 days. His <strong>line graph</strong> —
        time on the x-axis, temperature on the y-axis — showed a heatwave on Tuesday
        and a storm on Friday at a glance. He could also <strong>interpolate</strong>:
        read values between plotted points.
      </>
    ),
    audio: 'story_3',
    concept: { title: '📈 Line Graph Rule', text: 'Time on x-axis. Connect points only when in-between values are meaningful. Describe trends.' },
  },
  {
    chapter: 'CHAPTER 4 · HISTOGRAMS',
    title: 'The Robot Race',
    image: '/images/story_histogram.png',
    character: { emoji: '🤖', name: 'John & Sarah', from: 'Chartopia' },
    quote: '"Numbers in bins start to talk!"',
    text: (
      <>
        40 robot lap times — all different. John grouped them into{' '}
        <strong>class intervals</strong>: 10–20s, 20–30s, 30–40s…
        Sarah drew the <strong>histogram</strong> — bars touch (no gaps!),
        x-axis is a number line. The pattern was instantly clear:
        most robots finished in <strong>25–35 seconds</strong>.
      </>
    ),
    audio: 'story_4',
    concept: { title: '📶 Histogram Rule', text: 'Bars touch — continuous data. Equal-width class intervals. X-axis is a number line, no gaps.' },
  },
  {
    chapter: 'CHAPTER 5 · SCATTER GRAPHS',
    title: 'The Scatter Lab Secret',
    image: '/images/story_scatter.png',
    character: { emoji: '👧', name: 'Mike & Sarah', from: 'Rocket Camp' },
    quote: '"Correlation is NOT causation — remember that!"',
    text: (
      <>
        Plotting fuel time vs altitude, the dots drifted upward —{' '}
        <strong>positive correlation</strong>. Sarah drew a{' '}
        <strong>line of best fit</strong> through the middle to predict new values.
        But Mike warned: "Correlation doesn't mean one thing <em>causes</em> the other!"
      </>
    ),
    audio: 'story_5',
    concept: { title: '🔵 Scatter Graph Rule', text: 'Plot (x,y) pairs. Describe correlation. Line of best fit for predictions. Correlation ≠ causation.' },
  },
];

export default function StoryPhase({ onNext }) {
  const [slide, setSlide] = useState(0);
  const { playNarration } = useAudioSystem();
  const current = SLIDES[slide];
  const isLast  = slide === SLIDES.length - 1;

  // Play narration whenever slide changes
  useEffect(() => {
    playNarration(current.audio);
  }, [slide]);

  return (
    <div className="story-wrapper">
      {/* Progress dots */}
      <div className="progress-dots" style={{ marginBottom: '14px' }}>
        {SLIDES.map((_, i) => (
          <div
            key={i}
            className={`progress-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`}
            onClick={() => setSlide(i)}
            style={{ cursor: 'pointer' }}
            id={`story-dot-${i}`}
          />
        ))}
      </div>

      {/* Slide card */}
      <div className="story-slide" key={slide} style={{ animation: 'slideUp 0.35s ease' }}>

        {/* LEFT — image */}
        <div className="story-image-panel">
          <img src={current.image} alt={current.title} loading="lazy" />
          <div style={{
            position: 'absolute', top: 14, left: 14, zIndex: 2,
            background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(8px)',
            borderRadius: '20px', padding: '5px 14px',
            fontSize: '0.63rem', fontWeight: 800, color: 'var(--gold)',
            letterSpacing: '0.07em', border: '1px solid rgba(255,193,7,0.35)',
            whiteSpace: 'nowrap',
          }}>
            {current.chapter}
          </div>
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '60px',
            background: 'linear-gradient(to top, rgba(10,10,46,0.6), transparent)', zIndex: 1,
          }} />
        </div>

        {/* RIGHT — text */}
        <div className="story-text-panel">
          <h2 className="story-title">{current.title}</h2>

          <div className="story-character">
            <span className="story-character-emoji">{current.character.emoji}</span>
            <div>
              <div className="story-character-name">{current.character.name} · {current.character.from}</div>
              <div className="story-character-quote">{current.quote}</div>
            </div>
          </div>

          <p className="story-text">{current.text}</p>

          <div className="story-concept-box">
            <div className="story-concept-title">{current.concept.title}</div>
            <div className="story-concept-text">{current.concept.text}</div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button
              className="btn btn-outline btn-sm"
              onClick={() => setSlide(s => s - 1)}
              disabled={slide === 0}
              id="story-prev-btn"
              style={{ opacity: slide === 0 ? 0.35 : 1 }}
            >
              ← Prev
            </button>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700 }}>
              {slide + 1} / {SLIDES.length}
            </span>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { if (isLast) onNext(); else setSlide(s => s + 1); }}
              id="story-next-btn"
            >
              {isLast ? '🧪 Simulate →' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
