let audioContext: AudioContext | null = null;

type AudioWindow = Window & typeof globalThis & { webkitAudioContext?: typeof AudioContext };

function getAudioContext() {
  if (typeof window === "undefined") return null;
  if (audioContext) return audioContext;

  const AudioContextConstructor = window.AudioContext ?? (window as AudioWindow).webkitAudioContext;
  if (!AudioContextConstructor) return null;
  audioContext = new AudioContextConstructor();
  return audioContext;
}

function prepareAudioContext() {
  const context = getAudioContext();
  if (!context) return null;
  if (context.state === "suspended") void context.resume();
  return context;
}

export function playTypingSound() {
  const context = prepareAudioContext();
  if (!context) return;

  const now = context.currentTime;
  const click = context.createOscillator();
  const clickGain = context.createGain();
  click.type = "triangle";
  click.frequency.setValueAtTime(1450, now);
  click.frequency.exponentialRampToValueAtTime(620, now + 0.045);
  clickGain.gain.setValueAtTime(0.0001, now);
  clickGain.gain.exponentialRampToValueAtTime(0.065, now + 0.004);
  clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  click.connect(clickGain).connect(context.destination);
  click.start(now);
  click.stop(now + 0.055);

  const noiseBuffer = context.createBuffer(1, Math.floor(context.sampleRate * 0.028), context.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let index = 0; index < noiseData.length; index += 1) noiseData[index] = Math.random() * 2 - 1;

  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const noiseGain = context.createGain();
  noise.buffer = noiseBuffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2100, now);
  filter.Q.setValueAtTime(0.8, now);
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.05, now + 0.003);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
  noise.connect(filter).connect(noiseGain).connect(context.destination);
  noise.start(now);
  noise.stop(now + 0.03);
}

/** A short, low-volume descending tone for a typo. */
export function playTypingErrorSound() {
  const context = prepareAudioContext();
  if (!context) return;

  const now = context.currentTime;
  const tone = context.createOscillator();
  const toneGain = context.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(270, now);
  tone.frequency.exponentialRampToValueAtTime(185, now + 0.09);
  toneGain.gain.setValueAtTime(0.0001, now);
  toneGain.gain.exponentialRampToValueAtTime(0.035, now + 0.006);
  toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.105);
  tone.connect(toneGain).connect(context.destination);
  tone.start(now);
  tone.stop(now + 0.11);

  const body = context.createOscillator();
  const bodyGain = context.createGain();
  body.type = "triangle";
  body.frequency.setValueAtTime(135, now);
  body.frequency.exponentialRampToValueAtTime(95, now + 0.08);
  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.exponentialRampToValueAtTime(0.012, now + 0.005);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
  body.connect(bodyGain).connect(context.destination);
  body.start(now);
  body.stop(now + 0.095);
}
