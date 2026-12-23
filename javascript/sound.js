const Sound = (() => {
  let ctx = null;

  function audio() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, start, duration, type, volume, slideTo) {
    const a = audio();
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain).connect(a.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function noise(start, duration, centre, volume, q = 3) {
    const a = audio();
    const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * duration), a.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = a.createBufferSource();
    const filter = a.createBiquadFilter();
    const gain = a.createGain();
    src.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.value = centre;
    filter.Q.value = q;
    gain.gain.value = volume;
    src.connect(filter).connect(gain).connect(a.destination);
    src.start(start);
  }

  function play(fn) {
    if (!Settings.get("sound")) return;
    try {
      fn(audio().currentTime);
    } catch (e) {}
  }

  return {
    pick: () => play((t) => {
      tone(560, t, 0.08, "triangle", 0.05, 760);
    }),
    clink: () => play((t) => {
      const pitch = 0.92 + Math.random() * 0.16;
      noise(t, 0.04, 4200 * pitch, 0.12);
      tone(1320 * pitch, t, 0.17, "triangle", 0.07);
      tone(3560 * pitch, t, 0.09, "sine", 0.025);
    }),
    check: () => play((t) => {
      tone(540, t, 0.08, "square", 0.03);
      tone(810, t + 0.07, 0.1, "square", 0.03);
    }),
    undo: () => play((t) => {
      tone(700, t, 0.1, "triangle", 0.05, 420);
    }),
    boxes: () => play((t) => {
      for (let i = 0; i < 4; i++) noise(t + i * 0.09, 0.12, 900, 0.05, 1);
    }),
    win: () => play((t) => {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.1, 0.45, "triangle", 0.09));
      tone(2093, t + 0.55, 0.6, "sine", 0.03);
    }),
    lose: () => play((t) => {
      [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.17, 0.45, "sawtooth", 0.035));
    })
  };
})();

const Haptics = {
  supported: typeof navigator !== "undefined" && "vibrate" in navigator,
  buzz(pattern) {
    if (this.supported && Settings.get("haptics")) navigator.vibrate(pattern);
  }
};
