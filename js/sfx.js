/* 효과음: 파일 없이 브라우저에서 바로 합성 */
window.SFX = (() => {
  let ctx = null, master = null;
  // 설정: 켜기/끄기, 크기(0~100). 이 기기에 기억해요
  let on = true, vol = 70;
  try { const s = JSON.parse(localStorage.getItem('bbung-sound') || 'null'); if (s) { on = s.on !== false; vol = Math.max(0, Math.min(100, +s.vol || 0)); } } catch (e) {}
  const save = () => { try { localStorage.setItem('bbung-sound', JSON.stringify({ on, vol })); } catch (e) {} };
  function ac() {
    if (!on) return null;
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      master = ctx.createGain(); master.connect(ctx.destination);
    }
    master.gain.value = vol / 70;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  // 방구: 낮게 떨리는 톱니파 + 노이즈, 끝으로 갈수록 음이 떨어짐
  function fart(len) {
    const c = ac(); if (!c) return;
    const t = c.currentTime, d = len || (0.45 + Math.random() * 0.5);
    const base = 70 + Math.random() * 50;

    const osc = c.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(base * 1.4, t);
    osc.frequency.exponentialRampToValueAtTime(base * 0.7, t + d);

    // 부르르 떨림
    const lfo = c.createOscillator(), lfoG = c.createGain();
    lfo.frequency.value = 18 + Math.random() * 14;
    lfoG.gain.value = base * 0.5;
    lfo.connect(lfoG).connect(osc.frequency);

    // 노이즈
    const nb = c.createBuffer(1, c.sampleRate * d, c.sampleRate);
    const ch = nb.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * 0.35;
    const noise = c.createBufferSource(); noise.buffer = nb;

    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 6;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.9, t + 0.03);
    g.gain.setValueAtTime(0.8, t + d * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);

    osc.connect(lp); noise.connect(lp); lp.connect(g).connect(master);
    osc.start(t); lfo.start(t); noise.start(t);
    osc.stop(t + d); lfo.stop(t + d); noise.stop(t + d);
  }

  function blip(freq, dur, type) {
    const c = ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur);
  }

  return {
    unlock: ac,
    get on() { return on; }, get vol() { return vol; },
    setOn(v) { on = !!v; save(); },
    setVol(v) { vol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); if (master) master.gain.value = vol / 70; },
    fart,
    msg: () => blip(880, 0.06, 'triangle'),
    join: () => { blip(523, 0.08); setTimeout(() => blip(784, 0.1), 80); },
    leave: () => { blip(523, 0.08); setTimeout(() => blip(330, 0.12), 80); },
    click: () => blip(660, 0.04, 'triangle')
  };
})();
