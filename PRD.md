# Product Requirements Document (PRD)

## Graph Quest: The Data Rangers of Chartopia — Graphs from Statistics | Grade 8 Mathematics

**Platform:** Intellia SG (intelliasg.com) · **Product type:** Gamified, simulation-based interactive lesson (web)
**Version:** 1.0 (draft for review) · **Reference UI/UX:** https://equal-tau.vercel.app/ · **Reference repo:** https://github.com/dsamyak/equal
**Host page (upload target):** `https://intelliasg.com/courses/grade-8-math/…` *(see Open Question OQ-1: the link supplied reads "grade-8-math" but its URL points to "grade-7-")*

---

## 1. Executive Summary

**Graph Quest** is a standalone, browser-based lesson for **Grade 8 students worldwide** covering one topic: **Graphs from Statistics** (collecting and organising data, and representing, reading, comparing and critiquing it with graphs).

The product follows the same learner journey, visual system and audio pipeline as the reference module "Equal Groups" (`dsamyak/equal`):

> **Intro → Wonder → Story (learn) → Simulate → Play (practice) → Reflect**

It differs from the reference in three ways, all requested:

1. **Learning comes first.** Each concept is taught through a narrated story and worked examples *before* any scored practice. Practice questions are locked until the student has finished the matching simulation.
2. **Simulation-led, with nine original simulations** (Section 9) that run on live, randomly generated data. No simulation reuses the reference module's drag-into-circles mechanic.
3. **Every question is randomly generated.** Questions come from parametric generators, not a fixed list. The data, context, names, numbers, wrong options and chart appearance all change on every attempt, and the answer is computed from the generated data.

The story is a global adventure with an international cast (John, Mike, Sarah, Aisha, Mei, Carlos and others) and one recurring villain: a mischievous professor who publishes misleading graphs.

---

## 2. Product Vision, Goals and Non-Goals

### 2.1 Vision
*A Grade 8 student anywhere in the world should finish this lesson able to look at any everyday graph and say what it shows, whether it is trustworthy, and how to build a better one.*

### 2.2 Goals

| # | Goal | Measure |
|---|------|---------|
| G1 | Students can construct and interpret the core statistical graphs | ≥ 75% of students reach ≥ 70% on the Play phase |
| G2 | Students learn *before* being tested | 100% of practice worlds gated behind the matching Learn + Simulate step |
| G3 | Strong engagement without pressure | Median session completion ≥ 60% of chapters; no time pressure by default |
| G4 | No two sessions feel the same | Question repeat rate within a session = 0; across two sessions < 5% identical |
| G5 | Works for a global audience | Culturally neutral contexts, unit-agnostic, accessible, runs on low-end devices |
| G6 | Looks and sounds like the reference | UI tokens, layout, journey bar and narration voice match `dsamyak/equal` |

### 2.3 Non-Goals (v1.0)
- No teacher dashboard, accounts, or server-side student data.
- No topics outside graphs from statistics (probability, algebra graphs, geometry are out).
- No multiplayer.
- No user-generated content or free-text chat with an AI.
- Not a replacement for a full Grade 8 statistics unit; it is one lesson module.

---

## 3. Target Users

### 3.1 Primary: the student
- **Age 12–14**, Grade 8 / Year 9 / Secondary 2 equivalents.
- Mixed English fluency (many are second-language readers) → short sentences, narrated text, captions, icons.
- Devices: school Chromebooks, tablets, shared desktops, mid-range phones. Possibly poor connectivity.
- Motivations: progress, mastery, humour, a good story. Dislikes: being talked down to (the reference's Grade 1 tone is *too young*; see 13.2).

### 3.2 Secondary: the teacher / parent
- Wants a self-contained lesson that can be set as classwork or homework.
- Wants a clear end summary (score, badges, weak areas) the student can show.

### 3.3 Personas

| Persona | Need | How the product serves it |
|---|---|---|
| **Aanya, 13 (India)** — confident, fast | Not bored | Stretch tier, boss world, Endless Mode |
| **Diego, 13 (Mexico)** — struggles with fractions/percent | Pie-chart angle maths feels scary | Stepwise scaffolds, calculator-free numbers, visual protractor |
| **Mei, 14 (Singapore)** — second-language reader | Language load | Narration + captions, glossary pop-ups, short sentences |
| **Ms. Okafor (teacher, Nigeria)** | 40 students, one shared projector | Works offline-ish after first load; large UI; no login |

---

## 4. Curriculum Alignment (topic-scoped)

Only content directly relevant to *graphs from statistics* is taken from each framework. The module deliberately uses a **common core** that appears across all of them, and marks anything that is not universal as **Stretch**.

> **Note for the curriculum lead:** the mapping below is by topic strand. Exact standard codes should be confirmed against the current published documents before launch (see OQ-3).

| Framework (examples) | Relevant strand used |
|---|---|
| **Common Core State Standards (USA), Grade 8** | Statistics & Probability: scatter plots, patterns of association, line of best fit, informal fit (8.SP.A) |
| **Cambridge Lower Secondary (Stage 8)** | Handling data: frequency tables, bar/pie/line charts, scatter graphs, averages from tables |
| **UK National Curriculum, KS3** | Statistics: construct and interpret appropriate charts, scatter graphs and correlation, histograms (equal width) |
| **India NCERT, Class 8** | Data Handling: organising data, grouped data, histograms, pie charts |
| **Singapore MOE, Secondary 1–2** | Data analysis: dot diagrams, histograms, mean/median/mode, scatter diagrams |
| **IB MYP (Years 3–4)** | Statistics: choosing and justifying representations, interpreting bivariate data |

### 4.1 Learning Objectives

By the end of the lesson, the student can:

| ID | Objective | Tier | Chapter |
|---|---|---|---|
| LO1 | Distinguish categorical from numerical data; build a frequency table from tally/raw data | Core | 1 |
| LO2 | Draw and read bar charts, including choosing a sensible scale and labelling axes | Core | 1 |
| LO3 | Convert a frequency table to a pie chart by calculating angles; read a pie chart as fractions/percentages | Core | 2 |
| LO4 | Draw and read line graphs for data over time; describe trends; interpolate | Core | 3 |
| LO5 | Group continuous data into class intervals and draw a histogram (equal widths) | Core | 4 |
| LO6 | Draw a histogram with unequal class widths using frequency density | **Stretch** | 4 |
| LO7 | Find/estimate mean, median, mode and range from tables and graphs | Core | 5 |
| LO8 | Plot a scatter graph, describe correlation (positive/negative/none), draw and use a line of best fit | Core | 6 |
| LO9 | Identify outliers and explain their effect | Core | 5, 6 |
| LO10 | Choose the most suitable graph for a given data set and justify the choice | Core | 7 |
| LO11 | Spot and fix misleading graphs (truncated axis, uneven scale, distorted area, cherry-picked range) | Core | 8 |
| LO12 | Build and present a short data story combining the above | Core | 9 |

---

## 5. Pedagogical Approach

### 5.1 Learn-first loop (applied in every chapter)

```
  WONDER          STORY + LEARN        SIMULATE              PLAY               REFLECT
  (curiosity)  →  (concept taught)  →  (guided → free)   →   (randomised     →   (explain,
                                                              practice)           confidence)
```

Within each **chapter**:

1. **Hook** (10–20 s): a question the student can't yet answer.
2. **Learn** (60–120 s): 3–5 narrated *concept cards*, each with an animated worked example on the chapter's data.
3. **Guided simulation:** the simulation runs with scaffolds on (step prompts, snapping, highlighted targets).
4. **Free simulation:** scaffolds off, a new random data set, a goal to hit.
5. **Checkpoint (3 questions):** low-stakes, hints on, no hearts lost.
6. **Unlocks the matching Play world.**

**Rule:** a Play world's questions are never shown until the chapter's Learn cards and simulation completion goal are met.

### 5.2 Teaching model for Grade 8
The reference uses Concrete → Pictorial → Abstract for 6-year-olds. For Grade 8 this becomes **Explore → Explain → Apply → Evaluate**:
- **Explore:** manipulate data and watch the graph react (simulation).
- **Explain:** the narrated card names the idea and the rule.
- **Apply:** randomised questions on new data.
- **Evaluate:** critique a graph (Chapter 8 and boss world), which sits at the top of the cognitive ladder.

### 5.3 Error-aware feedback
Each question generator knows the *misconception* behind each wrong option (e.g. "used frequency instead of angle", "read the wrong axis", "divided by the number of classes instead of the number of data values"). Wrong answers trigger feedback that names the likely mistake.

---

## 6. Story Bible

### 6.1 Premise
The **Global Youth Data Fair** is held every year on **Chartopia**, a floating island where cities from around the world are stitched together by bridges made of axes. This year the Fair's golden **Trophy of Truth** will go to the team whose graphs tell the clearest, most honest story.

But **Professor Fudge**, a charming trickster, keeps posting graphs that look impressive but bend the truth. A team of young **Data Rangers** must travel through eight districts, collect real data, master each type of graph, and finally expose the Professor's tricks at the Grand Fair.

### 6.2 Cast (global, gender- and region-balanced)

| Character | From | Role | Voice/personality |
|---|---|---|---|
| **Sarah** | Canada | Team leader, curious, asks "why?" | Warm, determined |
| **John** | Australia | Weather and sports nut, jokes a lot | Playful |
| **Mike** | United Kingdom | Careful checker of details | Dry humour, precise |
| **Aisha** | Nigeria | Market-stall whiz, loves tallying | Energetic |
| **Mei** | Singapore | Quiet pattern-spotter | Observant |
| **Carlos** | Mexico | Artist; first to smell a dodgy graph | Expressive |
| **Priya** | India | Cricket stats expert | Confident |
| **Hiro** | Japan | Robotics club captain | Calm, methodical |
| **Fatima** | Egypt | Journalist; writes the headlines | Sharp, honest |
| **Liam** | Ireland | Chart-chooser, loves tidy design | Easygoing |
| **Olga** | Poland | Rocket-camp engineer | Straight-talking |
| **LearnFlow** 🤖 | Intellia | The mascot guide (same as reference) | Friendly, encouraging |
| **Professor Fudge** | Everywhere | Antagonist, misleading graphs | Smooth, theatrical, never cruel |

Name rules: always use these or others from the Name Bank (Appendix A); pronouns come from the name bank so narration is grammatical; no stereotypes (every character is competent in maths; roles are not tied to nationality).

### 6.3 Chapter map (story ↔ concept ↔ simulation ↔ Play world)

| Ch. | District (setting) | Characters | Concept | Simulation | Play world |
|---|---|---|---|---|---|
| 1 | **Lagos Night Market** | Aisha, John | Data types, tally, frequency tables, bar charts | **S1 Tally Tent & Bar Builder** | W1 Market Square |
| 2 | **Naples Pizza Festival** | Carlos, Sarah | Pie charts and angles | **S2 Pizza Slicer** | W2 Pizza Planet |
| 3 | **Sydney Weather Tower** | John, Mike | Line graphs, trends, interpolation | **S3 Time Traveller Tracker** | W3 Harbour Watch |
| 4 | **Tokyo Robot Arena** | Hiro, Mei | Grouped data and histograms (+ unequal widths, Stretch) | **S4 Bin Bakery** | W4 Robot Arena |
| 5 | **Mumbai Cricket Academy** | Priya, Aisha | Mean, median, mode, range, outliers from data and graphs | **S5 Balance Beam** | W5 Cricket Crease |
| 6 | **Houston Rocket Camp** | Olga, Sarah | Scatter graphs, correlation, line of best fit | **S6 Scatter Lab** | W6 Launch Pad |
| 7 | **Dublin Design Studio** | Liam, Fatima | Choosing the right graph | **S7 Graph Chooser Studio** | W7 Design Studio |
| 8 | **Rio Carnival** | Carlos, Fatima, Mike | Misleading graphs | **S8 Graph Doctor** | W8 Carnival Clinic |
| 9 | **Chartopia Grand Fair** | All | Capstone: build a data story, defeat Professor Fudge | **S9 Expo Builder** (unlocks after S1–S8) | W9 Mixed Mastery · W10 Professor Fudge's Lair (boss) |

### 6.4 Story beats (what the narration tells, per chapter)

**Intro / Wonder.** *Chartopia's trophy has gone missing from the Fair, and the only clue is a graph that doesn't add up.* The Wonder phase shows the first "mystery graph" (a bar chart whose axis starts at 95, making a tiny difference look huge) and asks, *"Is this team really twice as good?"* Students feel something is off but can't yet say why. That is the learning gap the lesson closes.

**Ch.1 Lagos Night Market.** Aisha runs a stall and John wants to know which snack is most popular. They tally customers all evening. *"Numbers in a pile tell us nothing. Numbers in a table start to talk. Numbers in a graph start to shout."*

**Ch.2 Naples Pizza Festival.** Carlos is judging a pizza vote. Sarah: *"A bar chart tells us how many. A pie chart tells us how much of the whole."* The pizza is sliced by votes.

**Ch.3 Sydney Weather Tower.** John's weather station logs temperature every hour. Mike: *"A graph over time has a direction. Is it going up, down, or just wobbling?"*

**Ch.4 Tokyo Robot Arena.** Hiro's robots complete a course; 40 lap times pour in. *"Too many different numbers. Let's put them in bins."*

**Ch.5 Mumbai Cricket Academy.** Priya's batting scores include one huge outlier. *"Which 'average' tells the truth: mean, median or mode?"*

**Ch.6 Houston Rocket Camp.** Olga wonders whether longer fuel-burn time means higher altitude. Sarah draws a line through the dots. *"Dots that move together tell a story. A line lets us predict the next chapter."*

**Ch.7 Dublin Design Studio.** Liam and Fatima must pick the right graph for six data sets before the Fair's newsletter prints.

**Ch.8 Rio Carnival.** Professor Fudge's float shows his graphs. Carlos: *"Something is off with that bar."* The Rangers learn his five tricks and fix every graph.

**Ch.9 Grand Fair.** The Rangers present honest graphs, face the Professor's last graph, and win the **Trophy of Truth**. Professor Fudge is not destroyed: he is hired as the Fair's "chief graph checker" (an optimistic ending).

### 6.5 Sample narration (tone reference)

Tone is **friendly and clever, not childish**. Short sentences, second person, humour that a 13-year-old will not cringe at.

> **Wonder:** *"This graph says Team Red is twice as good as Team Blue. Is it? Hmm… let's find out."*
> **Ch.1:** *"Aisha has tallied ninety-two customers. Ninety-two tally marks are not easy to read. A frequency table is."*
> **Ch.2:** *"Eighty votes. Carlos got twenty. That's one quarter of the pie, and one quarter of three hundred and sixty degrees is ninety."*
> **Ch.8:** *"See where the bar starts? Not at zero. The Professor cut the bottom off the graph. Sneaky!"*
> **Correct:** *"Nice work. You read that exactly right."*
> **Wrong:** *"Not quite. Check which axis the question is asking about."*

---

## 7. Learner Journey (screens and phases)

Matches the reference app shell: `intro → wonder → story → simulate → play → reflect`, with the 5-step journey bar (Wonder, Story, Simulate, Play, Reflect) and the same top-corner controls.

| Phase | Reference behaviour | Graph Quest behaviour | Target time |
|---|---|---|---|
| **Intro** | Welcome, journey cards, Start | Welcome + chapter map preview + "Resume" if a saved session exists | 0:30 |
| **Wonder** | Curiosity question with discover step | The "mystery graph" teaser and a tap-to-guess poll | 1:30 |
| **Story** | Illustrated narrated slides | **Story + Learn**: per chapter, narrated story panels interleaved with concept cards and worked examples (Section 8) | 12–16 |
| **Simulate** | 3 stations | **Station Map** of 9 simulations (S1–S8 follow each chapter's Learn cards; S9 unlocks last) | 15–20 |
| **Play** | 10 worlds × 10 questions, hearts, XP, streak, stars | 10 worlds × 10 **randomly generated** questions; same hearts, XP, streak, stars | 15–20 |
| **Reflect** | Journal + confidence + certificate | Journal (multiple choice + short note), confidence per chapter, certificate with strengths/next steps | 2–3 |

**Total:** about 45–60 minutes in full; the student can stop after any chapter, since progress is saved.

### 7.1 Navigation and the learn-first gate
- Story/Learn and Simulate are interleaved *by chapter* inside their phases: Chapter N's Learn cards → Simulation N → (Checkpoint) → Play World N unlocked.
- The Play phase is reachable only once at least Chapter 1 is complete; each world unlocks as its chapter completes. Students may jump back to Learn at any time from a "📖 Review the lesson" button on any Play question.
- Skip links exist (as in the reference) but a skipped simulation **does not unlock** its world.

---

## 8. Learn Content (Story + Concept Cards)

Every chapter has 3–5 concept cards. Each card: **title · one-sentence rule · animated worked example on random data · "Try it" micro-interaction · narration**. Key vocabulary is highlighted with tap-for-definition.

### Ch.1 — Frequency tables and bar charts
1. **Types of data:** categorical (snack type) vs numerical (number sold).
2. **Tally → frequency table:** tallies grouped in fives; total row must equal the number of data points.
3. **Bar chart anatomy:** title, labelled axes, equal gaps, equal-width bars, scale starting at zero.
4. **Choosing a scale:** counts by 2s, 5s, 10s depending on the data's maximum.
5. **Reading a bar chart:** "how many more…", "what fraction…".

### Ch.2 — Pie charts
1. **Whole = 360°.** Each category's angle = (frequency ÷ total) × 360.
2. **Worked example** with a total that divides 360 cleanly (e.g. 36, 40, 45, 60, 72, 90, 120).
3. **Reading a pie chart:** angle → fraction → percentage → count.
4. **When pies are a poor choice:** too many slices, similar sizes.

### Ch.3 — Line graphs
1. **Time on the x-axis, quantity on the y-axis;** points joined only when the in-between is meaningful.
2. **Describing trends:** rising, falling, steady, seasonal, sudden jump.
3. **Interpolation:** reading a value between two points; why extrapolation is risky.
4. **Steepness = rate of change** (informal).

### Ch.4 — Grouped data and histograms
1. **Why group:** many different values.
2. **Class intervals:** equal width, no gaps, no overlaps, boundaries (e.g. 10 ≤ x < 20).
3. **Histogram vs bar chart:** bars touch; x-axis is a number line.
4. **Shape:** symmetric, skewed, bimodal.
5. **Stretch:** unequal class widths → **frequency density = frequency ÷ class width**; *area* represents frequency.

### Ch.5 — Averages and spread
1. **Mean** = sum ÷ count (balance point).
2. **Median** = middle value of the ordered list.
3. **Mode** = most frequent.
4. **Range** = max − min.
5. **Outliers** and which average they distort (mean moves most).
6. **Estimating** the mean/median/modal class from a frequency table or histogram.

### Ch.6 — Scatter graphs
1. **Two numerical variables** plotted as points.
2. **Correlation:** positive, negative, none; strong vs weak.
3. **Line of best fit:** passes through the middle of the points, roughly equal points above and below, passes near (mean x, mean y).
4. **Using the line** to predict (inside the range) and why not to predict far outside.
5. **Correlation is not causation.**

### Ch.7 — Choosing the right graph
Decision cards: *Categories → bar; part-of-whole → pie; change over time → line; distribution of numerical data → histogram; two variables' relationship → scatter.*

### Ch.8 — Misleading graphs (the Professor's five tricks)
1. **Truncated axis** (does not start at zero for bars).
2. **Uneven scale** (gaps in axis numbers not equal).
3. **Distorted size** (pictograms/3D effects that scale area or volume instead of length).
4. **Cherry-picked range** (a time window that hides the bigger picture).
5. **Missing or vague labels / unfair comparison** (different scales on dual charts).

### Ch.9 — Putting it together
Planning a data story: question → data → graph choice → build → check honesty → headline.

---

## 9. Simulations

Nine original simulations. Each is **interactive, runs on freshly randomised data, gives instant visual feedback, has a clear success goal, and is playable on touch and keyboard**. Every simulation has two modes: **Guided** (scaffolds, prompts) and **Free** (no scaffolds, new data, a target to meet).

Common to all simulations: LearnFlow mascot reacts; "🔄 New data" button generates a new random data set; "💡 Hint" costs nothing; a **Reset**; success triggers a short celebration and unlocks the next step. No hearts are lost in simulations.

### S1 — Tally Tent & Bar Builder (Chapter 1)
**Idea:** A night-market stall. Customers (animated characters) arrive at the tent one by one and buy a snack. The student must record and then visualise.

**Steps and interactions**
1. **Tally:** each arriving customer carries an icon; the student taps the matching row to add a tally stroke (fifth stroke crosses the four). Wrong row → the stroke wobbles and is rejected. Speed is adjustable (slow/normal), never penalised.
2. **Frequency table:** a table auto-forms; the student types the totals (checked against their tallies) and the grand total.
3. **Bar builder:** the chart frame appears with deliberately *unset* axes. The student chooses the y-axis scale (1, 2, 5, 10 per gridline) from a slider; a bad choice (bars too short or off the chart) is visibly bad and prompts a retry. Then the student **drags each bar's top** to the correct height; it snaps to gridlines (and to half-gridlines in the Stretch tier).
4. **Label check:** drag title, axis labels and units into place (checklist: title ✔, x-label ✔, y-label ✔, zero baseline ✔).
5. **Interrogate:** answer three live questions on the chart (e.g. *"How many more people chose mango than lime?"*).

**Randomisation:** 4–7 categories from a themed pool (snacks, drinks, sports, pets, transport, music), total customers 30–80 (Core) or up to 120 (Stretch), skewed so that no two bars are equal at Core level.
**Success goal:** table totals correct, all bars within ±0 gridline (snap) or ±0.5 (Stretch), and the label checklist complete.
**Feedback examples:** "Your bar for *Mango* is one unit too tall. Check the table."

### S2 — Pizza Slicer (Chapter 2)
**Idea:** A giant pizza is the pie chart. Votes decide the slices.

**Steps and interactions**
1. **Angle maths:** a table shows votes per topping; for each row the student enters the angle (numeric keypad). A **live protractor overlay** shows the angle the student typed; if it disagrees with the data, the slice outline pulses.
2. **Slice drag:** the student drags the radial handle between slices to set each angle; it **snaps to whole degrees** with a live degree readout. Total must reach exactly 360°; the "gap" and "overlap" are shown in red.
3. **Reverse mode:** given a finished pie and the total number of votes, compute each category's count (a "ladder" hint shows angle → fraction → count).
4. **Percent mode:** the readout toggles between degrees, fraction and percentage.
5. **Poor-pie challenge:** a pie with 9 near-identical slices appears; the student drags it into a bar chart with one tap and sees why that reads better.

**Randomisation:** totals chosen from divisors of 360 (e.g. 24, 30, 36, 40, 45, 60, 72, 90, 120) so every angle is a whole number; 3–6 categories.
**Success goal:** all angles correct and total = 360°, plus two reverse questions answered.

### S3 — Time Traveller Tracker (Chapter 3)
**Idea:** A weather tower logs a value each hour (temperature, river level, visitors, battery charge). The student sees data appear through a time-lapse and builds the line graph.

**Steps and interactions**
1. **Plot:** a time-lapse reveals values as a table row appears every second; the student **taps the grid** to plot each point. Points snap to the nearest grid intersection. A wrongly placed point turns amber and shows the intended value on hover (Guided) or only after submission (Free).
2. **Join:** a "connect" toggle joins the dots; the student decides whether joining is meaningful (a discrete-data prompt: "Can you have 2.5 visitors?").
3. **Trend narrator:** drag labelled tags ("steady rise", "sudden drop", "peak at…") onto sections of the line.
4. **Scrubber:** a draggable vertical line reads off values between points (**interpolation**) and warns outside the data range (**extrapolation risk**).
5. **Zoom trap:** a "zoom range" slider shows how the *same data* looks different on a narrow y-axis versus a full one (preview for Chapter 8).

**Randomisation:** 8–14 time points; patterns drawn from templates (steady rise, rise-then-fall, seasonal wave, step change, noisy flat) with noise; value ranges and units vary.
**Success goal:** ≥ 90% of points placed within one grid-cell, trend tags correct, and two interpolation readings within tolerance.

### S4 — Bin Bakery (Chapter 4)
**Idea:** Robot lap times (or student heights, plant growth, reaction times) drop one by one from a conveyor belt into "bins" (class intervals). The student controls the bins and watches the histogram form.

**Steps and interactions**
1. **Sort:** 30–50 raw values appear as balls on a belt. The student sets class intervals with a **bin-width slider** and a **start-point slider**. Balls fall into bins and the histogram builds live.
2. **Bin-width lab:** too few bins hides the shape; too many looks like noise. The student must find a width where the shape is clear (checked by a rule: 5–8 bins and no empty middle bins).
3. **Boundary check:** a "which bin?" mini-challenge with boundary values (e.g. is 20.0 in 10–20 or 20–30?). Rule display: lower boundary included.
4. **Shape naming:** drag a label (symmetric, right-skewed, left-skewed, bimodal) onto the final histogram.
5. **Stretch: unequal widths.** Merge two adjacent bins; the bar height is *recomputed as frequency density* and the student must set the right height. A toggle shows the **area = frequency** overlay (area shaded by count).
6. **Bar chart vs histogram:** a one-tap morph shows why the bars touch.

**Randomisation:** data from a seeded distribution (symmetric, skewed, bimodal); n = 30–50; decimals or integers.
**Success goal:** a valid binning, correct shape label, and boundary mini-challenge 3/3 (and the density task in Stretch).

### S5 — Balance Beam (Chapter 5)
**Idea:** A seesaw with a number line. Every data value is a weight (a cricket score, a pocket-money amount). The mean is where the beam balances.

**Steps and interactions**
1. **Place:** the student drops weights on the beam to match the data. A pivot **slider** lets the student find the balance point by hand; the beam tilts realistically. The balance point *is* the mean.
2. **Reveal:** the exact mean is revealed and compared with the student's pivot position.
3. **Median line:** values sort into a row; the student taps the middle value (even counts → average the middle two).
4. **Mode:** stacked dots form; the tallest stack is highlighted.
5. **Outlier experiment:** the student **drags one weight far right**; the mean pivot moves a lot, the median barely moves, the mode doesn't move. Live readout shows all three. Prompt: *"Which average best describes a typical score now?"*
6. **Missing value:** "Make the mean exactly 40" by choosing the last value (a mini inverse puzzle).

**Randomisation:** 7–15 values, ranges vary by context; the outlier magnitude varies; the mean-target puzzle is constructed to always have a whole-number solution.
**Success goal:** pivot within ±0.5 of the mean, correct median and mode, outlier prompt answered correctly, and the target-mean puzzle solved.

### S6 — Scatter Lab (Chapter 6)
**Idea:** A rocket camp collects pairs (fuel-burn time vs altitude; study hours vs score; temperature vs ice-cream sales; shoe size vs height; age of car vs price).

**Steps and interactions**
1. **Plot pairs:** tap to plot each (x, y) pair from a table with grid snapping.
2. **Correlation meter:** a gauge needle swings between −1 and +1 as the student adds points; labels describe strength and direction. The student classifies the correlation (positive/negative/none, strong/weak).
3. **Line of best fit:** the student **drags the two endpoints** of a line. A live **"fit score"** compares the student's line with the best-fit line (least squares), shown as a 0–100 score and as faint residual lines. The best-fit line passes through (x̄, ȳ), shown as a ✚ marker that the student can use as an anchor.
4. **Predict:** drag a vertical marker to read a prediction; the range outside the data turns hatched ("risky to extrapolate").
5. **Outlier toggle:** tap a point to remove it and watch the correlation meter and line change.
6. **Causation check:** a short scenario ("Ice-cream sales and sunburn are positively correlated; does one cause the other?") with the answer chosen from three explanations.

**Randomisation:** relationship type (positive/negative/none/non-linear-looking noise), strength, n = 10–16, units and contexts vary; occasional outlier injected.
**Success goal:** fit score ≥ 80 on one data set, correlation classified correctly on three data sets, and a valid prediction within tolerance.

### S7 — Graph Chooser Studio (Chapter 7)
**Idea:** A design studio gets six data briefs (a "data card" with the question being asked). The student drops each card on a graph type and a live preview renders it, so the student sees *why* a choice is good or poor.

**Steps and interactions**
1. **Choose:** drag each data card onto one of five graph "frames" (bar, pie, line, histogram, scatter). The preview is generated from the card's real data.
2. **Fit check:** a **"fit meter"** scores the clarity of the preview (e.g. a pie with 12 slices scores low; a line chart of categories scores very low).
3. **Justify:** pick a reason from three ("it shows change over time", "parts of a whole", …).
4. **Customise:** change scale, bar order (sorted vs unsorted), and gridlines to see how design affects readability.
5. **Newsletter layout:** place the six chosen graphs into a newsletter page; the page score rewards a variety of correct choices.

**Randomisation:** briefs drawn from a pool of 30+ data card templates, each with a "best" graph type and acceptable alternatives (so reasonable alternatives get partial credit).
**Success goal:** ≥ 5 of 6 best-fit choices with correct justifications.

### S8 — Graph Doctor (Chapter 8)
**Idea:** A clinic for sick graphs. Professor Fudge's graphs arrive on a gurney with symptoms. The student diagnoses and cures each.

**Steps and interactions**
1. **Inspect:** a toolbelt of **diagnostic tools** (a magnifier for axes, a ruler for gaps, a "zero line" button, a "data label" toggle, a "full time range" slider).
2. **Diagnose:** tap the trick (truncated axis, uneven scale, distorted size, cherry-picked range, dual-axis / unfair comparison, missing labels). Multiple tricks per graph at harder levels.
3. **Cure:** use sliders and toggles to fix the graph: extend the axis to zero, even out the tick marks, convert a 3D/pictogram to flat bars, widen the time window.
4. **Lie meter:** a gauge displays the **"lie factor"** (how much larger the visual effect looks than the true difference in the data). Success is a lie factor within 1 ± 0.1.
5. **Headline writer:** choose the honest headline for the repaired graph from three options.

**Randomisation:** an underlying data set is generated and then *distorted* by a randomly chosen trick generator, so the same fix task has different data every time. The doctor's "patient list" has 5 graphs per round.
**Success goal:** 4 of 5 graphs cured with correct diagnosis.

### S9 — Expo Builder (Chapter 9, capstone)
**Idea:** At the Grand Fair, the student builds a mini data story for a booth.

**Steps and interactions**
1. **Pick a brief:** three random briefs (e.g. *"Is our school getting sunnier?"*, *"Which sport should the club add?"*).
2. **Gather:** a simulated survey / sensor feed produces a data set (the student may re-sample to see variation).
3. **Choose and build:** pick a graph type, set the scale, label it, optionally add a mean/median marker, then place it on the booth wall.
4. **Honesty check:** Professor Fudge's **"Spot-the-Trick" scanner** inspects the graph; any misleading feature is flagged for the student to fix.
5. **Headline and present:** choose a headline and a one-line takeaway; LearnFlow narrates a short "presentation" that reads back the student's choices.
6. **Unlocks the Boss world.**

**Randomisation:** briefs, data and noise are all randomly generated; the scoring is rubric-based (graph type fit, accuracy, labelling, honesty, headline).
**Success goal:** rubric ≥ 80%.

### 9.1 Simulation design principles
- **Direct manipulation:** the student changes a thing and the graph changes immediately.
- **Predict-then-reveal:** where possible, ask for a prediction before showing the result.
- **Instant, specific feedback:** point at the exact bar/point/slice that is wrong.
- **Productive failure:** deliberately bad choices (bad scale, poor binning) are visible and instructive, not blocked.
- **Touch first:** drag has a tap-select-then-tap-target alternative; keyboard arrows move handles by one unit.
- **No time pressure** by default.

---

## 10. Practice (Play Phase): Random Question System

### 10.1 Structure
- **10 worlds × 10 questions = 100 questions per run.**
- Worlds 1–8 map to Chapters 1–8; **World 9 = mixed mastery**, **World 10 = boss (Professor Fudge's Lair)**.
- Same mechanics as the reference: 3 hearts per world, XP, streak 🔥, 1–3 stars, **unlock next world at ≥ 6/10**, bonus challenge on 3 stars.
- **Endless Mode** (after finishing) for unlimited fresh questions.

### 10.2 What "every question is random" means (requirements)
1. **Generated, not stored.** Each question is built at runtime by a generator function from a random seed.
2. **Everything varies:** the data values, number of categories, contexts, character names and pronouns, units, chart colours, order of options, and which value the question asks about.
3. **Answers are computed** from the generated data, never hard-coded; there is one source of truth for the chart and the answer.
4. **Constraints guarantee quality:** e.g. pie totals divide 360 cleanly; no tied maxima unless the question is about modes; medians have a unique answer; scatter data produce a clearly signed correlation when the question requires one.
5. **No repeats in a session:** each question has a *signature* (type + data hash); duplicates are rejected and regenerated.
6. **Seeded:** a run has a seed so a teacher or developer can reproduce a session for debugging; students never see the seed.
7. **Distractors model misconceptions** (Section 5.3), not just "answer ± 1".
8. **Difficulty balanced** within each world (see 10.4).

### 10.3 Question types and interaction formats

| Format | Used for |
|---|---|
| **Multiple choice** (4 options) | Interpretation, "which graph…", "what is the trick…" |
| **Numeric entry** (keypad, tolerance defined per question) | Angles, means, frequency density, predicted values |
| **Click-on-chart** | "Click the tallest bar", "click the outlier", "click where the trend changes" |
| **Build-the-graph (mini)** | Drag 3–6 bars/points/slices to the right values |
| **Fix-the-graph (mini)** | Slide the axis to zero, even the ticks, etc. |
| **Match** | Match graphs to descriptions or data to graph types |
| **Order** | Order steps (e.g. building a pie chart) or sort data to find the median |
| **True / False + justify** | Misleading graph claims, causation |

### 10.4 Question generator catalogue (initial 45 templates for Worlds 1–8; Worlds 9–10 compose them)

| World | Generators (each fully randomised) |
|---|---|
| **W1** Frequency & bar | Read a bar value · Difference between two bars · Fill a missing frequency from the total · Complete a table from tally marks · Choose the sensible scale · Which statement is true of the bar chart |
| **W2** Pie | Angle from frequency · Frequency from angle · Fraction/percentage of a slice · Compare two slices · Find the missing slice angle · Which table matches this pie |
| **W3** Line | Read a value at a time · Find the time at a value · Largest rise between two times · Describe the trend · Interpolate a midpoint · Is joining the points sensible? |
| **W4** Histogram | Frequency of a class · Total from the histogram · Modal class · Which class contains the median · Is this binning valid? · *Stretch:* frequency density / bar height from frequency and width |
| **W5** Averages | Mean from a list · Median (odd/even) · Mode · Range · Effect of an outlier · Missing value for a target mean · Mean from a frequency table |
| **W6** Scatter | Classify the correlation · Predict y from a line of best fit · Identify the outlier · Which line is the best fit? · Correlation vs causation · Is this prediction reliable? |
| **W7** Choose | Pick the best graph for this data · Why is this graph a poor choice? · Match data cards to graphs |
| **W8** Misleading | Name the trick · Why is this graph misleading? · What would fix it? · Estimate the lie factor · Choose the honest headline |
| **W9** Mixed | Draws from W1–W8 with multi-step reasoning (read → calculate → decide) |
| **W10** Boss | Multi-part scenarios: a data set, three graphs, one dishonest; the student identifies, repairs and answers a computed question on the repaired graph |

### 10.5 Difficulty and adaptivity
- Each world has **Easy (3) / Medium (4) / Hard (3)** question slots.
- **Adaptive tilt:** two correct answers in a row shift the next slot's difficulty up one notch within the world's range; two wrong answers in a row shift it down. Hearts are not affected.
- Number ranges grow with difficulty (e.g. frequency totals ≤ 40 → ≤ 120; decimals only at Hard).
- **Stretch** questions (frequency density, unequal widths) appear only in Hard slots and are tagged ⭐ Stretch; they never block world unlocks.

### 10.6 Feedback ladder (follows the reference)
1. **Attempt 1 wrong:** gentle shake; hint 1 (points at the relevant part of the graph).
2. **Attempt 2 wrong:** hint 2 (a worked step) and the relevant part of the chart is highlighted.
3. **Attempt 3 wrong:** the answer is revealed with an animated explanation and the mascot narrates it; no penalty beyond losing the heart.
- **No negative marking.** Encouragement-first wording.

### 10.7 Sample generated question (illustrative)

> *"Mei surveyed 60 students in Singapore about their favourite sport. 24 chose badminton. In a pie chart, what angle should badminton's slice be?"*
> **Answer (computed):** (24 ÷ 60) × 360 = **144°**
> **Distractors:** 24° (used the frequency), 40° (used the percentage), 216° (used the other 36 students)
> **Hint 1:** "Find the fraction of the whole: 24 out of 60."
> **Hint 2:** "Multiply that fraction by 360."
> The next attempt might be *"Priya counted 45 bikes passing the school gate; 12 were red…"* with different data, a different context and different distractors.

---

## 11. Gamification Design

### 11.1 Reward system (aligned with the reference)

| Element | Rule |
|---|---|
| **XP** | 10 XP first-try correct · 7 XP second try · 5 XP with a hint used · +5 bonus per correct answer when streak ≥ 5 · simulation completion awards 25–50 XP |
| **Hearts** | 3 per world; lose one per question not solved within three attempts; hearts refill on starting a new world |
| **Streak 🔥** | Consecutive first-try correct answers; milestone sound/animation at 5, 10 |
| **Stars** | Per world: ≥ 90% = 3⭐, ≥ 70% = 2⭐, ≥ 50% = 1⭐ |
| **Unlock** | ≥ 6/10 to open the next world; 3⭐ unlocks a 3-question Bonus Challenge |
| **Rank** | Intern Ranger → Data Ranger → Senior Ranger → Chief Data Ranger (by total XP) |

### 11.2 Badges

| Badge | How to earn |
|---|---|
| 🧭 **Chartopia Explorer** | Finish Wonder and the Chapter 1 story |
| 📊 **Bar Builder** | Complete S1 with all bars exact on first try |
| 🍕 **Pie Pro** | Complete S2 without a wrong angle |
| ⏱️ **Time Traveller** | Complete S3 with every point placed in one go |
| 🧱 **Bin Boss** | Find a valid binning in S4 in under three adjustments |
| ⚖️ **Balance Master** | Pivot within ±0.1 of the mean in S5 |
| 🚀 **Line Legend** | Fit score ≥ 95 in S6 |
| 🎨 **Chart Chooser** | 6/6 best-fit choices in S7 |
| 🩺 **Graph Doctor** | Cure all 5 patients in S8 with the right diagnosis |
| 💎 **Perfect World** | 10/10 in any world |
| 🔥 **Streak Star** | 10 correct in a row |
| 🕵️ **Trick Spotter** | Correctly name 10 misleading-graph tricks |
| 🏆 **Trophy of Truth** | Defeat the boss world |
| 🌟 **Full Journey** | Complete all phases |

### 11.3 Mascot: LearnFlow 🤖
Same robot as the reference. Moods: idle · curious · happy · thinking · celebrating · encouraging. Appears in the Wonder hook, each chapter intro, simulation feedback, Play feedback and Reflect. LearnFlow never mocks; Professor Fudge is the only "cheeky" voice, and he loses gracefully.

---

## 12. Audio and Narration Design

Audio follows the reference pipeline (`src/utils/audio.js`, `audioMap.js`, `narration.js`, `scripts/generate_audio.js`, `api/elevenlabs.js`).

### 12.1 Voice
- **ElevenLabs only.** Voice **Alice** (`Xb7hH8MSUJpSbSDYk0k2`), model `eleven_multilingual_v2`.
- Seven speech styles with the **same ElevenLabs voice-setting presets** as the reference: statement, question, encouragement, emphasis, thinking, celebration, instruction.
- Story characters are **not** voiced separately in v1; Alice reads narration and dialogue, with the dialogue attributed on-screen ("Sarah: …"). *(Multi-voice casting is a possible later upgrade, OQ-5.)*

### 12.2 Content types

| Type | Delivery |
|---|---|
| **Fixed narration:** intro, Wonder, Story, concept cards, simulation instructions and prompts, Reflect, badge text, world names | **Pre-generated .mp3** committed to `public/assets/audio/`, mapped by exact text |
| **Dynamic narration:** randomly generated question text and feedback that includes data | **Generated at runtime** via the secure `/api/elevenlabs` endpoint, cached for the session (and on the device) |
| **Sound effects:** correct, wrong, streak, badge, click | Synthesised tones (as in the reference) |

### 12.3 Rules
1. **1:1 parity:** what is spoken is exactly what is on screen (captions are always visible).
2. **Spoken-form normalisation** for dynamic text: numbers, ranges ("10–20" → "ten to twenty"), symbols ("°" → "degrees", "≤" → "at most"), units, and the term "frequency density" are converted to speakable text so the audio is natural.
3. **Narration never blocks** interaction: any tap can interrupt and skip.
4. **Mute toggle** at the top-right (as in the reference), plus a per-question 🔊 "read it to me" button.
5. **Auto-read** of questions is on by default for the first world only, then follows the student's choice (to control dynamic-audio cost and avoid fatigue).
6. **Graceful failure:** if audio can't load, the lesson continues silently with captions; no error is shown to the student.
7. **Browser autoplay:** audio starts only after the first tap on "Start" (the Intro screen's button).

### 12.4 Narration script coverage (estimates)
~120 fixed lines for the intro, Wonder, 9 chapters of Story + Learn, simulation prompts, world names, and Reflect; generated by one script from a single narration manifest (see TRD §8).

---

## 13. UI/UX Requirements

**The UI must strictly follow the reference (`equal-tau.vercel.app` / `dsamyak/equal`).** The same shell, tokens and component patterns are reused; only content and the simulation canvases are new.

### 13.1 Design system (inherited from the reference `index.css`)

| Token | Value |
|---|---|
| Background | `#0a0a2e` → `#2d1b69` → `#1a0a3e` → `#0d1b3e` diagonal gradient |
| Card | `rgba(30,30,100,0.7)` glassmorphism, 24px radius, blur(20px) |
| Accent gold | `#ffc107` / `#ffd54f` / `#f9a825` (primary buttons, active states) |
| Success / error / coral | `#4caf50` / `#ef5350` / `#ff7043` |
| Purple | `#2d1b69`, `#4a2c8a`, `#7c5cbf` |
| Fonts | **Fredoka** (display), **Nunito** (body) |
| Radii | 8 / 16 / 24 / 32 px |
| Motion | 0.3s cubic-bezier(0.4,0,0.2,1); shake, pulse, celebrate, wobble keyframes |

### 13.2 Layout and components reused as-is
- **Floating background symbols** (the reference's floating numbers become floating *chart glyphs and numbers*: ▮ ◔ ∿ ⋰ 1 2 3).
- **Journey bar** (top, centred): Wonder 🔍 · Story 📖 · Simulate 🧪 · Play 🎮 · Reflect 📓, with active (gold) and completed (green) states.
- **🏠 Home** (top-left) and **🔊 audio toggle** (top-right).
- **Glass cards**, **gold primary buttons**, outline secondary buttons.
- **Play HUD:** hearts, XP, streak; **world map** with locked/unlocked/starred worlds; **question card** with options grid; **hint** line; **feedback** banner with XP pop-up; **mascot + speech bubble**.
- **Intro screen:** curriculum badge, title, mascot with speech bubble, description, feature cards, "Start" button.
- **Reflect screen:** quiz-style recap, confidence rating, certificate.

### 13.3 Adaptations for Grade 8 (the only intentional differences)
- **Tone and copy** are older and wittier; emoji used as accents, not as the main content.
- **Illustrations:** semi-flat story panels (not toddler clip-art); characters drawn in a consistent style; each chapter has a district backdrop.
- **Typography scale** slightly smaller in dense simulation panels; charts use high-contrast, colour-blind-safe palettes on the dark background.
- **Simulation canvas:** a large central glass card, with a "toolbelt" on one side and a "mission" panel on the other, which collapse below the chart on narrow screens.

### 13.4 Responsive behaviour
- **Tablet / desktop first** (≥ 768 px) for the simulations; **phones ≥ 375 px** supported with stacked layouts and larger touch handles.
- Chart handles minimum 44 × 44 px hit area.
- Works in landscape and portrait; the app container scrolls vertically, never horizontally.

### 13.5 Embedding at intelliasg.com
- Delivered as a **single-page web app embeddable via iframe** (preferred) or a script bundle, in the lesson page that the supplied link points to.
- The visual wrapper matches the Intellia SG lesson page (width 100%, rounded corners, internal scroll).
- Fires completion events to the host page (TRD §13).

---

## 14. Accessibility and Inclusivity

- **WCAG 2.1 AA** contrast for all text; charts rely on **shape/pattern/labels as well as colour** (colour-blind safe).
- Every drag has a **tap/keyboard alternative**; handles move one unit with arrow keys and show a live value readout.
- All charts expose an **accessible data table** (a "View as table" toggle) and an `aria-label` summary.
- Captions always on; narration optional.
- **No time pressure**; any timers are opt-in.
- **Reduced motion** setting respected (disables floating background and large animations).
- **Global-friendly content:** no region-specific currency symbols unless the context sets one; decimal separators follow a configurable setting (default "."); dates avoid ambiguous formats; sports and foods are varied and neutral; no religious or political contexts.
- **Names and pronouns** are drawn from the Name Bank so narration remains grammatically correct.

---

## 15. Content and Localisation

- Language: **English (International)**, simple syntax; sentences ≤ 20 words where possible.
- All learner-facing strings stored in one content file to enable future translation (v2).
- A glossary with ~25 terms (frequency, class interval, outlier, correlation, etc.), each defined in one sentence and narrated.
- Spelling: neutral international English where possible (e.g. "colour" vs "color" uses a single setting).

---

## 16. Success Criteria and Analytics

### 16.1 Release criteria (v1.0)
- All nine simulations playable on desktop, tablet and phone with touch and keyboard.
- All 45 generators produce valid, solvable, non-duplicate questions across 10,000 simulated runs with 0 failures (automated test).
- All fixed narration present as .mp3 with 1:1 text parity (automated check).
- Visual match review against `equal-tau.vercel.app` signed off.
- Lighthouse performance ≥ 80 on a mid-range mobile profile; first load ≤ 3 s on a 4G connection (excluding audio).
- Axe accessibility scan: 0 critical issues.

### 16.2 Learning and engagement metrics (post-launch, anonymous and local-first)
Chapter completion rate, simulation completion and retry rate, Play accuracy by world and by generator, most-missed misconceptions, hint usage, session length, drop-off point. See TRD §14 for the privacy design.

---

## 17. Out of Scope (v1.0)
Accounts and teacher dashboards · multiplayer · languages other than English · offline installable app (PWA) · user-uploaded data sets · probability, algebraic graphs and geometry · voiced individual characters · AI chat tutor.

---

## 18. Risks and Open Questions

| ID | Item | Impact | Proposed handling |
|---|---|---|---|
| **OQ-1** | The upload link reads "…/grade-8-math" but its URL is `…/courses/grade-7-`. Which exact URL/slug should the page use? | Wrong embed path | Confirm the final URL before deploying; the build is path-agnostic |
| **OQ-2** | The **audio reference file** ("audio should be like the provided file") was not attached to the request; the audio spec here mirrors the audio code in `dsamyak/equal` (ElevenLabs Alice, pre-generated mp3 + dynamic generation) | Possible mismatch with the intended voice/pipeline | Share the file; adjust §12 and TRD §8 if it differs |
| **OQ-3** | Exact standard codes per framework | Alignment claims | Curriculum lead to verify (§4) |
| **OQ-4** | Cost of dynamic ElevenLabs audio for random questions | Budget | Cache + on-demand reading + auto-read only in World 1 (§12.3); confirm budget |
| **OQ-5** | Multi-voice casting for characters | Production cost | Defer to v1.1 |
| **OQ-6** | Should Stretch content (unequal-width histograms) be included in the base release? | Scope | Included as optional ⭐ tier; can be hidden by a flag |
| **R1** | Nine simulations is a large build | Schedule | Phase delivery (TRD §18); S1, S2, S6 first |
| **R2** | Random generators can produce awkward data | Quality | Constraint-based generation + automated property tests |
| **R3** | Grade 8 audience may find the reference's playful UI childish | Engagement | Older tone and illustration, same shell (§13.3) |

---

## Appendix A — Name Bank (global, pronoun-tagged)

| Name | Pronoun | Name | Pronoun | Name | Pronoun |
|---|---|---|---|---|---|
| John | he | Sarah | she | Mike | he |
| Aisha | she | Mei | she | Carlos | he |
| Priya | she | Hiro | he | Fatima | she |
| Liam | he | Olga | she | Omar | he |
| Emma | she | Lucas | he | Zara | she |
| Kofi | he | Amara | she | Diego | he |
| Yuki | she | Ivan | he | Chloe | she |
| Arjun | he | Nia | she | Mateo | he |

*(Extend freely; the question generator picks 1–2 per question and the narration follows the pronoun tag.)*

## Appendix B — Context Pool (themes for random data)
Snacks · drinks · sports · pets · transport to school · music genres · weather (temperature, rainfall, wind) · river level · app usage · plant growth · reaction time · robot lap time · cricket/basketball/football scores · test scores · recycling · pocket money · screen time · sleep hours · rocket altitude · car age and price · shoe size and height.
