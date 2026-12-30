/* 효과음: 파일 없이 브라우저에서 바로 합성 */
window.SFX = (() => {
  let ctx = null, master = null;
  // 설정: 켜기/끄기, 크기(0~100). 이 기기에 기억해요
  let on = true, vol = 70, fvol = 60, bon = true, bvol = 40, wvol = 16, bt = 0, wt = 1;   // wvol: 방 대기실 배경음 크기, bt/wt: 타이틀·대기실 곡 번호
  try { const s = JSON.parse(localStorage.getItem('bbung-sound') || 'null'); if (s) { on = s.on !== false; vol = Math.max(0, Math.min(100, +s.vol || 0)); if (s.fvol != null) fvol = Math.max(0, Math.min(100, +s.fvol || 0));
    if (s.bon != null) bon = s.bon !== false; if (s.bvol != null) bvol = Math.max(0, Math.min(100, +s.bvol || 0)); if (s.wvol != null) wvol = Math.max(0, Math.min(100, +s.wvol || 0)); if (s.bt != null) bt = s.bt | 0; if (s.wt != null) wt = s.wt | 0; } } catch (e) {}
  const save = () => { try { localStorage.setItem('bbung-sound', JSON.stringify({ on, vol, fvol, bon, bvol, wvol, bt, wt })); } catch (e) {} };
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

  // 뿡: 진짜 방구처럼 "뿌르르웅". 낮은 떨림 소리 + 바람 소리, 소리가 툭툭 끊기며 떨려요(이게 방구 느낌의 핵심).
  // 매번 길이와 높이가 조금씩 달라요
  let noiseBuf = null;
  function noise(c) {
    if (noiseBuf) return noiseBuf;
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noiseBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04; d[i] = last * 3.2; }   // 낮게 웅웅대는 갈색 잡음
    return noiseBuf;
  }
  function fart() {
    const c = ac(); if (!c || fvol <= 0) return;
    const R = (a, b) => a + Math.random() * (b - a);
    const kind = Math.random();                                   // 짧은 뿡 / 뿌웅 / 뿌르르륵
    const d = kind < 0.35 ? R(0.22, 0.32) : kind < 0.8 ? R(0.38, 0.55) : R(0.6, 0.85);
    const f0 = R(78, 120), t = c.currentTime + 0.01;
    const out = c.createGain(); out.gain.value = fvol / 100 * 0.9; out.connect(master);

    // 1) 떨리는 소리: 톱니파, 높이가 불규칙하게 흔들리다 끝에서 내려가요
    const osc = c.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(f0 * 1.15, t);
    for (let x = 0.03; x < d; x += 0.025) osc.frequency.setValueAtTime(f0 * R(0.88, 1.12) * (1 - 0.25 * x / d), t + x);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.7, t + d);

    // 2) 바람 소리
    const nz = c.createBufferSource(); nz.buffer = noise(c); nz.loop = true;
    const nbp = c.createBiquadFilter(); nbp.type = 'bandpass'; nbp.frequency.value = R(180, 320); nbp.Q.value = 0.9;
    const ng = c.createGain(); ng.gain.value = 0.55;
    nz.connect(nbp).connect(ng);

    // 3) 툭툭 끊기는 떨림(20~35번/초). 끝으로 갈수록 느려져요
    const gate = c.createGain(); gate.gain.value = 0.5;
    const flut = c.createOscillator(); flut.type = 'triangle';
    const fr = R(20, 34);
    flut.frequency.setValueAtTime(fr, t);
    flut.frequency.linearRampToValueAtTime(fr * 0.6, t + d);
    const depth = c.createGain(); depth.gain.value = 0.5;
    flut.connect(depth).connect(gate.gain);

    // 축축하고 둥근 소리: 낮은 쪽 키우고 높은 쪽 깎기
    const low = c.createBiquadFilter(); low.type = 'peaking'; low.frequency.value = 160; low.gain.value = 8; low.Q.value = 1;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 5;
    lp.frequency.setValueAtTime(R(650, 900), t);
    lp.frequency.linearRampToValueAtTime(R(380, 520), t + d);

    const env = c.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(0.9, t + 0.02);
    env.gain.linearRampToValueAtTime(R(0.55, 0.8), t + d * 0.5);
    env.gain.linearRampToValueAtTime(0.45, t + d * 0.85);
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);

    const og = c.createGain(); og.gain.value = 0.5;
    osc.connect(og).connect(gate); ng.connect(gate);
    gate.connect(low).connect(lp).connect(env).connect(out);

    // 시작할 때 "푸" 하고 터지는 짧은 바람
    const puff = c.createBufferSource(); puff.buffer = noise(c);
    const php = c.createBiquadFilter(); php.type = 'bandpass'; php.frequency.value = 420; php.Q.value = 0.7;
    const pg = c.createGain();
    pg.gain.setValueAtTime(0.0001, t); pg.gain.exponentialRampToValueAtTime(0.7, t + 0.008); pg.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    puff.connect(php).connect(pg).connect(out);

    [osc, nz, flut].forEach(n => { n.start(t); n.stop(t + d + 0.02); });
    puff.start(t); puff.stop(t + 0.08);
  }

  // 반응 소리: 우우우(낮게 떨리며 내려감), 좋다(밝게 두 음 올라감), ㅋㅋㅋ(짧게 세 번), 박수(짝짝짝)
  function tone(c, t, f1, f2, d, type, vol, vib) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib; lg.gain.value = f1 * 0.04; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  // 간단한 잔향(울림): 한 번 만들어 두고 같이 써요
  let verbNode = null;
  function verb(c) {
    if (verbNode) return verbNode;
    const len = Math.floor(c.sampleRate * 1.1), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const cv = c.createConvolver(), g = c.createGain(); cv.buffer = ir; g.gain.value = 0.35; cv.connect(g).connect(master);
    return (verbNode = cv);
  }
  // 게임 소리: 정답, 땡, 투표 종, 동전, 빵빠레
  function fx(k) {
    if (!on) return; const c = ac(); if (!c) return;
    const t = c.currentTime + 0.01;
    if (k === 'ding') { [784, 988, 1175].forEach((f, i) => tone(c, t + i * 0.13, f, f, i === 2 ? 0.5 : 0.2, 'sine', 0.22)); }
    else if (k === 'buzz') { tone(c, t, 150, 140, 0.45, 'square', 0.09); tone(c, t, 151, 141, 0.45, 'sawtooth', 0.06); }
    else if (k === 'bell') { [0, 0.25].forEach(dt => { tone(c, t + dt, 1320, 1320, 0.9, 'sine', 0.15); tone(c, t + dt, 2640, 2640, 0.5, 'sine', 0.05); }); }
    else if (k === 'pop') { tone(c, t, 620, 1500, 0.12, 'sine', 0.2); tone(c, t + 0.05, 1200, 1800, 0.08, 'triangle', 0.06); }   // 뿅 (빙고 칸 지워질 때)
    else if (k === 'coin') { tone(c, t, 988, 988, 0.08, 'square', 0.07); tone(c, t + 0.08, 1319, 1319, 0.3, 'square', 0.07); }
    else if (k === 'fanfare') { [[523, 0], [659, 0.14], [784, 0.28], [1047, 0.44]].forEach(([f, dt], i) => { tone(c, t + dt, f, f, i === 3 ? 0.8 : 0.16, 'square', 0.07); tone(c, t + dt, f / 2, f / 2, i === 3 ? 0.8 : 0.16, 'triangle', 0.12); }); }
  }
  function react(k) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + 0.01;
    if (k === 'ready') { [0, 0.16, 0.32].forEach((dt, i) => tone(c, t + dt, i === 2 ? 1175 : 880, i === 2 ? 1175 : 880, 0.12, 'square', 0.06)); }   // 삐 삐 삐: 준비해라!
    else if (k === 'boo') { [0, 0.05, 0.1].forEach((dt, i) => tone(c, t + dt, 190 + i * 9, 120, 0.9, 'sawtooth', 0.05, 5)); }
    else if (k === 'good') { tone(c, t, 660, 660, 0.12, 'triangle', 0.18); tone(c, t + 0.11, 990, 990, 0.22, 'triangle', 0.18); }
    else if (k === 'lol') { [0, 0.11, 0.22].forEach(dt => tone(c, t + dt, 900, 700, 0.08, 'square', 0.06)); }
    else if (k === 'clap') {
      // 룡 결정(12-24): 이 찰싹 소리로 (밝고 울리는 버전은 캐스터네츠 같아서 되돌림). 키보드 소리처럼 딸깍이지 않고 '찰싹' 퍼지는 손뼉 소리.
      // 한 번 칠 때: 아주 빠른 3번 터짐(손바닥이 붙는 순간) + 넓게 퍼지며 사라지는 꼬리, 넓은 대역 + 낮은 몸통 소리
      const buf = noise(c);
      [0, 0.2, 0.4].forEach(dt => {
        const at = t + dt + Math.random() * 0.025;
        const src = c.createBufferSource(), bp = c.createBiquadFilter(), lp = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1000 + Math.random() * 250; bp.Q.value = 0.55;
        lp.type = 'lowpass'; lp.frequency.value = 6000;
        const G = g.gain; G.setValueAtTime(0.0001, at);
        [0, 0.011, 0.022].forEach(o => { G.setValueAtTime(1.4, at + o); G.exponentialRampToValueAtTime(0.25, at + o + 0.009); });
        G.setValueAtTime(1.1, at + 0.031); G.exponentialRampToValueAtTime(0.0001, at + 0.22);
        src.connect(bp).connect(lp).connect(g).connect(master); src.start(at, Math.random() * 0.4); src.stop(at + 0.25);
        tone(c, at, 210, 140, 0.05, 'sine', 0.12);   // 손바닥 몸통의 낮은 '퍽'
      });
    }
    else if (k === 'wow') { tone(c, t, 300, 1100, 0.28, 'sine', 0.22); tone(c, t + 0.02, 450, 1500, 0.24, 'triangle', 0.08); }   // 헐: 휙 올라감
    else if (k === 'boing') { tone(c, t, 180, 520, 0.45, 'sine', 0.25, 14); }   // 띠용: 스프링
    else if (k === 'dun') { [0, 0.32].forEach((dt, i) => { tone(c, t + dt, i ? 70 : 82, i ? 45 : 55, i ? 0.7 : 0.35, 'sine', 0.5); tone(c, t + dt, 160, 90, 0.12, 'triangle', 0.15); }); }   // 두둥
    // 감정 소리 (룡 요청 12-24): 슬픔·기쁨·화남·당황
    else if (k === 'cry') { [0, 0.42].forEach(dt => tone(c, t + dt, 620, 380, 0.38, 'sine', 0.2, 9)); }   // 엉엉: 떨리며 내려가는 울음
    else if (k === 'yay') { [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.07, f, f * 1.02, i === 3 ? 0.35 : 0.1, 'triangle', 0.2)); }   // 야호: 빠르게 올라가는 반짝
    else if (k === 'mad') { tone(c, t, 95, 70, 0.55, 'sawtooth', 0.13, 22); tone(c, t, 190, 140, 0.55, 'square', 0.04, 22); }   // 빡침: 낮게 으르렁
    else if (k === 'panic') { for (let i = 0; i < 7; i++) tone(c, t + i * 0.06, 500 + (i % 2) * 260 + Math.random() * 80, 450 + (i % 2) * 260, 0.05, 'square', 0.06); }   // 어버버: 정신없이 왔다갔다
    else if (k === 'sad') { [392, 370, 349, 330].forEach((f, i) => tone(c, t + i * 0.32, f, i === 3 ? f * 0.94 : f, i === 3 ? 0.9 : 0.28, 'sawtooth', 0.06, i === 3 ? 6 : 0)); }   // 와와와와~
  }


  /* 배경음악: 직접 만든 짧은 곡들 (파일 없이 합성). 한 곡 = 8마디, 한 칸 = 8분음표, 계속 반복해요
     룡 요청(12-24): 곡을 여러 개 두고 타이틀·로비 곡과 방 대기실 곡을 따로 고를 수 있어요 */
  const _ = null;
  const M7 = [0, 4, 7, 11], m7 = [0, 3, 7, 10], D7 = [0, 4, 7, 10];   // 화음 모양
  const TRACKS = [
    { name: '뿡뿡 행진', bpm: 132, lead: 'square', lv: 0.07, bassType: 'triangle', bv: 0.22, hat: k => k % 2 === 1,
      mel: [72, 76, 79, 76, 84, _, 79, _,  81, _, 79, 76, 72, _, 76, _,  77, 81, 84, 81, 77, _, 76, 74,  79, _, 74, _, 71, 74, 79, _,
        76, 79, 84, 79, 76, _, 72, _,  81, 79, 76, 79, 81, _, 84, _,  77, _, 81, _, 79, _, 74, 71,  72, _, 76, 79, 72, _, _, _],
      root: [48, 45, 41, 43, 48, 45, 41, 48], bass: [0, _, 12, _, 0, 7, 12, _], fix: (bar, k) => bar === 6 && k >= 4 ? 43 : null },
    { name: '느긋한 오후', bpm: 88, lead: 'triangle', lv: 0.16, bassType: 'sine', bv: 0.3, hat: k => k === 4,
      mel: [69, _, 72, _, 76, _, _, _,  67, _, 71, _, 74, _, 72, _,  65, _, 69, _, 72, _, _, _,  67, _, 64, _, 60, _, _, _,
        72, _, _, 76, _, 72, 69, _,  71, _, _, 74, _, 71, 67, _,  69, _, 72, _, 74, _, 72, 69,  67, _, _, _, 64, _, _, _],
      root: [41, 40, 38, 36, 41, 40, 38, 36], bass: [0, _, _, 7, _, _, 12, _] },
    { name: '통통 점프', bpm: 150, lead: 'square', lv: 0.06, bassType: 'triangle', bv: 0.22, hat: k => k % 2 === 1,
      mel: [72, 72, _, 76, _, 79, _, 76,  74, _, 71, _, 74, _, 79, _,  76, 76, _, 72, _, 76, _, 81,  77, _, 76, _, 74, _, 72, _,
        79, _, 79, _, 76, _, 72, _,  74, _, 74, 76, 74, _, 71, _,  72, _, 76, _, 81, _, 79, 77,  76, _, 74, _, 72, _, _, _],
      root: [48, 43, 45, 41, 48, 43, 45, 41], bass: [0, _, 12, _, 0, _, 12, 7] },
    { name: '밤 산책', bpm: 100, lead: 'triangle', lv: 0.15, bassType: 'triangle', bv: 0.24, hat: k => k === 2 || k === 6,
      mel: [69, _, 72, _, 76, _, 74, 72,  72, _, _, 69, _, _, 65, _,  67, _, 72, _, 76, _, 79, _,  74, _, _, _, 71, _, _, _,
        76, _, 74, _, 72, _, 69, _,  72, _, 69, _, 65, _, 69, _,  72, _, 76, _, 79, _, 76, 72,  74, _, 71, _, 67, _, _, _],
      root: [45, 41, 48, 43, 45, 41, 48, 43], bass: [0, _, 7, _, 12, _, 7, _] },
    // 룡 요청(12-24): 감미로운 곡들 (부드러운 소리 + 깔리는 화음)
    { name: '별빛 오르골', bpm: 76, lead: 'sine', lv: 0.13, bassType: 'sine', bv: 0.2, hat: () => false, soft: true,
      mel: [84, _, 79, _, 76, _, 79, _,  81, _, 76, _, 72, _, 76, _,  77, _, 81, _, 84, _, 81, _,  79, _, _, _, 74, _, _, _,
        84, _, 86, _, 88, _, 84, _,  81, _, 84, _, 88, _, _, _,  89, _, 88, _, 84, _, 81, _,  83, _, 79, _, 74, _, _, _],
      root: [48, 45, 41, 43, 48, 45, 41, 43], bass: [0, _, _, _, 7, _, _, _], pad: [M7, m7, M7, D7, M7, m7, M7, D7] },
    { name: '포근한 밤', bpm: 68, lead: 'triangle', lv: 0.12, bassType: 'sine', bv: 0.22, hat: () => false, soft: true,
      mel: [76, _, _, _, 72, _, 74, _,  71, _, _, _, 67, _, _, _,  72, _, _, _, 69, _, 65, _,  67, _, _, _, _, _, _, _,
        76, _, 79, _, 77, _, 76, _,  74, _, _, _, 71, _, _, _,  72, _, 74, _, 72, _, 69, _,  72, _, _, _, _, _, _, _],
      root: [41, 40, 38, 36, 41, 40, 38, 36], bass: [0, _, _, _, _, _, 7, _], pad: [M7, m7, m7, M7, M7, m7, m7, M7] },
    { name: '코코아 재즈', bpm: 84, lead: 'sine', lv: 0.13, bassType: 'triangle', bv: 0.2, hat: k => k === 2 || k === 6, soft: true,
      mel: [77, _, 76, 74, 72, _, 74, _,  77, _, _, 74, 71, _, 67, _,  76, _, _, _, 71, _, 72, _,  73, _, 76, _, 79, _, 76, _,
        74, _, 77, _, 81, _, 79, 77,  76, _, 74, _, 71, _, _, _,  72, _, 76, _, 79, _, 83, _,  84, _, _, _, _, _, _, _],
      root: [38, 43, 36, 45, 38, 43, 36, 36], bass: [0, _, 7, _, 12, _, 7, _], pad: [m7, D7, M7, D7, m7, D7, M7, M7] },
    // 룡 요청(12-24): 더 감미로운 곡 하나 더 (아주 느리고 부드럽게)
    { name: '달콤한 새벽', bpm: 60, lead: 'sine', lv: 0.12, bassType: 'sine', bv: 0.18, hat: () => false, soft: true,
      mel: [76, _, 77, _, 81, _, _, _,  79, _, 76, _, 74, _, _, _,  77, _, 76, _, 74, _, 72, _,  71, _, _, _, 74, _, _, _,
        72, _, 76, _, 79, _, 83, _,  81, _, _, _, 76, _, _, _,  77, _, 74, _, 72, _, 74, _,  71, _, _, _, 67, _, _, _],
      root: [41, 40, 38, 43, 36, 45, 38, 43], bass: [0, _, _, _, 7, _, _, _], pad: [M7, m7, m7, D7, M7, m7, m7, D7] }
  ];
  // 룡 요청(12-28): 마피아 전용 배경음. 밤은 긴장감 있게, 아침은 상쾌하게 작게 (곡 목록에는 안 나와요)
  const MOODS = {
    night: { name: '마피아 밤', bpm: 72, lead: 'triangle', lv: 0.09, bassType: 'sine', bv: 0.26, hat: k => k === 4, soft: true, lvl: 0.75,
      mel: [57, _, _, 60, _, _, 64, _,  63, _, _, _, 60, _, _, _,  57, _, _, 60, _, _, 65, _,  64, _, _, _, _, _, 63, _,
        69, _, _, 68, _, _, 64, _,  65, _, _, _, 63, _, _, _,  60, _, 62, _, 63, _, 64, _,  57, _, _, _, _, _, _, _],
      root: [33, 33, 29, 32, 33, 33, 29, 28], bass: [0, _, 0, _, 0, _, 7, _], pad: [m7, m7, M7, D7, m7, m7, M7, D7] },
    day: { name: '마피아 아침', bpm: 96, lead: 'sine', lv: 0.1, bassType: 'sine', bv: 0.16, hat: () => false, soft: true, lvl: 0.4,
      mel: [79, _, 84, _, 83, _, 79, _,  76, _, _, _, 74, _, 76, _,  77, _, 81, _, 79, _, 77, _,  76, _, _, _, _, _, _, _,
        84, _, 86, _, 84, _, 81, _,  79, _, _, _, 76, _, 79, _,  81, _, 79, _, 77, _, 74, _,  72, _, _, _, _, _, _, _],
      root: [48, 43, 41, 48, 45, 43, 41, 43], bass: [0, _, _, _, 7, _, _, _], pad: [M7, D7, M7, M7, m7, D7, M7, D7] } };
  let moodK = '', moodT = null;
  let trk = TRACKS[0], STEP = 60 / trk.bpm / 2;
  let bgmGain = null, bgmT = null, bgmNext = 0, bgmI = 0, bgmWant = false;
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function note(c, t, m, d, type, v, soft) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = hz(m);
    if (soft) d *= 1.8;   // 부드러운 곡: 천천히 커지고 길게 사라져요
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (soft ? 0.05 : 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(bgmGain); o.start(t); o.stop(t + d + 0.02);
  }
  function hat(c, t) {
    const src = c.createBufferSource(), hp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noise(c); hp.type = 'highpass'; hp.frequency.value = 6000;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    src.connect(hp).connect(g).connect(bgmGain); src.start(t, Math.random() * 0.5); src.stop(t + 0.05);
  }
  function bgmTick() {
    const c = ctx; if (!c) return;
    while (bgmNext < c.currentTime + 0.25) {
      const i = bgmI % trk.mel.length, bar = Math.floor(i / 8), k = i % 8;
      const root = (trk.fix && trk.fix(bar, k)) || trk.root[bar];
      if (trk.mel[i] != null) note(c, bgmNext, trk.mel[i], STEP * 0.9, trk.lead, trk.lv, trk.soft);
      if (trk.bass[k] != null) note(c, bgmNext, root + trk.bass[k], STEP * 0.8, trk.bassType, trk.bv, trk.soft);
      if (trk.pad && k === 0) trk.pad[bar].forEach(iv => note(c, bgmNext, root + 12 + iv, STEP * 7.5, 'sine', 0.035, false));
      if (trk.hat(k)) hat(c, bgmNext);
      bgmNext += STEP; bgmI++;
    }
  }
  // soft: 대기실처럼 잔잔하게 깔 때는 소리를 40%로
  let bgmSoft = false, bgmKey = '';
  function bgmLevel() { if (moodK && MOODS[moodK]) return on && bon ? (bvol / 100) * 0.6 * MOODS[moodK].lvl : 0; return on && bon ? ((bgmSoft ? wvol : bvol) / 100) * 0.6 : 0; }
  // 마피아 분위기 곡: 바뀔 때 천천히 줄였다가 새 곡을 천천히 키워요
  function mood(k) {
    k = MOODS[k] ? k : '';
    if (k === moodK) { if (k && bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmLevel(), ctx.currentTime, 0.5); return; }
    const prev = moodK; moodK = k; clearTimeout(moodT); bgmKey = '';
    const c = ac(); if (!c) return;
    if (!bgmGain) { bgmGain = c.createGain(); bgmGain.gain.value = 0; bgmGain.connect(master); }
    bgmGain.gain.cancelScheduledValues(c.currentTime); bgmGain.gain.setTargetAtTime(0, c.currentTime, prev ? 0.6 : 0.1);
    moodT = setTimeout(() => {
      if (!moodK) { if (!bgmWant && bgmT) { clearInterval(bgmT); bgmT = null; } return; }
      trk = MOODS[moodK]; STEP = 60 / trk.bpm / 2; bgmI = 0;
      if (!(on && bon && bvol > 0)) return;
      bgmGain.gain.cancelScheduledValues(c.currentTime); bgmGain.gain.setTargetAtTime(bgmLevel(), c.currentTime, 0.9);
      if (!bgmT) { bgmNext = c.currentTime + 0.1; bgmT = setInterval(bgmTick, 100); bgmTick(); }
    }, prev ? 1800 : 200);
  }
  function bgm(play, soft, room) {   // room: 방장이 고른 대기실 곡 번호 (없으면 내 설정)
    if (moodK) return;   // 마피아 분위기 곡이 나오는 동안은 그대로
    const key = (play ? 1 : 0) + ':' + (soft ? 1 : 0) + ':' + on + bon + bvol + wvol + bt + wt + ':' + room + ':' + !!bgmT;
    if (key === bgmKey && (!play || bgmT)) return;   // 자주 불려도 같은 상태면 그대로
    bgmKey = key; bgmSoft = !!soft;
    const want = TRACKS[(soft ? (room != null && TRACKS[room] ? room : wt) : bt) % TRACKS.length];
    if (want !== trk) { trk = want; STEP = 60 / trk.bpm / 2; bgmI = 0; }
    bgmWant = !!play;
    if (bgmWant && on && bon && (bgmSoft ? wvol : bvol) > 0) {
      const c = ac(); if (!c) return;
      if (!bgmGain) { bgmGain = c.createGain(); bgmGain.gain.value = 0; bgmGain.connect(master); }
      bgmGain.gain.cancelScheduledValues(c.currentTime);
      bgmGain.gain.setTargetAtTime(bgmLevel(), c.currentTime, 0.3);
      if (!bgmT) { bgmNext = c.currentTime + 0.1; bgmI = 0; bgmT = setInterval(bgmTick, 100); bgmTick(); }
    } else if (bgmT) {
      const c = ctx;
      if (c && bgmGain) { bgmGain.gain.cancelScheduledValues(c.currentTime); bgmGain.gain.setTargetAtTime(0, c.currentTime, 0.15); }
      clearInterval(bgmT); bgmT = null;
    }
  }

  function blip(freq, dur, type, lv) {
    const c = ac(); if (!c) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(lv || 0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur);
  }

  return {
    unlock: ac, mood,
    get on() { return on; }, get vol() { return vol; }, get fvol() { return fvol; },
    setFvol(v) { fvol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); },
    setOn(v) { on = !!v; save(); bgm(bgmWant, bgmSoft); },
    TRACKS: TRACKS.map(t => t.name), get bt() { return bt; }, get wt() { return wt; },
    setTrack(which, i) { i = Math.max(0, Math.min(TRACKS.length - 1, i | 0)); if (which === 'w') wt = i; else bt = i; save(); bgmKey = ''; bgm(bgmWant, bgmSoft); },
    get bon() { return bon; }, get bvol() { return bvol; }, get wvol() { return wvol; },
    setBon(v) { bon = !!v; save(); bgm(bgmWant, bgmSoft); },
    setBvol(v) { bvol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); if (bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmLevel(), ctx.currentTime, 0.05); if (bgmWant && !bgmT) bgm(true, bgmSoft); if (!bvol) bgm(false), bgmWant = true; },
    setWvol(v) { wvol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); if (bgmSoft) { bgmKey = ''; bgm(bgmWant, true); if (bgmGain && ctx) bgmGain.gain.setTargetAtTime(bgmLevel(), ctx.currentTime, 0.05); } },
    bgm,
    setVol(v) { vol = Math.max(0, Math.min(100, Math.round(+v || 0))); save(); if (master) master.gain.value = vol / 70; },
    fart, react,
    msg: () => blip(880, 0.06, 'triangle'),
    // 룡 요청(12-24): 들어올 때·차례 알림 소리가 커서 부드러운 소리로 작게
    join: () => { blip(523, 0.08, 'triangle', 0.05); setTimeout(() => blip(784, 0.1, 'triangle', 0.05), 80); },
    leave: () => { blip(523, 0.08, 'triangle', 0.05); setTimeout(() => blip(330, 0.12, 'triangle', 0.05), 80); },
    click: () => blip(660, 0.04, 'triangle'),
    // 새 공지·새 버전 알림: 띵-띠링 (작게)
    notice: () => { if (!on) return; [[784, 0], [1047, 110], [1319, 220]].forEach(([f, d]) => setTimeout(() => blip(f, 0.18, 'sine', 0.07), d)); },
    fx,
    // 시간이 얼마 안 남았을 때 띠, 띠, 띠 (마지막 1초는 높고 길게)
    tick: last => { if (!on) return; blip(last ? 1320 : 990, last ? 0.22 : 0.09, 'square'); }
  };
})();
