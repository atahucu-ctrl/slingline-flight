// SLINGLINE — synthesized engine, wind and cable hum (WebAudio, no assets).
let ctx = null, engine = null, wind = null, humGain = null;

export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = "sawtooth"; engine.frequency.value = 82;
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass"; engineFilter.frequency.value = 420;
    const engineGain = ctx.createGain(); engineGain.gain.value = 0.045;
    engine.connect(engineFilter).connect(engineGain).connect(ctx.destination);
    engine.start();
    const noise = ctx.createBufferSource();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buf; noise.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass"; windFilter.frequency.value = 700;
    wind = ctx.createGain(); wind.gain.value = 0.02;
    noise.connect(windFilter).connect(wind).connect(ctx.destination);
    noise.start();
    humGain = ctx.createGain(); humGain.gain.value = 0;
    const sprayFilter = ctx.createBiquadFilter();
    sprayFilter.type = "highpass"; sprayFilter.frequency.value = 3200;
    noise.connect(sprayFilter).connect(humGain).connect(ctx.destination);
  } catch (e) { /* audio is optional */ }
}
export function updateAudio(throttle, speed, hooked) {
  if (!ctx || !engine) return;
  engine.frequency.value = 58 + throttle * 64;
  wind.gain.value = 0.008 + speed / 160 * 0.035;
  humGain.gain.value = hooked ? 0.03 : 0;
}
export function chime() {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = "sine"; o.frequency.value = 880;
  g.gain.setValueAtTime(0.08, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.4);
}
