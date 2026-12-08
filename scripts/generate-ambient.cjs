// Original, deterministic synthesized audio; no recordings or external assets.
const fs = require('node:fs');
const path = require('node:path');
const rate = 22050;
const seconds = 30;
const sounds = [
  { name: 'moonlit-tide', chord: [130.8128, 164.8138, 195.9977, 261.6256], speed: 0.1 },
  { name: 'dawn-drift', chord: [174.6141, 220, 261.6256, 349.2282], speed: 0.16 },
];
for (const sound of sounds) {
  const frames = rate * seconds;
  const buffer = Buffer.alloc(44 + frames * 2);
  buffer.write('RIFF', 0); buffer.writeUInt32LE(buffer.length - 8, 4); buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(rate, 24); buffer.writeUInt32LE(rate * 2, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36); buffer.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i++) {
    const t = i / rate;
    const fade = Math.min(1, t / 2.5, (seconds - t) / 2.5);
    const pad = sound.chord.reduce((sum, hz, j) => sum + Math.sin(2 * Math.PI * hz * t + 0.12 * Math.sin(t * 0.4)) * (0.6 + 0.4 * Math.sin(t * sound.speed * Math.PI * 2 + j)), 0) / 4;
    const bellPhase = t % 5;
    const bellHz = sound.chord[Math.floor(t / 5) % 4] * 2;
    const bell = Math.sin(2 * Math.PI * bellHz * t) * Math.exp(-bellPhase * 1.3) * Math.min(1, bellPhase * 20);
    buffer.writeInt16LE(Math.round((pad * 0.22 + bell * 0.06) * fade * 32767), 44 + i * 2);
  }
  const output = path.resolve(__dirname, '..', 'assets', 'audio', `${sound.name}.wav`);
  fs.writeFileSync(output, buffer);
  console.log(`${sound.name}: ${seconds}s original PCM WAV`);
}
