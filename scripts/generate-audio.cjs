// scripts/generate-audio.cjs
// Run: node scripts/generate-audio.cjs
// Pre-generates all ElevenLabs audio files into public/audio/
// Once generated, audio plays even without internet / if API credits run out.

const https = require('https');
const fs   = require('fs');
const path = require('path');

const API_KEY  = 
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';
const AUDIO_DIR = path.join(__dirname, '..', 'public', 'audio');

if (!fs.existsSync(AUDIO_DIR)) {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  console.log('✅ Created public/audio directory');
}

// ─── ALL AUDIO CLIPS ────────────────────────────────────────────────────────
const CLIPS = {
  // Welcome page — plays on load (~5 sec)
  welcome_intro:
    'Welcome to Graphs from Statistics! I am your guide on this adventure to Chartopia, where every graph tells an amazing story. Ready to become a Data Ranger? Click Start Adventure to begin!',

  // Wonder — Page 1
  wonder_1:
    'Before we dive in, let\'s think about why graphs exist. Imagine trying to explain 200 numbers to a friend using only words. Impossible, right? A graph turns those numbers into a picture, and pictures tell stories instantly! In this module, you will master five powerful graph types: Bar Charts, Pie Charts, Line Graphs, Histograms, and Scatter Graphs. By the end, you will read any graph — and catch sneaky tricks too!',

  // Wonder — Page 2 (mystery graph)
  wonder_2:
    'John was walking past the school notice board when a colourful chart stopped him cold. It showed two teams\' scores. Team Red\'s bar was enormous compared to Team Blue\'s. Team Red looks TWICE as dominant! But wait — look carefully at the Y-axis. It starts at 90, not zero! Team Red scored 97, Team Blue scored 93. The real difference is just 4 points. This sneaky trick is called a truncated axis. Can you spot it? Pick your answer below!',

  // Story — one clip per slide
  story_1:
    'John spotted a bar chart on the school notice board making Team Red look twice as dominant as Team Blue. But the Y-axis started at 90! The real difference was only 4 points. Bar charts must always start at zero — with equal-width bars, equal gaps, and labelled axes. Bar Chart Rule: Y-axis starts at zero. Equal-width bars compare categories. Label both axes and the title.',

  story_2:
    'Sarah organised a school lunch vote with 60 students. 20 chose pizza, 15 burgers, 15 pasta, and 10 salad. She needed a pie chart. Each slice angle equals frequency divided by total, times 360 degrees. Pizza: 120 degrees. All slices must add up to 360 degrees. Pie Chart Rule: angle equals frequency divided by total, times 360. Shows parts of a whole.',

  story_3:
    'Mike logged temperature every hour for 7 days. His line graph — time on the x-axis, temperature on the y-axis — showed a heatwave on Tuesday and a storm on Friday at a glance. He could also interpolate: read values between plotted points. Line Graph Rule: time on the x-axis, connect points only when in-between values are meaningful, and describe trends.',

  story_4:
    '40 robot lap times, all different. John grouped them into class intervals: 10 to 20 seconds, 20 to 30 seconds, 30 to 40 seconds. Sarah drew the histogram — bars touch with no gaps, and the x-axis is a number line. Most robots finished in 25 to 35 seconds. Histogram Rule: bars touch, equal-width class intervals, no gaps, no overlaps.',

  story_5:
    'Plotting fuel time versus altitude, the dots drifted upward — positive correlation. Sarah drew a line of best fit through the middle to predict new values. But Mike warned: correlation does not mean causation! Scatter Graph Rule: plot x,y pairs, describe correlation, use a line of best fit for predictions. Remember — correlation is NOT causation!',

  // Simulation phase intro
  simulate_intro:
    'Welcome to the Simulation Station Map! You have 5 stations to complete, each with 4 rounds of fresh data. Build bar charts, slice pie charts, trace line graphs, create histograms, and plot scatter graphs. Complete all 5 stations to unlock Practice mode. Let\'s go!',

  // Feedback sounds
  very_good:
    'Very good! Excellent work!',

  incorrect:
    'Incorrect. Try again!',

  // Practice phase intro (~3 sec)
  practice_intro:
    'Practice time! Eight worlds to conquer, ten questions each. Use your hearts wisely and build up that streak!',

  // Reflect phase intro
  reflect_intro:
    'Time to reflect on everything you\'ve learned! Rate your confidence for each graph type from confused to absolutely mastered it. Then earn your Data Ranger certificate!',
};

// ─── GENERATE ONE CLIP ───────────────────────────────────────────────────────
function generateClip(name, text) {
  return new Promise((resolve, reject) => {
    const outPath = path.join(AUDIO_DIR, `${name}.mp3`);

    if (fs.existsSync(outPath)) {
      console.log(`⏭  Skipped (exists): ${name}.mp3`);
      return resolve();
    }

    const body = JSON.stringify({
      text,
      model_id: MODEL_ID,
      voice_settings: { stability: 0.52, similarity_boost: 0.78, style: 0.1 },
    });

    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'Accept': 'audio/mpeg',
      },
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let errBody = '';
        res.on('data', d => errBody += d);
        res.on('end', () => {
          console.error(`❌ ${name}: HTTP ${res.statusCode} — ${errBody.slice(0, 200)}`);
          reject(new Error(`HTTP ${res.statusCode}`));
        });
        return;
      }

      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        fs.writeFileSync(outPath, Buffer.concat(chunks));
        console.log(`✅ Generated: ${name}.mp3  (${Buffer.concat(chunks).length} bytes)`);
        resolve();
      });
    });

    req.on('error', err => {
      console.error(`❌ ${name}: ${err.message}`);
      reject(err);
    });

    req.write(body);
    req.end();
  });
}

// ─── RUN SEQUENTIALLY (avoid rate limits) ───────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  console.log('\n🎙  ElevenLabs Audio Pre-Generator');
  console.log('=====================================');
  console.log(`Voice: Alice (${VOICE_ID})`);
  console.log(`Model: ${MODEL_ID}`);
  console.log(`Output: ${AUDIO_DIR}`);
  console.log(`Clips: ${Object.keys(CLIPS).length}\n`);

  let ok = 0, skipped = 0, failed = 0;

  for (const [name, text] of Object.entries(CLIPS)) {
    const outPath = path.join(AUDIO_DIR, `${name}.mp3`);
    if (fs.existsSync(outPath)) {
      skipped++;
      console.log(`⏭  Skipped (exists): ${name}.mp3`);
      continue;
    }
    try {
      await generateClip(name, text);
      ok++;
      await sleep(600); // polite delay between calls
    } catch {
      failed++;
      await sleep(1200);
    }
  }

  console.log('\n=====================================');
  console.log(`✅ Generated: ${ok}   ⏭  Skipped: ${skipped}   ❌ Failed: ${failed}`);
  console.log('Audio files saved to public/audio/');
  console.log('These files are now bundled with the project and work offline.\n');
}

main().catch(console.error);
