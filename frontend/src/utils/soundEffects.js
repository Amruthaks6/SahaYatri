// Real WAV audio playback for SahaYatri travel sound effects
// Respects global mute preference, prefers-reduced-motion, and browser autoplay rules.

export function isSoundEnabled() {
  return localStorage.getItem('sahayatri_sound') !== 'off';
}

export function setSoundEnabled(enabled) {
  localStorage.setItem('sahayatri_sound', enabled ? 'on' : 'off');
}

function canPlay() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
  return isSoundEnabled();
}

async function playWav(src, volume = 0.65) {
  if (!canPlay()) return false;
  try {
    const audio = new Audio(src);
    audio.volume = volume;
    await audio.play();
    return true;
  } catch {
    return false;
  }
}

export function playIntroChime() {
  return playWav('/sounds/intro-chime.wav', 0.7);
}

export function playBusHorn() {
  return playWav('/sounds/bus-horn.wav', 0.6);
}

export function playBikeSound() {
  return playWav('/sounds/bike-rev.wav', 0.55);
}

export function playCarHorn() {
  return playWav('/sounds/car-horn.wav', 0.6);
}

export function playMapOpenChime() {
  return playWav('/sounds/map-open.wav', 0.6);
}
