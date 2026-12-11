// scripts/regen-simulate.cjs
// Regenerates only simulate_intro.mp3 with a shorter 3-4 sec text

const https = require('https');
const fs    = require('fs');
const path  = require('path');

const API_KEY  = 
const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2';
const MODEL_ID = 'eleven_multilingual_v2';
const OUT_PATH = path.join(__dirname, '..', 'public', 'audio', 'simulate_intro.mp3');

const SHORT_TEXT = "Five stations, four rounds each. Build real graphs — let's go!";

const body = JSON.stringify({
  text: SHORT_TEXT,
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

console.log('Generating short simulate_intro.mp3…');
const req = https.request(options, (res) => {
  if (res.statusCode !== 200) {
    let err = '';
    res.on('data', d => err += d);
    res.on('end', () => console.error('❌ HTTP', res.statusCode, err.slice(0, 200)));
    return;
  }
  const chunks = [];
  res.on('data', c => chunks.push(c));
  res.on('end', () => {
    fs.writeFileSync(OUT_PATH, Buffer.concat(chunks));
    console.log(`✅ simulate_intro.mp3 regenerated (${Buffer.concat(chunks).length} bytes)`);
  });
});
req.on('error', e => console.error('❌', e.message));
req.write(body);
req.end();
