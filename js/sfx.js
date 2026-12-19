/* 효과음: 파일 없이 브라우저에서 바로 합성 */
window.SFX = (() => {
  let ctx = null, master = null;
  // 설정: 켜기/끄기, 크기(0~100). 이 기기에 기억해요
  let on = true, vol = 70, fvol = 60;
  try { const s = JSON.parse(localStorage.getItem('bbung-sound') || 'null'); if (s) { on = s.on !== false; vol = Math.max(0, Math.min(100, +s.vol || 0)); if (s.fvol != null) fvol = Math.max(0, Math.min(100, +s.fvol || 0)); } } catch (e) {}
  const save = () => { try { localStorage.setItem('bbung-sound', JSON.stringify({ on, vol, fvol })); } catch (e) {} };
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

  // 뿡: 짧고 가볍게 "뿡" 하는 소리. 음이 살짝 올랐다 내려가요
  function fart() {
    const c = ac(); if (!c || fvol <= 0) return;
    const t = c.currentTime, d = 0.22 + Math.random() * 0.12;
    const base = 210 + Math.random() * 70;
    const out = c.createGain(); out.gain.value = fvol / 100; out.connect(master);

    const osc = c.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(base * 0.85, t);
    osc.frequency.linearRampToValueAtTime(base * 1.08, t + d * 0.25);
    osc.frequency.exponentialRampToValueAtTime(base * 0.62, t + d);

    // 살짝 떨림
    const lfo = c.createOscillator(), lfoG = c.createGain();
    lfo.frequency.value = 26 + Math.random() * 10;
    lfoG.gain.value = base * 0.08;
    lfo.connect(lfoG).connect(osc.frequency);

    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = base * 3; bp.Q.value = 1.2;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.32, t + 0.015);
    g.gain.setValueAtTime(0.28, t + d * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);

    osc.connect(bp).connect(lp).connect(g).connect(out);
    osc.start(t); lfo.start(t); osc.stop(t + d); lfo.stop(t + d);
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
    get on() { return on; }, get vol() { return vol; }, get fvol() { return fvol; },
    setFvol(v) { fvol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); },
    setOn(v) { on = !!v; save(); },
    setVol(v) { vol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); if (master) master.gain.value = vol / 70; },
    fart,
    msg: () => blip(880, 0.06, 'triangle'),
    join: () => { blip(523, 0.08); setTimeout(() => blip(784, 0.1), 80); },
    leave: () => { blip(523, 0.08); setTimeout(() => blip(330, 0.12), 80); },
    click: () => blip(660, 0.04, 'triangle')
  };
})();
