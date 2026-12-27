import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, '../../../frontend/public/sounds');
fs.mkdirSync(outDir, { recursive: true });

function writeWav(filename, samples, sampleRate = 22050) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(outDir, filename), buffer);
  console.log('Generated', filename, buffer.length, 'bytes');
}

const SR = 22050;

// 1. Intro Chime (0.9s warm C5-E5-G5-C6 arpeggio)
{
  const dur = 0.95;
  const samples = new Float32Array(Math.floor(SR * dur));
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, idx) => {
    const start = Math.floor(idx * 0.11 * SR);
    const len = Math.floor(0.55 * SR);
    for (let i = 0; i < len && start + i < samples.length; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.025) * Math.exp(-t * 5.2);
      samples[start + i] += 0.25 * env * Math.sin(2 * Math.PI * f * t);
    }
  });
  writeWav('intro-chime.wav', samples, SR);
}

// 2. Bus Horn (0.45s pleasant low dual-tone transit horn)
{
  const dur = 0.45;
  const samples = new Float32Array(Math.floor(SR * dur));
  for (let i = 0; i < samples.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.03) * (t > 0.3 ? Math.max(0, 1 - (t - 0.3) / 0.15) : 1);
    const sig =
      0.5 * Math.sin(2 * Math.PI * 220 * t) +
      0.35 * Math.sin(2 * Math.PI * 277.18 * t) +
      0.15 * Math.sin(2 * Math.PI * 440 * t);
    samples[i] = 0.35 * env * sig;
  }
  writeWav('bus-horn.wav', samples, SR);
}

// 3. Bike Rev (0.45s smooth acceleration sweep)
{
  const dur = 0.45;
  const samples = new Float32Array(Math.floor(SR * dur));
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / SR;
    const freq = 85 + 95 * Math.sin((t / dur) * Math.PI * 0.85);
    phase += (2 * Math.PI * freq) / SR;
    const env = Math.min(1, t / 0.04) * (t > 0.32 ? Math.max(0, 1 - (t - 0.32) / 0.13) : 1);
    const sig = Math.sin(phase) + 0.4 * Math.sin(2 * phase) + 0.2 * Math.sin(3 * phase);
    samples[i] = 0.25 * env * sig;
  }
  writeWav('bike-rev.wav', samples, SR);
}

// 4. Car Horn (0.35s dual-tone 400Hz + 500Hz)
{
  const dur = 0.35;
  const samples = new Float32Array(Math.floor(SR * dur));
  for (let i = 0; i < samples.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.02) * (t > 0.22 ? Math.max(0, 1 - (t - 0.22) / 0.13) : 1);
    const sig =
      0.5 * Math.sin(2 * Math.PI * 400 * t) +
      0.5 * Math.sin(2 * Math.PI * 500 * t) +
      0.15 * Math.sin(2 * Math.PI * 800 * t);
    samples[i] = 0.3 * env * sig;
  }
  writeWav('car-horn.wav', samples, SR);
}

// 5. Map Open Chime (0.45s crisp A4-C#5-E5)
{
  const dur = 0.48;
  const samples = new Float32Array(Math.floor(SR * dur));
  [440, 554.37, 659.25].forEach((f, idx) => {
    const start = Math.floor(idx * 0.075 * SR);
    const len = Math.floor(0.28 * SR);
    for (let i = 0; i < len && start + i < samples.length; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.015) * Math.exp(-t * 8);
      samples[start + i] += 0.25 * env * Math.sin(2 * Math.PI * f * t);
    }
  });
  writeWav('map-open.wav', samples, SR);
}
