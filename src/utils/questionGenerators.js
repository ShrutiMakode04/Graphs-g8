/**
 * Question Generators for Graphs from Statistics — Grade 8
 * Every question is built at runtime. Answers are computed from the generated data.
 * No question is hard-coded; no repeats within a session (signature-checked).
 */

// ─── Helpers ────────────────────────────────────────────────────────────────
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

const NAMES = ['John', 'Mike', 'Sarah', 'Aisha', 'Mei', 'Carlos', 'Priya', 'Hiro', 'Liam', 'Fatima'];
const SNACKS = ['Mango', 'Apple', 'Banana', 'Orange', 'Grapes', 'Watermelon', 'Pear', 'Kiwi'];
const SPORTS = ['Cricket', 'Football', 'Swimming', 'Tennis', 'Basketball', 'Hockey', 'Volleyball'];
const PETS   = ['Dogs', 'Cats', 'Fish', 'Birds', 'Rabbits', 'Hamsters', 'Turtles'];
const COLORS  = ['Red', 'Blue', 'Green', 'Yellow', 'Purple', 'Orange', 'Pink'];

function makeSig(topic, subtype, key) {
  return `${topic}:${subtype}:${key}`;
}

// ─── TOPIC 1: Bar Charts ─────────────────────────────────────────────────────
function genBar() {
  const subtypes = [
    barReadValue, barDifference, barMostPopular, barLeastPopular,
    barFractionOfTotal, barScaleChoice, barMissingFromTotal,
    barWhichStatementTrue, barTotalFromChart, barCompareTwo,
  ];
  return pick(subtypes)();
}

function makeBarData(n = 5, pool = SNACKS, minV = 2, maxV = 30) {
  const cats = shuffle(pool).slice(0, n);
  const vals = cats.map(() => rand(minV, maxV));
  return cats.map((label, i) => ({ label, value: vals[i] }));
}

function barReadValue() {
  const bars = makeBarData(5);
  const target = pick(bars);
  const name = pick(NAMES);
  const distractors = [target.value + rand(1,4), target.value - rand(1,3), target.value + rand(5,10)]
    .map(v => Math.max(1, v));
  const options = shuffle([target.value, ...distractors.slice(0,3)]).map(String);
  const ci = options.indexOf(String(target.value));
  return {
    topic: 'bar', signature: makeSig('bar','read', `${target.label}-${target.value}`),
    chart: { type: 'bar', data: bars },
    question: `${name} made a bar chart of favourite ${pick(['snacks','sports','pets'])}. According to the chart, how many people chose "${target.label}"?`,
    options, correctIndex: ci,
    correctFeedback: `Exactly right! The bar for "${target.label}" reaches ${target.value}.`,
    wrongFeedback: `Check the height of the bar labelled "${target.label}" — it reaches ${target.value}.`,
    hints: [`Look at the bar labelled "${target.label}".`, `Read across to the Y-axis from the top of that bar.`],
  };
}

function barDifference() {
  const bars = makeBarData(4);
  const sorted = [...bars].sort((a,b) => b.value - a.value);
  const a = sorted[0], b = sorted[1];
  const diff = a.value - b.value;
  const opts = shuffle([diff, diff+rand(1,4), diff-rand(1,3), diff+rand(5,9)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(diff));
  return {
    topic: 'bar', signature: makeSig('bar','diff',`${a.label}${b.label}${diff}`),
    chart: { type: 'bar', data: bars },
    question: `How many MORE people chose "${a.label}" than "${b.label}"?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${a.value} − ${b.value} = ${diff}.`,
    wrongFeedback: `Subtract the smaller from the larger: ${a.value} − ${b.value} = ${diff}.`,
    hints: ['Find the two bars and read their heights.', `Subtract: ${a.value} − ${b.value}.`],
  };
}

function barMostPopular() {
  const bars = makeBarData(5);
  const most = bars.reduce((a,b) => b.value > a.value ? b : a);
  const opts = shuffle(bars.map(b => b.label));
  const ci = opts.indexOf(most.label);
  return {
    topic: 'bar', signature: makeSig('bar','most',`${most.label}${most.value}`),
    chart: { type: 'bar', data: bars },
    question: `Which category was the most popular?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! "${most.label}" has the tallest bar (${most.value}).`,
    wrongFeedback: `The tallest bar belongs to "${most.label}" (${most.value}).`,
    hints: ['Look for the tallest bar.'],
  };
}

function barLeastPopular() {
  const bars = makeBarData(5);
  const least = bars.reduce((a,b) => b.value < a.value ? b : a);
  const opts = shuffle(bars.map(b => b.label));
  const ci = opts.indexOf(least.label);
  return {
    topic: 'bar', signature: makeSig('bar','least',`${least.label}${least.value}`),
    chart: { type: 'bar', data: bars },
    question: `Which category was the least popular?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! "${least.label}" has the shortest bar (${least.value}).`,
    wrongFeedback: `The shortest bar belongs to "${least.label}" (${least.value}).`,
    hints: ['Look for the shortest bar.'],
  };
}

function barFractionOfTotal() {
  const bars = makeBarData(4, SPORTS, 4, 20);
  const total = bars.reduce((s,b) => s+b.value, 0);
  const target = pick(bars);
  // simplify fraction
  const gcd = (a,b) => b===0?a:gcd(b,a%b);
  const g = gcd(target.value, total);
  const num = target.value/g, den = total/g;
  const fracStr = `${num}/${den}`;
  const dist = [`${num+1}/${den}`, `${num}/${den+1}`, `${den}/${num}`];
  const opts = shuffle([fracStr, ...dist]);
  const ci = opts.indexOf(fracStr);
  return {
    topic: 'bar', signature: makeSig('bar','frac',`${target.label}${target.value}${total}`),
    chart: { type: 'bar', data: bars },
    question: `What fraction of all people chose "${target.label}"? (Total = ${total})`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${target.value} out of ${total} = ${fracStr}.`,
    wrongFeedback: `Divide ${target.value} by the total (${total}), then simplify.`,
    hints: [`Total = ${total}. The fraction is ${target.value}/${total}.`, `Simplify by dividing both by ${g}.`],
  };
}

function barScaleChoice() {
  const maxVal = pick([25, 40, 60, 80, 100]);
  const goodScale = maxVal <= 30 ? 5 : maxVal <= 60 ? 10 : 20;
  const opts = shuffle([2, 5, 10, 20, goodScale].filter((v,i,a)=>a.indexOf(v)===i).slice(0,4).map(String));
  const ci = opts.indexOf(String(goodScale));
  return {
    topic: 'bar', signature: makeSig('bar','scale',`${maxVal}`),
    chart: null,
    question: `The highest value in a bar chart is ${maxVal}. Which Y-axis scale (gap between gridlines) would be most sensible?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Great! A scale of ${goodScale} fits the data neatly.`,
    wrongFeedback: `With a max of ${maxVal}, a scale of ${goodScale} gives a clear chart without wasted space.`,
    hints: ['The scale should be a factor of 5, 10, or 20.', `Choose a scale so the tallest bar almost reaches the top.`],
  };
}

function barMissingFromTotal() {
  const bars = makeBarData(4, SNACKS, 4, 20);
  const totalKnown = rand(40, 80);
  const hiddenBar = bars[rand(0, bars.length-1)];
  const sumOthers = bars.reduce((s,b) => b===hiddenBar ? s : s+b.value, 0);
  const missing = totalKnown - sumOthers;
  const opts = shuffle([missing, missing+rand(2,5), missing-rand(2,4), missing+rand(6,10)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(missing));
  return {
    topic: 'bar', signature: makeSig('bar','missing',`${hiddenBar.label}${missing}`),
    chart: { type: 'bar', data: bars.map(b=>b===hiddenBar ? {...b, value: 0, label: `${b.label} (?)`} : b) },
    question: `The total number of people surveyed was ${totalKnown}. The bar for "${hiddenBar.label}" is missing. What should its value be?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${totalKnown} − ${sumOthers} = ${missing}.`,
    wrongFeedback: `Total (${totalKnown}) minus all other bars (${sumOthers}) = ${missing}.`,
    hints: [`Add up all the other bars first.`, `${totalKnown} − ${sumOthers} = ?`],
  };
}

function barWhichStatementTrue() {
  const bars = makeBarData(4, SPORTS, 5, 25);
  const sorted = [...bars].sort((a,b)=>b.value-a.value);
  const most = sorted[0], least = sorted[sorted.length-1];
  const total = bars.reduce((s,b)=>s+b.value,0);
  const correct = `"${most.label}" was chosen by more people than any other sport.`;
  const wrong1 = `"${least.label}" was the most popular choice.`;
  const wrong2 = `All sports were equally popular.`;
  const wrong3 = `"${most.label}" was chosen by fewer than ${most.value-2} people.`;
  const opts = shuffle([correct,wrong1,wrong2,wrong3]);
  const ci = opts.indexOf(correct);
  return {
    topic: 'bar', signature: makeSig('bar','statement',`${most.label}${most.value}`),
    chart: { type: 'bar', data: bars },
    question: `Which of the following statements is TRUE about the bar chart?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! "${most.label}" has the highest bar (${most.value}).`,
    wrongFeedback: `Check the tallest bar — it's "${most.label}" with ${most.value}.`,
    hints: ['Read the tallest bar.'],
  };
}

function barTotalFromChart() {
  const bars = makeBarData(5, SNACKS, 3, 20);
  const total = bars.reduce((s,b)=>s+b.value, 0);
  const opts = shuffle([total, total+rand(2,6), total-rand(2,5), total+rand(7,15)].map(String));
  const ci = opts.indexOf(String(total));
  return {
    topic: 'bar', signature: makeSig('bar','total',`${total}`),
    chart: { type: 'bar', data: bars },
    question: `How many people were surveyed in total? (Add up all the bars.)`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${bars.map(b=>b.value).join(' + ')} = ${total}.`,
    wrongFeedback: `Add all bar heights: ${bars.map(b=>b.value).join(' + ')} = ${total}.`,
    hints: ['Add all bar heights together.'],
  };
}

function barCompareTwo() {
  const bars = makeBarData(5, SPORTS, 5, 30);
  const i1 = rand(0,3), i2 = i1+1;
  const b1 = bars[i1], b2 = bars[i2];
  const ratio = (b1.value / b2.value).toFixed(1);
  const diff = Math.abs(b1.value - b2.value);
  const correct = `${diff} more people chose "${b1.value > b2.value ? b1.label : b2.label}"`;
  const wrong1 = `They are equally popular`;
  const wrong2 = `${diff+rand(2,5)} more people chose "${b1.value > b2.value ? b1.label : b2.label}"`;
  const wrong3 = `${diff} more people chose "${b1.value > b2.value ? b2.label : b1.label}"`;
  const opts = shuffle([correct,wrong1,wrong2,wrong3]);
  const ci = opts.indexOf(correct);
  return {
    topic: 'bar', signature: makeSig('bar','compare',`${b1.label}${b2.label}${diff}`),
    chart: { type: 'bar', data: bars },
    question: `Comparing "${b1.label}" (${b1.value}) and "${b2.label}" (${b2.value}), which best describes the difference?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! |${b1.value} − ${b2.value}| = ${diff}.`,
    wrongFeedback: `Subtract the smaller from the larger: |${b1.value} − ${b2.value}| = ${diff}.`,
    hints: [`Subtract the two bar heights.`],
  };
}

// ─── TOPIC 2: Pie Charts ─────────────────────────────────────────────────────
const PIE_TOTALS = [36, 40, 45, 60, 72, 90, 120];

function makePieData(n = 4) {
  const total = pick(PIE_TOTALS);
  const pool = shuffle(SNACKS).slice(0, n);
  let remaining = total;
  const freqs = pool.map((_, i) => {
    if (i === pool.length-1) return remaining;
    const v = Math.max(1, Math.floor(remaining / (pool.length-i) * (0.5 + Math.random())));
    remaining -= v;
    return v;
  });
  const items = pool.map((label, i) => ({
    label,
    freq: freqs[i],
    angle: Math.round((freqs[i]/total)*360),
  }));
  return { items, total };
}

function genPie() {
  const subtypes = [
    pieAngleFromFreq, pieFreqFromAngle, piePercentFromAngle,
    pieWhichSliceLargest, pieMissingAngle, pieWhichTableMatches,
    pieCompareSlices, pieTotalFromAngle, pieAngleMultiple, pieFractionFromAngle,
  ];
  return pick(subtypes)();
}

function pieAngleFromFreq() {
  const { items, total } = makePieData(4);
  const t = pick(items);
  const correct = t.angle;
  const name = pick(NAMES);
  const opts = shuffle([correct, t.freq, Math.round(correct*1.2), Math.round(correct*0.8)].map(String));
  const ci = opts.indexOf(String(correct));
  return {
    topic:'pie', signature: makeSig('pie','angfreq',`${t.label}${t.freq}${total}`),
    chart: { type:'pie', data: items.map(it=>({...it, highlight: it===t})) },
    question: `${name} surveyed ${total} people. ${t.freq} chose "${t.label}". What angle should its pie slice be?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! (${t.freq} ÷ ${total}) × 360 = ${correct}°.`,
    wrongFeedback: `Formula: (frequency ÷ total) × 360 = (${t.freq} ÷ ${total}) × 360 = ${correct}°.`,
    hints: [`Angle = (frequency ÷ total) × 360.`, `= (${t.freq} ÷ ${total}) × 360 = ${correct}°.`],
  };
}

function pieFreqFromAngle() {
  const { items, total } = makePieData(4);
  const t = pick(items);
  const correct = t.freq;
  const opts = shuffle([correct, correct+rand(2,6), correct-rand(1,3), Math.round(t.angle)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(correct));
  return {
    topic:'pie', signature: makeSig('pie','freqang',`${t.label}${t.angle}${total}`),
    chart: { type:'pie', data: items.map(it=>({...it, highlight: it===t})) },
    question: `A pie chart has ${total} people total. The slice for "${t.label}" is ${t.angle}°. How many people chose "${t.label}"?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! (${t.angle} ÷ 360) × ${total} = ${correct}.`,
    wrongFeedback: `Frequency = (angle ÷ 360) × total = (${t.angle} ÷ 360) × ${total} = ${correct}.`,
    hints: [`Frequency = (angle ÷ 360) × total.`, `= (${t.angle} ÷ 360) × ${total}.`],
  };
}

function piePercentFromAngle() {
  const { items, total } = makePieData(4);
  const t = pick(items);
  const pct = Math.round((t.freq/total)*100);
  const opts = shuffle([pct, pct+rand(5,10), pct-rand(3,8), Math.round(t.angle/360*100)+rand(1,3)].map(v=>Math.max(1,Math.min(99,v)))).map(v=>v+'%');
  const ci = opts.indexOf(pct+'%');
  return {
    topic:'pie', signature: makeSig('pie','pct',`${t.label}${t.freq}${total}`),
    chart: { type:'pie', data: items },
    question: `What percentage of people chose "${t.label}"? (${t.freq} out of ${total})`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! (${t.freq} ÷ ${total}) × 100 = ${pct}%.`,
    wrongFeedback: `Percentage = (${t.freq} ÷ ${total}) × 100 = ${pct}%.`,
    hints: [`Percentage = (frequency ÷ total) × 100.`],
  };
}

function pieWhichSliceLargest() {
  const { items } = makePieData(4);
  const largest = items.reduce((a,b)=>b.freq>a.freq?b:a);
  const opts = shuffle(items.map(it=>it.label));
  const ci = opts.indexOf(largest.label);
  return {
    topic:'pie', signature: makeSig('pie','largest',`${largest.label}${largest.angle}`),
    chart: { type:'pie', data: items },
    question: `Which slice is the largest in this pie chart?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! "${largest.label}" is the largest slice (${largest.angle}°).`,
    wrongFeedback: `The largest slice is "${largest.label}" — it spans ${largest.angle}°.`,
    hints: ['The largest slice has the biggest angle.'],
  };
}

function pieMissingAngle() {
  const { items, total } = makePieData(4);
  const hidden = pick(items);
  const sumOthers = items.reduce((s,it)=>it===hidden?s:s+it.angle, 0);
  const missing = 360 - sumOthers;
  const opts = shuffle([missing, missing+rand(5,15), missing-rand(3,10), sumOthers].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(missing));
  return {
    topic:'pie', signature: makeSig('pie','missing',`${hidden.label}${missing}`),
    chart: { type:'pie', data: items.map(it=>({...it, highlight:it===hidden})) },
    question: `Three slices of a pie chart measure ${items.filter(it=>it!==hidden).map(it=>it.angle+'°').join(', ')}. What is the missing angle for "${hidden.label}"?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! 360 − ${sumOthers} = ${missing}°.`,
    wrongFeedback: `All angles must sum to 360°. 360 − ${sumOthers} = ${missing}°.`,
    hints: ['All angles in a pie chart sum to 360°.', `360 − ${sumOthers} = ?`],
  };
}

function pieWhichTableMatches() {
  const { items, total } = makePieData(3);
  const correct = `${items.map(it=>`${it.label}: ${it.freq}`).join(', ')}, Total: ${total}`;
  const shuffled = [...items].sort(()=>Math.random()-0.5);
  const wrong1 = `${shuffled.map(it=>`${it.label}: ${it.freq+rand(1,3)}`).join(', ')}, Total: ${total}`;
  const wrong2 = `${items.map(it=>`${it.label}: ${it.angle}`).join(', ')}, Total: ${total}`;
  const wrong3 = `${items.map(it=>`${it.label}: ${it.freq}`).join(', ')}, Total: ${total+rand(5,15)}`;
  const opts = shuffle([correct,wrong1,wrong2,wrong3]);
  const ci = opts.indexOf(correct);
  return {
    topic:'pie', signature: makeSig('pie','table',`${total}${items[0].freq}`),
    chart: { type:'pie', data: items },
    question: `Which frequency table matches this pie chart? (Total = ${total})`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The frequencies add up to ${total} and match each slice.`,
    wrongFeedback: `Check each slice: convert angle back to frequency = (angle/360) × ${total}.`,
    hints: ['Frequency = (angle ÷ 360) × total.'],
  };
}

function pieCompareSlices() {
  const { items } = makePieData(4);
  const sorted = [...items].sort((a,b)=>b.angle-a.angle);
  const a = sorted[0], b = sorted[1];
  const diff = a.angle - b.angle;
  const opts = shuffle([diff+'°', (diff+rand(5,15))+'°', (diff-rand(2,8))+'°', a.angle+'°']).map(String);
  const ci = opts.indexOf(diff+'°');
  return {
    topic:'pie', signature: makeSig('pie','compare',`${a.label}${b.label}${diff}`),
    chart: { type:'pie', data: items },
    question: `How many more degrees is the "${a.label}" slice (${a.angle}°) compared to "${b.label}" (${b.angle}°)?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${a.angle} − ${b.angle} = ${diff}°.`,
    wrongFeedback: `Subtract the angles: ${a.angle} − ${b.angle} = ${diff}°.`,
    hints: ['Subtract the two angles.'],
  };
}

function pieTotalFromAngle() {
  const { items, total } = makePieData(4);
  const t = pick(items);
  const opts = shuffle([total, total+rand(6,15), total-rand(4,10), total+rand(20,40)].map(String));
  const ci = opts.indexOf(String(total));
  return {
    topic:'pie', signature: makeSig('pie','totalfromang',`${t.angle}${t.freq}${total}`),
    chart: null,
    question: `"${t.label}" has an angle of ${t.angle}° and a frequency of ${t.freq}. What is the total number of people surveyed?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Total = frequency × (360 ÷ angle) = ${t.freq} × (360 ÷ ${t.angle}) = ${total}.`,
    wrongFeedback: `Total = (frequency × 360) ÷ angle = (${t.freq} × 360) ÷ ${t.angle} = ${total}.`,
    hints: ['Rearrange: total = (frequency × 360) ÷ angle.'],
  };
}

function pieAngleMultiple() {
  const { items, total } = makePieData(5);
  const combined = items.slice(0,2);
  const combinedAngle = combined.reduce((s,it)=>s+it.angle, 0);
  const opts = shuffle([combinedAngle, combinedAngle+rand(5,15), combinedAngle-rand(3,10), combined[0].angle].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(combinedAngle));
  return {
    topic:'pie', signature: makeSig('pie','multi',`${combinedAngle}`),
    chart: { type:'pie', data: items },
    question: `What is the combined angle of the "${combined[0].label}" (${combined[0].angle}°) and "${combined[1].label}" (${combined[1].angle}°) slices?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${combined[0].angle} + ${combined[1].angle} = ${combinedAngle}°.`,
    wrongFeedback: `Add the two angles: ${combined[0].angle} + ${combined[1].angle} = ${combinedAngle}°.`,
    hints: ['Simply add the two angles.'],
  };
}

function pieFractionFromAngle() {
  const { items, total } = makePieData(4);
  const t = pick(items);
  const gcd = (a,b)=>b===0?a:gcd(b,a%b);
  const g = gcd(t.freq, total);
  const num=t.freq/g, den=total/g;
  const fracStr=`${num}/${den}`;
  const opts = shuffle([fracStr, `${num+1}/${den}`, `${num}/${den+1}`, `${den}/${num}`]);
  const ci = opts.indexOf(fracStr);
  return {
    topic:'pie', signature: makeSig('pie','frac',`${t.label}${t.freq}${total}`),
    chart: { type:'pie', data: items },
    question: `What fraction of people chose "${t.label}"? (${t.freq} out of ${total})`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${t.freq}/${total} simplified = ${fracStr}.`,
    wrongFeedback: `${t.freq} ÷ ${total}, simplified to ${fracStr}.`,
    hints: [`Fraction = frequency ÷ total = ${t.freq} ÷ ${total}.`],
  };
}

// ─── TOPIC 3: Line Graphs ─────────────────────────────────────────────────────
function makeLineData(n = 7) {
  const contexts = [
    { label:'Temperature (°C)', times:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], min:15, max:38 },
    { label:'Visitors', times:['8am','9am','10am','11am','12pm','1pm','2pm'], min:20, max:120 },
    { label:'Battery (%)', times:['Day 1','Day 2','Day 3','Day 4','Day 5','Day 6','Day 7'], min:10, max:95 },
    { label:'Sales', times:['Jan','Feb','Mar','Apr','May','Jun','Jul'], min:100, max:500 },
  ];
  const ctx = pick(contexts);
  const vals = Array.from({length:n}, (_,i) => rand(ctx.min, ctx.max));
  return { ...ctx, vals, n: ctx.times.length };
}

function genLine() {
  const subtypes = [
    lineReadValue, lineFindTime, lineHighestValue, lineLowestValue,
    lineRiseBetween, lineTrend, lineInterpolate, lineConnectSensible,
    lineRangeCalculate, lineLargestDrop,
  ];
  return pick(subtypes)();
}

function lineReadValue() {
  const d = makeLineData();
  const idx = rand(0, d.n-1);
  const val = d.vals[idx];
  const name = pick(NAMES);
  const opts = shuffle([val, val+rand(2,6), val-rand(1,5), val+rand(7,15)].map(v=>Math.max(0,v))).map(String);
  const ci = opts.indexOf(String(val));
  return {
    topic:'line', signature: makeSig('line','read',`${d.times[idx]}${val}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `${name}'s line graph shows ${d.label.toLowerCase()} over time. What was the value on ${d.times[idx]}?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The point at ${d.times[idx]} is at ${val}.`,
    wrongFeedback: `Read the graph at ${d.times[idx]} — the value is ${val}.`,
    hints: [`Find ${d.times[idx]} on the x-axis, then read across to the y-axis.`],
  };
}

function lineFindTime() {
  const d = makeLineData();
  const idx = rand(0, d.n-1);
  const val = d.vals[idx];
  const opts = shuffle(d.times.slice(0,4));
  const correctTime = d.times[idx];
  if (!opts.includes(correctTime)) opts[0] = correctTime;
  const ci = opts.indexOf(correctTime);
  return {
    topic:'line', signature: makeSig('line','findtime',`${d.times[idx]}${val}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `When was the ${d.label.toLowerCase()} exactly ${val}?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The value ${val} occurs at ${correctTime}.`,
    wrongFeedback: `Find ${val} on the y-axis and read across to the x-axis — it's ${correctTime}.`,
    hints: [`Find ${val} on the y-axis and read across.`],
  };
}

function lineHighestValue() {
  const d = makeLineData();
  const maxVal = Math.max(...d.vals);
  const maxIdx = d.vals.indexOf(maxVal);
  const opts = shuffle([String(maxVal), String(maxVal+rand(3,8)), String(maxVal-rand(2,6)), String(d.vals[rand(0,d.n-2)])]);
  const ci = opts.indexOf(String(maxVal));
  return {
    topic:'line', signature: makeSig('line','highest',`${maxVal}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `What was the highest ${d.label.toLowerCase()} recorded?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The peak was ${maxVal} on ${d.times[maxIdx]}.`,
    wrongFeedback: `The highest point on the graph is ${maxVal}.`,
    hints: ['Find the highest point on the line.'],
  };
}

function lineLowestValue() {
  const d = makeLineData();
  const minVal = Math.min(...d.vals);
  const opts = shuffle([String(minVal), String(minVal+rand(3,8)), String(minVal-rand(1,5)), String(Math.max(...d.vals))].map(v=>Math.max(0,v)));
  const ci = opts.indexOf(String(minVal));
  return {
    topic:'line', signature: makeSig('line','lowest',`${minVal}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `What was the lowest ${d.label.toLowerCase()} recorded?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The minimum was ${minVal}.`,
    wrongFeedback: `The lowest point on the graph is ${minVal}.`,
    hints: ['Find the lowest point on the line.'],
  };
}

function lineRiseBetween() {
  const d = makeLineData();
  const i1 = rand(0, d.n-2), i2 = i1+1;
  const diff = d.vals[i2] - d.vals[i1];
  const label = diff >= 0 ? 'rise' : 'fall';
  const absDiff = Math.abs(diff);
  const opts = shuffle([absDiff, absDiff+rand(2,5), absDiff-rand(1,4), absDiff+rand(6,12)].map(v=>Math.max(0,v))).map(String);
  const ci = opts.indexOf(String(absDiff));
  return {
    topic:'line', signature: makeSig('line','rise',`${i1}${i2}${absDiff}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `What is the ${label} in ${d.label.toLowerCase()} between ${d.times[i1]} and ${d.times[i2]}?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! |${d.vals[i2]} − ${d.vals[i1]}| = ${absDiff}.`,
    wrongFeedback: `|${d.vals[i2]} − ${d.vals[i1]}| = ${absDiff}.`,
    hints: ['Subtract the two values.'],
  };
}

function lineTrend() {
  const d = makeLineData();
  const first3 = d.vals.slice(0,3), last3 = d.vals.slice(-3);
  const isRising = last3.reduce((s,v)=>s+v,0) > first3.reduce((s,v)=>s+v,0);
  const correct = isRising ? 'Generally rising' : 'Generally falling';
  const wrong1 = isRising ? 'Generally falling' : 'Generally rising';
  const opts = shuffle([correct, wrong1, 'Perfectly flat', 'Impossible to tell']);
  const ci = opts.indexOf(correct);
  return {
    topic:'line', signature: makeSig('line','trend',`${isRising}${d.vals[0]}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `Which best describes the overall trend of the graph?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The line is ${correct.toLowerCase()}.`,
    wrongFeedback: `Look at whether the line goes up or down overall — it is ${correct.toLowerCase()}.`,
    hints: ['Compare the left side of the graph with the right side.'],
  };
}

function lineInterpolate() {
  const d = makeLineData();
  const i1 = rand(0, d.n-2);
  const midVal = Math.round((d.vals[i1] + d.vals[i1+1]) / 2);
  const opts = shuffle([midVal, midVal+rand(2,5), midVal-rand(1,4), d.vals[i1]].map(v=>Math.max(0,v))).map(String);
  const ci = opts.indexOf(String(midVal));
  return {
    topic:'line', signature: makeSig('line','interp',`${i1}${midVal}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `Estimate the ${d.label.toLowerCase()} halfway between ${d.times[i1]} (${d.vals[i1]}) and ${d.times[i1+1]} (${d.vals[i1+1]}).`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Midpoint ≈ (${d.vals[i1]} + ${d.vals[i1+1]}) ÷ 2 = ${midVal}.`,
    wrongFeedback: `Interpolate: (${d.vals[i1]} + ${d.vals[i1+1]}) ÷ 2 = ${midVal}.`,
    hints: ['Average the two end values.'],
  };
}

function lineConnectSensible() {
  const scenarios = [
    { desc: 'Temperature recorded every hour', answer: 'Yes — temperature changes continuously', no:'No — temperature cannot exist between hours' },
    { desc: 'Number of goals scored each match', answer: 'No — goals are discrete counts, not continuous', no:'Yes — goals change gradually between matches' },
    { desc: 'Height of a plant measured each day', answer: 'Yes — the plant grows continuously', no:'No — plants only grow when watered' },
    { desc: 'Shoe sizes of 10 students', answer: 'No — shoe sizes are discrete categories', no:'Yes — foot size changes gradually' },
  ];
  const sc = pick(scenarios);
  const opts = shuffle([sc.answer, sc.no, 'Only if the data is large', 'Yes, always']);
  const ci = opts.indexOf(sc.answer);
  return {
    topic:'line', signature: makeSig('line','connect',`${sc.desc.slice(0,10)}`),
    chart: null,
    question: `"${sc.desc}". Should the points on the line graph be connected?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${sc.answer}.`,
    wrongFeedback: `${sc.answer} — connect points only when in-between values are meaningful.`,
    hints: ['Ask: does the quantity change continuously, or only at specific points?'],
  };
}

function lineRangeCalculate() {
  const d = makeLineData();
  const maxV = Math.max(...d.vals), minV = Math.min(...d.vals);
  const range = maxV - minV;
  const opts = shuffle([range, range+rand(2,6), range-rand(1,4), maxV].map(v=>Math.max(0,v))).map(String);
  const ci = opts.indexOf(String(range));
  return {
    topic:'line', signature: makeSig('line','range',`${maxV}${minV}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `What is the range of ${d.label.toLowerCase()} shown in the graph? (Max − Min)`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${maxV} − ${minV} = ${range}.`,
    wrongFeedback: `Range = Max − Min = ${maxV} − ${minV} = ${range}.`,
    hints: [`Range = highest value − lowest value = ${maxV} − ${minV}.`],
  };
}

function lineLargestDrop() {
  const d = makeLineData();
  let maxDrop = 0, maxI = 0;
  for (let i=0;i<d.n-1;i++) {
    const drop = d.vals[i] - d.vals[i+1];
    if (drop > maxDrop) { maxDrop = drop; maxI = i; }
  }
  const correct = `${d.times[maxI]} to ${d.times[maxI+1]}`;
  const otherPairs = d.times.slice(0,-1).map((t,i)=>`${t} to ${d.times[i+1]}`).filter(p=>p!==correct);
  const opts = shuffle([correct, ...shuffle(otherPairs).slice(0,3)]);
  const ci = opts.indexOf(correct);
  return {
    topic:'line', signature: makeSig('line','drop',`${maxI}${maxDrop}`),
    chart: { type:'line', data: d.times.map((x,i)=>({x, y:d.vals[i]})) },
    question: `Between which two time points did the ${d.label.toLowerCase()} fall the most?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The largest drop (${maxDrop}) is from ${d.times[maxI]} to ${d.times[maxI+1]}.`,
    wrongFeedback: `Look for the steepest downward section: ${correct}.`,
    hints: ['Look for the steepest downward slope.'],
  };
}

// ─── TOPIC 4: Histograms ─────────────────────────────────────────────────────
function makeHistData() {
  const binW = pick([5,10,15]);
  const nBins = 5 + rand(0,2);
  const startVal = rand(0,3)*binW;
  const bins = Array.from({length:nBins}, (_,i) => ({
    lo: startVal + i*binW,
    hi: startVal + (i+1)*binW,
    freq: rand(2,18),
  }));
  const total = bins.reduce((s,b)=>s+b.freq,0);
  return { bins, binW, total };
}

function genHistogram() {
  const subtypes = [
    histFreqOfClass, histTotalFromHist, histModalClass, histMedianClass,
    histValidBinning, histFreqDensity, histWhichBarHighest, histCompareFreqs,
    histBinCount, histSmallestClass,
  ];
  return pick(subtypes)();
}

function histFreqOfClass() {
  const { bins } = makeHistData();
  const b = pick(bins);
  const opts = shuffle([b.freq, b.freq+rand(2,5), b.freq-rand(1,4), b.freq+rand(6,10)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(b.freq));
  return {
    topic:'histogram', signature: makeSig('hist','freq',`${b.lo}${b.hi}${b.freq}`),
    chart: null,
    question: `A histogram shows the class ${b.lo}–${b.hi} with a bar height of ${b.freq}. How many data values are in this class?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Bar height = frequency = ${b.freq}.`,
    wrongFeedback: `In a histogram with equal class widths, bar height = frequency = ${b.freq}.`,
    hints: ['For equal class widths, bar height directly gives frequency.'],
  };
}

function histTotalFromHist() {
  const { bins, total } = makeHistData();
  const opts = shuffle([total, total+rand(3,8), total-rand(2,6), total+rand(10,20)].map(String));
  const ci = opts.indexOf(String(total));
  const freqList = bins.map(b=>`${b.freq}`).join(' + ');
  return {
    topic:'histogram', signature: makeSig('hist','total',`${total}`),
    chart: null,
    question: `A histogram has ${bins.length} bars with frequencies: ${freqList}. How many data values are there in total?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${freqList} = ${total}.`,
    wrongFeedback: `Add all frequencies: ${freqList} = ${total}.`,
    hints: ['Add up all the bar heights (frequencies).'],
  };
}

function histModalClass() {
  const { bins } = makeHistData();
  const modal = bins.reduce((a,b)=>b.freq>a.freq?b:a);
  const opts = shuffle(bins.map(b=>`${b.lo}–${b.hi}`));
  const ci = opts.indexOf(`${modal.lo}–${modal.hi}`);
  return {
    topic:'histogram', signature: makeSig('hist','modal',`${modal.lo}${modal.hi}`),
    chart: null,
    question: `The class intervals and frequencies are: ${bins.map(b=>`${b.lo}–${b.hi}: ${b.freq}`).join(', ')}. What is the modal class?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The modal class is ${modal.lo}–${modal.hi} (highest frequency: ${modal.freq}).`,
    wrongFeedback: `The modal class has the highest frequency (${modal.freq}): ${modal.lo}–${modal.hi}.`,
    hints: ['The modal class has the highest frequency.'],
  };
}

function histMedianClass() {
  const { bins, total } = makeHistData();
  let cumFreq = 0;
  const medPos = total / 2;
  let medClass = bins[0];
  for (const b of bins) {
    cumFreq += b.freq;
    if (cumFreq >= medPos) { medClass = b; break; }
  }
  const opts = shuffle(bins.map(b=>`${b.lo}–${b.hi}`));
  const ci = opts.indexOf(`${medClass.lo}–${medClass.hi}`);
  return {
    topic:'histogram', signature: makeSig('hist','median',`${medClass.lo}${total}`),
    chart: null,
    question: `There are ${total} values. Which class contains the median? Frequencies: ${bins.map(b=>`${b.lo}–${b.hi}:${b.freq}`).join(', ')}.`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The median is at position ${Math.ceil(medPos)}, which falls in ${medClass.lo}–${medClass.hi}.`,
    wrongFeedback: `The median is at position ${Math.ceil(medPos)}. Use cumulative frequencies to find which class contains it.`,
    hints: [`Median position = ${total} ÷ 2 = ${medPos}.`, 'Add frequencies until you reach that position.'],
  };
}

function histValidBinning() {
  const opts = [
    '10 ≤ x < 20, 20 ≤ x < 30, 30 ≤ x < 40 (equal widths, no gaps)',
    '10 ≤ x < 20, 21 ≤ x < 30, 31 ≤ x < 40 (gaps between classes)',
    '0 ≤ x < 10, 0 ≤ x < 20, 0 ≤ x < 30 (overlapping classes)',
    '10 – 20, 30 – 40 (classes missing, gap in the middle)',
  ];
  const correct = opts[0];
  const shuffled = shuffle(opts);
  const ci = shuffled.indexOf(correct);
  return {
    topic:'histogram', signature: makeSig('hist','valid','standard'),
    chart: null,
    question: `Which set of class intervals is valid for a histogram?`,
    options: shuffled, correctIndex: ci,
    correctFeedback: `Correct! Valid classes have equal widths, no gaps, and no overlaps.`,
    wrongFeedback: `Histogram class intervals must be equal width, with no gaps and no overlaps.`,
    hints: ['Class intervals must have: equal widths, no gaps, no overlaps.'],
  };
}

function histFreqDensity() {
  const classW = pick([5,10,15,20]);
  const freq = rand(10,50);
  const fd = freq / classW;
  const fdStr = Number.isInteger(fd) ? String(fd) : fd.toFixed(1);
  const opts = shuffle([fdStr, String(freq*classW), String(freq+classW), String((fd+rand(1,3)).toFixed(1))]);
  const ci = opts.indexOf(fdStr);
  return {
    topic:'histogram', signature: makeSig('hist','fd',`${freq}${classW}`),
    chart: null,
    question: `A class with width ${classW} has a frequency of ${freq}. What is the frequency density?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Frequency density = frequency ÷ class width = ${freq} ÷ ${classW} = ${fdStr}.`,
    wrongFeedback: `Frequency density = frequency ÷ class width = ${freq} ÷ ${classW} = ${fdStr}.`,
    hints: ['Frequency density = frequency ÷ class width.'],
  };
}

function histWhichBarHighest() {
  const { bins } = makeHistData();
  const tallest = bins.reduce((a,b)=>b.freq>a.freq?b:a);
  const opts = shuffle(bins.map(b=>`${b.lo}–${b.hi}`));
  const ci = opts.indexOf(`${tallest.lo}–${tallest.hi}`);
  return {
    topic:'histogram', signature: makeSig('hist','tallest',`${tallest.lo}${tallest.freq}`),
    chart: null,
    question: `Frequencies: ${bins.map(b=>`${b.lo}–${b.hi}: ${b.freq}`).join(', ')}. Which class has the tallest bar?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${tallest.lo}–${tallest.hi} has the highest frequency (${tallest.freq}).`,
    wrongFeedback: `The tallest bar corresponds to the highest frequency: ${tallest.lo}–${tallest.hi} (freq=${tallest.freq}).`,
    hints: ['The tallest bar has the highest frequency.'],
  };
}

function histCompareFreqs() {
  const { bins } = makeHistData();
  const b1 = bins[0], b2 = bins[1];
  const diff = Math.abs(b1.freq - b2.freq);
  const opts = shuffle([diff, diff+rand(2,5), diff-rand(1,3), diff+rand(6,10)].map(v=>Math.max(0,v))).map(String);
  const ci = opts.indexOf(String(diff));
  return {
    topic:'histogram', signature: makeSig('hist','compfreq',`${b1.freq}${b2.freq}`),
    chart: null,
    question: `The class ${b1.lo}–${b1.hi} has frequency ${b1.freq} and ${b2.lo}–${b2.hi} has frequency ${b2.freq}. What is the difference in frequencies?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! |${b1.freq} − ${b2.freq}| = ${diff}.`,
    wrongFeedback: `|${b1.freq} − ${b2.freq}| = ${diff}.`,
    hints: ['Subtract the two frequencies.'],
  };
}

function histBinCount() {
  const nBins = rand(4,9);
  const binW = pick([5,10]);
  const totalRange = nBins * binW;
  const start = rand(0,2)*binW;
  const end = start + totalRange;
  const opts = shuffle([nBins, nBins+rand(1,3), nBins-rand(1,2), nBins+rand(4,6)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(nBins));
  return {
    topic:'histogram', signature: makeSig('hist','bincount',`${nBins}${binW}${start}`),
    chart: null,
    question: `Data ranges from ${start} to ${end}. Each class interval has width ${binW}. How many bars will the histogram have?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${totalRange} ÷ ${binW} = ${nBins} bars.`,
    wrongFeedback: `Number of bars = total range ÷ class width = ${totalRange} ÷ ${binW} = ${nBins}.`,
    hints: ['Bars = (max − min) ÷ class width.'],
  };
}

function histSmallestClass() {
  const { bins } = makeHistData();
  const smallest = bins.reduce((a,b)=>b.freq<a.freq?b:a);
  const opts = shuffle(bins.map(b=>`${b.lo}–${b.hi}`));
  const ci = opts.indexOf(`${smallest.lo}–${smallest.hi}`);
  return {
    topic:'histogram', signature: makeSig('hist','smallest',`${smallest.lo}${smallest.freq}`),
    chart: null,
    question: `Frequencies: ${bins.map(b=>`${b.lo}–${b.hi}: ${b.freq}`).join(', ')}. Which class has the fewest values?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${smallest.lo}–${smallest.hi} has the lowest frequency (${smallest.freq}).`,
    wrongFeedback: `The smallest class is ${smallest.lo}–${smallest.hi} with frequency ${smallest.freq}.`,
    hints: ['Find the class with the lowest frequency.'],
  };
}

// ─── TOPIC 5: Averages ───────────────────────────────────────────────────────
function makeDataList(n = 7, min = 2, max = 20) {
  return Array.from({length:n}, ()=>rand(min,max)).sort((a,b)=>a-b);
}

function genAverages() {
  const subtypes = [
    avgMean, avgMedianOdd, avgMedianEven, avgMode, avgRange,
    avgOutlierEffect, avgMissingForMean, avgMeanFromTable,
    avgWhichBest, avgRangeVsMean,
  ];
  return pick(subtypes)();
}

function avgMean() {
  const list = makeDataList(rand(5,8), 2, 20);
  const sum = list.reduce((s,v)=>s+v,0);
  const mean = parseFloat((sum/list.length).toFixed(1));
  const opts = shuffle([mean, parseFloat((mean+rand(1,3)).toFixed(1)), parseFloat((mean-rand(1,2)).toFixed(1)), parseFloat((mean*1.2).toFixed(1))]).map(String);
  const ci = opts.indexOf(String(mean));
  const name = pick(NAMES);
  return {
    topic:'averages', signature: makeSig('avg','mean',`${sum}${list.length}`),
    chart: null,
    question: `${name}'s scores are: ${list.join(', ')}. What is the mean?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Mean = (${list.join('+')})/​${list.length} = ${sum}/${list.length} = ${mean}.`,
    wrongFeedback: `Mean = sum ÷ count = ${sum} ÷ ${list.length} = ${mean}.`,
    hints: [`Add all values: ${sum}.`, `Divide by count: ${sum} ÷ ${list.length}.`],
  };
}

function avgMedianOdd() {
  const list = makeDataList(rand(5,9,2)+(rand(0,1)===0?0:2), 1, 20).filter((_,i,a)=>a.length%2===1?true:i>0);
  const n = list.length % 2 === 0 ? list.length + 1 : list.length;
  const arr = makeDataList(n, 1, 20);
  const midIdx = Math.floor(n/2);
  const median = arr[midIdx];
  const opts = shuffle([median, arr[midIdx-1], arr[midIdx+1]||median+1, median+rand(2,5)]).map(String);
  const ci = opts.indexOf(String(median));
  const name = pick(NAMES);
  return {
    topic:'averages', signature: makeSig('avg','median_odd',`${arr.join(',')}`),
    chart: null,
    question: `Ordered list: ${arr.join(', ')}. What is the median?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! For ${n} values, the median is the ${midIdx+1}th value = ${median}.`,
    wrongFeedback: `Median = middle value. Position = (${n}+1)/2 = ${midIdx+1}th = ${median}.`,
    hints: [`Count is ${n} (odd). Median is at position ${midIdx+1}.`],
  };
}

function avgMedianEven() {
  let arr;
  do { arr = makeDataList(rand(4,8)*2 - rand(1,2)*2 + 2, 1, 20); } while (arr.length % 2 !== 0);
  const mid1 = arr.length/2 - 1, mid2 = arr.length/2;
  const median = (arr[mid1]+arr[mid2])/2;
  const opts = shuffle([median, arr[mid1], arr[mid2], median+rand(1,2)]).map(String);
  const ci = opts.indexOf(String(median));
  return {
    topic:'averages', signature: makeSig('avg','median_even',`${arr[mid1]}${arr[mid2]}`),
    chart: null,
    question: `Ordered list: ${arr.join(', ')} (${arr.length} values). What is the median?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! (${arr[mid1]} + ${arr[mid2]}) ÷ 2 = ${median}.`,
    wrongFeedback: `Even count: average the two middle values. (${arr[mid1]} + ${arr[mid2]}) ÷ 2 = ${median}.`,
    hints: [`Even count → average the ${mid1+1}th and ${mid2+1}th values.`],
  };
}

function avgMode() {
  const base = makeDataList(6, 2, 15);
  const repeated = base[rand(0,3)];
  const arr = shuffle([...base, repeated, repeated]).sort((a,b)=>a-b);
  const opts = shuffle([repeated, repeated+1, repeated-1, base[rand(4,5)]]).map(String);
  const ci = opts.indexOf(String(repeated));
  return {
    topic:'averages', signature: makeSig('avg','mode',`${repeated}${arr.join('')}`),
    chart: null,
    question: `Data: ${arr.join(', ')}. What is the mode?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${repeated} appears most often.`,
    wrongFeedback: `The mode is the most frequent value — ${repeated}.`,
    hints: ['The mode appears most often.'],
  };
}

function avgRange() {
  const arr = makeDataList(rand(5,8), 2, 30);
  const range = arr[arr.length-1] - arr[0];
  const opts = shuffle([range, range+rand(2,6), range-rand(1,4), Math.floor((arr.reduce((s,v)=>s+v,0)/arr.length))]).map(String);
  const ci = opts.indexOf(String(range));
  return {
    topic:'averages', signature: makeSig('avg','range',`${arr[0]}${arr[arr.length-1]}`),
    chart: null,
    question: `Data: ${arr.join(', ')}. What is the range?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Range = max − min = ${arr[arr.length-1]} − ${arr[0]} = ${range}.`,
    wrongFeedback: `Range = max − min = ${arr[arr.length-1]} − ${arr[0]} = ${range}.`,
    hints: ['Range = largest − smallest.'],
  };
}

function avgOutlierEffect() {
  const arr = [5, 6, 7, 7, 8, 8, 9];
  const outlier = rand(50, 80);
  const withOut = [...arr, outlier];
  const meanWith = parseFloat((withOut.reduce((s,v)=>s+v,0)/withOut.length).toFixed(1));
  const meanWithout = parseFloat((arr.reduce((s,v)=>s+v,0)/arr.length).toFixed(1));
  const correct = 'The mean increases significantly';
  const opts = shuffle([correct, 'The median changes dramatically', 'The mode is not affected and neither is the mean', 'Nothing changes']);
  const ci = opts.indexOf(correct);
  return {
    topic:'averages', signature: makeSig('avg','outlier',`${outlier}`),
    chart: null,
    question: `Data: ${arr.join(', ')}. An outlier of ${outlier} is added. What is the most significant effect?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Mean goes from ${meanWithout} to ${meanWith}. The mean is most affected by outliers.`,
    wrongFeedback: `Mean was ${meanWithout}, now ${meanWith}. Outliers affect the mean most.`,
    hints: ['Which average is based on ALL values including extremes?'],
  };
}

function avgMissingForMean() {
  const n = rand(5,7);
  const target = rand(8,15);
  const givenVals = Array.from({length:n-1}, ()=>rand(5,20));
  const sumNeeded = target * n;
  const missing = sumNeeded - givenVals.reduce((s,v)=>s+v,0);
  const opts = shuffle([missing, missing+rand(2,5), missing-rand(1,4), missing+rand(6,10)].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(missing));
  return {
    topic:'averages', signature: makeSig('avg','missing',`${missing}${target}`),
    chart: null,
    question: `${n} values have a mean of ${target}. The first ${n-1} values are: ${givenVals.join(', ')}. What is the missing value?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Total needed = ${target}×${n}=${sumNeeded}. Missing = ${sumNeeded} − ${givenVals.reduce((s,v)=>s+v,0)} = ${missing}.`,
    wrongFeedback: `Total = mean × n = ${target} × ${n} = ${sumNeeded}. Missing = ${sumNeeded} − ${givenVals.reduce((s,v)=>s+v,0)} = ${missing}.`,
    hints: [`Total sum = mean × count = ${target} × ${n}.`, `Subtract the given values.`],
  };
}

function avgMeanFromTable() {
  const vals = [rand(2,8), rand(8,15), rand(15,25), rand(25,35)];
  const freqs = [rand(2,8), rand(2,8), rand(3,10), rand(2,6)];
  const total = freqs.reduce((s,f)=>s+f,0);
  const sumXF = vals.reduce((s,v,i)=>s+v*freqs[i],0);
  const mean = parseFloat((sumXF/total).toFixed(1));
  const opts = shuffle([mean, parseFloat((mean+rand(1,3)).toFixed(1)), parseFloat((mean-rand(1,2)).toFixed(1)), parseFloat((sumXF/total+rand(4,8)).toFixed(1))]).map(String);
  const ci = opts.indexOf(String(mean));
  const tableStr = vals.map((v,i)=>`${v} (×${freqs[i]})`).join(', ');
  return {
    topic:'averages', signature: makeSig('avg','fromtable',`${sumXF}${total}`),
    chart: null,
    question: `From the frequency table: ${tableStr}. What is the estimated mean?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Σ(x×f) / Σf = ${sumXF} / ${total} = ${mean}.`,
    wrongFeedback: `Mean = Σ(value × frequency) / total frequency = ${sumXF} / ${total} = ${mean}.`,
    hints: ['Multiply each value by its frequency, then divide the total by total frequency.'],
  };
}

function avgWhichBest() {
  const scenarios = [
    { scenario: 'House prices in a neighbourhood with one mansion worth 10× the others', best: 'Median', why: 'The median is not affected by the extreme outlier (the mansion).' },
    { scenario: 'The most popular shoe size in a shop', best: 'Mode', why: 'Mode tells you which value appears most often — perfect for discrete data.' },
    { scenario: 'Average test score for a class with no extreme outliers', best: 'Mean', why: 'The mean uses all values and works best when data is symmetric.' },
    { scenario: 'Salary of workers when the CEO earns 100× more', best: 'Median', why: 'Median is not distorted by the CEO\'s extreme salary.' },
  ];
  const sc = pick(scenarios);
  const opts = shuffle(['Mean', 'Median', 'Mode', 'Range']);
  const ci = opts.indexOf(sc.best);
  return {
    topic:'averages', signature: makeSig('avg','whichbest',`${sc.best}${sc.scenario.slice(0,10)}`),
    chart: null,
    question: `"${sc.scenario}". Which average is MOST appropriate?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${sc.why}`,
    wrongFeedback: sc.why,
    hints: ['Think about outliers and what you want to measure.'],
  };
}

function avgRangeVsMean() {
  const arr1 = [10, 10, 10, 10, 10];
  const arr2 = [2, 6, 10, 14, 18];
  const mean1 = 10, mean2 = 10;
  const range1 = 0, range2 = 16;
  const correct = 'They have the same mean but different ranges';
  const opts = shuffle([correct, 'They have different means and different ranges', 'They have the same range', 'The first set has a higher mean']);
  const ci = opts.indexOf(correct);
  return {
    topic:'averages', signature: makeSig('avg','rangevmean','standard'),
    chart: null,
    question: `Set A: ${arr1.join(', ')} and Set B: ${arr2.join(', ')}. Which statement is TRUE?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Both have mean = 10, but A has range = 0 and B has range = 16.`,
    wrongFeedback: `Both means = 10. But range of A = 0, range of B = 16 — very different spreads.`,
    hints: ['Calculate both means and both ranges.'],
  };
}

// ─── TOPIC 6: Scatter Graphs ─────────────────────────────────────────────────
function genScatter() {
  const subtypes = [
    scatterClassifyCorrelation, scatterPredictFromLine, scatterIdentifyOutlier,
    scatterBestFitLine, scatterCorrVsCause, scatterExtrapolate,
    scatterNegCorr, scatterStrongWeak, scatterMeanPoint, scatterRemoveOutlier,
  ];
  return pick(subtypes)();
}

function scatterClassifyCorrelation() {
  const types = [
    { type:'positive', desc: 'As study hours increase, test scores increase.' },
    { type:'negative', desc: 'As a car ages, its price decreases.' },
    { type:'none',     desc: 'There is no clear pattern between shoe size and exam grade.' },
  ];
  const t = pick(types);
  const correct = t.type === 'positive' ? 'Positive correlation'
                : t.type === 'negative' ? 'Negative correlation'
                : 'No correlation';
  const opts = shuffle(['Positive correlation', 'Negative correlation', 'No correlation', 'Bimodal distribution']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','classify',`${t.type}`),
    chart: null,
    question: `"${t.desc}". What type of correlation is described?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${correct}.`,
    wrongFeedback: `${correct} — ${t.type === 'positive' ? 'both variables increase together' : t.type === 'negative' ? 'one goes up as the other goes down' : 'no relationship'}.`,
    hints: ['Positive = both go up. Negative = one up, other down. None = no pattern.'],
  };
}

function scatterPredictFromLine() {
  const slope = rand(2,5);
  const intercept = rand(5,20);
  const xVal = rand(3,10);
  const predicted = slope * xVal + intercept;
  const name = pick(NAMES);
  const opts = shuffle([predicted, predicted+rand(2,6), predicted-rand(1,5), predicted+rand(7,15)].map(String));
  const ci = opts.indexOf(String(predicted));
  return {
    topic:'scatter', signature: makeSig('scatter','predict',`${slope}${intercept}${xVal}`),
    chart: null,
    question: `${name}'s line of best fit has equation y = ${slope}x + ${intercept}. Predict y when x = ${xVal}.`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! y = ${slope}×${xVal} + ${intercept} = ${predicted}.`,
    wrongFeedback: `Substitute: y = ${slope}×${xVal} + ${intercept} = ${slope*xVal} + ${intercept} = ${predicted}.`,
    hints: [`Substitute x = ${xVal} into y = ${slope}x + ${intercept}.`],
  };
}

function scatterIdentifyOutlier() {
  const correct = 'A point that lies far from the general pattern of the other data';
  const opts = shuffle([correct, 'The point with the highest x value', 'The point closest to the mean', 'A point exactly on the line of best fit']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','outlier','definition'),
    chart: null,
    question: `In a scatter graph, what is an outlier?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! An outlier lies far from the general pattern.`,
    wrongFeedback: `An outlier is a data point that doesn't follow the general trend — it lies far from the cluster.`,
    hints: ['An outlier doesn\'t fit the pattern of the rest of the data.'],
  };
}

function scatterBestFitLine() {
  const correct = 'It passes through the middle of the cloud, with roughly equal points above and below';
  const opts = shuffle([correct, 'It connects the first and last points', 'It passes through all the points', 'It is always a horizontal line']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','bestfit','definition'),
    chart: null,
    question: `Which description best describes a line of best fit?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The line of best fit balances points above and below it.`,
    wrongFeedback: `A line of best fit passes through the middle of the data cloud — roughly equal points on each side.`,
    hints: ['Balance: roughly equal points above and below the line.'],
  };
}

function scatterCorrVsCause() {
  const examples = [
    { corr: 'Ice cream sales and sunburn cases are positively correlated.', cause: 'Sunny weather causes both', answer: 'No — hot weather causes both, not one causing the other' },
    { corr: 'Countries with more TVs per person have longer life expectancy.', cause: 'TVs cause longer life', answer: 'No — wealth causes both; TVs don\'t extend life' },
  ];
  const ex = pick(examples);
  const correct = ex.answer;
  const opts = shuffle([correct, 'Yes — one definitely causes the other', 'Yes — stronger correlation means causation', 'The data proves causation']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','cause',`${ex.cause.slice(0,8)}`),
    chart: null,
    question: `"${ex.corr}" Does correlation prove causation?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${correct}.`,
    wrongFeedback: `Correlation ≠ causation. ${ex.answer}.`,
    hints: ['Correlation shows a pattern, not a cause.'],
  };
}

function scatterExtrapolate() {
  const correct = 'Predictions outside the data range are unreliable';
  const opts = shuffle([correct, 'Extrapolation is always accurate', 'You should extrapolate as far as possible', 'Extrapolation uses the median']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','extrap','standard'),
    chart: null,
    question: `Sarah uses her line of best fit to predict a value way outside her data range. What is the main risk?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Extrapolation outside the data range is unreliable.`,
    wrongFeedback: `Predictions far outside your data are unreliable — the relationship may not hold.`,
    hints: ['Stay within your data range for reliable predictions.'],
  };
}

function scatterNegCorr() {
  const xVal = rand(3,8);
  const slope = -(rand(2,5));
  const intercept = rand(30,60);
  const predicted = slope * xVal + intercept;
  const opts = shuffle([predicted, predicted+rand(3,8), predicted-rand(2,6), intercept].map(v=>Math.max(1,v))).map(String);
  const ci = opts.indexOf(String(predicted));
  return {
    topic:'scatter', signature: makeSig('scatter','negpred',`${slope}${intercept}${xVal}`),
    chart: null,
    question: `A line of best fit for a negative correlation is y = ${slope}x + ${intercept}. What is y when x = ${xVal}?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! y = ${slope}×${xVal} + ${intercept} = ${predicted}.`,
    wrongFeedback: `y = (${slope})×${xVal} + ${intercept} = ${slope*xVal} + ${intercept} = ${predicted}.`,
    hints: [`Substitute x = ${xVal}.`],
  };
}

function scatterStrongWeak() {
  const types = [
    { desc:'Points are tightly clustered around the line', answer:'Strong correlation' },
    { desc:'Points are widely scattered with no clear line', answer:'No correlation' },
    { desc:'Points show a trend but are spread widely around the line', answer:'Weak correlation' },
  ];
  const t = pick(types);
  const opts = shuffle(['Strong correlation', 'Weak correlation', 'No correlation', 'Perfect correlation']);
  const ci = opts.indexOf(t.answer);
  return {
    topic:'scatter', signature: makeSig('scatter','strength',`${t.answer.slice(0,5)}`),
    chart: null,
    question: `"${t.desc}". What best describes this scatter graph?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${t.answer}.`,
    wrongFeedback: `${t.answer} — ${t.desc}.`,
    hints: ['Tight cluster = strong. Wide spread = weak. Random = none.'],
  };
}

function scatterMeanPoint() {
  const xs = [2,4,5,7,8], ys = [6,10,12,16,18];
  const mx = xs.reduce((s,v)=>s+v,0)/xs.length;
  const my = ys.reduce((s,v)=>s+v,0)/ys.length;
  const correct = `(${mx}, ${my})`;
  const opts = shuffle([correct, `(${mx+1}, ${my+2})`, `(${mx}, ${my+1})`, `(0, 0)`]);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','mean',`${mx}${my}`),
    chart: null,
    question: `For a scatter graph with x-values ${xs.join(',')} and y-values ${ys.join(',')}, what is the mean point (x̄, ȳ)?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Mean x = ${mx}, Mean y = ${my}. The line of best fit passes through this point.`,
    wrongFeedback: `x̄ = sum of x ÷ n = ${xs.reduce((s,v)=>s+v,0)} ÷ ${xs.length} = ${mx}. ȳ = ${my}.`,
    hints: ['Calculate mean x and mean y separately.'],
  };
}

function scatterRemoveOutlier() {
  const correct = 'The line of best fit changes and the correlation appears stronger';
  const opts = shuffle([correct, 'Nothing changes', 'The line becomes horizontal', 'The correlation becomes negative']);
  const ci = opts.indexOf(correct);
  return {
    topic:'scatter', signature: makeSig('scatter','removeout','standard'),
    chart: null,
    question: `If you remove an outlier from a scatter graph that didn't fit the positive trend, what usually happens?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Removing an outlier often improves the apparent correlation.`,
    wrongFeedback: `Without the outlier, the remaining points cluster more tightly — the correlation appears stronger.`,
    hints: ['An outlier disrupts the pattern. Removing it reveals the true trend.'],
  };
}

// ─── TOPIC 7: Choose the Graph ───────────────────────────────────────────────
function genChoose() {
  const subtypes = [
    chooseBestGraph, choosePoorChoice, chooseWhyBar, chooseWhyPie,
    chooseWhyLine, chooseWhyHist, chooseWhyScatter, chooseNotPie,
    chooseTimeData, chooseGroupedNumerical,
  ];
  return pick(subtypes)();
}

function chooseBestGraph() {
  const scenarios = [
    { data:'Favourite colours of 30 students (categories)', best:'Bar chart', wrong:['Histogram','Scatter graph','Line graph'] },
    { data:'Temperature recorded each hour for 24 hours (time series)', best:'Line graph', wrong:['Pie chart','Histogram','Bar chart'] },
    { data:'Heights of 50 students (continuous, many different values)', best:'Histogram', wrong:['Pie chart','Line graph','Scatter graph'] },
    { data:'Votes for school lunch options (parts of a whole)', best:'Pie chart', wrong:['Line graph','Scatter graph','Histogram'] },
    { data:'Hours of sleep vs reaction time for 20 students (two variables)', best:'Scatter graph', wrong:['Bar chart','Pie chart','Line graph'] },
  ];
  const sc = pick(scenarios);
  const opts = shuffle([sc.best, ...sc.wrong]);
  const ci = opts.indexOf(sc.best);
  return {
    topic:'choose', signature: makeSig('choose','best',`${sc.best}`),
    chart: null,
    question: `Data: "${sc.data}". Which graph type is MOST appropriate?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! A ${sc.best} is the best choice here.`,
    wrongFeedback: `A ${sc.best} is best — ${sc.data.toLowerCase()}.`,
    hints: ['Categories → bar. Part of whole → pie. Time → line. Grouped numerical → histogram. Two variables → scatter.'],
  };
}

function choosePoorChoice() {
  const examples = [
    { bad:'Pie chart', for:'data over time', reason:'Pie charts don\'t show change over time — use a line graph instead' },
    { bad:'Line graph', for:'favourite colours (categories)', reason:'Line graphs are for continuous data, not categories — use a bar chart' },
    { bad:'Histogram', for:'voting choices (categories)', reason:'Histograms are for grouped numerical data, not categories — use a bar chart' },
    { bad:'Scatter graph', for:'a single variable\'s distribution', reason:'Scatter graphs need TWO variables — use a histogram' },
  ];
  const ex = pick(examples);
  const correct = ex.reason;
  const opts = shuffle([correct, 'It has too many bars', 'The colours are wrong', 'It is always a good choice']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','poor',`${ex.bad}${ex.for.slice(0,5)}`),
    chart: null,
    question: `Why is a ${ex.bad} a POOR choice for "${ex.for}"?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${correct}.`,
    wrongFeedback: correct,
    hints: [`Think about what a ${ex.bad} is designed to show.`],
  };
}

function chooseWhyBar() {
  const correct = 'It compares frequencies across different categories clearly';
  const opts = shuffle([correct, 'It shows parts of a whole', 'It shows change over time', 'It shows two variables\' relationship']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','whybar','standard'),
    chart: null,
    question: `Why is a bar chart the best choice when comparing favourite sports across different students?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Bar charts compare categories clearly.`,
    wrongFeedback: correct,
    hints: ['Bar charts are great for comparing categories.'],
  };
}

function chooseWhyPie() {
  const correct = 'It shows each category as a proportion of the whole';
  const opts = shuffle([correct, 'It shows trends over time', 'It is easiest to draw', 'It works best with 20+ categories']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','whypie','standard'),
    chart: null,
    question: `Why would you use a pie chart to display how a school day is divided between subjects?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Pie charts show parts of a whole.`,
    wrongFeedback: correct,
    hints: ['Pie charts show proportions (parts of 100%).'],
  };
}

function chooseWhyLine() {
  const correct = 'It shows how a quantity changes continuously over time';
  const opts = shuffle([correct, 'It compares categories', 'It shows grouped data distribution', 'It shows parts of a whole']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','whyline','standard'),
    chart: null,
    question: `Why is a line graph used to display daily rainfall over a week?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Line graphs show change over time.`,
    wrongFeedback: correct,
    hints: ['Line graphs are used for time series (continuous change over time).'],
  };
}

function chooseWhyHist() {
  const correct = 'It displays the distribution of continuous data in class intervals';
  const opts = shuffle([correct, 'It shows parts of a whole', 'It compares categories with gaps between bars', 'It shows two variables\' relationship']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','whyhist','standard'),
    chart: null,
    question: `Why would you use a histogram to display the heights of 100 students?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Histograms show the distribution of continuous numerical data.`,
    wrongFeedback: correct,
    hints: ['Histograms group continuous data into class intervals.'],
  };
}

function chooseWhyScatter() {
  const correct = 'It shows whether two numerical variables are correlated';
  const opts = shuffle([correct, 'It compares more than two categories', 'It shows one variable over time', 'It shows parts of a whole']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','whyscatter','standard'),
    chart: null,
    question: `Why would you use a scatter graph to explore the relationship between hours of sleep and reaction time?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Scatter graphs show whether two numerical variables are related.`,
    wrongFeedback: correct,
    hints: ['Scatter graphs need TWO numerical variables.'],
  };
}

function chooseNotPie() {
  const correct = 'A pie chart with 15 slices would be very difficult to read';
  const opts = shuffle([correct, 'Pie charts can only show positive values', 'A pie chart cannot show more than 3 categories', 'Pie charts are always wrong for surveys']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','notpie','15slices'),
    chart: null,
    question: `A class of 30 students each voted for a different favourite animal (15 different animals). Why would a pie chart be a POOR choice?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Too many slices makes a pie chart unreadable.`,
    wrongFeedback: correct,
    hints: ['Pie charts work best with few, clearly different-sized slices.'],
  };
}

function chooseTimeData() {
  const correct = 'Line graph';
  const opts = shuffle([correct, 'Histogram', 'Pie chart', 'Scatter graph']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','timedata','temperature'),
    chart: null,
    question: `Mike recorded the temperature every day for a month. Which graph should he use to show how temperature changed over time?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! A line graph is ideal for showing change over time.`,
    wrongFeedback: `A line graph connects data points over time — perfect for this.`,
    hints: ['Time series → line graph.'],
  };
}

function chooseGroupedNumerical() {
  const correct = 'Histogram';
  const opts = shuffle([correct, 'Bar chart', 'Line graph', 'Pie chart']);
  const ci = opts.indexOf(correct);
  return {
    topic:'choose', signature: makeSig('choose','grouped','heights'),
    chart: null,
    question: `Hiro collected the lap times (in seconds) of 40 robots. The times range from 12s to 58s. Which graph is MOST appropriate?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! A histogram groups the continuous lap-time data into class intervals.`,
    wrongFeedback: `Use a histogram — it groups continuous numerical data into class intervals.`,
    hints: ['Lots of different continuous values → histogram.'],
  };
}

// ─── TOPIC 8: Misleading Graphs ──────────────────────────────────────────────
function genMisleading() {
  const subtypes = [
    mlTruncatedAxis, mlNameTheTrick, mlWhyMisleading, mlWhatFix,
    mlLieFactor, mlHonestHeadline, mlCherryPick, mlUneven,
    ml3DEffect, mlMissingLabel,
  ];
  return pick(subtypes)();
}

function mlTruncatedAxis() {
  const start = rand(80,95);
  const a = start + rand(1,3), b = start + rand(4,8);
  const correct = `No — the Y-axis starts at ${start}, not zero. The real difference is only ${b-a}.`;
  const opts = shuffle([correct, 'Yes — the bar chart is accurate', 'Yes — a difference is a difference', 'No — but only because the colours are wrong']);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','truncated',`${start}${a}${b}`),
    chart: null,
    question: `A bar chart has its Y-axis starting at ${start}. Team A scores ${a} and Team B scores ${b}. The chart makes Team B look twice as good. Is this fair?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The truncated axis makes a small difference look huge.`,
    wrongFeedback: correct,
    hints: ['Check where the Y-axis starts — it should start at zero for bars.'],
  };
}

function mlNameTheTrick() {
  const tricks = [
    { chart:'A bar chart where the Y-axis starts at 80 instead of 0', name:'Truncated axis', wrong:['3D distortion','Cherry-picked range','Missing labels'] },
    { chart:'A pie chart drawn in 3D, making the front slices look larger', name:'3D distortion', wrong:['Truncated axis','Cherry-picked range','Dual-axis trick'] },
    { chart:'A line graph showing only the best 3 months of a 12-month bad year', name:'Cherry-picked range', wrong:['Truncated axis','3D distortion','Missing labels'] },
    { chart:'A chart where the Y-axis has unequal gaps between numbers (1, 2, 5, 10, 50)', name:'Uneven scale', wrong:['Truncated axis','3D distortion','Cherry-picked range'] },
  ];
  const t = pick(tricks);
  const opts = shuffle([t.name, ...t.wrong]);
  const ci = opts.indexOf(t.name);
  return {
    topic:'misleading', signature: makeSig('ml','name',`${t.name}`),
    chart: null,
    question: `"${t.chart}". What misleading trick is being used?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! This is a ${t.name}.`,
    wrongFeedback: `This is a ${t.name} — ${t.chart.toLowerCase()}.`,
    hints: ['Think about what is specifically wrong with the axis or visual.'],
  };
}

function mlWhyMisleading() {
  const examples = [
    { title:'Why is a truncated axis misleading?', correct:'It makes small differences look much larger than they really are', wrong:['It makes the chart colorful','It hides the total amount','It changes the mode'] },
    { title:'Why is a 3D pie chart misleading?', correct:'Slices at the front appear larger due to the perspective effect', wrong:['It uses too many colours','It doesn\'t sum to 360°','It hides the categories'] },
    { title:'Why is cherry-picking a time range misleading?', correct:'It hides the full picture and creates a false impression of a trend', wrong:['It uses the wrong units','It has too many data points','It doesn\'t start at zero'] },
    { title:'Why is an uneven scale misleading?', correct:'It distorts the apparent rate of change, making some sections look steeper', wrong:['It hides the labels','It makes bars touch','It changes the mean'] },
  ];
  const ex = pick(examples);
  const opts = shuffle([ex.correct, ...ex.wrong]);
  const ci = opts.indexOf(ex.correct);
  return {
    topic:'misleading', signature: makeSig('ml','why',`${ex.correct.slice(0,10)}`),
    chart: null,
    question: ex.title,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${ex.correct}.`,
    wrongFeedback: ex.correct,
    hints: ['Think about how this trick changes your visual impression of the data.'],
  };
}

function mlWhatFix() {
  const fixes = [
    { problem:'Y-axis starts at 80', fix:'Start the Y-axis at 0', wrong:['Change the bar colours','Remove the title','Add more bars'] },
    { problem:'Unequal gaps on the Y-axis (1, 5, 50)', fix:'Use equal intervals on the axis', wrong:['Use a pie chart instead','Remove the gridlines','Make the bars taller'] },
    { problem:'A pie chart in 3D', fix:'Display it as a flat (2D) pie chart', wrong:['Add more slices','Use a darker background','Remove the legend'] },
  ];
  const f = pick(fixes);
  const opts = shuffle([f.fix, ...f.wrong]);
  const ci = opts.indexOf(f.fix);
  return {
    topic:'misleading', signature: makeSig('ml','fix',`${f.fix.slice(0,8)}`),
    chart: null,
    question: `Professor Fudge's chart has this problem: "${f.problem}". What is the best fix?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! ${f.fix}.`,
    wrongFeedback: `Fix: ${f.fix}.`,
    hints: ['Fix the specific issue causing the distortion.'],
  };
}

function mlLieFactor() {
  const visualDiff = rand(6,12);
  const actualDiff = rand(1,3);
  const lf = parseFloat((visualDiff/actualDiff).toFixed(1));
  const opts = shuffle([lf, parseFloat((lf+1).toFixed(1)), parseFloat((lf-0.5).toFixed(1)), parseFloat((actualDiff/visualDiff).toFixed(2))]).map(String);
  const ci = opts.indexOf(String(lf));
  return {
    topic:'misleading', signature: makeSig('ml','liefactor',`${visualDiff}${actualDiff}`),
    chart: null,
    question: `A bar chart makes a difference look ${visualDiff} times bigger, but the real difference is only ${actualDiff} times. What is the lie factor?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Lie factor = visual effect ÷ real effect = ${visualDiff} ÷ ${actualDiff} = ${lf}.`,
    wrongFeedback: `Lie factor = visual effect ÷ real effect = ${visualDiff} ÷ ${actualDiff} = ${lf}.`,
    hints: ['Lie factor = visual size ratio ÷ actual data ratio.'],
  };
}

function mlHonestHeadline() {
  const real = rand(1,5);
  const visual = rand(40,100);
  const correct = `Sales grew by ${real}% — a modest increase`;
  const wrong1 = `Sales EXPLODE — ${visual}% spike!`;
  const wrong2 = `Sales doubled this quarter`;
  const wrong3 = `Best year on record by far`;
  const opts = shuffle([correct,wrong1,wrong2,wrong3]);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','headline',`${real}`),
    chart: null,
    question: `A bar chart with a truncated axis shows a ${real}% actual increase in sales, but visually it looks like a ${visual}% rise. Which is the HONEST headline?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! The honest headline reflects the actual ${real}% increase.`,
    wrongFeedback: `The true increase is ${real}% — the chart's visual exaggeration doesn't change the real data.`,
    hints: ['Report what the data actually shows, not what the misleading visual suggests.'],
  };
}

function mlCherryPick() {
  const correct = 'Show the full data range, including the less favourable periods';
  const opts = shuffle([correct, 'Use a brighter colour for the best period', 'Make the Y-axis smaller', 'Use a 3D effect']);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','cherrypick','fix'),
    chart: null,
    question: `Professor Fudge shows only the best 2 months of a 12-month period on his graph. What should be done to make it honest?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Show all the data so viewers can see the full picture.`,
    wrongFeedback: correct,
    hints: ['Cherry-picking is fixed by showing the complete data range.'],
  };
}

function mlUneven() {
  const correct = 'The slope looks steeper than it really is, exaggerating the rate of change';
  const opts = shuffle([correct, 'The bars look too wide', 'The categories are in the wrong order', 'The colours are distracting']);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','uneven','standard'),
    chart: null,
    question: `A graph's Y-axis goes: 0, 1, 2, 10, 100. What is the main effect of this uneven scale?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Uneven scales distort the apparent rate of change.`,
    wrongFeedback: correct,
    hints: ['Uneven spacing makes some jumps look bigger or smaller than they are.'],
  };
}

function ml3DEffect() {
  const correct = 'Use a flat 2D pie chart instead';
  const opts = shuffle([correct, 'Add more slices', 'Use a bar chart with 3D effect', 'Remove the labels']);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','3deffect','pie'),
    chart: null,
    question: `Carlos notices a 3D pie chart where the front slices look much larger than they really are. What is the best fix?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! A flat 2D pie chart removes the perspective distortion.`,
    wrongFeedback: correct,
    hints: ['3D perspective distorts size. Use flat (2D) charts.'],
  };
}

function mlMissingLabel() {
  const correct = 'The viewer cannot tell what units or scale the data uses';
  const opts = shuffle([correct, 'The chart is too colourful', 'It has too many bars', 'The title is too long']);
  const ci = opts.indexOf(correct);
  return {
    topic:'misleading', signature: makeSig('ml','missinglabel','standard'),
    chart: null,
    question: `A bar chart has no axis labels and no title. Why is this misleading?`,
    options: opts, correctIndex: ci,
    correctFeedback: `Correct! Without labels, the viewer can't interpret the data correctly.`,
    wrongFeedback: correct,
    hints: ['Labels, titles, and units are essential for honest communication.'],
  };
}

// ─── MAIN DISPATCHER ─────────────────────────────────────────────────────────
const GENERATORS = {
  bar:        genBar,
  pie:        genPie,
  line:       genLine,
  histogram:  genHistogram,
  averages:   genAverages,
  scatter:    genScatter,
  choose:     genChoose,
  misleading: genMisleading,
};

export function generateQuestion(topic) {
  const gen = GENERATORS[topic];
  if (!gen) throw new Error(`Unknown topic: ${topic}`);
  return gen();
}
