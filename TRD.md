# Technical Requirements Document (TRD)

## Graph Quest: The Data Rangers of Chartopia — Graphs from Statistics | Grade 8 Mathematics

**Companion to:** `PRD.md` · **Version:** 1.0 (draft for review)
**Reference implementation:** https://github.com/dsamyak/equal (React 18 + Vite 6, plain CSS, ElevenLabs audio)
**Reference UI:** https://equal-tau.vercel.app/

---

## 1. Technical Overview

A client-side single-page React app. No database, no accounts, no server-side student data. The only server code is a tiny serverless proxy that keeps the ElevenLabs API key secret.

```
┌───────────────────────────── Browser (React SPA) ─────────────────────────────┐
│  App shell (phases, journey bar, audio toggle)                                │
│   ├─ Story/Learn engine   ← content/*.js (chapters, cards, narration manifest)│
│   ├─ Simulation engine    ← sims/S1…S9 on a shared chart/interaction kit      │
│   ├─ Question engine      ← seeded PRNG + 45 generators + validators          │
│   ├─ Gamification         ← XP, hearts, streak, stars, badges, rank           │
│   ├─ Audio engine         ← audioMap → device cache → /api/elevenlabs         │
│   └─ Persistence          ← localStorage (versioned) + postMessage to host    │
└───────────────────────────────────────────────────────────────────────────────┘
                 │ POST /api/elevenlabs (text only)            ▲ static mp3s
                 ▼                                              │
        Serverless function (Vercel) ──► ElevenLabs TTS    /public/assets/audio
```

### 1.1 Design decisions in one place

| Decision | Choice | Why |
|---|---|---|
| Framework | React 18 + Vite 6, JSX | Identical to reference; fastest path to UI parity |
| Charts | **Custom SVG components, no chart library** | Simulations need drag handles, snapping and "deliberately wrong" charts that libraries resist; bundle stays small |
| Math/scales | Small in-house helpers (`scale.js`, `stats.js`) | ~150 lines; avoids pulling d3 for linear scales |
| State | `useReducer` + Context, persisted to `localStorage` | Reference uses local `useState`; the larger journey needs one store |
| Styling | Plain CSS with the reference's design tokens (`index.css`) | "UI strictly followed" |
| Randomness | Seeded PRNG (mulberry32) | Reproducible bug reports, testable generators |
| Audio | ElevenLabs only (Alice), pre-generated + runtime | Mirrors reference; see §8 |
| Hosting | Vercel (static + one serverless function) | Same as the reference deployment |

---

## 2. Technology Stack

| Layer | Package / tool | Notes |
|---|---|---|
| UI | `react@^18.3`, `react-dom@^18.3` | |
| Icons | `lucide-react` | As in reference |
| Build | `vite@^6`, `@vitejs/plugin-react` | |
| Fonts | Google Fonts: Fredoka, Nunito | Same `<link>` as reference `index.html`; add `font-display: swap` |
| Unit tests | `vitest` | Generators, stats, scoring |
| Component tests | `@testing-library/react` | |
| E2E | `@playwright/test` (Chromium preinstalled in CI image) | Phase flow, drag interactions |
| Accessibility tests | `@axe-core/playwright` | |
| Lint/format | `eslint`, `prettier` | |
| Audio build scripts | Node 20, `dotenv` | As in reference |

**Language:** JavaScript (JSX) for parity with the reference; **JSDoc `@typedef`s** for the data models in §5 and §6 with `// @ts-check` on engine files. (Migrating to TypeScript is an option; not required.)

**Browser support:** last 2 versions of Chrome, Edge, Firefox, Safari; iOS Safari 15+; Android Chrome 100+. ChromeOS school devices are a primary target.

---

## 3. Project Structure

Mirrors the reference layout (`src/components`, `src/utils`, `scripts`, `api`, `public/assets/audio`) and adds `engine`, `sims`, `content` and `charts`.

```
graph-quest/
├─ index.html                      # fonts, meta, #root (as reference)
├─ vite.config.js
├─ package.json
├─ api/
│  └─ elevenlabs.js                # serverless TTS proxy (key stays server-side)
├─ scripts/
│  ├─ generate_audio.js            # reads narration manifest → mp3 + audioMap.js
│  ├─ clean_audio.js               # removes orphaned mp3s (as reference)
│  ├─ check_audio_parity.js        # CI: every on-screen fixed string has audio
│  └─ simulate_runs.js             # CI: 10,000 seeded question runs
├─ public/assets/
│  ├─ audio/                       # pre-generated .mp3 (fixed narration)
│  └─ images/                      # chapter backdrops, character art
└─ src/
   ├─ main.jsx
   ├─ App.jsx                      # phase shell (as reference) + store provider
   ├─ index.css                    # design tokens + shared classes (from reference)
   ├─ store/
   │  ├─ reducer.js  actions.js  persist.js  selectors.js
   ├─ content/
   │  ├─ chapters.js               # 9 chapters: story panels, concept cards
   │  ├─ narrationManifest.js      # ★ single source of truth for fixed audio text
   │  ├─ glossary.js
   │  ├─ nameBank.js               # names + pronouns
   │  └─ contextPool.js            # themes/units/ranges for random data
   ├─ engine/
   │  ├─ rng.js                    # mulberry32 + helpers
   │  ├─ stats.js                  # mean, median, mode, regression, density…
   │  ├─ datasets.js               # constrained dataset generators
   │  ├─ distort.js                # misleading-graph transforms + lie factor
   │  ├─ questions/
   │  │  ├─ index.js               # buildRun(), nextQuestion(), signature dedupe
   │  │  ├─ w1_bar.js … w8_misleading.js, w9_mixed.js, w10_boss.js
   │  │  ├─ distractors.js         # misconception-based wrong options
   │  │  └─ validate.js            # answer checking + tolerances
   │  ├─ adaptive.js               # difficulty tilt
   │  ├─ scoring.js                # XP, stars, rank
   │  └─ badges.js
   ├─ charts/                      # shared SVG kit (§6)
   │  ├─ ChartFrame.jsx  Axis.jsx  Grid.jsx
   │  ├─ BarChart.jsx  PieChart.jsx  LineChart.jsx  Histogram.jsx  ScatterPlot.jsx
   │  ├─ DraggableHandle.jsx  useDrag.js  useChartScales.js
   │  └─ DataTableToggle.jsx       # accessible "view as table"
   ├─ sims/
   │  ├─ SimShell.jsx              # mission panel, toolbelt, hint, new-data, reset
   │  ├─ S1_TallyBar/  S2_PizzaSlicer/  S3_TimeTracker/  S4_BinBakery/
   │  ├─ S5_BalanceBeam/  S6_ScatterLab/  S7_GraphChooser/  S8_GraphDoctor/
   │  └─ S9_ExpoBuilder/           # each folder: index.jsx, model.js, model.test.js
   ├─ components/                  # same names/roles as reference
   │  ├─ FloatingNumbers.jsx       # → floating chart glyphs + numbers
   │  ├─ IntroScreen.jsx  WonderPhase.jsx  StoryPhase.jsx
   │  ├─ SimulatePhase.jsx         # station map hosting S1–S9
   │  ├─ PlayPhase.jsx             # world map + HUD + question flow
   │  ├─ QuestionRenderer.jsx      # renders each question format
   │  ├─ ReflectPhase.jsx
   │  ├─ ConceptCard.jsx  StoryPanel.jsx  Mascot.jsx  JourneyBar.jsx
   │  └─ BadgeToast.jsx  Certificate.jsx
   └─ utils/
      ├─ audio.js                  # same API as reference (§8)
      ├─ audioMap.js               # generated
      ├─ narration.js              # builds segments from manifest keys
      ├─ speakable.js              # text → spoken-form normaliser
      └─ hostBridge.js             # postMessage to intelliasg.com page
```

---

## 4. Application State

### 4.1 Phase machine
Same top-level phases as the reference (`intro → wonder → story → simulate → play → reflect`), but `story` and `simulate` carry a **chapter cursor**, because they are interleaved by chapter (PRD §7.1).

```js
// @typedef {'intro'|'wonder'|'story'|'simulate'|'play'|'reflect'} Phase
const initialState = {
  version: 1,
  seed: null,                  // run seed (uint32)
  phase: 'intro',
  audioEnabled: true,
  autoReadQuestions: true,
  reducedMotion: false,
  chapter: 1,                  // 1–9
  chapterProgress: {           // per chapter
    // 1: { learn: 'done'|'partial'|'none', sim: 'none'|'guided'|'free'|'done', checkpoint: bool }
  },
  sims: {},                    // per-sim best scores, badges earned
  play: {
    worlds: {},                // { [id]: { unlocked, stars, correct, total } }
    current: null,             // { worldId, qIndex, hearts, streak, ... }
    seenSignatures: [],        // dedupe within the run
  },
  xp: 0, rank: 'Intern Ranger',
  badges: [],
  confidence: {},              // per chapter 1–5 (Reflect)
  updatedAt: 0
};
```

### 4.2 Learn-first gate (hard requirement G2)

```js
// selectors.js
export const isWorldUnlocked = (s, worldId) => {
  if (worldId <= 8) {
    const c = s.chapterProgress[worldId];
    const prevPassed = worldId === 1 || s.play.worlds[worldId - 1]?.correct >= 6;
    return c?.learn === 'done' && c?.sim === 'done' && prevPassed;
  }
  if (worldId === 9) return [1,2,3,4,5,6,7,8].every(i => s.play.worlds[i]?.correct >= 6);
  if (worldId === 10) return s.play.worlds[9]?.correct >= 6 && s.chapterProgress[9]?.sim === 'done';
};
```
Skipping a simulation sets `sim: 'skipped'`, which does **not** satisfy the gate.

### 4.3 Actions (reducer)
`START`, `GO_PHASE`, `SET_CHAPTER`, `LEARN_CARD_SEEN`, `LEARN_DONE`, `SIM_PROGRESS`, `SIM_DONE`, `CHECKPOINT_DONE`, `PLAY_START_WORLD`, `PLAY_ANSWER`, `PLAY_ADVANCE`, `PLAY_FINISH_WORLD`, `AWARD_XP`, `AWARD_BADGE`, `SET_CONFIDENCE`, `TOGGLE_AUDIO`, `RESET_RUN`, `HYDRATE`.

### 4.4 Persistence
- `localStorage` key `gq:v1:<hostSlug>`; debounce writes 300 ms; wrap every access in `try/catch` (private windows throw); app works fully without storage.
- On load, `HYDRATE` after schema check; mismatching `version` → discard.
- Session expiry: 30 days. "Start over" clears it.
- **Never stores personal data.** Characters are fictional; the student is never asked for a name (an optional nickname may be added in v1.1, local only).

---

## 5. Randomisation and Question Engine

### 5.1 Seeded PRNG (`engine/rng.js`)

```js
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const makeRng = (seed) => {
  const r = mulberry32(seed);
  const int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));   // inclusive
  return {
    next: r,
    int,
    pick: (arr) => arr[int(0, arr.length - 1)],
    sample: (arr, n) => shuffle(arr, r).slice(0, n),
    shuffle: (arr) => shuffle(arr, r),
    chance: (p) => r() < p,
    normal: (mu = 0, sd = 1) => {              // Box–Muller
      const u = 1 - r(), v = r();
      return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    },
  };
};

function shuffle(arr, r) {                     // Fisher–Yates
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
```

- A **run seed** is created from `crypto.getRandomValues` at "Start". Each question derives its own seed: `qSeed = hash(runSeed, worldId, qIndex, attempt)`. This makes any question reproducible from `(runSeed, worldId, qIndex)`; the seed is shown only in a hidden debug panel (`?debug=1`).
- **Do not use `Math.random()`** anywhere in engine code (lint rule `no-restricted-properties`). The reference's `shuffleArray` uses `Math.random`; it is replaced by the seeded version.

### 5.2 Question model

```js
/** @typedef {Object} Question
 * @property {string}  id            // `${worldId}-${qIndex}`
 * @property {number}  world         // 1–10
 * @property {string}  generator     // e.g. 'w2.angleFromFrequency'
 * @property {'easy'|'medium'|'hard'} difficulty
 * @property {boolean} stretch
 * @property {number}  seed
 * @property {string}  signature     // dedupe key
 * @property {Object}  context       // { names:[…], theme, unit, … }
 * @property {Object}  data          // the generated dataset (single source of truth)
 * @property {'mcq'|'numeric'|'clickChart'|'buildChart'|'fixChart'|'match'|'order'|'tf'} format
 * @property {string}  stem          // question text (spoken text derives from this)
 * @property {Object}  chart         // spec consumed by charts/* (null if none)
 * @property {Array<{id:string,label:string,misconception?:string}>} [options]
 * @property {*}       answer        // COMPUTED from data
 * @property {{abs?:number, rel?:number}} [tolerance]
 * @property {string[]} hints        // [hint1, hint2]
 * @property {string}  explanation
 * @property {string}  spokenStem    // speakable(stem)
 */
```

### 5.3 Generator contract

```js
// Every generator is a pure function: (rng, difficulty, ctx) → Question
// It MUST: (1) build data via datasets.js, (2) compute the answer from data,
// (3) build distractors from named misconceptions, (4) return a signature.
export function angleFromFrequency(rng, difficulty, ctx) {
  const total = rng.pick(difficulty === 'easy' ? [20, 24, 30, 36, 40]
                       : difficulty === 'medium' ? [45, 48, 60, 72, 90]
                       : [80, 90, 120, 144, 180]);              // all divide 360
  const k = rng.int(3, difficulty === 'hard' ? 6 : 4);
  const freqs = splitTotal(rng, total, k, { min: 2, distinct: true });
  const target = rng.int(0, k - 1);
  const angle = (freqs[target] / total) * 360;                  // computed answer
  const [name] = ctx.names;
  const stem = `${name} surveyed ${total} students about ${ctx.theme.noun}. ` +
               `${freqs[target]} chose ${ctx.categories[target]}. ` +
               `In a pie chart, what angle is the ${ctx.categories[target]} slice?`;
  return {
    generator: 'w2.angleFromFrequency', format: 'mcq', stem,
    data: { total, freqs, categories: ctx.categories, target },
    answer: angle,
    options: withDistractors(rng, angle, [
      { v: freqs[target],                  why: 'used the frequency as the angle' },
      { v: Math.round((freqs[target]/total)*100), why: 'used the percentage' },
      { v: 360 - angle,                    why: 'used the rest of the circle' },
      { v: angle + rng.pick([-15, -10, 10, 15]), why: 'arithmetic slip' },
    ]),
    hints: [`Find the fraction of the whole: ${freqs[target]} out of ${total}.`,
            'Multiply that fraction by 360.'],
    explanation: `(${freqs[target]} ÷ ${total}) × 360 = ${angle}°`,
    signature: `w2.angle:${total}:${freqs.join(',')}:${target}`,
  };
}
```
*(`withDistractors` rejects duplicates, values equal to the answer, and impossible values such as negative or > 360 angles, then pads from near misses.)*

### 5.4 Dataset generators (`engine/datasets.js`)
Constrained generators so that questions are always well-posed.

| Function | Guarantees |
|---|---|
| `categoryCounts(rng, k, total, {distinct, min})` | Integer counts sum to `total`; optionally all distinct (no ties) |
| `pieTotal(rng, level)` | Totals chosen from divisors of 360, so angles are integers |
| `timeSeries(rng, pattern, n, range)` | Patterns: `rise`, `fall`, `risefall`, `wave`, `step`, `flatNoise`; integer values; no two adjacent identical unless `flat` |
| `continuousSample(rng, shape, n, range)` | Shapes: `symmetric`, `rightSkew`, `leftSkew`, `bimodal`; values rounded to 1 dp; clamped to range |
| `listForAverages(rng, n, {uniqueMode, outlier})` | Controls the mode (unique or none) and an optional outlier of defined size |
| `bivariate(rng, {r, n, outlier})` | Generates x, then y = a + b·x + noise sized to give target correlation; verifies sample `r` is within ±0.07 of target, else regenerates |
| `meanTargetPuzzle(rng, n)` | Last value required to hit target mean is a positive integer |

All generators run a **post-condition check** (`assertWellPosed`) and retry up to 20 times with a derived seed; failure is logged and the generator is swapped out for the next in the world's pool (never shown to the student).

### 5.5 Distractors from misconceptions (`distractors.js`)
```js
withDistractors(rng, correct, candidates)
```
- Takes candidate `{v, why}` pairs, drops any that equal `correct`, are duplicates, negative where impossible, or out of the plausible range.
- If fewer than 3 survive, pads with `correct ± rng.pick(steps)` labelled `why: 'near miss'`.
- Shuffles; keeps `why` so that a wrong choice triggers: *"Looks like you used the percentage instead of the angle."*

### 5.6 Run construction and de-duplication

```js
buildRun(seed) → 10 worlds × 10 slots (difficulty plan per PRD §10.5)
nextQuestion(state, worldId, qIndex, lastResults) {
  const diff = adaptDifficulty(plan[worldId][qIndex], lastResults);
  for (let attempt = 0; attempt < 30; attempt++) {
    const qSeed = hash(state.seed, worldId, qIndex, attempt);
    const gen = pickGenerator(worldId, diff, qIndex, qSeed);   // rotates through the world's pool
    const q = gen(makeRng(qSeed), diff, makeContext(makeRng(qSeed ^ 0xA5A5), worldId));
    if (!state.play.seenSignatures.includes(q.signature)) return q;
  }
  throw new Error('Unable to generate unique question');       // caught → fallback generator
}
```
- **Generator rotation** guarantees every generator in a world appears at least once per 10 questions where the pool is ≤ 6 (as in PRD §10.4) and never the same generator twice in a row.
- **Context** (`makeContext`) picks: 1–2 names from `nameBank` (with pronouns), a theme from `contextPool` with units and plausible ranges, and a colour palette index. Names are never reused in consecutive questions.

### 5.7 Adaptive difficulty (`adaptive.js`)
```js
export function adaptDifficulty(planned, recent /* last 2 results, first-try bool */) {
  const order = ['easy', 'medium', 'hard'];
  let i = order.indexOf(planned);
  if (recent.length === 2 && recent.every(r => r.firstTry)) i = Math.min(2, i + 1);
  if (recent.length === 2 && recent.every(r => !r.correct))  i = Math.max(0, i - 1);
  return order[i];
}
```
Stretch generators are eligible only when the resulting difficulty is `hard`.

### 5.8 Validation (`validate.js`)
- `mcq`: option id equality.
- `numeric`: `|given − answer| ≤ max(abs, rel·|answer|)`; default `abs = 0` for integers, `0.05` for 1-dp answers, `rel = 0.02` for predictions from a fitted line.
- `clickChart`: hit-test returns the data index; correct if index ∈ `answer.indices`.
- `buildChart`: each handle value within `tolerance`; partial results returned for targeted feedback.
- `fixChart`: final chart state passes `lieFactor ∈ [0.9, 1.1]` and the target flags (`axisZero`, `evenTicks`, etc.).
- Floating-point: use integer arithmetic where possible; round at the end (`Math.round(x * 100) / 100`).

---

## 6. Chart Rendering Kit (`src/charts`)

### 6.1 Principles
- **Pure SVG**, `viewBox`-based, scales with the container; fonts use CSS variables.
- A chart is a pure function of a **spec**: `{ type, data, axes, style, interaction }`. The same spec renders in a question, a simulation and the accessible table view.
- **Deliberate-error rendering:** specs may set `axes.y.min = 95`, uneven ticks, or `style.depth = 'pseudo3d'` so Chapter 8 can show misleading charts using the *same components*.

### 6.2 Scale helpers (`useChartScales.js`)
```js
export const linear = (d0, d1, r0, r1) => {
  const k = (r1 - r0) / (d1 - d0);
  const f = (v) => r0 + (v - d0) * k;
  f.invert = (p) => d0 + (p - r0) / k;
  f.domain = [d0, d1]; f.range = [r0, r1];
  return f;
};

export function niceTicks(min, max, target = 6) {          // 1-2-5 progression
  const span = max - min || 1;
  const raw = span / target;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw);
  const start = Math.ceil(min / step) * step;
  const ticks = [];
  for (let v = start; v <= max + 1e-9; v += step) ticks.push(+v.toFixed(10));
  return { ticks, step };
}
```

### 6.3 Components

| Component | Props (summary) | Key behaviour |
|---|---|---|
| `ChartFrame` | `width, height, margin, title, xLabel, yLabel` | Margins, title and axis labels; slots for chart marks |
| `Axis` | `scale, orient, ticks, format, unevenTicks?` | Renders ticks and labels; supports uneven mode for Ch. 8 |
| `BarChart` | `categories, values, yDomain, showGridlines, handles?, onChange?` | Draggable bar tops when `handles`; gap and width rules |
| `PieChart` | `slices[{label,value\|angle}], mode: 'data'\|'angle', handles?, showProtractor?` | Angles via `value/total·360`; draggable radial boundaries snap to 1° |
| `LineChart` | `points, connect, xDomain, yDomain, scrubber?, onPlot?` | Tap-to-plot with grid snapping; scrubber interpolation; range hatching for extrapolation |
| `Histogram` | `bins[{lo,hi,count,density?}], mode: 'count'\|'density', onBinEdgeChange?` | Touching bars; draggable bin edges; area-shading overlay |
| `ScatterPlot` | `points, line?, handles?, residuals?, outlierToggle?` | Draggable line endpoints; residual segments; hatched out-of-range |
| `DraggableHandle` | `value, min, max, step, onChange, label` | 44×44 px hit area; arrow keys ±step; `role="slider"`; live value readout |
| `DataTableToggle` | `spec` | Renders an accessible `<table>` from any chart spec |

### 6.4 Interaction hook (`useDrag.js`)
- Uses **Pointer Events** (`pointerdown/move/up`, `setPointerCapture`) → mouse, touch and pen with one code path.
- Converts client coordinates to SVG user units with `svg.getScreenCTM().inverse()` so it is correct under any scaling.
- `touch-action: none` on handles only (page still scrolls elsewhere).
- Snapping: `snap(value, step)`; optional "magnet" radius for point plotting.
- Keyboard alternative: focusable handles; `←/→/↑/↓` adjust by `step`, `Shift` ×5.
- Tap-tap alternative for placement tasks: tap an item to select, tap the target to place (satisfies PRD §14).

### 6.5 Colour and style
- Chart palette: 8 colour-blind-safe hues validated against the dark card background, each paired with a **pattern** (stripes/dots/crosshatch) for the pie and bar fills.
- Text on charts is white at ≥ 4.5:1 against the card.
- `prefers-reduced-motion` disables grow-in animations.

---

## 7. Simulation Specifications

All simulations are wrapped in `SimShell` which provides: mission panel (goal + checklist), toolbelt slot, hint button, **New data** button (re-seeds), **Reset**, Guided/Free toggle (Free unlocks after Guided success), mascot, progress callbacks (`onProgress`, `onDone(score, details)`).

```js
// Every simulation model is a pure reducer + selectors; the view is thin.
// model.js exports: init(seed, mode) → state; reduce(state, action) → state;
//                   evaluate(state) → { done:boolean, score:0–100, checklist:[], feedback:[] }
```
Models are unit-tested without React (`model.test.js`).

### 7.1 S1 — Tally Tent & Bar Builder
**State:** `{ categories, truth[] (hidden counts), arrivals[] (ordered stream), tallies[], table[], yScale:{step,max}, bars[], labels:{title,x,y,zero}, step }`
**Flow:** `tally → table → scale → bars → labels → questions`.
**Arrivals:** a deterministic shuffled stream built from `truth`, so tallies can always be validated: `tallies[c] === truth[c]` at the end.
**Scale quality rule:** `ok = max(truth) <= step * gridlines && max(truth) >= 0.6 * step * gridlines` (prevents tiny or off-chart scales).
**Bar drag:** `value = snap(yScale.invert(pointerY), step or step/2)`; correct when `value === truth[c]`.
**Done:** all table cells correct, all bars correct, label checklist complete, 3 chart questions correct.

### 7.2 S2 — Pizza Slicer
**State:** `{ cats, votes[], total, angles[] (student), mode: 'forward'|'drag'|'reverse', display: 'deg'|'frac'|'pct' }`
**Math:** `trueAngle[i] = votes[i] / total * 360`.
**Drag model:** boundaries are angles `b0=0 < b1 < … < bk=360` stored cumulatively; dragging `bi` is clamped between neighbours (min slice 1°), snapped to 1°; slice angle `= b(i+1) − bi`. A live "gap/overlap" indicator is `|Σangles − 360|`.
**Reverse mode:** given pie angles and `total`, ask `count[i] = angle[i]/360 * total` (a whole number by construction, since totals divide 360 cleanly **and** angles are integers).
**Done:** forward angles all correct, drag result within ±1° of `trueAngle` for every slice, reverse questions 2/2.

### 7.3 S3 — Time Traveller Tracker
**State:** `{ series[{t,v}], revealed, plotted[{t,v}], connect, tags[], scrubberT, rangeZoom }`
**Reveal:** a timer (default 1 s per row, "slow" 2 s, user can step manually) appends the next table row.
**Plot tolerance:** correct if `|plotted.v − truth.v| ≤ 0.5·gridStepY` and `plotted.t === truth.t` (x snaps to ticks).
**Scrubber interpolation:** `v(t) = v0 + (v1 − v0)·(t − t0)/(t1 − t0)` between the surrounding points; outside `[tmin, tmax]` shows the hatched "extrapolating" state.
**Trend tags:** the segment classifier computes slope sign and magnitude per segment (`rise/fall/steady`, `sudden` if |Δ| > 2·median|Δ|); the tags the student placed are compared with it.
**Zoom trap:** two renderings of the same data (y-domain `[min,max]` vs `[0,max]`), toggled by the slider; no scoring, used for the Chapter 8 teaser.

### 7.4 S4 — Bin Bakery
**State:** `{ values[], binWidth, start, bins[], shapeLabel, boundaryChecks[], unequal?:{mergedIdx[]} }`
**Binning:** `bins[j] = [start + j·w, start + (j+1)·w)` (lower boundary inclusive, upper exclusive); counts via a single pass.
**Valid binning rule:** `5 ≤ binCount ≤ 8`, covers `[min,max]`, and no empty bin strictly between two non-empty bins unless the data is bimodal with a true gap.
**Shape detection (ground truth):** skewness `g1 = m3 / m2^(3/2)`; `|g1| < 0.3` symmetric; `g1 ≥ 0.3` right-skew; `g1 ≤ −0.3` left-skew; bimodal if two local maxima in the smoothed histogram separated by a dip ≥ 40% of the lower peak. The generator labels its own data type, so the check is `studentLabel === dataset.shape` (generated shapes are separated clearly enough to avoid ambiguity; ambiguous samples are re-rolled).
**Stretch (unequal widths):** merging bins `i, i+1` yields width `2w`; **density = count / width**; bar height must equal density; the area overlay verifies `Σ density·width = n`.
**Animation:** balls fall with CSS transforms (no physics engine), staggered by index; ≤ 50 elements.

### 7.5 S5 — Balance Beam
**State:** `{ values[], pivot, sorted, medianPick, modePick, outlierValue, targetPuzzle }`
**Beam physics (simple torque model):** `torque = Σ (xi − pivot)`; tilt angle `θ = clamp(torque / n · k, −12°, 12°)`. Balanced when `|pivot − mean| < ε` (the math *is* the mean: Σ(xi − mean) = 0).
**Outlier experiment:** the user drags one weight's value; `mean`, `median`, `mode` are recomputed live and plotted as three markers. The check asks which marker moved the most (always the mean).
**Target puzzle:** `needed = target·(n+1) − Σ values`; generator ensures `needed` is an integer within the axis range.
**Done:** pivot within ±0.5 of mean, median/mode correct, outlier question correct, target puzzle solved.

### 7.6 S6 — Scatter Lab
**State:** `{ points[{x,y}], plotted[], lineA:{x,y}, lineB:{x,y}, removed:Set, r, best:{m,c} }`
**Statistics (`stats.js`):**
```js
export function regression(pts) {
  const n = pts.length;
  const mx = mean(pts.map(p => p.x)), my = mean(pts.map(p => p.y));
  let sxx = 0, sxy = 0, syy = 0;
  for (const p of pts) {
    sxx += (p.x - mx) ** 2; sxy += (p.x - mx) * (p.y - my); syy += (p.y - my) ** 2;
  }
  const m = sxy / sxx, c = my - m * mx, r = sxy / Math.sqrt(sxx * syy);
  return { m, c, r, mx, my, n };
}
```
**Fit score:** `SSE_student / SSE_best` where `SSE(line) = Σ (y − (m·x + c))²`; `score = clamp(100 · SSE_best / SSE_student, 0, 100)` (a perfect least-squares line scores 100; the pass mark of 80 is a starting value to tune in playtesting).
**Correlation classification (ground truth):** `|r| ≥ 0.7` strong; `0.3 ≤ |r| < 0.7` weak/moderate; `|r| < 0.3` none; sign gives direction. Generator targets `r` away from the thresholds (±0.07 margin) to avoid ambiguity.
**Outlier removal:** recomputes `regression` on `points \ removed` live; the meter animates between values.
**Extrapolation hatching:** outside `[min x, max x]` the prediction marker adds a warning.

### 7.7 S7 — Graph Chooser Studio
**Data card model:** `{ id, question, dataKind: 'categorical'|'part-of-whole'|'time'|'distribution'|'bivariate', data, best:'bar'|'pie'|'line'|'hist'|'scatter', acceptable:[…], reasons:[…] }`
**Fit meter (heuristics):**
- `pie`: penalise `k > 6` slices, near-equal slices (max/min < 1.3), or non-part-of-whole data.
- `bar`: penalise > 12 categories; reward sorted order for ranking tasks.
- `line`: require ordered time x; heavy penalty for categorical x.
- `hist`: require continuous numerical data with n ≥ 20.
- `scatter`: require two numerical variables.
Score `0–100`; choice is "good" if it equals `best` (100) or is in `acceptable` (≥ 70).
**Done:** ≥ 5 of 6 cards with score ≥ 70 and a correct reason.

### 7.8 S8 — Graph Doctor
**Distortion transforms (`engine/distort.js`):**

| Trick | Transform on a chart spec |
|---|---|
| `truncatedAxis` | `y.min = floor(0.9·min(data))` (bars) |
| `unevenScale` | tick labels use a non-uniform sequence (e.g. 0, 10, 20, 50, 60) while positions stay uniform |
| `distortedSize` | bars rendered as icons whose **area** scales with value (so a 2× value looks 4×); or pseudo-3D depth |
| `cherryPick` | time window narrowed to a subset that supports a false trend |
| `dualAxis` | two series on different, unlabelled scales |
| `noLabels` | axis titles/units removed |

**Lie factor (Tufte):**
```
lie = (size of effect shown in graphic) / (size of effect in data)
    = ((visualB − visualA) / visualA) / ((dataB − dataA) / dataA)
```
For a truncated bar axis starting at `m`: visual height `∝ v − m`, so `lie = ((B−m)−(A−m))/(A−m) ÷ ((B−A)/A) = A/(A−m)`. The doctor's **Lie meter** displays this value live while the student drags the axis minimum toward 0; it reaches **1.0** at `m = 0`.
**Cure checks:** a graph is cured when all its trick flags are false *and* `0.9 ≤ lie ≤ 1.1`. A graph may carry 1–3 tricks by round.
**Headline options:** generated from the data (e.g. "Sales rose 5%", "Sales doubled", "Sales fell"), only one consistent with the real change.

### 7.9 S9 — Expo Builder (capstone)
**Brief model:** `{ question, generator, expectedGraph: [...], dataSource }` (3 offered randomly).
**Re-sampling:** a "collect again" button regenerates sample data from the same underlying distribution to show sampling variation (n fixed per brief).
**Rubric (100 pts):** graph fit 25 · accuracy of values 25 · labelling/title/axes 20 · honesty (Fudge scanner: `distort` flags all false; `lie ∈ [0.9,1.1]`) 20 · headline matches data 10.
**Narrated "presentation":** composed from the student's choices using templated sentences; dynamic audio via §8.4, with the cache.

---

## 8. Audio Pipeline (mirrors the reference)

### 8.1 Configuration

| Item | Value |
|---|---|
| Provider | ElevenLabs only (no browser TTS fallback, matching the reference) |
| Voice | Alice — `Xb7hH8MSUJpSbSDYk0k2` |
| Model | `eleven_multilingual_v2` |
| Format | MP3, as returned by the API |
| Fixed audio location | `/public/assets/audio/audio_<slug>_<index>.mp3` |

### 8.2 Voice settings by style (identical to reference)

| Style | stability | similarity_boost | style | speaker_boost |
|---|---|---|---|---|
| celebration | 0.12 | 0.45 | 0.75 | true |
| encouragement | 0.16 | 0.50 | 0.65 | true |
| question | 0.20 | 0.55 | 0.55 | true |
| emphasis | 0.16 | 0.50 | 0.60 | true |
| thinking | 0.24 | 0.60 | 0.35 | true |
| instruction / statement (default) | 0.20 | 0.55 | 0.50 | true |

### 8.3 Single source of truth (an improvement over the reference)
In the reference, the same sentences are typed in three places (`generate_audio.js`, `narration.js`, `audioMap.js`), so a one-word text edit silently breaks the audio match. Here:

```js
// content/narrationManifest.js
export const MANIFEST = [
  { key: 'intro.welcome', text: 'Welcome to Graph Quest!', style: 'encouragement' },
  { key: 'ch2.card1',     text: 'A whole circle is three hundred and sixty degrees.', style: 'statement' },
  // … ~120 entries
];
```
- `narration.js` builds segments by **key** (`say('ch2.card1')`), so on-screen text and audio text come from the same entry.
- `scripts/generate_audio.js` reads `MANIFEST`, skips files that exist (filename = slug + index as in the reference), calls ElevenLabs with the style's settings, waits 500 ms between calls (as in the reference), and **writes `audioMap.js` keyed by `key`** (not by raw text).
- `scripts/check_audio_parity.js` (CI): every `MANIFEST` entry has an mp3 file; every `key` used in code exists; no orphaned mp3 (`clean_audio.js` removes them). Build fails otherwise.
- World names, badge announcements and chapter titles that are *dynamic in the reference* (`Welcome to ${worldName}!` is not in its audioMap, so it hits the API every time) are **enumerated in the manifest** (10 worlds × fixed sentence).

### 8.4 Runtime engine (`utils/audio.js`)
Keeps the reference's public API (`speak`, `narrate`, `stopNarration`, `seg`, `say`, `ask`, `cheer`, `emphasize`, `think`, `celebrate`, `instruct`, `pause`, `preloadNarration`, `sounds`) so that the phase components port over unchanged.

Resolution order for a segment:
1. `audioMap[key]` → static mp3 URL.
2. **Device cache** (IndexedDB, keyed by `sha1(text+style)`), for dynamic text spoken before.
3. **`POST /api/elevenlabs`** with `{ text, voiceId, voiceSettings }` → blob → store in cache.
4. Failure → resolve silently (captions already visible).

Fixes relative to the reference:
- `audioMap` is a **static import** (the reference loads it with an async dynamic `import()`, so the first narration can run before the map is ready and needlessly call the API).
- **No client-side API key.** The reference's fallback calls ElevenLabs directly with `import.meta.env.VITE_ELEVENLABS_API_KEY`; any `VITE_`-prefixed variable is **compiled into the public JavaScript bundle**, so the key would be exposed. In this project the key is named `ELEVENLABS_API_KEY`, is read only in `api/elevenlabs.js`, and the browser never has it. Local development uses `vercel dev` (or a Vite dev middleware) so the same proxy is used.
- Request **de-duplication**: concurrent requests for the same text share one promise (as the reference's `elevenLabsCache` does), and failures are evicted.
- **Preload next:** while one segment plays, the next is fetched (as in the reference); for questions, the next question's stem is preloaded after the current answer is submitted, if auto-read is on.
- **Interrupt-safe:** a monotonically increasing `playId` cancels stale playback (reference behaviour).
- **Autoplay unlock:** the first `Start` click creates/resumes the `AudioContext` and plays the first segment.

### 8.5 Proxy (`api/elevenlabs.js`)
Same as the reference with hardening:
- `POST` only; validate `text` is a string ≤ 600 characters and `voiceId` equals the configured Alice ID (reject others, so the endpoint can't be used as a free general-purpose TTS).
- Whitelist the `voiceSettings` keys and clamp values to [0,1].
- Per-IP rate limit (e.g. 30 requests / 5 min) using the platform's edge config or a simple in-memory limiter.
- `Cache-Control: public, max-age=31536000, immutable` on responses keyed by a content hash (`?h=`), so the CDN caches repeated dynamic lines across students.
- Return JSON errors; never echo upstream error bodies containing the key.

### 8.6 Spoken-form normaliser (`utils/speakable.js`)
Converts dynamic question text to what a person would say:

| Input | Spoken |
|---|---|
| `144°` | "one hundred forty-four degrees" |
| `10–20` / `10 ≤ x < 20` | "ten to twenty" / "ten up to, but not including, twenty" |
| `≤`, `≥`, `<`, `>` | "at most", "at least", "less than", "more than" |
| `3.5` | "three point five" |
| `45%` | "forty-five percent" |
| `x̄` | "the mean" |
| `y = 2x + 1` | "y equals two x plus one" |
| `frequency density` | unchanged (checked pronunciation) |
Includes `numberToWords(n)` for integers up to 9,999 and decimals. Unit tests cover each row.

### 8.7 Audio cost control (answers PRD OQ-4)
- Fixed narration is free at runtime.
- Dynamic lines: **auto-read only in World 1** by default; later worlds use the 🔊 button; every generated clip is cached on the device and at the CDN.
- Estimate: a full 100-question run with auto-read everywhere ≈ 100 requests × ~25 words; with the defaults above ≈ 10 requests + whatever the student taps.
- A `VITE_AUDIO_AUTOREAD_ALL=false` build flag (public, non-secret) controls the default.

### 8.8 Sound effects
Synthesised tones via Web Audio, as the reference (`sounds.correct`, `wrong`, `badge`, `click`, `streak`); volume capped; muted with the audio toggle.

---

## 9. Gamification Implementation

```js
// engine/scoring.js
export const xpFor = ({ attempt, hintUsed, streak }) => {
  const base = attempt === 1 && !hintUsed ? 10 : attempt === 2 ? 7 : 5;
  return base + (streak >= 5 ? 5 : 0);
};
export const starsFor = (correct, total) => {
  const p = correct / total;
  return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.5 ? 1 : 0;
};
export const RANKS = [
  { min: 0,    name: 'Intern Ranger' },
  { min: 300,  name: 'Data Ranger' },
  { min: 800,  name: 'Senior Ranger' },
  { min: 1500, name: 'Chief Data Ranger' },
];
```
- **Note on a reference inconsistency:** the reference PRD specifies 10/7/5 XP, but the reference code implements 10/5 (`calcXP`). This project implements **10/7/5** as specified.
- **Unlock:** `correct >= 6` per world (as the reference PRD), enforced in the reducer and selectors rather than only in the UI.
- **Hearts:** per world, 3; world ends early at 0 hearts with a "try again with new questions" option (a fresh seed offset, so a retry is a different set).
- **Badges:** pure predicates over state/events in `engine/badges.js`, evaluated after each `SIM_DONE`, `PLAY_ANSWER`, `PLAY_FINISH_WORLD`; awarded once; `BadgeToast` shows with the `sounds.badge` jingle.

---

## 10. UI Implementation (strict parity with reference)

### 10.1 Reused verbatim
- `index.css` tokens and class names: `.app-container`, `.glass-card`, `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-green`, `.btn-outline`, `.journey-bar`, `.journey-step(.active|.completed)`, `.hud`, `.hud-item`, `.hearts`, `.question-card`, `.question-text`, `.options-grid`, `.option-btn(.selected|.correct|.wrong|.disabled)`, `.hint-text`, `.mascot`, `.speech-bubble`, `.feature-cards`, `.station-header`, `.audio-toggle-btn`, `.home-btn`, `.floating-numbers`.
- App shell behaviour: `html, body, #root { overflow: hidden }` with `.app-container` as the scroll container; fixed Home (top-left) and audio toggle (top-right); journey bar fixed at top-centre and hidden on the intro screen.
- Keyframes `floatAround`, `correctPulse`, `shake`, `celebrate`, `wobble`.

### 10.2 New styles (added in a separate `sims.css`, using the same tokens)
`.sim-canvas`, `.sim-toolbelt`, `.sim-mission`, `.chart-handle(:focus-visible)`, `.lie-meter`, `.fit-meter`, `.correlation-gauge`, `.beam`, `.pizza`, `.bin-conveyor`, `.world-node(.locked|.unlocked|.starred)`, `.concept-card`, `.story-panel`, `.badge-toast`, `.certificate`.
No new colours: only existing CSS variables, plus an 8-colour chart palette defined once as `--chart-1…--chart-8`.

### 10.3 Layout
- Simulation page: two columns ≥ 900 px (canvas 2/3, mission+toolbelt 1/3); stacked below 900 px with the mission collapsed into a top bar.
- The Play question card keeps the reference's 700 px max width; chart-heavy questions widen to 900 px.
- Floating background glyphs: reuse `FloatingNumbers` with a different character set; disabled under `prefers-reduced-motion`.

### 10.4 Story art
Chapter backdrops and character portraits as optimised PNG/WebP (≤ 120 KB each, lazy-loaded), displayed in `StoryPanel` with the reference's slide-in animation. Each chapter: 1 backdrop + 2 character poses. Placeholders (emoji + gradient) ship first so the build isn't blocked on art.

---

## 11. Accessibility Implementation
- Semantic structure: one `<h1>` per screen; the phase content region has `role="main"`; the journey bar `<nav aria-label="Lesson progress">` with `aria-current="step"`.
- Charts: `<svg role="img" aria-labelledby>` with a generated description (*"Bar chart: Mango 18, Lime 12, …"*) and a **"View as table"** toggle (`DataTableToggle`).
- Handles: `role="slider"`, `aria-valuemin/max/now`, `aria-valuetext` ("Bar for Mango: 18"); keyboard operable; visible focus ring (3 px gold).
- Live regions: feedback banners use `aria-live="polite"`.
- Colour is never the only signal: patterns, labels and icons accompany colours; correct/wrong include ✔/✖.
- Respect `prefers-reduced-motion` and provide an in-app toggle.
- Touch targets ≥ 44 × 44 px.
- Automated: `axe` in Playwright on every phase/screen; manual screen-reader pass (NVDA + VoiceOver) before release.

---

## 12. Performance Requirements

| Metric | Target |
|---|---|
| JS bundle (gzip), initial | ≤ 180 KB (React ≈ 45 KB; no chart library) |
| Lazy-loaded chunks | Each simulation and Play loaded on demand (`React.lazy`) |
| First contentful paint (4G, mid-range Android) | ≤ 2.0 s |
| Interaction latency (drag) | ≤ 16 ms per frame; drag handlers update via `requestAnimationFrame` |
| Question generation | ≤ 10 ms per question (measured in CI) |
| Images | WebP, lazy-loaded, ≤ 120 KB each |
| Audio | Fixed mp3 preloaded one segment ahead only; total static audio ≈ 120 clips × ~60 KB ≈ 7 MB, fetched on demand and cached by the browser |
| Memory | Simulations unmount fully when left (no leaked timers: all timers and narration queues cancelled in effect cleanups, as the reference does with `narrate(...).cancel()`) |

React rules: memoise chart specs with `useMemo` keyed on data; avoid re-rendering unchanged SVG marks during drag (split static marks and dynamic handles).

---

## 13. Embedding at intelliasg.com

The page to upload to is the lesson page named in the request (see PRD OQ-1 about the "grade-8" vs "grade-7-" slug). Two supported modes; **iframe is the default**.

### 13.1 Option A — iframe (recommended)
```html
<iframe
  src="https://<deployment-host>/"            <!-- e.g. the Vercel URL or a lessons.intelliasg.com sub-domain -->
  title="Graph Quest — Graphs from Statistics (Grade 8)"
  width="100%" height="780"
  style="border:0;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,.12)"
  allow="autoplay; fullscreen"
  loading="lazy"></iframe>
```
- **Why:** isolates CSS (the reference sets global `html, body, #root { overflow:hidden; height:100% }`, which would break a WordPress theme if inlined) and avoids script conflicts.
- Host sets `Content-Security-Policy: frame-ancestors https://intelliasg.com https://*.intelliasg.com` on the app (Vercel `headers` config), so only Intellia pages can embed it.
- Responsive height: host page can adjust the iframe height from `postMessage` `{type:'gq:resize', height}` events.

### 13.2 Option B — script bundle
Vite library build to `graph-quest.js` + `graph-quest.css` mounting into `<div id="graph-quest-app">`. CSS is scoped by wrapping everything under `#graph-quest-app` (PostCSS prefixer) and the global `html/body` rules move onto the mount node. Provided as a fallback if iframes are blocked.

### 13.3 Host bridge (`utils/hostBridge.js`)
```js
export const emit = (type, payload) =>
  window.parent?.postMessage({ source: 'graph-quest', type, payload }, TARGET_ORIGIN);
// events: gq:ready, gq:chapterDone {chapter}, gq:simDone {sim, score}, gq:worldDone {world, stars},
//         gq:complete {xp, badges, accuracy}, gq:resize {height}
```
`TARGET_ORIGIN` is a build-time constant (`https://intelliasg.com`), never `'*'`. Inbound messages are ignored unless `event.origin` matches.

### 13.4 Routing and base path
Single route; no client-side router. `vite.config.js` sets `base: './'` so the build works from any sub-path.

---

## 14. Privacy, Safety and Analytics
- Audience includes children under 16 → **no personal data collection**: no accounts, no names, no emails, no cookies set by the app, no third-party trackers.
- Progress is local (`localStorage`); the only network calls are static assets and the audio proxy (which receives only the sentence text and never an identifier).
- Optional analytics is **off by default**; if enabled (host-controlled), it sends anonymous aggregate events (`chapter_done`, `question_result {generator, correct, attempts}`) to an Intellia-owned endpoint, with no IP-derived identifiers stored. Requires a privacy review (GDPR-K / COPPA) before enabling.
- Content safety: all text is authored or template-generated from the name bank, context pool and glossary; there is no free-text input from the student and no user-generated content.

---

## 15. Testing and Quality Assurance

### 15.1 Automated

| Level | What | Gate |
|---|---|---|
| **Unit** (`vitest`) | `rng` determinism; `stats` (mean/median/mode/regression/skew) vs known values; `numberToWords`/`speakable`; scoring/badges; sim `model.js` reducers | 100% of engine files covered |
| **Property tests** | For each of the 45 generators × 3 difficulties × 1,000 seeds: (a) a question is returned; (b) the stated answer equals an *independent recomputation* from `data`; (c) for MCQ, exactly one option equals the answer and options are unique; (d) answers lie within displayable chart ranges; (e) pie totals divide 360; (f) no ties where uniqueness is claimed; (g) spoken stem contains no raw symbols | Zero failures (`scripts/simulate_runs.js` runs 10,000 full runs in CI) |
| **Uniqueness** | In 1,000 full-run simulations, 0 duplicate signatures within a run; across two runs with different seeds < 5% identical | Pass |
| **Component** | Chart components render from spec; handles respond to keyboard and pointer; table-view equals chart data | Pass |
| **E2E** (Playwright) | Full journey; learn-first gate (Play locked until sim done); sim success paths; persistence and resume; mute; host bridge events | Pass on Chromium, WebKit, Firefox |
| **Accessibility** | axe on every screen; keyboard-only walkthrough | 0 critical/serious |
| **Visual regression** | Screenshot diff of key screens against the reference-style baselines; manual side-by-side with `equal-tau.vercel.app` | Design sign-off |
| **Audio parity** | `check_audio_parity.js` (§8.3) | Pass |
| **Performance** | Lighthouse CI on mobile profile; bundle-size budget | Meet §12 |

### 15.2 Manual QA checklist (excerpt)
- Each sim: complete in Guided and Free; trigger every wrong-path message; resize during drag; rotate tablet.
- Question quality review: print 200 random questions per world and have a maths teacher check wording and difficulty.
- Narration listen-through of all fixed clips for mispronunciations (e.g. "histogram", "correlation", "frequency density").
- Cross-device: Chromebook (touch + trackpad), iPad Safari, low-end Android.
- Offline/slow network: lesson remains usable with audio failing silently.

---

## 16. Build, Deployment and Configuration

| Item | Value |
|---|---|
| Scripts | `dev` (vite), `build`, `preview`, `test`, `test:e2e`, `audio:generate`, `audio:clean`, `audio:check`, `sim:runs` |
| Hosting | Vercel project (static + `api/elevenlabs.js`) |
| Env (server) | `ELEVENLABS_API_KEY` (secret) |
| Env (public build flags) | `VITE_HOST_ORIGIN=https://intelliasg.com`, `VITE_AUDIO_AUTOREAD_ALL=false`, `VITE_ANALYTICS_URL=` (empty = off) |
| Headers | `frame-ancestors` CSP; `Cache-Control` immutable on `/assets/*` |
| CI | On every PR: lint → unit/property → build → audio parity → Playwright → Lighthouse |
| Release | Tag → Vercel production deploy → smoke test inside the real Intellia lesson page iframe |
| Secrets hygiene | `.env.local` is git-ignored (as in the reference); never prefix secrets with `VITE_` |

---

## 17. Milestones and Task Breakdown

| M | Deliverable | Contents | Exit criteria |
|---|---|---|---|
| **M0** | Skeleton | Fork shell from reference; tokens; phase machine; store; journey bar; placeholder art | Navigable empty journey |
| **M1** | Engine | rng, stats, datasets, question engine with W1–W3 generators, property tests, audio engine + manifest tooling | Tests green; narrated intro |
| **M2** | Chart kit + S1, S2, S3 | Charts, drag hook, three sims, Ch.1–3 Learn content | Sims pass E2E; Play W1–W3 live |
| **M3** | S4, S5, S6 | Histogram/averages/scatter sims, Ch.4–6 content, generators W4–W6 | Same |
| **M4** | S7, S8, S9 + boss | Chooser, doctor, capstone, W7–W10 | Full learn-first journey playable |
| **M5** | Polish | Story art, full audio generation + review, badges, certificate, accessibility pass, performance | All §15 gates |
| **M6** | Embed and launch | iframe on the Intellia lesson page, host bridge, CSP, smoke tests | Live |

---

## 18. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Nine sims is a large surface | Shared `SimShell` + chart kit; models tested without UI; ship S1, S2, S6 first |
| Random data produces ambiguous or trivial questions | Constraint-based datasets + post-condition checks + property tests + teacher review of printed samples |
| Drag interactions on touch devices | Pointer Events + tap-tap fallback + 44 px handles; tested on real devices |
| Dynamic audio cost and latency | On-demand reading, auto-read in W1 only, device + CDN caching, preload next |
| API key exposure (reference pattern) | Server-only key, proxy hardening, no `VITE_` secrets (§8.4–8.5) |
| Text/audio drift | Single manifest; CI parity check |
| iframe/theme conflicts on the host site | iframe default; CSP; fallback scoped bundle |
| Misreading of the "provided audio file" | OQ-2: request the file; the audio layer is isolated behind `utils/audio.js`, so a different voice/pipeline is a contained change |

---

## Appendix A — Key Formulas Used

| Concept | Formula |
|---|---|
| Pie angle | `angle = frequency / total × 360` |
| Frequency from angle | `frequency = angle / 360 × total` |
| Mean | `Σx / n` |
| Median | middle value (odd n); mean of two middle values (even n) |
| Mode | most frequent value (or none / multiple) |
| Range | `max − min` |
| Frequency density | `frequency / class width` |
| Histogram area (unequal widths) | `density × width = frequency` |
| Least-squares line | `m = Σ(x−x̄)(y−ȳ) / Σ(x−x̄)²`, `c = ȳ − m·x̄` |
| Pearson r | `Σ(x−x̄)(y−ȳ) / √(Σ(x−x̄)² · Σ(y−ȳ)²)` |
| Interpolation | `v = v0 + (v1−v0)(t−t0)/(t1−t0)` |
| Lie factor | `(effect shown in graphic) / (effect in data)` |

## Appendix B — Reference Repo Observations Used in This TRD

| Observation in `dsamyak/equal` | Treatment here |
|---|---|
| Stack: React 18, Vite 6, `lucide-react`, plain CSS | Adopted unchanged |
| Phases `intro, wonder, story, simulate, play, reflect`; 5-step journey bar | Adopted; story/simulate gain a chapter cursor |
| Audio: ElevenLabs Alice, static mp3 + `audioMap` + `/api/elevenlabs`, 7 style presets | Adopted; manifest-driven, static import, hardened proxy |
| Fixed phrases duplicated in three files | Replaced by one manifest |
| `audioMap` loaded via async dynamic import | Static import |
| Browser-side fallback uses `VITE_ELEVENLABS_API_KEY` | Removed (key would ship in the public bundle) |
| World-intro lines built from template strings (not pre-generated) | Enumerated in the manifest |
| `Math.random` shuffles; 100 fixed-structure questions | Seeded PRNG; parametric generators with uniqueness and property tests |
| PRD says 10/7/5 XP; code uses 10/5 | 10/7/5 implemented |
| Worlds: 10 × 10, 3 hearts, stars at 90/70/50% | Adopted |
