// Sesler dosya olmadan, tarayıcının ses motoruyla üretilir.
let ctx;
function ac() {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function tone(freq, start, dur, type = "sine", vol = 0.25) {
  const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + start;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur);
}

// Doğru cevap: "dın!"
export function ding() { tone(1318, 0, 0.5); tone(1760, 0.09, 0.7); }

// Yanlış cevap: tatlı, yumuşak bir "ıhh-ıhh" (homurtu değil; ayıcık hafifçe üzülür)
export function growl() {
  const a = ac(), t = a.currentTime;
  [[420, 0, 0.32], [330, 0.28, 0.5]].forEach(([f, s, d]) => {
    const o = a.createOscillator(), g = a.createGain(), v = a.createOscillator(), vg = a.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(f * 1.12, t + s);
    o.frequency.exponentialRampToValueAtTime(f, t + s + d * 0.8);
    v.frequency.value = 6; vg.gain.value = 7; // hafif titreme, sevimli
    v.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0.001, t + s);
    g.gain.linearRampToValueAtTime(0.22, t + s + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + s + d);
    o.connect(g).connect(a.destination);
    o.start(t + s); v.start(t + s);
    o.stop(t + s + d + 0.05); v.stop(t + s + d + 0.05);
  });
}

export function fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.45, "triangle", 0.2)); }
export function pop() { tone(520, 0, 0.12, "triangle", 0.15); }
