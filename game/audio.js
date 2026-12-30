let ctx = null;
let master = null;
let slideNodes = null;

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}

export function playClick(strength) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(1900, t);
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.05);
  g.gain.setValueAtTime(Math.min(0.5, 0.1 + strength * 0.002), t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.1);
}

export function playThud() {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(140, t);
  osc.frequency.exponentialRampToValueAtTime(55, t + 0.12);
  g.gain.setValueAtTime(0.35, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  osc.connect(g);
  g.connect(master);
  osc.start(t);
  osc.stop(t + 0.18);
}

export function playCheer() {
  if (!ctx) return;
  const t = ctx.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    const start = t + i * 0.09;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.22, start + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, start + 0.5);
    osc.connect(g);
    g.connect(master);
    osc.start(start);
    osc.stop(start + 0.55);
  });
}

export function startSlide() {
  if (!ctx || slideNodes) return;
  const len = ctx.sampleRate * 1;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 900;
  filter.Q.value = 0.6;
  const g = ctx.createGain();
  g.gain.value = 0.05;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  slideNodes = { src, g };
}

export function setSlideLevel(level) {
  if (!slideNodes) return;
  slideNodes.g.gain.setTargetAtTime(0.02 + level * 0.09, ctx.currentTime, 0.05);
}

export function stopSlide() {
  if (!slideNodes) return;
  const nodes = slideNodes;
  slideNodes = null;
  nodes.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  setTimeout(() => {
    try { nodes.src.stop(); } catch (e) { void e; }
  }, 200);
}

export function startSweepNoise() {
  if (!ctx) return;
  const len = ctx.sampleRate * 0.5;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 2500;
  const g = ctx.createGain();
  g.gain.value = 0.06;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start();
  return { src, g };
}

export function stopSweepNoise(nodes) {
  if (!nodes) return;
  nodes.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
  setTimeout(() => {
    try { nodes.src.stop(); } catch (e) { void e; }
  }, 150);
}
