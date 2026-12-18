// Original 116 BPM synth set. A rolling audio clock keeps note timing independent of rendering.
let ac,
  bus,
  noise,
  beat = 0,
  when = 0,
  job;
const bpm = 116,
  unit = 60 / bpm / 4;
function audioStart() {
  if (s.mute || !window.AudioContext) return;
  try {
    if (!ac) {
      ac = new AudioContext();
      bus = ac.createGain();
      bus.gain.value = 0.001;
      bus.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 0.25, ac.sampleRate);
      let buf = noise.getChannelData(0);
      for (let i = 0; i < buf.length; i++) buf[i] = Math.random() * 2 - 1;
      job = setInterval(sequence, 48);
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    when = Math.max(ac.currentTime + 0.02, when);
    mix();
  } catch {
    s.mute = true;
  }
}
function mix() {
  if (!bus) return;
  bus.gain.setTargetAtTime(
    s.mute || document.hidden
      ? 0
      : (s.volume ?? 0.32) * (modal.open ? 0.22 : mode === 'map' ? 1 : mode === 'room' ? 0.76 : 0.27),
    ac.currentTime,
    0.08,
  );
}
function synth(t, f, d, amp, type = 'sine', end = 0) {
  let osc = ac.createOscillator(),
    gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (end) osc.frequency.exponentialRampToValueAtTime(end, t + d * 0.7);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(amp, t + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
  osc.connect(gain);
  gain.connect(bus);
  osc.start(t);
  osc.stop(t + d + 0.01);
}
function hat(t, d, g, f) {
  let n = ac.createBufferSource(),
    hp = ac.createBiquadFilter(),
    v = ac.createGain();
  n.buffer = noise;
  hp.type = 'highpass';
  hp.frequency.value = f;
  n.connect(hp);
  hp.connect(v);
  v.connect(bus);
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  n.start(t);
  n.stop(t + d);
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
function sequence() {
  if (!ac || s.mute || document.hidden || ac.state !== 'running') return;
  if (when < ac.currentTime) when = ac.currentTime + 0.025;
  while (when < ac.currentTime + 0.16) {
    let step = beat % 16,
      bar = Math.floor(beat / 16) % 8,
      t = when;
    let base = [38, 34, 41, 36, 38, 34, 41, 36][bar],
      chord = [0, bar % 4 === 0 ? 3 : 4, 7, 14];
    if (step % 4 === 0) {
      synth(t, 145, 0.26, 0.52, 'sine', 39);
      hat(t, 0.024, 0.028, 4600);
    }
    if (step % 4 === 2) {
      synth(t, hz(base), 0.35, 0.22, 'triangle');
      synth(t, hz(base + 12), 0.18, 0.065);
      hat(t, 0.083, 0.078, 7600);
    }
    if (step === 4 || step === 12) {
      hat(t, 0.15, 0.08, 1700);
      hat(t + 0.014, 0.14, 0.052, 950);
    }
    if ([0, 7, 10].includes(step))
      for (let n of chord.slice(0, 3)) synth(t + 0.018, hz(base + 12 + n), 0.95, 0.085, 'sine');
    if (
      ([2, 5, 8, 11, 14].includes(step) && bar % 2 === 0) ||
      ([2, 6, 9, 13].includes(step) && bar % 2 === 1)
    ) {
      let note = base + 24 + chord[[0, 2, 1, 2, 3, 1, 2, 0][(Math.floor(step / 2) + bar) % 8]];
      synth(t, hz(note), 0.43, 0.074, 'triangle');
      synth(t + unit * 3, hz(note), 0.35, 0.025);
    }
    when += unit;
    beat++;
  }
}
function chime(ok = true) {
  if (ac && !s.mute) {
    (ok ? [62, 69, 74] : [65, 62]).forEach((v, j) =>
      synth(ac.currentTime + 0.09 * j, hz(v), 0.36, 0.28, 'triangle'),
    );
  }
}
function soundToggle() {
  s.mute = !s.mute;
  save();
  if (!s.mute) audioStart();
  mix();
  syncSound();
}
document.addEventListener('visibilitychange', () => {
  mix();
  held.clear();
});
