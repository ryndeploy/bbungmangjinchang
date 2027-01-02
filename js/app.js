/* 뿡망진창 화면 코드 */
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const MODES = Game.MODES;
  const MIN_PLAYERS = 3;

  /* ---------- 그림 ---------- */
  // 룡 요청(12-24): 프로필 꾸미기 (각자 고른 걸 모두에게 보여요)
  function accSvg(a, cx, cy, r) {
    const k = '#0a1633', w = r * .07;
    if (a === 'glasses') return `<g fill="none" stroke="${k}" stroke-width="${w}"><circle cx="${cx - r * .28}" cy="${cy - r * .15}" r="${r * .22}"/><circle cx="${cx + r * .28}" cy="${cy - r * .15}" r="${r * .22}"/><path d="M${cx - r * .06} ${cy - r * .17} h${r * .12}"/></g>`;
    if (a === 'shades') return `<g stroke="${k}" stroke-width="${w}"><rect x="${cx - r * .55}" y="${cy - r * .32}" width="${r * .45}" height="${r * .3}" rx="${r * .08}" fill="${k}"/><rect x="${cx + r * .1}" y="${cy - r * .32}" width="${r * .45}" height="${r * .3}" rx="${r * .08}" fill="${k}"/><path d="M${cx - r * .1} ${cy - r * .22} h${r * .2}"/></g>`;
    if (a === 'party') return `<path d="M${cx - r * .3} ${cy - r * .82} L${cx + r * .05} ${cy - r * 1.45} L${cx + r * .35} ${cy - r * .8} Z" fill="#ffd23f" stroke="${k}" stroke-width="${w}"/><circle cx="${cx + r * .05}" cy="${cy - r * 1.45}" r="${r * .1}" fill="#ff4f8b" stroke="${k}" stroke-width="${w * .7}"/>`;
    if (a === 'santa') return `<path d="M${cx - r * .75} ${cy - r * .62} Q${cx} ${cy - r * 1.55} ${cx + r * .85} ${cy - r * 1.05} L${cx + r * .7} ${cy - r * .62} Z" fill="#e5484d" stroke="${k}" stroke-width="${w}"/><rect x="${cx - r * .8}" y="${cy - r * .75}" width="${r * 1.6}" height="${r * .25}" rx="${r * .12}" fill="#fff" stroke="${k}" stroke-width="${w}"/><circle cx="${cx + r * .88}" cy="${cy - r * 1.05}" r="${r * .14}" fill="#fff" stroke="${k}" stroke-width="${w * .7}"/>`;
    if (a === 'ribbon') return `<g fill="#ff4f8b" stroke="${k}" stroke-width="${w}"><path d="M${cx + r * .3} ${cy - r * .8} l${r * .38} -${r * .25} v${r * .5} Z"/><path d="M${cx + r * .3} ${cy - r * .8} l-${r * .38} -${r * .25} v${r * .5} Z"/><circle cx="${cx + r * .3}" cy="${cy - r * .8}" r="${r * .1}"/></g>`;
    if (a === 'cat') return `<g stroke="${k}" stroke-width="${w}" stroke-linejoin="round"><path d="M${cx - r * .75} ${cy - r * .45} L${cx - r * .7} ${cy - r * 1.15} L${cx - r * .2} ${cy - r * .85} Z" fill="currentColor"/><path d="M${cx + r * .75} ${cy - r * .45} L${cx + r * .7} ${cy - r * 1.15} L${cx + r * .2} ${cy - r * .85} Z" fill="currentColor"/></g>`;
    if (a === 'phones') return `<g stroke="${k}" stroke-width="${w}"><path d="M${cx - r * .95} ${cy} A${r * .98} ${r * .98} 0 0 1 ${cx + r * .95} ${cy}" fill="none" stroke-width="${r * .12}"/><rect x="${cx - r * 1.12}" y="${cy - r * .2}" width="${r * .3}" height="${r * .5}" rx="${r * .1}" fill="#5b8cff"/><rect x="${cx + r * .82}" y="${cy - r * .2}" width="${r * .3}" height="${r * .5}" rx="${r * .1}" fill="#5b8cff"/></g>`;
    if (a === 'blush') return `<g fill="#ff8fb1" opacity=".85"><ellipse cx="${cx - r * .5}" cy="${cy + r * .12}" rx="${r * .14}" ry="${r * .08}"/><ellipse cx="${cx + r * .5}" cy="${cy + r * .12}" rx="${r * .14}" ry="${r * .08}"/></g>`;
    if (a === 'sprout') return `<g stroke="${k}" stroke-width="${w * .8}"><path d="M${cx} ${cy - r * .95} v-${r * .3}" fill="none"/><path d="M${cx} ${cy - r * 1.2} q-${r * .35} -${r * .2} -${r * .4} -${r * .05} q${r * .2} ${r * .25} ${r * .4} ${r * .05}Z" fill="#8bd346"/><path d="M${cx} ${cy - r * 1.2} q${r * .35} -${r * .2} ${r * .4} -${r * .05} q-${r * .2} ${r * .25} -${r * .4} ${r * .05}Z" fill="#8bd346"/></g>`;
    return '';
  }
  // 룡 요청(12-24): 표정도 골라요 (smile 기본, grin, wink, smug, o, tongue, sleepy, cry, angry, love, cool)
  function face(cx, cy, r, color, mood, acc) {
    const e = r * 0.28, ey = cy - r * 0.15, k = '#0a1633', sw = r * .09;
    const eyeOpen = x => `<ellipse cx="${x}" cy="${ey}" rx="${r * .13}" ry="${r * .17}" fill="#fff" stroke="${k}" stroke-width="${r * .05}"/><circle cx="${x + r * .03}" cy="${ey + r * .03}" r="${r * .07}" fill="${k}"/>`;
    const eyeShut = x => `<path d="M${x - r * .12} ${ey} q${r * .12} ${r * .12} ${r * .24} 0" stroke="${k}" stroke-width="${sw * .8}" fill="none" stroke-linecap="round"/>`;
    const eyeHappy = x => `<path d="M${x - r * .12} ${ey + r * .04} q${r * .12} -${r * .16} ${r * .24} 0" stroke="${k}" stroke-width="${sw * .8}" fill="none" stroke-linecap="round"/>`;
    const heart = x => `<path d="M${x} ${ey + r * .12} l-${r * .14} -${r * .13} a${r * .07} ${r * .07} 0 0 1 ${r * .14} -${r * .08} a${r * .07} ${r * .07} 0 0 1 ${r * .14} ${r * .08} Z" fill="#ff4f8b" stroke="${k}" stroke-width="${r * .04}"/>`;
    const smile = `<path d="M${cx - r * .3} ${cy + r * .22} q${r * .3} ${r * .35} ${r * .6} 0" stroke="${k}" stroke-width="${sw}" fill="#fff" stroke-linecap="round"/>`;
    let eyes = eyeOpen(cx - e) + eyeOpen(cx + e), mouth = smile, extra = '';
    if (mood === 'o') mouth = `<ellipse cx="${cx}" cy="${cy + r * .32}" rx="${r * .14}" ry="${r * .18}" fill="${k}"/>`;
    else if (mood === 'smug') mouth = `<path d="M${cx - r * .25} ${cy + r * .3} q${r * .3} ${r * .12} ${r * .5} -${r * .1}" stroke="${k}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`;
    else if (mood === 'grin') { eyes = eyeHappy(cx - e) + eyeHappy(cx + e); mouth = `<path d="M${cx - r * .38} ${cy + r * .15} h${r * .76} q0 ${r * .45} -${r * .38} ${r * .45} q-${r * .38} 0 -${r * .38} -${r * .45} Z" fill="#fff" stroke="${k}" stroke-width="${sw}" stroke-linejoin="round"/>`; }
    else if (mood === 'wink') eyes = eyeOpen(cx - e) + eyeShut(cx + e);
    else if (mood === 'tongue') { eyes = eyeHappy(cx - e) + eyeShut(cx + e); mouth = smile + `<path d="M${cx - r * .1} ${cy + r * .35} q${r * .1} ${r * .3} ${r * .22} 0" fill="#ff6b8a" stroke="${k}" stroke-width="${r * .05}"/>`; }
    else if (mood === 'sleepy') { eyes = eyeShut(cx - e) + eyeShut(cx + e); mouth = `<ellipse cx="${cx}" cy="${cy + r * .34}" rx="${r * .08}" ry="${r * .1}" fill="${k}"/>`; extra = `<text x="${cx + r * .55}" y="${cy - r * .55}" font-size="${r * .45}" font-weight="900" fill="${k}">z</text>`; }
    else if (mood === 'cry') { mouth = `<path d="M${cx - r * .28} ${cy + r * .42} q${r * .28} -${r * .3} ${r * .56} 0" stroke="${k}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`; extra = `<path d="M${cx - e} ${ey + r * .2} q-${r * .08} ${r * .2} 0 ${r * .25} q${r * .08} -${r * .05} 0 -${r * .25}Z" fill="#5ec8ff" stroke="${k}" stroke-width="${r * .03}"/>`; }
    else if (mood === 'angry') { mouth = `<path d="M${cx - r * .25} ${cy + r * .36} h${r * .5}" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`; extra = `<path d="M${cx - e - r * .16} ${ey - r * .3} l${r * .28} ${r * .1} M${cx + e + r * .16} ${ey - r * .3} l-${r * .28} ${r * .1}" stroke="${k}" stroke-width="${sw}" stroke-linecap="round"/>`; }
    else if (mood === 'love') eyes = heart(cx - e) + heart(cx + e);
    else if (mood === 'cool') { eyes = `<rect x="${cx - r * .55}" y="${ey - r * .14}" width="${r * 1.1}" height="${r * .26}" rx="${r * .08}" fill="${k}"/>`; mouth = `<path d="M${cx - r * .2} ${cy + r * .32} q${r * .25} ${r * .12} ${r * .45} -${r * .06}" stroke="${k}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>`; }
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" stroke="${k}" stroke-width="${sw}"/>${eyes}${mouth}${extra}${acc ? `<g style="color:${color}">${accSvg(acc, cx, cy, r)}</g>` : ''}`;
  }
  // 프로필: avatars/ 폴더에 도트 그림 파일이 있으면 그걸 쓰고, 없으면 지금 얼굴(코드 그림)을 써요
  //   char-1.png ~ char-8.png : 사람마다 하나 (방에 들어온 색 순서), 48x48 투명 배경
  //   host.png : 방장 위에 겹치는 왕관 (선택)   anon.png : 익명 이벤트 때 (선택)
  const AV_COLORS = ['#ff4f8b', '#3ddc97', '#5b8cff', '#ff9f1c', '#b26bff', '#00c2d1', '#ff6b4a', '#8bd346'];
  const avOk = {};
  ['char-1', 'char-2', 'char-3', 'char-4', 'char-5', 'char-6', 'char-7', 'char-8', 'host', 'anon'].forEach(n => {
    const im = new Image();
    im.onload = () => { avOk[n] = true; const r = window.Net && Net.room && Net.room(); if (r && typeof renderRoom === 'function') { sideHtml = ''; renderRoom(); } };
    im.src = 'avatars/' + n + '.png';
  });
  const FACE_NAMES = { smile: '웃음', grin: '활짝', wink: '윙크', smug: '씨익', o: '놀람', tongue: '메롱', sleepy: '졸림', cry: '울먹', angry: '화남', love: '하트', cool: '멋짐' };
  const avatar = (color, mood, anon, acc, fc) => {
    if (fc && !anon && FACE_NAMES[fc]) { mood = fc; acc = acc || 'none'; }
    if (acc && !anon) return `<svg class="av" viewBox="0 -12 100 112" aria-hidden="true">${face(50, 56, 40, color, mood, acc)}</svg>`;
    const i = AV_COLORS.indexOf(color), ch = anon ? 'anon' : 'char-' + ((i >= 0 ? i : [...String(color)].reduce((a, c) => a + c.charCodeAt(0), 0) % 8) + 1);
    if (avOk[ch]) return `<span class="av av-img" aria-hidden="true"><img src="avatars/${ch}.png" alt="">${mood === 'smug' && avOk.host ? '<img class="crown" src="avatars/host.png" alt="">' : ''}</span>`;
    return `<svg class="av" viewBox="0 0 100 100" aria-hidden="true">${face(50, 52, 42, color, mood)}</svg>`;
  };

  function bubble(x, y, w, text, tail) {
    return `<g><rect x="${x}" y="${y}" width="${w}" height="92" rx="0" fill="#fff" stroke="#0a1633" stroke-width="7"/>
      <path d="M${x + tail} ${y + 88} l-10 34 l40 -34" fill="#fff" stroke="#0a1633" stroke-width="7" stroke-linejoin="round"/>
      <rect x="${x + tail - 14}" y="${y + 80}" width="52" height="10" fill="#fff"/>
      <text x="${x + w / 2}" y="${y + 62}" text-anchor="middle" font-family="Pretendard Variable, Pretendard, sans-serif" font-weight="800" font-size="48" fill="#0a1633">${text}</text></g>`;
  }
  // 첫 화면 표지: 큰 로고 + 방구 구름 (배경 구름 무늬는 css의 #s-title)
  function titleArt() {
    const cloud = (cx, cy, r, fill) => [[-1.1, .25, .75], [-.45, -.35, 1], [.45, -.3, .9], [1.15, .2, .72], [0, .35, .95]]
      .map(([x, y, k]) => `<circle cx="${cx + x * r}" cy="${cy + y * r}" r="${k * r}" fill="${fill}" stroke="#0a1633" stroke-width="10"/>`).join('')
      + [[-1.1, .25, .75], [-.45, -.35, 1], [.45, -.3, .9], [1.15, .2, .72], [0, .35, .95]]
        .map(([x, y, k]) => `<circle cx="${cx + x * r}" cy="${cy + y * r}" r="${k * r - 5}" fill="${fill}"/>`).join('');
    const word = (t, x, y, size) => `<text x="${x + 16}" y="${y + 16}" text-anchor="middle" font-size="${size}" fill="#0a1633" stroke="#0a1633" stroke-width="26" stroke-linejoin="round">${t}</text>
      <text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="#fff" stroke="#0a1633" stroke-width="26" stroke-linejoin="round" paint-order="stroke">${t}</text>`;
    const puff = (x, y, cls, t) => `<g class="${cls}">${cloud(x, y, 34, '#e6f4ff')}<text x="${x}" y="${y + 14}" text-anchor="middle" font-size="40" fill="#1846e0">${t}</text></g>`;
    return `<svg viewBox="0 0 900 860" aria-hidden="true" font-family="Pretendard Variable, Pretendard, sans-serif" font-weight="900">
      <ellipse cx="450" cy="800" rx="380" ry="34" fill="#0a1633" opacity=".12"/>
      <g class="bob2">${cloud(450, 430, 210, '#bfe6ff')}</g>
      <g class="logo-wobble">${word('뿡망', 450, 390, 250)}${word('진창', 450, 650, 250)}</g>
      ${puff(140, 170, 'bob', '뿡')}${puff(770, 150, 'bob2', '뿡!')}${puff(790, 720, 'bob', '뿡')}
      <g class="bob">${face(130, 690, 70, '#3ddc97', 'smug')}</g>
    </svg>`;
  }

  /* ---------- 16:9 맞추기 ---------- */
  const stage = $('stage');
  // 좁은 화면(900px 미만)이나 세로로 든 휴대폰은 세로 모바일 화면, 나머지는 16:9 무대
  const isMob = () => document.documentElement.classList.contains('mob');
  // 룡 요청(12-24): 내 프로필 꾸미기와 화면 테마 색 (이 기기에 기억, 테마는 나한테만 보여요)
  let LOOK = null, THEME = 'blue';
  try { LOOK = JSON.parse(localStorage.getItem('bbung-look') || 'null'); THEME = localStorage.getItem('bbung-theme') || 'blue'; } catch (e) {}
  const ACC_NAMES = { '': '없음', glasses: '안경', shades: '선글라스', party: '고깔모자', santa: '산타 모자', ribbon: '리본', cat: '고양이 귀', phones: '헤드폰', blush: '볼터치', sprout: '새싹' };
  const THEMES = {
    blue: ['파랑', { '--yel': '#4d8bff', '--hi': '#4d8bff', '--yel2': '#dbe8ff', '--pink': '#1846e0', '--mint': '#5ee7ff', '--dim': '#e8effc' }],
    pink: ['딸기', { '--yel': '#ff7aa8', '--hi': '#ffc2d9', '--yel2': '#ffe0ec', '--pink': '#d6286d', '--mint': '#ffd1e3', '--dim': '#fdeaf2' }],
    green: ['말차', { '--yel': '#3fbf7f', '--hi': '#a8efc8', '--yel2': '#d8f5e6', '--pink': '#157a4a', '--mint': '#b6f5cf', '--dim': '#e6f7ee' }],
    purple: ['포도', { '--yel': '#8a6bff', '--hi': '#cfc2ff', '--yel2': '#e6defd', '--pink': '#5530d6', '--mint': '#d6c8ff', '--dim': '#efeafd' }],
    orange: ['귤', { '--yel': '#ff9a3c', '--hi': '#ffd29e', '--yel2': '#ffe8d1', '--pink': '#c8550a', '--mint': '#ffe066', '--dim': '#fff1e3' }],
    mint: ['민트', { '--yel': '#2ec4b6', '--hi': '#a5f0e8', '--yel2': '#d4f5f1', '--pink': '#0d7f75', '--mint': '#aef5ee', '--dim': '#e3f8f5' }],
    xmas: ['크리스마스', { '--yel': '#c8343c', '--hi': '#ffe066', '--yel2': '#f9dede', '--pink': '#1e7a3e', '--mint': '#ffe066', '--dim': '#f6ecec' }],
    lavender: ['라벤더', { '--yel': '#7486cc', '--hi': '#ffe66d', '--yel2': '#d9def0', '--pink': '#4b63c9', '--mint': '#ffe66d', '--dim': '#e6e9f4' }],
    // 룡 요청(12-24): 어두운 밤하늘은 그대로 두고, 바탕 위 글씨만 밝게
    night: ['밤하늘', { '--yel': '#1f2b52', '--hi': '#ffe66d', '--yel2': '#d9def0', '--pink': '#4b63c9', '--mint': '#ffe66d', '--dim': '#e6e9f4' }]
  };
  function applyTheme() { const t = THEMES[THEME] || THEMES.blue; Object.entries(t[1]).forEach(([k, v]) => document.documentElement.style.setProperty(k, v)); document.documentElement.classList.toggle('dark-bg', THEME === 'night'); }
  applyTheme();
  // 화면 방식: 자동 / PC 화면 / 모바일 화면 (이 기기에 기억)
  let view = 'auto', fs = 16;
  // 룡 요청(12-24): 글자 크기는 4단계 대신 1px씩 (12~24px, 기본 16px). 화면 전체를 px/16 배율로
  const FS_OLD = { s: 14, m: 16, l: 18, xl: 21 };
  try { view = localStorage.getItem('bbung-view') || 'auto'; fs = +localStorage.getItem('bbung-fspx') || FS_OLD[localStorage.getItem('bbung-fs')] || 16; } catch (e) { fs = 16; }
  fs = Math.max(12, Math.min(24, Math.round(+fs) || 16));
  function setView(v) {
    view = v; try { localStorage.setItem('bbung-view', v); } catch (e) {}
    fit(); renderSettings();
  }
  function setFs(v, quiet) {
    fs = Math.max(12, Math.min(24, Math.round(+v) || 16)); try { localStorage.setItem('bbung-fspx', String(fs)); } catch (e) {}
    fit(); if (!quiet) renderSettings(); else if ($('fsVal')) $('fsVal').textContent = fs + 'px';
  }
  const PC_MIN = 0.75;   // 1920 / 2560
  const sizer = document.createElement('div'); sizer.id = 'sizer';
  stage.parentNode.insertBefore(sizer, stage);
  let fullH = 0, fullW = 0;
  function fit() {
    const w = innerWidth, h = innerHeight, vv = window.visualViewport;
    // 자동: 터치 화면(휴대폰·태블릿)이 좁거나 세로일 때만 모바일 화면. PC는 창을 줄여도 PC 화면 그대로예요
    const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
    const mob = view === 'mob' || (view !== 'pc' && touch && (w < 700 || (h > w && w < 1000)));
    document.documentElement.classList.toggle('mob', mob);
    // 룡 요청(12-24): 글자 크기는 화면(창) 크기를 그대로 두고 글자만 키워요
    const z = 1; document.documentElement.style.setProperty('--fz', String(fs / 16));
    if (mob) {
      document.documentElement.classList.remove('pc-scroll'); sizer.style.width = sizer.style.height = '0'; stage.style.left = '';
      const vh = vv ? vv.height : h;   // 키보드가 올라와도 입력칸이 보이게
      // 키보드가 올라왔는지: 화면 높이가 평소보다 많이 줄면. 그때는 위쪽을 접어 채팅을 더 보여 줘요
      if (!fullH || Math.abs(w - fullW) > 40) { fullH = Math.max(h, vh); fullW = w; }
      fullH = Math.max(fullH, vh);
      const kb = vh < fullH * 0.78 && document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
      document.documentElement.classList.toggle('kb', !!kb);
      stage.style.width = (w / z) + 'px'; stage.style.height = (vh / z) + 'px';
      stage.style.transform = z === 1 ? '' : `scale(${z})`;
      stage.style.top = (vv ? vv.offsetTop : 0) + 'px';
    } else {
      // PC 화면 고정: 게임 화면처럼 2560x1440(16:9) 한 장을 창에 맞춰 통째로 줄이거나 키워요.
      // 늘어나거나 스크롤이 생기지 않고, 비율이 안 맞는 곳은 어두운 여백이에요. 글자 크기 설정은 화면 안 배율로만 써요
      document.documentElement.classList.remove('pc-scroll'); sizer.style.width = sizer.style.height = '0';
      const k = Math.min(w / 2560, h / 1440);
      stage.style.width = (2560 / z) + 'px'; stage.style.height = (1440 / z) + 'px';
      stage.style.left = Math.round((w - 2560 * k) / 2) + 'px';
      stage.style.top = Math.round((h - 1440 * k) / 2) + 'px';
      stage.style.transform = `scale(${k * z})`;
    }
    // 룡 요청(12-24): PC 창이 가로 1280, 세로 680보다 작으면 창을 키워 달라는 안내를 띄워요 (닫으면 이번 접속 동안 안 떠요)
    const sw = document.getElementById('smallWin');
    if (sw) sw.hidden = mob || document.fullscreenElement || (w >= 1280 && h >= 680) || sessionStorage.getItem('bbung-smallwin') === 'x';
  }
  document.getElementById('smallWin').querySelector('.x').addEventListener('click', () => { sessionStorage.setItem('bbung-smallwin', 'x'); fit(); });
  addEventListener('resize', fit);
  addEventListener('focusin', () => setTimeout(fit, 300)); addEventListener('focusout', () => setTimeout(fit, 100));
  window.visualViewport && visualViewport.addEventListener('resize', fit);
  window.visualViewport && visualViewport.addEventListener('scroll', fit);
  fit();

  // 브라우저 확인창 대신 쓰는 확인 창
  let askCb = null;
  // 확인 창: 굵은 질문 한 줄 + 아래 작은 설명(줄바꿈은 \n)
  function ask(text, yes, sub, no) {
    $('askText').textContent = text; $('askYes').textContent = yes || '확인'; $('askNo').textContent = no || '취소';
    $('askSub').textContent = sub || ''; $('askSub').hidden = !sub;
    $('askModal').hidden = false;
    return new Promise(res => { askCb = res; });
  }
  const closeAsk = v => { $('askModal').hidden = true; const cb = askCb; askCb = null; cb && cb(v); };
  /* ---------- 설정 ---------- */
  function renderSettings() {
    if (!$('setModal')) return;
    $('setModal').querySelectorAll('[data-snd]').forEach(b => b.classList.toggle('on', (b.dataset.snd === '1') === SFX.on));
    $('sndVol').value = SFX.vol; $('sndVal').textContent = SFX.vol; $('sndVol').disabled = !SFX.on;
    $('setModal').querySelectorAll('[data-bgm]').forEach(b => b.classList.toggle('on', (b.dataset.bgm === '1') === SFX.bon));
    $('bgmVol').value = SFX.bvol; $('bgmVal').textContent = SFX.bvol; $('bgmVol').disabled = !SFX.on || !SFX.bon;
    $('btPick').innerHTML = SFX.TRACKS.map((n, i) => `<button type="button" data-trk="b:${i}" class="${SFX.bt === i ? 'on' : ''}">${n}</button>`).join('');
    $('wtPick').innerHTML = SFX.TRACKS.map((n, i) => `<button type="button" data-trk="w:${i}" class="${SFX.wt === i ? 'on' : ''}">${n}</button>`).join('');
    $('wbgmVol').value = SFX.wvol; $('wbgmVal').textContent = SFX.wvol; $('wbgmVol').disabled = !SFX.on || !SFX.bon;
    $('fartVol').value = SFX.fvol; $('fartVal').textContent = SFX.fvol; $('fartVol').disabled = $('fartTest').disabled = !SFX.on;
    // 화면 방식은 PC / 모바일 두 개. 아직 안 골랐으면 지금 보이는 화면이 켜져 있어요
    $('setModal').querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === (isMob() ? 'mob' : 'pc')));
    if ($('fsRange')) $('fsRange').value = fs; if ($('fsVal')) $('fsVal').textContent = fs + 'px';
    // 프로필 꾸미기와 테마
    const me = Net.me, r0 = Net.room && Net.room(), mp = r0 && Net.myId && r0.players[Net.myId];
    const lc = (LOOK && LOOK.c) || (mp && mp.color) || Game.LOOK_COLORS[0], la = LOOK ? LOOK.a || '' : (mp && mp.acc) || '', lf = (LOOK && LOOK.f) || (mp && mp.face) || 'smile';
    if ($('lookPrev')) {
      $('lookPrev').innerHTML = avatar(lc, 'smile', false, la || 'none', lf);
      $('lookFaces').innerHTML = Game.LOOK_FACES.map(f => `<button type="button" class="look-f ${f === lf ? 'on' : ''}" data-lookf="${f}" title="${FACE_NAMES[f]}">${avatar(lc, 'smile', false, 'none', f)}<span>${FACE_NAMES[f]}</span></button>`).join('');
      $('lookColors').innerHTML = Game.LOOK_COLORS.map(c => `<button type="button" class="look-c ${c === lc ? 'on' : ''}" data-lookc="${c}" style="background:${c}" aria-label="프로필 색"></button>`).join('');
      $('lookAccs').innerHTML = Game.LOOK_ACCS.map(a => `<button type="button" class="${a === la ? 'on' : ''}" data-looka="${a || 'none'}">${ACC_NAMES[a]}</button>`).join('');
      $('themePick').innerHTML = Object.entries(THEMES).map(([k, [n, v]]) => `<button type="button" class="${THEME === k ? 'on' : ''}" data-theme="${k}"><i style="background:${v['--yel']}"></i>${n}</button>`).join('');
    }
    void me;
    const bl = blocked();
    $('blockToggle').textContent = `차단한 사람 ${bl.length}명 보기`;
    $('blockList').innerHTML = bl.length ? bl.map(x => `<li><span>${esc(x.nick || '?')}</span><button class="btn tiny ghost" type="button" data-unblock="${esc(x.id)}">풀기</button></li>`).join('') : '<li class="muted">차단한 사람이 없어요</li>';
    const logged = !!Net.me;
    $('nickSet').disabled = !logged; $('nickSetForm').querySelector('button').disabled = !logged;
    if (logged && document.activeElement !== $('nickSet')) $('nickSet').value = Net.me.nick;
    $('nickSetNote').textContent = logged ? '방 안에서 바꾸면 다른 사람에게도 바로 보여요' : '입장한 뒤에 바꿀 수 있어요';
  }
  // 전체 화면 (PC 추천): F11과 같아요
  function toggleFull() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(() => toast('F11 키를 누르면 전체 화면이 돼요'));
    } catch (e) { toast('F11 키를 누르면 전체 화면이 돼요'); }
  }
  document.addEventListener('fullscreenchange', () => { document.querySelectorAll('.fullbtn').forEach(b => b.textContent = document.fullscreenElement ? '전체 화면 끄기' : '전체 화면'); setTimeout(fit, 100); });
  document.addEventListener('click', e => {
    if (e.target.closest('.fullbtn')) { SFX.click(); toggleFull(); return; }
    if (e.target.closest('.setbtn')) { SFX.click(); renderSettings(); $('setModal').hidden = false; return; }
    if (e.target.closest('#closeBlock') || e.target.id === 'blockModal') { $('blockModal').hidden = true; return; }
    const b = e.target.closest('#setModal button, #blockModal button'); if (!b) return;
    if (b.dataset.snd) { SFX.setOn(b.dataset.snd === '1'); renderSettings(); SFX.click(); bgmNow(); }
    else if (b.dataset.trk) {   // 곡을 고르면 8초 미리 듣고, 원래 상황 소리로 돌아가요
      const [w, i] = b.dataset.trk.split(':'); SFX.setTrack(w, +i); renderSettings();
      SFX.bgm(true, w === 'w'); clearTimeout(window._trkT); window._trkT = setTimeout(bgmNow, 8000);
    }
    else if (b.dataset.bgm) { SFX.setBon(b.dataset.bgm === '1'); renderSettings(); bgmNow(); }
    else if (b.dataset.view) setView(b.dataset.view);
    else if (b.dataset.stab) { $('setModal').querySelectorAll('[data-stab]').forEach(x => x.classList.toggle('on', x === b)); $('setModal').querySelectorAll('[data-pane]').forEach(p => { p.hidden = p.dataset.pane !== b.dataset.stab; }); $('setModal').querySelector('.set-modal').scrollTop = 0; }
    else if (b.dataset.lookc || b.dataset.looka || b.dataset.lookf) {
      const r0 = Net.room && Net.room(), mp = r0 && r0.players[Net.myId];
      const cur = LOOK || { c: (mp && mp.color) || Game.LOOK_COLORS[0], a: (mp && mp.acc) || '', f: (mp && mp.face) || 'smile' };
      LOOK = { c: b.dataset.lookc || cur.c, a: b.dataset.looka ? (b.dataset.looka === 'none' ? '' : b.dataset.looka) : cur.a || '', f: b.dataset.lookf || cur.f || 'smile' };
      try { localStorage.setItem('bbung-look', JSON.stringify(LOOK)); } catch (e) {}
      if (Net.setLook && Net.me) Net.setLook(LOOK);
      renderSettings(); if (Net.room && Net.room()) { sideHtml = ''; renderRoom(); }
    }
    else if (b.dataset.theme) { THEME = THEMES[b.dataset.theme] ? b.dataset.theme : 'blue'; try { localStorage.setItem('bbung-theme', THEME); } catch (e) {} applyTheme(); renderSettings(); }
    else if (b.dataset.fs) setFs(b.dataset.fs === '0' ? 16 : fs + (+b.dataset.fs));
    else if (b.id === 'fartTest') SFX.fart();
    else if (b.id === 'closeSet') $('setModal').hidden = true;
    else if (b.id === 'blockToggle') { renderSettings(); $('blockModal').hidden = false; }
    else if (b.dataset.unblock) { setBlocked(blocked().filter(x => x.id !== b.dataset.unblock)); renderSettings(); if (Net.room()) renderRoom(); }
  });
  $('sndVol').addEventListener('input', () => { SFX.setVol($('sndVol').value); $('sndVal').textContent = SFX.vol; });
  $('sndVol').addEventListener('change', () => SFX.click());
  $('bgmVol').addEventListener('input', () => { SFX.setBvol($('bgmVol').value); $('bgmVal').textContent = SFX.bvol; bgmNow(); });
  $('wbgmVol').addEventListener('input', () => { SFX.setWvol($('wbgmVol').value); $('wbgmVal').textContent = SFX.wvol; bgmNow(); });
  $('fsRange').addEventListener('input', () => setFs($('fsRange').value, true));
  $('fsRange').addEventListener('change', () => setFs($('fsRange').value));
  $('fartVol').addEventListener('input', () => { SFX.setFvol($('fartVol').value); $('fartVal').textContent = SFX.fvol; });
  $('fartVol').addEventListener('change', () => SFX.fart());
  $('nickSetForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('nickSet').value.trim();
    if (!n) { toast('닉네임을 적어 주세요'); return; }
    if (Game.nickErr(n)) { toast(Game.nickErr(n)); return; }
    if (!Net.me || n === Net.me.nick) return;
    Net.setNick(n);
    $('lobbyMe').textContent = n + ' 님' + (Net.p2p ? '' : ' · 혼자 테스트 모드(봇)');
    window.claude?.hot?.snapshot(() => ({ nick: n }));
    toast('닉네임을 바꿨어요: ' + n);
  });
  $('askYes').addEventListener('click', () => closeAsk(true));
  $('askNo').addEventListener('click', () => closeAsk(false));

  /* ---------- 화면 전환 ---------- */
  let cur = '';
  function show(id) {
    if (cur === id) return;
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    cur = id;
    bgmNow();
  }
  // 배경음악은 타이틀·로비에서만. 브라우저 규칙상 첫 클릭(터치) 뒤부터 소리가 나요
  // 배경음: 타이틀·로비는 그대로, 방 대기실(게임 시작 전·끝난 뒤)은 잔잔하게, 게임 중엔 꺼요
  function bgmNow() {
    const r = cur === 's-room' && window.Net && Net.room && Net.room();
    const wait = !!r && (r.status !== 'play' || !r.game || r.game.phase === 'done');
    // 룡 요청(12-28): 마피아는 밤에 긴장감 있는 곡, 아침부터는 상쾌한 곡을 작게
    const mg = r && r.status === 'play' && r.game && r.game.mode === 'mafia' && r.game.phase !== 'done' ? r.game : null;
    if (SFX.mood) SFX.mood(mg ? (mg.phase === 'night' ? 'night' : 'day') : '');
    SFX.bgm(cur === 's-title' || cur === 's-lobby' || wait, wait, r && r.music != null ? r.music : undefined);
  }
  ['pointerdown', 'keydown'].forEach(ev => addEventListener(ev, function once() { SFX.unlock(); bgmNow(); removeEventListener(ev, once, true); }, true));
  let toastT;
  function toast(t) {
    const el = $('toast'); el.textContent = t; el.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200);
  }
  // 뿡: 뀐 사람 프로필 위로 작은 "뿡"이 떠올라요 (화면 흔들림 없음)
  function shakeProfile(pid, text, cls) {
    const els = [...document.querySelectorAll(`#playerList li[data-pid="${pid}"] .av`)];
    const msgs = document.querySelectorAll(`.chatcol:not([hidden]) .msg[data-pid="${pid}"] .av`); if (msgs.length) els.push(msgs[msgs.length - 1]);
    els.forEach(av => {
      const r = av.getBoundingClientRect(); if (!r.width) return;
      const pop = document.createElement('span');
      pop.className = 'bbung-pop' + (cls ? ' ' + cls : ''); pop.textContent = text || '뿡';
      pop.style.left = (r.left + r.width / 2) + 'px'; pop.style.top = r.top + 'px';
      document.body.appendChild(pop);
      setTimeout(() => pop.remove(), 1000);
    });
  }
  function fartFx() {
    const fx = $('fartFx'); fx.hidden = true; void fx.offsetWidth; fx.hidden = false;
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    setTimeout(() => fx.hidden = true, 950);
  }

  /* ---------- 첫 화면 ---------- */
  $('titleArt').innerHTML = titleArt();
  let pendingCode = /^#[A-Za-z0-9]{6}$/.test(location.hash) ? location.hash.slice(1).toUpperCase() : '';

  $('nickForm').addEventListener('submit', e => {
    e.preventDefault();
    SFX.unlock();
    const n = $('nickInput').value.trim();
    if (!n) { $('nickErr').textContent = '닉네임을 적어 주세요'; return; }
    if (Game.nickErr(n)) { $('nickErr').textContent = Game.nickErr(n); return; }
    $('nickErr').textContent = '';
    loginAs(n);
    if (pendingCode) { tryJoin(pendingCode); pendingCode = ''; }
  });
  function loginAs(n) {
    Net.login(n);
    if (LOOK && Net.setLook && Game.lookOk(LOOK.c, LOOK.a, LOOK.f)) Net.setLook(LOOK);
    setTimeout(() => newsDot(true), 600);
    window.claude?.hot?.snapshot(() => ({ nick: n }));
    $('lobbyMe').textContent = n + ' 님' + (Net.p2p ? '' : ' · 혼자 테스트 모드(봇)');
    show('s-lobby'); renderLobby();
  }

  /* ---------- 로비 ---------- */
  const modeName = id => (MODES.find(m => m.id === id) || {}).name || '';

  let roomTab = 'pub';
  const hostOf = r => r.hostNick || ((r.players || {})[r.host] || {}).nick || '';
  function renderLobby() {
    const q = ($('searchInput').value || '').trim().toLowerCase().replace(/\s+/g, '');
    const all = Net.listRooms();
    const pub = all.filter(r => r.isPublic), priv = all.filter(r => !r.isPublic);
    $('pubCount').textContent = pub.length; $('privCount').textContent = priv.length;
    const rooms = (roomTab === 'pub' ? pub : priv).filter(r => !q || r.name.toLowerCase().replace(/\s+/g, '').includes(q));
    $('roomList').innerHTML = rooms.length ? rooms.map(r => {
      const n = Object.keys(r.players).length, full = n >= r.max, play = r.status === 'play';
      const dots = Array.from({ length: r.max }, (_, i) => `<i class="${i < n ? 'f' : ''}"></i>`).join('');
      return `<button class="room ${full ? 'full' : ''} ${play ? 'playing' : ''}" ${r.isPublic ? `data-code="${esc(r.code)}"` : `data-priv="1" data-name="${esc(r.name)}"`} type="button">
        <span class="r-name">${esc(r.name)}${play ? `<span class="tag play">게임 중${full ? '' : ' · 대기로 들어가기'}</span>` : ''}</span>
        <span class="r-host">방장 ${esc(hostOf(r) || '?')}</span>
        <span class="r-meta"><span class="r-mode">${esc(modeName(r.mode))}</span><span class="dots">${dots}</span><span class="r-n">${n}/${r.max}${full ? ' 꽉 참' : ''}</span></span>
      </button>`;
    }).join('') : `<div class="empty">${q ? '찾는 이름의 방이 없어요' : roomTab === 'pub' ? '아직 공개방이 없어요. 첫 방을 만들어 보세요!' : '아직 비공개방이 없어요'}${Net.p2p && !q ? '<br><span class="muted">다른 사람 방이 목록에 뜨기까지 몇 초 걸려요</span>' : ''}</div>`;
  }
  $('roomList').addEventListener('click', e => {
    const b = e.target.closest('.room'); if (!b) return;
    SFX.click();
    if (b.dataset.priv) { $('privName').textContent = b.dataset.name + ' · 코드를 아는 사람만 들어와요'; $('privCode').value = ''; $('privModal').hidden = false; $('privCode').focus(); return; }
    tryJoin(b.dataset.code);
  });
  document.querySelector('.room-tabs').addEventListener('click', e => {
    const b = e.target.closest('[data-rtab]'); if (!b) return;
    roomTab = b.dataset.rtab;
    document.querySelectorAll('.room-tabs button').forEach(x => x.classList.toggle('on', x === b));
    SFX.click(); renderLobby();
  });
  $('searchInput').addEventListener('input', () => renderLobby());
  $('privForm').addEventListener('submit', e => {
    e.preventDefault();
    const c = $('privCode').value.trim().toUpperCase();
    if (c.length !== 6) { toast('코드는 6자리예요'); return; }
    $('privModal').hidden = true; tryJoin(c);
  });
  $('cancelPriv').addEventListener('click', () => $('privModal').hidden = true);

  /* ---------- 가이드 ---------- */
  // 가이드: 키워드별 탭으로 나눠 보여 줘요
  const GUIDE_BASIC = [
    ['방 만들기', '공개방은 목록에 보이고 누르면 바로 들어와요. 비공개방은 이름만 보이고, 방 코드를 알아야 들어와요.'],
    ['시작하기', '게임마다 최소 인원이 달라요. 2명이서 할 수 있는 게임: 금칙어 사냥, 텔레파시, 비밀 미션 채팅, 소설 이어쓰기, 설명 금지, 나는 누구일까, 끝말잇기, 비밀 입찰, 그림 전달 게임, 안 보고 그리기. 라이어·재판소 같은 투표 게임은 3명부터, 마피아는 5명부터예요. 방장이 모드와 시간(초)을 고르고, 나머지가 준비를 누르면 시작해요.'],
    ['채팅', '채팅은 하나예요. 게임 중에는 이번 판 참가자가 쓴 말로 게임 판정(금칙어, 정답 맞히기 등)을 해요. 말을 거르거나 가리는 기능은 없어요. 마음에 안 드는 사람은 방장이 강퇴하거나 각자 차단하면 돼요.'],
    ['내 카드', '내 카드(비밀 정보)는 나만 봐요. 휴대폰에서는 내 카드 탭에 있어요.'],
    ['팀전', '방장이 대기실에서 팀전을 고르면 레드와 블루로 나뉘고, 팀원 점수를 합쳐 이긴 팀을 정해요. 4명부터 돼요. 설명 금지는 우리 팀만 맞힐 수 있고, 텔레파시는 팀원끼리 같은 답이어야 점수, 금칙어 사냥은 상대 팀을 걸리게 해야 점수예요.'],
    ['반응', '채팅 위 뿡!, 우우우, 좋다, ㅋㅋㅋ, 박수 버튼을 누르면 채팅엔 안 뜨고 내 프로필 위에 글자가 떠오르고 소리가 나요.'],
    ['뿡과 흑역사', '뿡! 버튼을 누르면 내 프로필 위로 뿡이 떠요. 웃긴 말풍선을 눌러 박제하면 흑역사로 남아요.'],
    ['결과', '판 점수 1등은 오늘의 MVP, 꼴찌는 오늘의 뿡. 결과 화면에 이번 판 기록이 나와요. 소설 이어쓰기, 최악의 답변, 입 털기 대회는 결과를 이미지로 저장할 수 있어요 (점수는 빼고).'],
    ['대기석', '게임 중인 방에 들어가면 대기석에 앉아요. 수다 채팅을 하고 게임을 구경하다가, 판이 끝나면 자동으로 참가자가 돼요. 최대 인원은 참가자와 대기석을 합쳐서 세요.'],
    ['방장', '방장은 대기실에서 모드와 시간을 고르고, 게임 중에는 게임을 끝낼 수 있어요. 참가자 목록에서 방장을 넘길 수 있어요. 방장이 나가거나 방장 연결이 끊기면 방이 없어지고 모두 로비로 가요. 방을 남기려면 먼저 방장을 넘기고 나가요.'],
    ['강퇴', '방장은 참가자 목록의 "강퇴"로 사람을 내보낼 수 있어요. 대기실에서도 게임 중에도 돼요. 내보낸 사람은 그 방이 없어질 때까지 다시 못 들어오고, 게임 중이었다면 그 사람의 이번 판 점수는 지워져요.'],
    ['설정', '소리, 뿡 소리 크기, 닉네임, 화면 방식(자동, PC, 모바일), 글자 크기를 바꿀 수 있어요.']];
  const GUIDE_TABS = [['basic', '기본 규칙'], ['mind', '추리'], ['word', '말장난'], ['nunchi', '눈치'], ['make', '창작'], ['talk', '토론'], ['plan', '전략'], ['table', '판'], ['comm', '커뮤'], ['chat', '수다']];
  // 모드 가이드: [탭, 한 줄 요약, 진행 순서, 점수, 팁]. 시간은 기본값이고 방장이 대기실에서 바꿀 수 있어요
  const GUIDE_MODE = {
    // 룡 요청(12-26): 판 탭 (네모난 판 위에서 하는 카드·보드 게임. 채팅은 판 아래에 그대로 있어요)
    // 룡 요청(12-28): 팀전 게임 4개 (레드·블루 팀이 자동으로 켜져요)
    spyteam: ['mind', '각 팀에 상대 팀 스파이가 한 명씩 몰래 섞여 있어요. 팀끼리 문제를 풀고, 끝에 우리 팀 스파이를 찾아요.', [
      '6명부터 해요. 시작하면 레드·블루로 나뉘고, 각 팀에 상대 팀 스파이가 한 명씩 몰래 들어가요. 스파이는 내 카드에서 자기가 스파이인 걸 알아요.',
      '라운드마다 4지선다 문제(상식, 넌센스)가 나와요. 팀원은 [우리 팀] 채팅으로 상의하고, 대표(라운드마다 돌아가요)가 내 카드에서 답을 눌러요.',
      '스파이는 정답(★)을 알고 있어요. 들키지 않게 틀린 답으로 끌고 가야 해요. 스파이가 대표가 되는 판도 있어요.',
      '모든 문제가 끝나면 팀마다 "우리 팀 스파이"를 투표해요.'],
      '맞힌 팀 +20, 틀린 팀이 있으면 상대 팀(스파이의 진짜 팀) +10. 스파이를 찾으면 +40, 못 찾으면 상대 팀 +40', '스파이는 너무 티 나게 우기지 말고, 맞는 척 헷갈리게 만들어요', ''],
    typing: ['nunchi', '문장이 뜨면 빨리, 정확하게 쳐요. 우리 팀 힘의 평균만큼 가운데 줄이 당겨져요.', [
      '4명부터 해요. 레드·블루로 나뉘어요.',
      '라운드마다 문장 하나가 떠요(기본 20초). 내 카드 입력칸에 그대로 치고 엔터를 눌러요. 붙여넣기는 안 돼요.',
      '정확도(오타가 적을수록)와 빠르기로 힘이 정해지고, 팀원 힘의 평균 차이만큼 줄이 움직여요.',
      '줄을 10칸 끝까지 당기거나, 라운드가 다 끝났을 때 줄이 우리 쪽에 있으면 이겨요.'],
      '내 힘만큼 점수, 이긴 팀 +30', '띄어쓰기도 정확도에 들어가요', ''],
    land: ['table', '5×5 판에서 팀이 번갈아 칸을 골라 문제를 풀어요. 맞히면 그 칸이 우리 땅!', [
      '4명부터 해요. 레드·블루로 나뉘고, 칸마다 문제 종류(초성, 넌센스, 상식)와 점수(10~30)가 보여요.',
      '차례가 온 팀의 대표가 내 카드의 판에서 칸을 골라요(15초). [우리 팀] 채팅으로 상의해요.',
      '그 팀은 시간 안에 채팅으로 답을 써요. 누가 써도 맞으면 그 칸이 우리 땅이에요. 우리 팀 채팅으로 쓰면 상대 팀은 답을 못 봐요.',
      '못 맞히면 상대 팀이 15초 동안 가로챌 수 있어요. 둘 다 못 맞히면 그 칸은 막혀요.'],
      '칸 점수만큼 팀 점수, 가로·세로·대각선 한 줄을 다 차지하면 +30', '점수 높은 칸은 어려워요. 한 줄 보너스를 노려 봐요', ''],
    tbid: ['plan', '비밀 입찰을 팀으로 해요. 팀 지갑으로 몰래 입찰하고, 저주받은 물건은 상대 팀에 떠넘겨요.', [
      '4명부터 해요. 팀마다 지갑 600코인으로 시작해요.',
      '라운드마다 물건이 나오고 공개 힌트(가치 범위)가 보여요. 팀마다 한 명이 몰래 감정 결과를 받아요.',
      '[우리 팀] 채팅으로 상의하고, 대표(라운드마다 돌아가요)가 입찰 금액을 써요. 더 높게 쓴 팀이 사요.',
      '저주받은 물건을 사면, 팀마다 한 번 100코인을 내고 상대 팀에 떠넘길 수 있어요.'],
      '끝에 남은 돈 + 산 물건 가치가 높은 팀이 이겨요. 이긴 팀 +30', '감정 결과를 팀에 알려 줄지는 받은 사람 마음이에요', ''],
    b31: ['table', '숫자 카드를 차례로 내서 합을 쌓아요. 31을 넘기게 만드는 카드를 낸 사람이 뿡!', [
      '모두 카드 4장으로 시작해요. 차례가 오면 판 아래 내 손패에서 한 장을 눌러서 내요(기본 15초, 못 내면 저절로 한 장 나가요).',
      '숫자 카드는 합계에 그만큼 더해요. 내면 한 장을 새로 뽑아요.',
      '특수 카드: 되돌리기(방향 반대), 건너뛰기(다음 사람 건너뛰기), 제로(합계 그대로), 마이너스(합계 -5), 딱 31(합계를 바로 31로).',
      '합계가 31을 넘기면 그 사람이 뿡! 맞고, 합계는 0부터 다시 시작해요. 뿡 맞은 사람이 다음 판을 먼저 시작해요.',
      '뿡이 정해진 횟수(기본 5번)만큼 터지면 끝나요.'],
      '뿡이 터질 때마다 안 맞은 사람 모두 +10. 숫자 카드로 딱 31을 맞추면 +20.',
      '내 손패에서 빨간 테두리 카드는 내면 31을 넘기는 카드예요. 특수 카드는 아껴 뒀다가 위험할 때 써요.',
      '합계 27에서 내 차례, 손패가 9·5·마이너스 → 마이너스를 내서 22로! 다음 사람이 곤란해져요.'],
    duel: ['table', '뿡!·코막기·환기 카드로 싸우는 카드 배틀이에요. 팀은 없고, 각자 몰래 받은 비밀 목표를 먼저 이루면 이겨요.', [
      '모두 체력 4, 카드 4장으로 시작해요. 오른쪽 칸에 나만 아는 비밀 목표가 있어요(예: "○○ 님보다 오래 살아남기", "2명 쓰러뜨리기").',
      '내 차례가 오면 카드 2장을 뽑고, 손패에서 카드를 눌러서 내요(기본 30초). 사람을 골라야 하는 카드는 카드를 누른 뒤 판에서 그 사람을 눌러요.',
      '뿡!은 한 차례에 한 번만(연속 뿡을 쓰면 한 번 더). 뿡!을 맞은 사람은 8초 안에 코막기나 역풍으로 막을 수 있어요.',
      '다 쓰면 [차례 끝]. 차례가 끝나면 손패는 체력 수만큼만 남고 나머지는 버려져요.',
      '체력이 0이 되면 쓰러져요. 누군가 비밀 목표를 이루거나 한 명만 남으면 끝나요.'],
      '비밀 목표를 이루면 +80, 한 명 쓰러뜨릴 때마다 +20, 끝까지 살아남으면 +20.',
      '쓰러뜨려야 할 사람을 다른 사람이 먼저 쓰러뜨리면, 내 목표는 "마지막 1명 되기"로 바뀌어요. 목표는 끝날 때 모두에게 공개돼요.',
      '내 목표 "은하 님보다 오래 살아남기" → 은하 님을 노리는 사람을 몰래 도와주다가, 은하 님이 쓰러지는 순간 승리!'],
    board: ['table', '주사위로 30칸 판을 돌면서 미션·텔레파시·함정 칸을 밟아요. 끝에 코인이 제일 많은 사람이 이겨요.', [
      '차례가 오면 판 가운데 [주사위 굴리기]를 눌러요(12초 안에 안 누르면 저절로 굴러가요).',
      '미션 칸: 채팅으로 미션을 해 보고, 다른 사람이 👍/👎를 눌러요. 👍가 더 많으면 코인 +30.',
      '텔레파시 칸: 모두 판에 답을 써요. 칸을 밟은 사람과 같은 답이면 둘 다 코인 +20.',
      '코인 +10~30, 랜덤 상자 -20~+40, 뿡 함정 3칸 뒤로, 자리 바꾸기(고른 사람과 자리 바꿈). 출발 칸을 지나면 +50.',
      '한 사람 정해진 횟수(기본 8번)만큼 굴리면 끝나요.'],
      '마지막에 가진 코인이 그대로 점수가 돼요.', '2명, 커플끼리도 할 수 있어요. 미션은 채팅으로 해요.',
      '미션 "30초 안에 방구로 삼행시" → 채팅에 삼행시 → 친구가 👍 → 코인 +30.'],
    // 룡 요청(12-25): 커뮤 탭 (2~3명, 커플끼리 하기 좋은 게임)
    dopple: ['mind', '수다 중에 한 명이 몰래 남의 이름으로 말해요. 가짜 말과 도플갱어를 찾아요.', [
      '판마다 수다 주제가 나오고, 한 명이 몰래 도플갱어가 돼요. 기본 2분 동안 채팅으로 수다를 떨어요.',
      '도플갱어는 내 카드에서 다른 사람 이름을 골라 그 사람인 척 3번까지 말할 수 있어요. 고른 사람이 최근에 한 말 3개가 보여서 말투를 따라 할 수 있어요.',
      '내 이름으로 내가 안 한 말이 뜨면 그 말 아래 [내 말 아님]을 눌러요 (판마다 한 번). 진짜 가짜 말이면 바로 공개돼요. 도플갱어는 남의 진짜 말에 붙여서 헷갈리게 할 수 있어요.',
      '수다가 끝나면 이번 판에 나온 말 중 가짜 말을 3개까지 고르고, 도플갱어도 한 명 찍어요 (40초). 7명부터는 도플갱어가 2명(서로 몰라요)이고, 가짜 말을 5개까지 골라요.',
      '판 수는 2, 3, 5판 중에서 골라요. 4명부터 할 수 있어요.'],
      '가짜 말을 맞히면 +30, 틀리면 -10, 도플갱어를 맞히면 +20. 도플갱어는 아무도 못 찾은 가짜 말 하나에 +20, 안 들키면 +30. [내 말 아님]에 들키면 -10.',
      '내 이름으로 내가 안 한 말이 뜨면 바로 말해도 돼요. 하지만 도플갱어도 "나 그런 말 안 했는데?"라고 거짓말할 수 있어요!',
      '감자 이름으로 "나 어제 라면 3개 먹음"이 떴는데 감자는 그런 적이 없다고 해요. 가짜 말일까요, 감자가 시치미 떼는 걸까요?'],
    truth: ['mind', '내 이야기 3개 중 하나만 거짓말로 써요. 서로의 거짓말을 찾아요.', [
      '처음 2분 동안 내 카드에 내 이야기 3개를 쓰고, 그중 거짓말 하나를 표시해요. 주제를 켜 두면 "어린 시절" 같은 주제가 나와요.',
      '한 명씩 이야기가 공개되면 먼저 20초 동안 채팅으로 캐물어요. 그다음 거짓말 번호를 골라요 (기본 15초).',
      '시간이 끝나거나 모두 고르면 거짓말이 공개돼요.',
      '3명부터 할 수 있어요.'],
      '거짓말을 맞히면 +20. 아무도 못 맞히면 쓴 사람 +40. 끝나면 제일 많이 속인 "거짓말 장인", 제일 많이 맞힌 "인간 거짓말 탐지기" +20.',
      '진짜 같은 거짓말, 거짓말 같은 진짜를 섞으면 잘 안 들켜요.',
      '감자: 1) 번지점프를 해 봤다 2) 고양이를 두 마리 키운다 3) 수영을 못 한다 → 거짓말은 1번!'],
    assoc: ['word', '힌트가 하나씩 열려요. 정답을 채팅에 빨리 쓸수록 점수가 커요.', [
      '문제마다 힌트 5개가 정해진 간격(기본 5초)으로 하나씩 열려요. 처음 힌트일수록 어려워요. 첫 힌트 옆에 분야가 보여요.',
      '정답을 채팅에 쓰면 돼요. 제일 먼저 맞힌 사람이 점수를 받고 다음 문제로 넘어가요.',
      '힌트 5개가 다 열려도 아무도 못 맞히면 정답이 공개돼요.',
      '문제 수는 5, 8, 10개, 분야는 8개 중 하나나 전부로 골라요 (문제 200개). 팀전으로 하면 맞힌 사람 팀 모두가 점수를 받아요.'],
      '힌트 1개에 맞히면 +50, 2개 +40, 3개 +30, 4개 +20, 5개 +10.',
      '틀려도 벌점이 없어요. 생각나는 대로 마구 던져 보세요.',
      '힌트: 차갑다 → 당근 → 목도리 → "눈사람!" 힌트 3개에 맞혀서 +30.'],
    bingo: ['table', '주제에 맞는 단어로 빙고판을 채우고, 돌아가며 단어를 불러서 먼저 줄을 만들어요.', [
      '방장이 판 크기(3×3, 4×4, 5×5, 6×6), 이기는 줄 수, 장르를 골라요. 장르를 랜덤으로 두면 무작위예요.',
      '주제가 나오면 내 카드의 칸을 단어로 채워요 (3×3 40초 · 4×4 1분 · 5×5 1분 30초 · 6×6 2분).',
      '차례대로 단어를 하나씩 불러요 (기본 20초). 누구 판이든 그 단어가 있으면 칸이 지워져요.',
      '가로·세로·대각선 줄을 정해진 수만큼 먼저 만든 사람이 이겨요. 동시에 만들면 같이 이겨요. 뿡 칸을 켜면 가운데 한 칸이 처음부터 지워져 있어요.'],
      '빙고를 만들면 +50, 지운 칸 하나마다 +2. 45번(6×6은 60번)을 불러도 끝이 안 나면 줄이 제일 많은 사람 +30.',
      '남들도 쓸 법한 단어를 넣으면 잘 지워져요. 내 차례엔 남 판에 없을 것 같은 내 단어를 불러 보세요.',
      '주제 "편의점 간식"에 떡볶이·삼각김밥·젤리를 넣었는데, 친구가 "삼각김밥"을 불러서 내 칸도 지워졌어요!'],
    // 룡 요청(01-03): 새 모드 6개
    bomb: ['word', '폭탄을 든 사람이 주제에 맞는 단어를 쓰면 다음 사람에게 넘어가요. 언제 터질지는 아무도 몰라요.', [
      '판마다 주제가 나와요 (예: 빨간 것, 편의점에 있는 것). 폭탄을 든 사람 카드에만 입력칸이 열려요.',
      '두 글자 이상, 이번 판에 안 나온 단어를 쓰면 폭탄이 다음 사람에게 넘어가요.',
      '주제에 안 맞는 단어는 나머지 사람의 절반 이상이 [땡]을 누르면 폭탄이 되돌아가요.',
      '폭탄은 20초에서 방장이 정한 최대 시간 사이에 랜덤으로 터져요. 남은 시간은 안 보이고 째깍 소리만 나요.'],
      '넘길 때마다 +2, 땡을 맞으면 그 +2는 빠져요. 터질 때 들고 있으면 뿡 -20.',
      '어려운 단어를 고민하다 보면 터져요. 쉬운 단어부터 빨리!',
      '주제 "빨간 것": 감자 "사과" → 고구마 "딸기" → 단무지 "소방차" → 💥 펑! 단무지 님 뿡'],
    twenty: ['mind', '출제자가 정한 정답을 예/아니오 질문 20번 안에 맞혀요. 한 명씩 돌아가며 출제자가 돼요.', [
      '출제자는 분야(사람·동물·물건·음식·장소·기타)를 고르고 정답을 직접 쓰거나 랜덤 제시어를 받아요 (30초).',
      '나머지는 채팅에 질문을 써요. 출제자 카드에 질문이 뜨고, 출제자가 예·아니오·애매를 눌러요.',
      '출제자가 대답한 질문만 20번에서 빠져요. 질문이 아닌 말은 [질문 아님]으로 빼요.',
      '정답은 내 카드의 [정답 찍기]로 한 사람 3번까지 찍어요. "혹시 고래야?"에 출제자가 예를 눌러도 맞힌 걸로 쳐요.'],
      '맞힌 사람 +10과 남은 질문 수만큼 더, 출제자 +10. 20번 안에 아무도 못 맞히면 출제자 +30, 시간이 끝나면 출제자 +10.',
      '처음에는 큰 질문(살아 있어? 먹을 수 있어?)부터 하면 빨리 좁혀져요.',
      '분야 동물 · "물에 살아?" 예 · "다리가 있어?" 아니오 · "엄청 커?" 예 → 찍기 "고래" 정답! (+27)'],
    ad: ['make', '이상한 물건이 나오면 제일 사고 싶어지는 광고 문구를 써요. 가격도 붙일 수 있어요.', [
      '라운드마다 모두 같은 물건이 나와요 (예: 방귀 나오는 우산).',
      '내 카드에 광고 문구를 40자까지 써요 (기본 90초). 가격은 써도 되고 안 써도 돼요.',
      '누가 썼는지 모르게 공개되면 제일 사고 싶은 광고에 투표해요 (내 것은 빼고).',
      '투표가 끝나면 쓴 사람이 공개돼요. 결과 화면에서 이미지로 저장할 수 있어요.'],
      '받은 표마다 +10, 1등 +50 (동점이면 모두).',
      '진지한 척할수록 웃겨요. 가격도 웃음 포인트!',
      '방귀 나오는 우산 → "비 오는 날, 당신의 존재감을 지켜 드립니다" (뿡 3번에 9,900원)'],
    inner: ['make', '상황과 겉으로 한 말이 나오면, 그 사람의 진짜 속마음 자막을 써요.', [
      '라운드마다 상황과 겉 대사가 나와요 (예: 친구가 만든 요리를 먹고 "와 진짜 맛있다!").',
      '내 카드에 속마음 자막을 60자까지 써요 (기본 60초).',
      '누가 썼는지 모르게 공개되면 제일 찰떡인 자막에 투표해요 (내 것은 빼고).',
      '투표가 끝나면 쓴 사람이 공개돼요. 결과 화면에서 이미지로 저장할 수 있어요.'],
      '받은 표마다 +10, 1등 +50 (동점이면 모두).',
      '괄호 ( ) 안에 쓰면 진짜 자막 같아요.',
      '친구 요리 "와 진짜 맛있다!" → "(소금이랑 설탕 바꿔 넣은 거 맞지…?)"'],
    island: ['talk', '배가 난파됐어요! 각자 맡은 물건을 변호하고, 투표로 무인도에 가져갈 3개만 골라요.', [
      '물건 10개가 나오고 각자 한 개씩 랜덤으로 맡아요 (사람이 10명보다 적으면 주인 없는 물건도 있어요).',
      '한 명씩 차례로 채팅으로 내 물건이 왜 꼭 필요한지 변호해요 (기본 30초). [다 말했어]로 일찍 넘길 수 있어요.',
      '변호가 끝나면 모두 3표씩 가져갈 물건을 골라요 (내 물건은 못 골라요, 30초).',
      '가장 많이 받은 3개를 가져가요. 3등이 동점이면 같이 가져가요.'],
      '내 물건이 뽑히면 +50, 받은 표마다 +10.',
      '쓸모없어 보이는 물건일수록 변호가 재밌어요. 곰 인형으로도 살아남을 수 있어요!',
      '🧸 곰 인형: "밤에 외로우면 끝이에요. 그리고 안에 솜이 있어서 불쏘시개도 돼요!"'],
    luck: ['table', '20칸짜리 뽑기판을 차례대로 한 칸씩 열어요. 뭐가 나올지는 열어 봐야 알아요.', [
      '내 차례에 판에서 닫힌 칸을 눌러요 (기본 15초). 시간이 끝나면 아무 칸이나 열려요.',
      '점수 +10~30 (8칸), 뿡 -10~20 (4칸), 채팅 미션 (4칸), 점수 바꾸기 (2칸), 한 번 더 (2칸)가 숨어 있어요.',
      '채팅 미션은 채팅으로 하고, 다른 사람이 👍/👎를 눌러요. 👍가 많으면 +30.',
      '점수 바꾸기는 고른 사람과 이번 게임 점수를 통째로 바꿔요. 20칸을 다 열면 끝나요.'],
      '점수는 칸에서 나온 만큼. 미션 성공 +30.',
      '점수 바꾸기는 꼴찌일 때 나오면 역전 기회!',
      '감자가 7번 칸을 열었더니 🔄 점수 바꾸기 → 1등 고구마와 점수를 바꿨어요!'],
    rpaper: ['comm', '서로에게 익명으로 칭찬을 쓰고, 한 장씩 열어 보며 누가 썼는지 맞혀요.', [
      '내 카드에 적힌 사람에게 칭찬을 써요 (기본 2분). 편지지 색과 스티커도 골라요. 몇 장씩 쓸지는 방장이 골라요.',
      '다 쓰면 롤링페이퍼가 한 장씩 공개돼요. 받는 사람 빼고 나머지가 누가 썼는지 골라요 (20초).',
      '2명일 때는 누가 썼는지 뻔하니까 맞히기 없이 바로 읽어요.',
      '받은 사람은 하트를 누를 수 있어요. 끝나면 [내 롤링페이퍼 저장]으로 내가 받은 편지만 한 장에 모아 저장해요.'],
      '롤링페이퍼를 쓰면 쓴 사람이 맞혀지지 않을 때 +20, 맞힌 사람 +20. 받은 사람이 하트를 누르면 쓴 사람 +10.',
      '말투를 살짝 바꾸면 잘 안 들켜요. 하지만 진심은 그대로!',
      '감자에게 "너랑 있으면 늘 웃게 돼"라는 롤링페이퍼가 왔어요. 누가 썼을까요?'],
    kquiz: ['comm', '덕질 용어와 팬덤 문화 문제를 빨리 맞혀요. 4지선다는 보기를 누르고, 초성 문제는 답을 써요.', [
      '문제가 나오면 내 카드에서 답을 내요(기본 20초). 한 번 내면 못 바꿔요.',
      '4지선다는 A~D 보기를 누르고, 초성 문제(예: ㅇㄷ · 덕질을 처음 시작하는 것)는 내 카드나 채팅 입력칸에 답을 써요.',
      '시간이 끝나거나 모두 내면 정답이 공개돼요. 실제 아이돌 이름이나 가사 문제는 없어요.',
      '문제 수는 8, 10, 15개 중에서 골라요.'],
      '맞히면 +10, 가장 빨리 맞힌 사람 +20, 두 번째 +15.',
      '헷갈리면 조금 늦더라도 정확하게! 틀리면 0점이에요.',
      "'미공포'의 뜻은? → A. 미공개 포토카드 ✓ 를 제일 먼저 누른 감자 +20."],
    fanq: ['comm', '각자 최애 문제를 쓰고 서로 맞혀요. 다른 사람을 내 최애에게 영업하는 게임이에요.', [
      '처음 2분 30초 동안 내 카드에 최애 이름과 최애 문제(문제 + 정답)를 써요. 실제 아이돌도, 자캐도 괜찮아요.',
      '돌아가며 한 문제씩 나와요. 문제 낸 사람 빼고 모두 답을 써요(기본 30초).',
      '정답이 공개되면 문제 낸 사람이 맞은 답을 골라요. 비슷한 답은 미리 맞음으로 표시돼요.',
      '문제를 다 풀면 "누구 최애한테 제일 영업당했나" 투표를 해요(3명 이상일 때).'],
      '맞힌 사람 +20, 맞힌 사람 한 명마다 문제 낸 사람 +10. 영업왕 +40.',
      '정답은 짧게! "3월", "떡볶이"처럼 쓰면 맞히기 쉬워요. 문제 낸 사람은 채팅으로 힌트를 줘도 돼요.',
      '감자의 최애 문제 "최애가 제일 좋아하는 음식은?" 정답 "떡볶이" → 친구가 "떡볶이" → 친구 +20, 감자 +10.'],
    kbal: ['comm', '덕질 밸런스 질문 두 가지 중에, 다른 사람들이 더 많이 고를 쪽을 맞혀요.', [
      '"티켓팅 성공 vs 미공포 득템"처럼 A와 B가 나와요.',
      '내 취향이 아니라, 다수가 고를 것 같은 쪽을 내 카드에서 눌러요(기본 15초). 시간 안에는 바꿀 수 있어요.',
      '공개되면 몇 명이 어느 쪽을 골랐는지 보여요. 채팅으로 진짜 취향을 털어놔도 좋아요.',
      '3명부터 할 수 있어요. 문제 수는 5, 7, 10개 중에서 골라요.'],
      '다수 쪽에 선 사람 +20. 반반이면 모두 +10.',
      '친구들 취향을 떠올려 보세요. 눈치가 빠를수록 이겨요.',
      'A) 첫콘 vs B) 막콘 → 4명 중 3명이 막콘 → 막콘을 고른 3명 +20.'],
    know: ['comm', '주인공에 대한 질문에 주인공은 진짜 답을, 나머지는 주인공의 답을 맞혀서 써요.', [
      '한 명씩 돌아가며 주인공이 돼요. 질문은 "제일 좋아하는 계절은?"처럼 주인공에 대한 거예요.',
      '주인공은 내 카드에 진짜 내 답을 쓰고, 나머지는 주인공이 뭐라고 썼을지 맞혀서 써요(기본 30초).',
      '다 쓰면 주인공의 답이 공개되고, 주인공이 누구 답이 맞았는지 골라요. 글자가 똑같으면 미리 맞음으로 표시돼요.',
      '라운드 수는 바퀴로 정해요. 한 바퀴 = 모두 한 번씩 주인공. 3명 이하면 기본 2바퀴예요.'],
      '맞힌 사람 +20, 맞힌 사람 한 명마다 주인공 +10. 끝나면 모두가 맞힌 비율로 "찰떡 지수"가 나와요.',
      '"떡볶이"와 "엽떡"처럼 뜻이 같으면 주인공이 맞음으로 골라 주면 돼요. 2명이면 커플 테스트처럼 할 수 있어요.',
      '주인공 감자, 질문 "제일 좋아하는 계절은?" → 감자는 "겨울", 친구는 "겨울" → 맞힘! 친구 +20, 감자 +10.'],
    cread: ['comm', '상황마다 주인공은 내 캐릭터의 진짜 반응을 쓰고, 나머지는 그 캐릭터가 어떻게 반응할지 예측해서 써요.', [
      '한 명씩 돌아가며 주인공이 돼요. 상황은 "비를 쫄딱 맞고 들어온 상대를 보면?"처럼 캐릭터의 반응을 묻는 거예요.',
      '주인공은 내 카드에 내 캐릭터(자캐)의 진짜 반응을, 나머지는 주인공 캐릭터의 반응을 예측해서 써요(기본 60초, 150자까지).',
      '다 쓰면 한꺼번에 공개되고, 주인공이 예측마다 "완전 똑같아 / 비슷해 / 아니야"를 골라요.',
      '라운드 수는 바퀴로 정해요. 한 바퀴 = 모두 한 번씩 주인공. 3명 이하면 기본 2바퀴예요.'],
      '완전 똑같아 +30, 비슷해 +15. 맞힌(비슷해 이상) 사람 한 명마다 주인공 +10.',
      '시작 전에 서로 어떤 캐릭터로 할지 채팅으로 소개해 두면 더 재밌어요. 드림주·드림캐 둘이 하기에도 좋아요.',
      '상황 "상대가 갑자기 울기 시작하면?" → 주인공: "말없이 손수건을 건네고 옆에 앉아요" / 예측: "당황해서 손수건부터 찾아요" → 비슷해 +15.'],
    au: ['comm', '관계·세계관·사건을 뽑아 즉석 AU를 만들고, 각자 그 AU로 짧은 썰을 써요.', [
      '시작하면 관계(예: 계약 결혼), 세계관(예: 마법 학교), 사건(예: 몸이 바뀜)이 뽑혀요.',
      '15초 동안 칸마다 한 번씩 누구나 [다시 뽑기]를 할 수 있어요. 방장은 [이걸로 확정]으로 바로 넘어갈 수 있어요.',
      '확정되면 그 AU로 짧은 썰을 내 카드에 써요(기본 3분, 500자까지). 누구 캐릭터로 써도 돼요.',
      '다 쓰면 모두의 썰을 이름을 가린 채 공개해요. 3명 이상이면 제일 좋았던 썰에 투표해요.'],
      '썰을 쓰면 +20, 베스트 썰 +30.', '결과 이미지에 AU 설정과 썰이 같이 남아서 설정 카드처럼 저장할 수 있어요.',
      '계약 결혼 × 마법 학교 × 몸이 바뀜 → "계약서에 서명한 다음 날 아침, 거울 속에 그 녀석 얼굴이 있었다…"'],
    letter: ['comm', '편지지 조건에 맞춰 상대(또는 상대 캐릭터)에게 편지를 쓰고, 한 통씩 열어 봐요.', [
      '시작하면 내 카드에 편지 받을 사람과 편지지 조건이 나와요. 2명이면 서로에게 써요.',
      '조건은 "\'별\'이라는 단어 꼭 넣기", "마지막 편지인 것처럼 쓰기" 같은 거예요. 꼭 넣을 말이 있으면 넣어야 보내져요.',
      '정해진 시간(기본 4분, 600자까지) 안에 편지를 써서 봉투에 넣어요.',
      '시간이 끝나거나 모두 보내면 편지를 한 통씩 열어서 모두에게 보여 줘요.'],
      '편지를 보내면 +20.', '캐릭터로 써도 되고, 나로 써도 돼요. 결과 이미지로 편지를 저장할 수 있어요.',
      '조건 "\'추신\'으로 한 줄 덧붙이기" → "…그럼 잘 지내. 추신: 사실 그날 우산 일부러 두고 갔어."'],
    skit: ['comm', '상황 카드가 나오면 채팅으로 연기를 해요. 각자 몰래 받은 목표를 장면 속에서 해내고, 끝나면 서로의 목표를 맞혀요.', [
      '"새벽 3시 편의점"처럼 상황이 나오고, 각자 역할을 받아요. 방장이 장르(일상, 드림페어, 판타지, SF, 드라마)를 고를 수 있어요. 드림페어 장면은 드림주(내 자캐)와 드림캐(원작 캐릭터)로 나눠요. 방장이 "내 캐릭터로"를 고르면 역할 없이 자기 캐릭터(자캐)로 해요.',
      '내 카드에 나만 아는 비밀 목표가 있어요. 예: "상대에게 뭔가를 빌려 달라고 조르기".',
      '채팅으로 역할에 맞게 연기하면서 목표를 해내요(기본 3분). 절반 넘게 [장면 끝내기]를 누르면 바로 끝나요.',
      '장면이 끝나면 다른 사람마다 보기 3개 중 진짜 목표를 골라요(40초).',
      '목표와 맞힌 사람이 공개되고, 다음 상황으로 넘어가요.'],
      '남의 목표를 맞히면 +20, 내 목표를 맞힌 사람 한 명마다 나도 +10. 그래서 목표를 장면 속에서 자연스럽게 잘 보여 주는 게 좋아요.',
      '너무 대놓고 하면 재미없고, 너무 숨기면 아무도 못 맞혀요. 결과 화면에 그 판의 대본이 남아서 이미지로 저장할 수 있어요.',
      '상황 "첫 데이트 식당", 내 목표 "끝까지 존댓말만 쓰기" → 상대가 반말을 해도 꿋꿋이 존댓말 → 상대가 맞히면 상대 +20, 나 +10.'],
    chat: ['chat', '게임 없이 수다만 떠는 방이에요.', [
      '방장이 게임 목록의 "수다" 탭에서 수다방을 고르면 돼요. 혼자여도 열 수 있어요.',
      '시작 버튼 없이 바로 채팅해요. 뿡과 반응 버튼, 대기실 배경음은 그대로 써요.',
      '게임을 하고 싶어지면 방장이 다른 게임을 고르면 평소처럼 준비하고 시작해요.'
    ], '점수는 없어요. 편하게 이야기만 해요.'],
    ban: ['word', '남의 금칙어는 보이고 내 건 안 보여요. 대화로 다른 사람이 자기 금칙어를 말하게 만들어요.', [
      '대기실에서 방장이 금칙어를 "랜덤" 또는 "우리가 정하기"로 골라요.',
      '우리가 정하기면 시작하자마자 내 카드에 적힌 한 사람의 금칙어를 45초 안에 써요. 10글자까지, 못 쓰면 랜덤이에요.',
      '내 카드에 다른 사람들 금칙어가 보여요. 내 금칙어는 ???로 가려져요.',
      '채팅으로 수다를 떨면서 상대가 자기 금칙어를 말하게 유도해요.',
      '누가 금칙어를 말하면 뿡! 벌금이 깎이고 새 금칙어가 랜덤으로 바로 들어가요.',
      '게임 시간(기본 3분)이 끝나면 결과가 나와요.'],
      '내 금칙어를 말하면 -30. 바로 전 30초 안에 채팅에 말한 다른 사람이 말하게 만든 사람으로 +30.',
      '금칙어가 말 안에 들어 있기만 해도 걸려요. 띄어쓰기는 안 봐요. 내 금칙어 바꾸기 1번(랜덤으로 바뀜), 가짜 뿡 1번(고른 사람이 금칙어를 말한 척 알림, 점수는 그대로)을 쓸 수 있어요.',
      '친구 금칙어가 \'진짜\'인 게 내 카드에 보여요. 내가 "이거 진짜야? 거짓말이지?"라고 몰아가니 친구가 "아 진짜라니까" → 뿡! 친구 -30, 나 +30.'],
    taboo: ['word', '한 명씩 돌아가며 제시어를 금지어 없이 설명하고, 나머지는 채팅으로 맞혀요.', [
      '최대 5명이 한 번씩 설명해요. 설명하는 사람 내 카드에만 제시어와 금지어가 보여요.',
      '나머지는 제시어가 몇 글자인지만 알아요.',
      '설명하는 사람은 채팅으로 설명해요(기본 60초).',
      '맞히는 사람은 채팅에 제시어가 들어간 말을 쳐요. 맞히면 바로 다음 사람 차례예요.',
      '시간이 끝나면 정답을 공개하고 다음 사람으로 넘어가요.'],
      '맞힌 사람과 설명한 사람 둘 다 +30. 설명하는 사람이 제시어나 금지어를 말하면 -20, 그 차례는 실패.',
      '금지어는 제시어와 바로 이어지는 쉬운 말들이라 돌려 말하는 게 핵심이에요.',
      '제시어 \'치킨\', 금지어 닭·튀김·배달. 설명: "맥주랑 먹는 거, 양념이랑 후라이드" → 친구가 "치킨!" 둘 다 +30.'],
    liar: ['mind', '라이어만 단어를 몰라요. 주제만 보고 아는 척하고, 나머지는 라이어를 찾아요.', [
      '라운드마다 주제가 공개돼요. 예: 음식',
      '라이어가 아닌 사람은 내 카드에 단어가 보여요. 예: 치킨. 라이어 카드엔 "나는 라이어"와 주제만 나와요.',
      '정해진 순서대로 한 사람씩, 내 차례(기본 20초)에 채팅으로 단어를 한 마디로 설명해요. 한 마디 치면 바로 다음 사람 차례예요. 단어를 직접 말하면 안 돼요. 라이어는 남의 말을 듣고 아는 척해요.',
      '3~4명이면 두 바퀴, 5명 이상이면 한 바퀴 돌고 30초 자유 토론 뒤 투표해요.',
      '시간이 끝나면 30초 동안 라이어라고 생각하는 사람에게 투표해요.',
      '라이어가 잡히면 20초 안에 내 카드에 단어를 써서 맞힐 수 있어요.',
      '4명 이상이면 2라운드, 3명이면 1라운드예요.'],
      '라이어에게 투표하면 +30. 라이어가 안 잡히면 라이어 +80, 잡혀도 단어를 맞히면 +50. 단어를 직접 말하면 -10.',
      '너무 자세히 말하면 라이어가 단어를 알아채고, 너무 애매하면 내가 라이어로 몰려요.',
      '주제 \'동물\', 단어 \'펭귄\'. A: "추운 데 살아" B: "걷는 게 귀여워" 라이어: "털이 많지"(펭귄은 털보다 깃털…) → 라이어로 몰려 투표!'],
    draw: ['mind', '라이어만 단어를 모른 채 같은 그림판에 한 사람씩 이어 그려요. 그림을 보고 라이어를 찾아요.', [
      '라운드마다 주제가 공개되고, 라이어가 아닌 사람은 내 카드에 단어가 보여요.',
      '정해진 순서대로 한 사람씩 그림판에 그려요(기본 20초). 내 차례에만 그릴 수 있고, 다 그리면 "다 그렸어요"를 눌러요.',
      '굵기 3가지와 되돌리기가 있어요. 내 선은 내 색으로 그려져요. 글자는 쓰지 말고 그림으로만!',
      '4명까지는 2바퀴, 5명부터는 1바퀴 돌고 나면 30초 동안 라이어 투표를 해요.',
      '라이어가 잡히면 20초 안에 단어를 맞힐 수 있어요.'],
      '라이어에게 투표하면 +30. 라이어가 안 잡히면 라이어 +80, 잡혀도 단어를 맞히면 +50.',
      '라이어는 앞사람 그림을 보고 슬쩍 거들면 들키지 않아요. 다른 사람은 라이어가 못 알아보게 조금씩만 그려요.',
      '주제 \'음식\', 단어 \'수박\'. 첫 사람이 동그라미, 다음 사람이 줄무늬, 라이어는 단어를 몰라 꼭지 대신 이상한 선을 그려 들통!'],
    who: ['mind', '남의 정체는 보이고 내 것만 안 보여요. 질문으로 내 정체를 맞혀요.', [
      '내 카드에 다른 사람들 정체가 보이고 내 건 가려져요.',
      '채팅으로 "나 사람이야?" 같은 예/아니오 질문을 하면 다른 사람들이 답해 줘요.',
      '질문 방식 "차례대로"(기본): 30초씩 정해진 사람이 정해진 사람에게 질문하고 다음 사람으로 넘어가요. "자유"는 순서 없이 아무나 물어요.',
      '내 정체의 초성 힌트가 처음부터 보여요. 예: 고양이 → ㄱㅇㅇ. 방장이 힌트를 끄면 질문과 블러핑만으로 맞혀요',
      '정체는 게임이 골라 주거나(쉬움·보통·어려움), "서로 정해 주기"로 각자 다음 사람의 정체를 직접 써 줄 수 있어요',
      '질문받은 사람은 채팅으로 답하거나 [예] [아니오] [애매해] [몰라] 버튼을 눌러요. 질문한 사람은 [다 들었어]를 누르면 다음 차례로 넘어가요.',
      '알 것 같으면 내 카드 정답 칸에 써요. 틀려도 다시 쓸 수 있어요.',
      '시간이 끝나면 못 맞힌 사람은 30초 동안 마지막으로 딱 한 번 찍을 수 있어요 (맞히면 +20).',
      '모두 맞히거나 게임 시간(기본 3분)이 끝나면 정체를 공개해요.'],
      '처음 맞힌 사람 +50, 그다음부터 +30. 틀릴 때마다 -10.',
      '다른 사람 질문에는 솔직하게 답해 줘야 게임이 굴러가요.',
      '내 정체가 \'세종대왕\'. "나 사람이야?" "응" "나 살아 있어?" "아니" "한글 만들었어?" → 정답 칸에 \'세종대왕\' +50.'],
    tele: ['nunchi', '같은 질문에 몰래 답을 내요. 남들과 같은 답일수록 점수예요.', [
      '질문 5개가 하나씩 나와요.',
      '답 쓰는 시간(기본 30초) 안에 내 카드에 답을 써요. 시간 안이면 바꿀 수 있어요.',
      '모두 내거나 시간이 끝나면 같은 답끼리 묶어서 공개해요. 띄어쓰기는 안 봐요.'],
      '나와 같은 답을 낸 다른 사람 1명마다 +10.',
      '튀는 답보다 다들 떠올릴 뻔한 답이 유리해요.',
      '질문 \'라면에 넣는 것은?\' 나 \'계란\', 친구 둘도 \'계란\', 한 명은 \'치즈\' → 나는 같은 사람 2명이라 +20.'],
    mission: ['nunchi', '각자 몰래 받은 미션을 수다 속에서 달성해요. 판정은 자동이에요.', [
      '내 카드에 비밀 미션이 와요. 예: 다른 사람이 "ㅋㅋ"를 5번 치게 만들기.',
      '채팅으로 수다를 떨면서 다른 사람이 그 말을 하게 만들어요. 내 말은 세지 않아요.',
      '누가 성공하면 "누군가 비밀 미션을 성공했어요" 알림만 떠요.',
      '게임 시간(기본 3분)이 끝나면 모든 미션과 성공 여부를 공개해요.'],
      '미션에 성공하면 +100.',
      '미션이 들키면 다들 일부러 피해요. 자연스럽게 유도하는 게 핵심이에요.',
      '내 미션 \'누가 왜라고 2번 묻게 만들기\'. "나 어제 경찰서 갔다" → "왜?" "그냥" → "왜??" 성공!'],
    novel: ['make', '바로 앞 문장 하나만 보고 다음 문장을 이어 써서 막장 소설을 완성해요.', [
      '방장이 대기실에서 소설 방식을 골라요. 자유: 그냥 이어 써요. 키워드: 방장이 쓴 키워드(비우면 랜덤)에 맞춰 써요. 정해진 단어: 차례마다 받은 단어를 꼭 넣어요. 친구 등장: 첫 문장 주인공이 우리 중 한 명이고, 차례마다 받은 친구 닉네임을 꼭 넣어요.',
      '첫 문장이 주어지고 정해진 순서대로 한 사람씩 써요.',
      '내 차례가 오면 내 카드에 바로 앞 문장 하나만 보여요. 그 뒤를 한 문장으로 이어 써요(400자까지).',
      '한 차례 시간은 기본 40초예요. 못 쓰면 "방구만 뀌었다" 문장이 대신 들어가요.',
      '4명까지는 3바퀴, 5명부터는 2바퀴 돌아요.',
      '다 쓰면 완성된 소설을 한 문장씩 공개하고, 30초 동안 제일 웃긴 문장에 투표해요. 내 문장에는 못 해요.'],
      '베스트 문장으로 뽑히면 +50.',
      '정해진 단어와 친구 등장은 넣을 말이 없으면 제출이 안 돼요. 완성된 소설에서 넣은 말은 굵게 보이고, 결과 화면에서 이미지로 저장할 수 있어요.',
      '앞 문장 "냉장고가 말을 하기 시작했다." 내 단어 \'치킨\' → "냉장고는 치킨을 내놓으라고 소리쳤다."'],
    worst: ['make', '질문에 일부러 제일 황당한 답을 써요.', [
      '질문 3개가 하나씩 나와요.',
      '답 쓰는 시간(기본 60초) 안에 내 카드에 답을 써요(100자까지).',
      '누가 썼는지 가린 채로 답을 공개하고, 25초 동안 최악의 답에 투표해요. 내 답에는 못 해요.',
      '투표가 끝나면 누가 쓴 답인지 공개해요.'],
      '최악의 답으로 뽑히면 +50.',
      '말이 되긴 하는데 묘하게 틀린 답이 표를 많이 받아요.',
      '질문 \'첫 데이트 장소로 좋은 곳은?\' 답: "새벽 4시 수산시장 경매장" → 최악의 답으로 뽑혀 +50.'],
    fake: ['make', '모두 같은 주제로 "내 이야기"를 써요. 몰래 정해진 한 명만 진짜, 나머지는 지어낸 가짜예요.', [
      '라운드마다 "내가 겪은 제일 황당한 일" 같은 주제가 나와요. 지식은 필요 없어요.',
      '내 카드에 이번에 내가 진짜 담당인지 가짜 담당인지 떠요. 누가 진짜 담당인지는 아무도 몰라요.',
      '진짜 담당은 진짜 있었던 내 이야기를, 나머지는 진짜 같은 가짜 이야기를 쓰는 시간(기본 90초) 안에 내 카드에 써요.',
      '모두의 이야기를 섞어서 번호를 붙여 공개해요. 진짜 담당 빼고 모두 진짜라고 생각하는 번호에 투표해요.',
      '진짜 담당은 라운드마다 바뀌어요. 라운드 수는 방장이 골라요(기본 최대 3).'],
      '진짜를 맞히면 +30. 내 가짜에 받은 표마다 +20. 진짜 담당은 가짜에 속은 표마다 +10.',
      '진짜 담당은 너무 평범하게, 가짜 담당은 너무 황당하지 않게 쓰는 게 요령이에요.',
      '주제 \'제일 민망했던 순간\'. 진짜: "버스에서 엄마인 줄 알고 모르는 아줌마 손을 잡았어" 가짜: "졸업사진 찍는 날 바지 지퍼가 열려 있었어" → 가짜에 3표 받으면 +60.'],
    court: ['talk', '피고인, 검사, 변호사, 판사, 배심원 역할을 랜덤으로 받아 황당한 죄목으로 재판해요.', [
      '재판마다 피고인이 돌아가며 정해지고 검사와 판사는 랜덤이에요. 3명이면 피고인, 검사, 판사만 있어요.',
      '5명부터는 피고인이 남은 사람 중에서 변호사를 직접 골라요(15초). 나머지는 배심원이에요.',
      '작전 회의(25초): 피고인과 변호사는 둘만 보이는 채팅으로 말을 맞춰요. 둘 다 [작전 끝]을 누르면 바로 시작해요.',
      '검사는 증거 카드 2장, 변호사는 반박 카드 2장을 받아요. 재판 중에 누르면 모두에게 공개돼요.',
      '뭐라고 할지 모르겠으면 내 카드의 말 버튼을 눌러요. 판사는 [땅땅땅! 의사봉]도 있어요.',
      '죄목이 공개되면 변론 시간(기본 100초) 동안 채팅으로 공격하고 변호해요.',
      '시간이 끝나면 판사와 배심원이 25초 동안 유죄/무죄 투표를 해요. 동점이면 판사 표로 정해요.',
      '유죄면 황당한 형벌이 나와요.',
      '최대 3번 재판해요.'],
      '유죄면 검사 +50, 무죄면 피고인과 변호사 +50. 판결과 같은 쪽에 투표한 사람 +10.',
      '판사는 재판을 진행하는 역할이에요. "변호인 측 할 말 있나요?"처럼 끼어들어 주면 재밌어요.',
      '죄목 \'친구 치킨 마지막 조각 먹은 죄\'. 검사: "증거는 입가의 양념!" 변호사: "그건 케첩입니다" → 판사·배심원 투표.'],
    plead: ['talk', '황당한 상황에서 한 명씩 나를 살려야 하는 이유를 말하고 생존자를 뽑아요.', [
      '상황 주제가 공개돼요.',
      '정해진 순서대로 한 사람씩, 내 차례(기본 30초) 동안 채팅으로 나를 변호해요.',
      '모두 말하고 나면 30초 동안 살릴 사람에게 투표해요. 나에게는 못 해요.'],
      '1등 +50, 1등에게 투표한 사람 +10. 동점이면 점수가 없어요.',
      '차례가 아닌 사람도 채팅은 칠 수 있지만, 변론으로 남는 건 차례인 사람 말이에요.',
      '상황 \'구명보트 자리가 하나\'. 나: "전 수영을 못 해서 살려 주셔야 해요. 대신 노 젓는 건 잘해요" → 1등이면 +50.'],
    debate: ['talk', '두 명이 찬성과 반대로 설득하고, 나머지가 이긴 쪽을 뽑아요.', [
      '라운드마다 주제와 말할 두 사람이 정해져요.',
      '두 사람은 15초 안에 내 카드에서 찬성이나 반대 버튼을 눌러요. 둘이 같은 쪽을 고르거나 안 고르면 랜덤으로 나눠요.',
      '찬성이 먼저, 반대가 다음으로 한 사람씩(기본 60초) 채팅으로 설득해요.',
      '둘을 뺀 나머지가 30초 동안 더 설득력 있던 쪽에 투표해요.',
      '라운드 수는 방장이 골라요(기본 최대 3). 사람이 적으면 줄어들어요.'],
      '이긴 쪽 +50. 동점이면 둘 다 +20.',
      '상대 말을 받아치면서 시작하면 투표하는 사람 눈에 잘 띄어요.',
      '주제 \'탕수육은 부먹이다\'. 찬성: "바삭함보다 촉촉함!" 반대: "소스는 찍어야 내 맘대로" → 나머지가 투표.'],
    mafia: ['mind', '밤에는 마피아가 몰래 한 명을 노리고, 낮에는 다 같이 토론과 투표로 마피아를 찾아요. 사회자는 게임이 맡아요.', [
      '5명부터 해요. 마피아 편은 5~6명이면 1명, 7~9명 2명, 10명부터 3명이에요. 역할마다 할 수 있는 건 아래 "역할 한눈에 보기"에 있어요. 내 역할은 내 카드에서만 보여요.',
      '밤: 채팅이 잠기고 마피아 → 사기꾼 → 경찰 → 탐정 → 의사 → 기자 → 방귀쟁이 → 겁쟁이 순서로 한 역할씩 카드에서 골라요(이번 판에 없는 역할은 건너뛰어요). 마피아는 마피아끼리만 보이는 채팅으로 상의해요. 2번째 밤부터 가끔 정전, 축제의 밤, 안개, 폭풍 같은 특별한 밤이 와요.',
      '아침: 지난밤 일을 아침 뉴스로 발표해요. 의사가 같은 사람을 골랐으면 살아나요. 밤에 당한 사람은 15초 동안 유언 한 줄을 남길 수 있어요. 경찰·탐정의 결과는 자기 카드에만 떠요.',
      '낮(기본 2분): 다 같이 채팅으로 토론하고, 내 카드의 참가자 목록에서 수상한 사람에게 [의심]을 눌러요. 누가 누구를 의심하는지 모두에게 보여요. 마피아 편이 쓴 말은 마피아 편에게만 빨간색으로 보이고, 마피아는 오늘의 암호 단어를 몰래 채팅에 넣으면 끝날 때 +15예요.',
      '가장 많이 뽑힌 사람은 20초 동안 최후 변론을 하고, 나머지가 처형 찬반 투표를 해요. 그다음 다시 밤이에요.',
      '죽은 사람은 죽은 사람끼리만 보이는 채팅으로 이야기하고, 카드에서 오늘 처형될 사람(+15)과 이길 팀(+30)을 예측해요. 끝나면 제일 많이 의심받은 사람, 연기왕, 제일 억울한 사람을 뽑아 보여 줘요.'],
      '이긴 편 모두 +50, 끝까지 살아남으면 +10. 마피아를 다 잡으면 시민 승리, 마피아 수가 나머지 수와 같아지면 마피아 승리예요.',
      '죽은 뒤에 산 사람에게 힌트를 주면 안 돼요. 게임이 끝나면 비밀 채팅도 모두에게 공개돼요.',
      '밤에 마피아가 "감자"를 골랐는데 의사도 "감자"를 골랐다 → 아침에 "의사가 살려 냈어요!"'],
    doodle: ['make', '모두에게 똑같은 검은 낙서가 주어져요. 이어 그려서 뭔가로 완성하고, 제일 웃긴 그림을 뽑아요.', [
      '라운드마다 새 낙서가 내 카드 그림판에 나와요. 그 위에 이어 그려서 동물이든 사람이든 뭐든 만들어요.',
      '그림 제목도 붙일 수 있어요. 다 그렸으면 "다 그렸어"를 눌러요. 시간(기본 90초)이 끝나면 그린 데까지 저절로 내요.',
      '모두의 그림을 누가 그렸는지 가린 채 보여 줘요. 제일 웃긴 그림의 "이거!"를 눌러 투표해요. 내 그림은 못 골라요.',
      '그림판에는 펜, 마커, 지우개와 색 8개, 굵기를 1부터 40까지 바로 고를 수 있어요. 타블렛 펜으로 그리면 필압도 돼요.'],
      '1등 그림 +50, 1등을 뽑은 사람 +10.', '라운드 수는 방장이 1~3 중에 골라요 (기본 2).', '꼬불꼬불한 낙서 → 귀를 그려 넣어 "춤추는 토끼" 완성 → 1등 +50.'],
    relay: ['make', '그림 → 글 → 그림 순서로 전달하면서 처음 제시어가 어떻게 변하는지 보는 게임이에요.', [
      '처음엔 각자 다른 제시어를 받아서 그려요.',
      '다음 단계에서는 옆 사람 그림만 보고 무엇인지 글로 써요. 그다음은 그 글만 보고 다시 그려요. 이렇게 사람 수만큼(최대 6단계) 돌아요.',
      '그리는 시간은 기본 60초, 글 쓰는 시간은 30초예요. 시간이 끝나면 그린 데까지, 쓴 데까지 저절로 내요.',
      '다 돌면 이야기 하나씩 처음 제시어부터 마지막까지 한 번에 공개해요.'],
      '낼 때마다 +5, 글로 처음 제시어를 정확히 맞히면 쓴 사람과 그 그림을 그린 사람 둘 다 +20.', '그림이 이상할수록 재밌어요.', '"기린" → 목 긴 그림 → "사다리 타는 말" → 말 그림 → "당근 먹는 말".'],
    blind: ['make', '내 그림이 안 보이는 채로 제시어를 그리고, 망한 그림을 보고 뭘 그린 건지 맞혀요.', [
      '각자 다른 제시어를 받아요. 그리는 동안 그림판에 선이 안 보여요(몇 개 그렸는지만 보여요).',
      '시간(기본 30초)이 끝나면 그림을 한 장씩 25초 동안 공개해요.',
      '그린 사람 말고 나머지가 채팅으로 정답을 써요. 제일 먼저 맞힌 사람이 점수를 받아요.'],
      '맞힌 사람 +30, 그린 사람 +20.', '대충 그린 것 같아도 의외로 맞혀요. 큰 특징 하나만 크게 그려요.', '제시어 "펭귄" → 안 보고 그린 동그라미 두 개 → "눈사람?" "펭귄!" → 맞힌 사람 +30.'],
    chain: ['word', '차례대로 끝말을 이어요. 시간 안에 못 이으면 탈락, 마지막 한 명이 이겨요.', [
      '첫 단어가 나오면 정해진 순서대로 한 명씩, 앞 단어의 끝 글자로 시작하는 말을 채팅에 써요.',
      '두음 법칙도 돼요. 예: \'력\'으로 끝나면 \'역\'으로 시작해도 돼요.',
      '한 사람 시간(기본 10초) 안에 못 쓰면 탈락이고, 새 단어로 다시 이어 가요. 한 바퀴 돌 때마다 1초씩 줄어요.',
      '이미 나온 말은 안 돼요. 이상한 말이면 다른 사람들이 내 카드의 [그런 말 없어]를 눌러요. 절반 넘게(최소 2명) 누르면 그 말을 쓴 사람이 탈락해요.'],
      '단어 하나마다 +5. 3글자부터 한 글자 길 때마다 +2 (12글자까지). 차례마다 나오는 미션 글자가 들어가면 +10 (두 번 들어가면 +15, 최대 +20). 최후의 생존자 +50, 2등 +20. [그런 말 없어]로 탈락하면 그 말로 얻은 점수는 빠져요.',
      '2~12글자 한글 단어만 돼요. 한 글자 말과 영어는 안 돼요. 단어가 아닌 말은 그냥 채팅으로 올라가요.',
      '앞 단어 \'기차\' → 내 차례에 "차고" → 다음 사람은 \'고\'로 시작.'],
    bid: ['plan', '300코인으로 가치를 모르는 황당한 물건에 몰래 값을 써요.', [
      '모두 300코인으로 시작하고 물건 5개가 하나씩 나와요.',
      '물건마다 진짜 가치의 범위가 힌트로 나와요.',
      '입찰 시간(기본 20초) 안에 내 카드에 값을 써요. 가진 코인까지만 쓸 수 있어요.',
      '제일 높게 쓴 사람이 사요. 같은 값이면 먼저 쓴 사람이 사고, 0이면 유찰이에요.',
      '산 사람은 코인을 내고, 그 물건의 진짜 가치를 얻어요.'],
      '끝에 남은 코인 + 산 물건 가치 - 300이 이번 판 점수예요.',
      '힌트 범위의 가운데보다 싸게 사면 대체로 이득이에요.',
      '\'말하는 감자\' 힌트 30~150코인. 나 60코인, 친구 90코인 → 친구가 사고 진짜 가치 50이라 -40.'] };
  let guideTab = 'basic';
  function renderGuide() {
    $('guideTabs').innerHTML = GUIDE_TABS.map(([id, t]) => {
      const n = id === 'basic' ? '' : MODES.filter(m => (GUIDE_MODE[m.id] || [])[0] === id).length;
      return `<button type="button" data-gtab="${id}" class="${guideTab === id ? 'on' : ''}">${t}${n ? ` <b>${n}</b>` : ''}</button>`;
    }).join('');
    $('guideBody').innerHTML = guideTab === 'basic'
      ? `<ul class="guide-list">${GUIDE_BASIC.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join('')}</ul>`
      : `<ul class="guide-list">${MODES.filter(m => (GUIDE_MODE[m.id] || [])[0] === guideTab).map(m => {
          const [, how, steps, pts, tip, ex] = GUIDE_MODE[m.id];
          return `<li><b>${m.name} <i class="g-min">${m.min || 2}명부터</i></b><span class="g-k">한 줄 요약</span><span>${how}</span>
            <span class="g-k">하는 법</span><ol class="g-steps">${steps.map(t => `<li>${t}</li>`).join('')}</ol>${m.id === 'mafia' ? `<span class="g-k">역할</span><div class="g-roles">${mafRoleHtml()}</div>` : ''}
            <span class="g-k">점수</span><span>${pts}</span>${tip ? `<span class="g-k">팁</span><span>${tip}</span>` : ''}${ex ? `<span class="g-k">예시</span><span class="g-ex">${ex}</span>` : ''}</li>`;
        }).join('')}</ul>`;
    $('guideBody').scrollTop = 0;
  }
  $('guideTabs').addEventListener('click', e => { const b = e.target.closest('[data-gtab]'); if (!b) return; SFX.click(); guideTab = b.dataset.gtab; renderGuide(); });
  const openGuide = () => { SFX.click(); renderGuide(); $('guideModal').hidden = false; };
  $('openGuide').addEventListener('click', openGuide);
  document.querySelectorAll('.guidebtn').forEach(b => b.addEventListener('click', openGuide));
  $('ruleBtn').addEventListener('click', () => { const r = Net.room(); if (r) showRules(r.mode, true); });
  $('closeGuide').addEventListener('click', () => $('guideModal').hidden = true);
  // 공지 (룡 요청 12-24): 가이드 옆 버튼. 안 읽은 새 공지가 있으면 빨간 점
  const NEWS = Array.isArray(window.NEWS) ? window.NEWS : [];
  // 안 읽은 공지가 있거나 새 버전이 나오면 버튼이 깜빡이고, 한 번 "띵-띠링" 소리가 나요
  let newsRang = '';
  function newsDot(ring) {
    let seen = ''; try { seen = localStorage.getItem('bbung-news-seen') || ''; } catch (e) {}
    const fresh = !!(NEWS.length && NEWS[0].id !== seen), nv = !!window.bbungNewVer;
    document.querySelectorAll('.newsbtn').forEach(b => { b.classList.toggle('new', fresh || nv); b.textContent = '공지'; b.title = nv ? '새 버전이 나왔어요' : ''; });
    const key = (fresh ? NEWS[0].id : '') + (nv ? '+v' : '');
    if (ring && key && key !== newsRang) { newsRang = key; try { SFX.notice(); } catch (e) {} }
  }
  window.addEventListener('bbung-newver', () => newsDot(!!Net.me));
  function openNews() {
    SFX.click();
    $('newsBody').innerHTML = (window.bbungNewVer ? '<div class="news-ver"><b>새 버전이 나왔어요!</b><span>새로고침하면 바로 바뀌어요. 게임 중이면 판이 끝나고 눌러도 돼요</span><button type="button" class="btn tiny" id="newsReload">새로고침</button></div>' : '') + NEWS.map((n, i) => `<section class="news-item ${i === 0 ? 'top' : ''}"><div class="news-head"><span class="news-date">${esc(n.date)}</span><h3>${esc(n.title)}</h3></div>
      <ul class="news-list">${n.items.map(([k, t]) => `<li><b>${esc(k)}</b><span>${esc(t)}</span></li>`).join('')}</ul></section>`).join('') || '<p class="muted">아직 공지가 없어요</p>';
    $('newsModal').hidden = false; $('newsBody').scrollTop = 0;
    if ($('newsReload')) $('newsReload').onclick = () => window.bbungReload ? window.bbungReload(window.bbungNewVerT || '') : location.reload();
    try { if (NEWS[0]) localStorage.setItem('bbung-news-seen', NEWS[0].id); } catch (e) {}
    newsDot();
  }
  document.querySelectorAll('.newsbtn').forEach(b => b.addEventListener('click', openNews));
  $('closeNews').addEventListener('click', () => $('newsModal').hidden = true);
  $('newsModal').addEventListener('click', e => { if (e.target === $('newsModal')) $('newsModal').hidden = true; });
  newsDot();
  $('guideModal').addEventListener('click', e => { if (e.target === $('guideModal')) $('guideModal').hidden = true; });
  $('refreshBtn').addEventListener('click', () => { SFX.click(); renderLobby(); });
  $('codeForm').addEventListener('submit', e => {
    e.preventDefault();
    const c = $('codeInput').value.trim().toUpperCase();
    if (c.length !== 6) { toast('코드는 6자리예요'); return; }
    tryJoin(c);
  });
  $('quickJoin').addEventListener('click', () => {
    const r = Net.listRooms().find(r => r.isPublic && r.status !== 'play' && !r.pass && Object.keys(r.players).length < r.max);
    if (r) tryJoin(r.code); else toast('들어갈 수 있는 방이 없어요. 방을 만들어 보세요');
  });

  // 방 코드로 들어가기. 비공개방은 코드가 곧 비밀번호예요.
  let joining = false;
  function tryJoin(code) {
    if (joining) return;
    const res0 = Net.join(code);
    const done = res => {
      joining = false;
      if (res.ok) { $('codeInput').value = ''; enterRoom(); const rr = Net.room(); if (rr && (rr.waits || {})[Net.myId]) toast('게임 중이라 대기석에 앉았어요. 이번 판이 끝나면 같이 해요'); return; }
      toast(res.err);
    };
    if (res0 && typeof res0.then === 'function') { joining = true; toast('방을 찾는 중이에요...'); res0.then(done); }
    else done(res0);
  }

  /* ---------- 방 만들기 ---------- */
  $('openCreate').addEventListener('click', () => {
    SFX.click();
    $('cName').value = Net.me.nick + '의 방';
    $('createModal').hidden = false; $('cName').focus();
  });
  $('cancelCreate').addEventListener('click', () => $('createModal').hidden = true);
  $('cMax').addEventListener('input', () => $('cMaxVal').textContent = $('cMax').value);
  document.querySelectorAll('input[name=vis]').forEach(r => r.addEventListener('change', () => {
    $('visHelp').textContent = $('visPub').checked ? '로비 목록에 보여요.' : '목록에 안 보여요. 방 코드가 비밀번호라서, 방 코드를 받은 사람만 들어와요.';
  }));
  $('createForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('cName').value.trim() || Net.me.nick + '의 방';
    Net.create({ name, isPublic: $('visPub').checked, max: +$('cMax').value });
    $('createModal').hidden = true;
    enterRoom();
  });

  /* ---------- 방 ---------- */
  let seenMsgs = new Set(), firstRender = true, sideHtml = '', tapped = '';
  function enterRoom() { seenMsgs = new Set(); firstRender = true; wasPlaying = false; ['chatLog', 'freeLog'].forEach(id => { $(id)._html = null; }); sideHtml = ''; voteHtml = ''; setTab('chat'); show('s-room'); SFX.join(); renderRoom(); }

  /* 휴대폰 탭: 채팅 / 참가자 / 내 카드 */
  let tab = 'chat', voteHtml = '';
  function setTab(t) {
    tab = t; $('s-room').dataset.tab = t;
    $('mTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    if (t === 'chat') { $('dotChat').hidden = true; ['chatLog', 'freeLog'].forEach(id => { const log = $(id); log.scrollTop = log.scrollHeight; }); }
    if (t === 'side') $('dotSide').hidden = true;
    const r = Net.room(); if (r) renderVoteSheet(r);
  }
  // 휴대폰 채팅 안의 탭: 게임 채팅 / 기본 채팅
  let chatCh = 'game';
  function setCh(c) {
    chatCh = c; $('chatPanel').dataset.ch = c;
    $('cTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.ch === c));
    $(c === 'game' ? 'dotGame' : 'dotFree').hidden = true;
    const log = $(c === 'game' ? 'chatLog' : 'freeLog'); log.scrollTop = log.scrollHeight;
  }
  $('cTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SFX.click(); setCh(b.dataset.ch); } });
  $('mTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { SFX.click(); setTab(b.dataset.tab); } });
  $('mStrip').addEventListener('click', e => {
    if (e.target.closest('#mReady')) { const r = Net.room(); const p = r && r.players[Net.myId]; if (p) { SFX.click(); Net.setReady(!p.ready); } return; }
    setTab('side');
  });

  // 내 카드 한 줄 요약 (휴대폰 화면 위쪽)
  function stripText(r) {
    const g = r.game, my = Net.myId;
    if (isPlaying(r) && (r.waits || {})[my] && g && g.phase !== 'done') return `대기석이에요 · 이번 판이 끝나면 같이 해요 (${modeName(r.mode)} 구경 중)`;   // 룡 요청(1-1)
    if (!isPlaying(r)) return `대기 중 · ${modeName(r.mode)}` + (r.host === my ? ' · 내 카드 탭에서 모드 고르고 시작' : '');
    if (g.phase === 'done') return '게임 끝! 내 카드 탭에서 결과 보기';
    const s = g.sec[my] || {};
    if (r.mode === 'ban' && g.phase === 'pick') { const tg = g.d.pickFor && g.d.pickFor[my]; return tg ? `${nick(r, tg)} 님의 금칙어를 정해 주세요 · 내 카드에서 쓰기` + (g.sec[tg] && g.sec[tg].word ? ' · 제출함' : '') : '금칙어 정하는 중'; }
    if (r.mode === 'ban') return '남의 금칙어: ' + Object.keys(g.sec).filter(id => id !== my && r.players[id]).map(id => r.players[id].nick + '=' + g.sec[id].word).join(', ');
    if (r.mode === 'know') {
      const mn = g.d.main, q = (g.d.qs || [])[g.round - 1] || '';
      if (g.phase === 'answer') return (mn === my ? '나는 주인공! 내 진짜 답 쓰기' : nick(r, mn) + ' 님의 답 맞히기') + ' · ' + q + (g.d.ans && g.d.ans[my] ? ' · 제출함' : ' · 내 카드에서');
      if (g.phase === 'judge') return mn === my ? '맞은 답 고를 차례! 내 카드에서 골라요' : '주인공이 맞은 답을 고르는 중';
      return '결과 공개 중 · 곧 다음 질문';
    }
    if (r.mode === 'b31') { const cur = g.d.order[g.d.turn]; return `합계 ${g.d.total} / ${Game.B31_MAX} · ` + (cur === my ? '내 차례! 판에서 카드를 내요' : nick(r, cur) + ' 님 차례'); }
    if (r.mode === 'duel') { const cur = g.d.order[g.d.turn], p = g.d.pend; if (p && p.left.includes(my)) return `${nick(r, p.from)} 님의 뿡! 판에서 막을지 골라요`; return (cur === my ? '내 차례! 판에서 카드를 내요' : nick(r, cur) + ' 님 차례') + ` · 내 체력 ${g.d.hp[my] != null ? g.d.hp[my] : '-'}`; }
    if (r.mode === 'board') { const cur = g.d.order[g.d.turn], e = g.d.ev; if (g.phase === 'roll') return cur === my ? '주사위 굴릴 차례! 판에서 눌러요' : nick(r, cur) + ' 님이 주사위 굴리는 중'; if (g.phase === 'mission' && e && e.by !== my) return '미션 판정! 판에서 👍/👎를 눌러요'; if (g.phase === 'answer' && !(g.d.ans || {})[my]) return '텔레파시! 판에서 답을 써요'; return `코인 ${g.d.coins[my] || 0} · ${nick(r, cur)} 님 차례`; }
    if (r.mode === 'cread') {
      const mn = g.d.main, q = (g.d.qs || [])[g.round - 1] || '';
      if (g.phase === 'answer') return (mn === my ? '나는 주인공! 내 캐릭터의 진짜 반응 쓰기' : nick(r, mn) + ' 님 캐릭터의 반응 예측하기') + ' · ' + q + (g.d.ans && g.d.ans[my] ? ' · 제출함' : ' · 내 카드에서');
      if (g.phase === 'judge') return mn === my ? '예측 채점할 차례! 내 카드에서 골라요' : '주인공이 예측을 채점하는 중';
      return '결과 공개 중 · 곧 다음 상황';
    }
    if (r.mode === 'au') {
      const a = g.d.au || {}, au = `${a.rel} × ${a.world} × ${a.event}`;
      if (g.phase === 'spin') return 'AU 뽑는 중: ' + au + ' · 내 카드에서 다시 뽑기';
      if (g.phase === 'answer') return 'AU ' + au + (g.d.ans && g.d.ans[my] ? ' · 썰 제출함' : ' · 내 카드에서 썰 쓰기');
      return '썰 공개! 내 카드에서 읽어요';
    }
    if (r.mode === 'letter') {
      if (g.phase === 'answer') { const to = (g.d.to || {})[my], c = (g.d.cond || {})[my]; return `${nick(r, to)} 님에게 편지 쓰기 · 편지지: ${c ? c.t : ''}` + (g.d.ans && g.d.ans[my] ? ' · 보냄' : ''); }
      return '편지 개봉 중! 내 카드에서 읽어요';
    }
    if (r.mode === 'skit') {
      const sit = ((g.d.sits || [])[g.round - 1] || {}).s || '';
      if (g.phase === 'talk') return `${sit} · 내 역할: ${s.role || '내 캐릭터'} · 목표: ${Game.SKIT_GOAL[s.goal] || ''}`;
      if (g.phase === 'guess') return '컷! 내 카드에서 다른 사람 목표 맞히기';
      return '목표 공개 중 · 곧 다음 상황';
    }
    if (r.mode === 'dopple') return g.phase === 'talk' ? `수다 주제: ${(g.d.topics || [])[g.round - 1] || ''}` + ((g.sec[my] || {}).dop ? ` · 나는 도플갱어! (${g.sec[my].left}번 남음)` : ' · 누군가 남의 이름으로 말해요') : g.phase === 'dvote' ? '내 카드에서 가짜 말과 도플갱어 고르기' : '결과 공개 중';
    if (r.mode === 'truth') return g.phase === 'twrite' ? ((g.sec[my] || {}).tl ? '이야기 냄 · 다른 사람 기다리는 중' : '내 카드에서 이야기 3개 쓰기') : g.d.cur ? `${nick(r, g.d.cur.p)} 님의 이야기 · ${g.phase === 'tqa' ? '캐묻는 시간 (채팅으로 질문)' : '거짓말 찾기'}` : '곧 다음 이야기';
    if (r.mode === 'assoc') return g.phase === 'hint' ? `힌트 ${g.d.open}개 열림 · 정답은 채팅에!` : '정답 공개 · 곧 다음 문제';
    if (r.mode === 'bingo') return g.phase === 'fill' ? `빙고판 채우기 · 주제 ${g.d.topic}` : (Game.n5Info(g).cur === my ? '내 차례! 내 카드에서 단어 부르기' : `${nick(r, Game.n5Info(g).cur)} 님이 부르는 중`) + ` · 내 줄 ${(g.d.lines || {})[my] || 0}/${g.d.need}`;
    if (Game.N6.includes(r.mode)) {
      const I = Game.n6Info(g), d = g.d, c = I.cur;
      if (r.mode === 'bomb') return `주제: ${I.topic}` + (g.phase === 'hold' ? (c === my ? ' · 💣 내가 들고 있어요! 빨리 단어를 써요' : ` · 💣 ${nick(r, c)} 님이 들고 있어요`) : ' · 펑!');
      if (r.mode === 'twenty') return g.phase === 'tset' ? (c === my ? '내가 출제자! 내 카드에서 정답 정하기' : `${nick(r, c)} 님이 정답을 정하는 중`) : g.phase === 'tplay' ? `분야 ${I.TWENTY_CATS[d.cat] || ''} · 질문 ${d.n}/${I.TW_MAX}` + (c === my ? ' · 내 카드에서 대답하기' : ' · 채팅으로 질문!') : `정답: ${d.word || ''}`;
      if (r.mode === 'ad') return `상품: ${I.q || ''}` + (g.phase === 'cwrite' ? ((g.sec[my] || {}).w ? ' · 냈어요' : ' · 내 카드에서 광고 쓰기') : g.phase === 'vote' ? ' · 투표 중' : '');
      if (r.mode === 'inner') return `"${(I.q || [])[1] || ''}"의 속마음` + (g.phase === 'cwrite' ? ((g.sec[my] || {}).w ? ' · 냈어요' : ' · 내 카드에서 쓰기') : g.phase === 'vote' ? ' · 투표 중' : '');
      if (r.mode === 'island') return g.phase === 'idef' ? (c === my ? '내 차례! 채팅으로 내 물건 변호하기' : `${nick(r, c)} 님이 변호하는 중`) : g.phase === 'ivote' ? '내 카드에서 가져갈 물건 3개 고르기' : '무인도에 가져갈 물건 공개';
      if (r.mode === 'luck') return `${d.opened || 0}/${I.LUCK_N}칸 열림 · ` + (g.phase === 'lpick' ? (c === my ? '내 차례! 칸 열기' : `${nick(r, c)} 님 차례`) : g.phase === 'lmis' ? '채팅 미션 중' : g.phase === 'lswap' ? '점수 바꿀 사람 고르는 중' : '결과!');
    }
    if (r.mode === 'rpaper') return g.phase === 'rwrite' ? '내 카드에서 롤링페이퍼 쓰기' : g.d.cur ? `${g.d.cur.toNick} 님에게 온 롤링페이퍼` + (g.phase === 'rguess' ? ' · 누가 썼을까?' : '') : '곧 다음 롤링페이퍼';
    if (r.mode === 'kquiz') { const q = (g.d.list || [])[g.round - 1] || {}; return `${g.round}/${g.rounds} ${q.q || ''}` + ((g.d.ans || {})[my] != null ? ' · 냈어요' : g.phase === 'answer' ? ' · 내 카드에서 답하기' : ''); }
    if (r.mode === 'kbal') { const q = (g.d.qs || [])[g.round - 1] || ['', '']; return `다수는? ${q[0]} vs ${q[1]}` + ((g.d.ans || {})[my] != null ? ' · 골랐어요' : g.phase === 'answer' ? ' · 내 카드에서 고르기' : ''); }
    if (r.mode === 'fanq') {
      if (g.phase === 'write') return (g.sec[my] || {}).fq ? '최애 문제 냄 · 다른 사람 기다리는 중' : '내 카드에서 최애와 최애 문제 쓰기';
      if (g.phase === 'pvote') return '영업왕 투표! 내 카드에서 골라요';
      const c = g.d.cur || {};
      if (g.phase === 'answer') return c.p === my ? '내 문제를 다른 사람들이 맞히는 중' : `${nick(r, c.p)} 님 최애 문제: ${c.q || ''}` + ((g.d.ans || {})[my] ? ' · 제출함' : ' · 내 카드에서');
      if (g.phase === 'judge') return c.p === my ? '맞은 답 고를 차례! 내 카드에서 골라요' : '문제 낸 사람이 채점하는 중';
      return '결과 공개 중 · 곧 다음 문제';
    }
    if (r.mode === 'tele') return `질문 ${g.round}. ${Game.teleQ(g)}` + (g.d.ans && g.d.ans[my] ? ' · 제출함' : ' · 내 카드에서 답 쓰기');
    if (r.mode === 'court') return '내 역할: ' + ((g.d.roles || {})[my] || '방청객') + ' · 피고인 ' + ((r.players[g.d.def] || {}).nick || '');
    if (r.mode === 'mission') return '내 미션: ' + Game.missionText(s.mission) + (s.done ? ' · 성공!' : '');
    if (r.mode === 'worst') return `질문 ${g.round}. ${Game.worstQ(g)}` + (g.d.ans && g.d.ans[my] ? ' · 제출함' : g.phase === 'answer' ? ' · 내 카드에서 답 쓰기' : '');
    if (r.mode === 'taboo') { const t = Game.tabooInfo(g); return t && t.desc === my && s.word ? `내 제시어: ${s.word} · 금지어 ${s.ban.join(', ')}` : t ? `${nick(r, t.desc)} 님 설명 중 · ${t.len}글자 · 채팅으로 맞혀요` : ''; }
    if (r.mode === 'liar' || r.mode === 'draw') {
      if (g.phase === 'guess' && s.caught) return '잡혔어요! 내 카드에서 단어 맞히기';
      const di = r.mode === 'draw' ? Game.drawInfo(g) : null, sp = r.mode === 'liar' ? Game.speakInfo(g) : null;
      const turn = di && di.drawer ? (di.drawer === my ? ' · 내 차례! 내 카드에서 그려요' : ' · ' + nick(r, di.drawer) + ' 님이 그리는 중')
        : sp && sp.speaker ? (sp.speaker === my ? ' · 내 차례! 채팅으로 한 마디' : ' · ' + nick(r, sp.speaker) + ' 님이 말할 차례') : '';
      return (s.liar ? `나는 라이어! 주제: ${s.cat}` : `주제: ${s.cat || ''} · 내 단어: ${s.word || ''}`) + turn;
    }
    if (r.mode === 'debate' && g.phase === 'side') return g.d.order && g.d.order.includes(my) ? '내 카드에서 찬성·반대를 골라요' + (g.d.sides && g.d.sides[my] ? ' · 고름' : '') : '두 사람이 찬성·반대를 고르는 중';
    if (r.mode === 'plead' || r.mode === 'debate') { const sp = Game.speakInfo(g); return sp && sp.speaker ? (sp.speaker === my ? '내 차례! 채팅으로 말해요' : nick(r, sp.speaker) + ' 님이 말하는 중') + ' · ' + sp.topic : (sp ? sp.topic : ''); }
    if (r.mode === 'who' && g.phase === 'talk' && (Game.whoInfo(g) || {}).q) { const q = Game.whoInfo(g).q; if (q.asker === my) return `내 질문 차례 → ${nick(r, q.target)} 님에게 물어봐요`; if (q.target === my) return `${nick(r, q.asker)} 님이 나에게 질문해요`; }
    if (r.mode === 'who' && g.phase === 'pick') { const tg = ((Game.whoInfo(g) || {}).pickFor || {})[my]; return tg ? `${nick(r, tg)} 님의 정체를 정해 주세요 · 내 카드에서 쓰기` : '정체 정하는 중'; }
    if (r.mode === 'who' && g.phase === 'final' && !s.done) return '마지막 찍기! 내 카드에서 정체를 한 번 적어요';
    if (r.mode === 'who') return s.done ? `내 정체: ${s.who} (맞힘)` : '내 정체: ??? · 질문하고 내 카드에서 맞히기';
    if (r.mode === 'bid') { const b = Game.bidInfo(g, my); return b ? `물건: ${b.name} · 힌트 ${b.lo}~${b.hi} · 내 코인 ${b.coins}` : ''; }
    if (r.mode === 'fake') return (s.real ? `나는 진짜 담당! '${g.d.topic || ''}' 진짜 내 이야기 쓰기` : `주제 '${g.d.topic || ''}' · 진짜 같은 가짜 이야기 쓰기`) + (g.d.ans && g.d.ans[my] ? ' · 제출함' : '');
    if (r.mode === 'novel') {
      const n = Game.novelInfo(g, my);
      if (g.phase === 'write') return n.writer === my ? '내 차례! 앞 문장: ' + n.prev + (n.need ? ' · 꼭 넣을 말: ' + n.need : '') : nick(r, n.writer) + ' 님이 ' + (n.typing ? n.typing + '글자째 ' : '') + '쓰는 중' + (n.myGuess ? ' · 내 찍기: ' + n.myGuess : ' · 내 카드에서 단어 찍기') + (n.key ? ' · 키워드 ' + n.key : '');
      return '소설 공개 중! 다 나오면 베스트 문장 투표';
    }
    return '';
  }

  // 휴대폰: 투표가 시작되면 아래에서 올라오는 투표 창
  function renderVoteSheet(r) {
    const g = r.game, my = Net.myId;
    const need = isMob() && tab !== 'side' && isPlaying(r) && g.phase === 'vote' && g.vote && g.vote.voters.includes(my) && !g.votes[my];
    const html = need ? voteBlock(r, g) : '';
    if (html === voteHtml) return;
    voteHtml = html; $('mVote').innerHTML = html; $('mVote').hidden = !html;
  }
  $('mVote').addEventListener('click', e => {
    const b = e.target.closest('[data-vote]'); if (!b) return;
    SFX.click(); Net.act('vote', b.dataset.vote);
  });

  const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const PHASE = { talk: '대화 중', answer: '답 쓰는 중', vote: '투표 중', reveal: '결과 공개', done: '게임 끝', write: '이어 쓰는 중', story: '소설 공개 중', guess: '정답 맞히는 중', pick: '금칙어 정하는 중', side: '찬성·반대 고르는 중', final: '마지막 찍기', night: '밤', defense: '최후 변론', prep: '작전 회의', will: '유언', dawn: '아침', quiz: '팀 상의 중', svote: '스파이 찾는 중', show: '결과 보는 중', type: '타자 치는 중', solve: '문제 푸는 중', steal: '가로채기', tbid: '팀 상의 중', dump: '떠넘기기 고민 중', judge: '채점 중', pvote: '영업왕 투표 중', dvote: '가짜 말 찾는 중', twrite: '이야기 쓰는 중', tguess: '거짓말 찾는 중', hint: '힌트 공개 중', fill: '빙고판 채우는 중', call: '단어 부르는 중', rwrite: '롤링페이퍼 쓰는 중', rguess: '누가 썼을까', tqa: '캐묻는 중', hold: '폭탄 돌리는 중', tset: '정답 정하는 중', tplay: '질문하는 중', cwrite: '쓰는 중', idef: '변호 중', ivote: '물건 고르는 중', lpick: '칸 고르는 중', lswap: '바꿀 사람 고르는 중', lmis: '채팅 미션 중', lshow: '결과 보는 중' };
  // 점수가 바뀌면 바로 보여 줘요: 채팅 위 한 줄 + 프로필 위 +점수
  let lastPts = null, lastPtsGame = null, scoreBarT = null;
  function showScoreChanges(r) {
    const g = r.game;
    if (!g || r.status !== 'play') { lastPts = null; lastPtsGame = null; return; }
    const cur = Object.assign({}, g.pts || {});
    if (lastPtsGame !== g.startedAt || !lastPts) { lastPts = cur; lastPtsGame = g.startedAt; return; }
    const ch = Object.keys(cur).filter(id => (cur[id] || 0) !== (lastPts[id] || 0) && r.players[id])
      .map(id => ({ id, d: (cur[id] || 0) - (lastPts[id] || 0) })).sort((a, b) => b.d - a.d);
    lastPts = cur;
    if (!ch.length) return;
    ch.forEach(x => shakeProfile(x.id, (x.d > 0 ? '+' : '') + x.d, x.d > 0 ? 'pts-up' : 'pts-down'));
    const mine = ch.find(x => x.id === Net.myId); if (mine && mine.d > 0) SFX.fx('coin');   // 내 점수가 오르면 동전 소리
    const bar = $('scoreBar');
    bar.innerHTML = '점수 ' + ch.map(x => `<span class="${x.d > 0 ? 'up' : 'down'}">${esc(nick(r, x.id))} ${x.d > 0 ? '+' : ''}${x.d}</span>`).join(' · ');
    bar.hidden = false;
    clearTimeout(scoreBarT); scoreBarT = setTimeout(() => { bar.hidden = true; }, 6000);
  }
  const score = (r, id) => ((r.total || {})[id] || 0) + (r.game && r.game.phase !== 'done' ? (r.game.pts[id] || 0) : 0);
  const isPlaying = r => r.status === 'play' && !!r.game;

  // 새 모드 6개 (룡 요청 01-03): 폭탄 째깍 소리는 빨라졌다 느려졌다 해요. 터지면 뿡, 뽑기판 뿡 칸도 뿡
  let bombTickAt = 0, boomSeen = 0, luckSeen = '';
  function n6Fx(r, now) {
    const g = r.game; if (!isPlaying(r) || !g || !g.d) return;
    if (r.mode === 'bomb') {
      if (g.phase === 'hold' && now >= bombTickAt) { SFX.tick(false); bombTickAt = now + 300 + Math.random() * 900; }
      const bt = g.d.boomAt || 0; if (bt !== boomSeen) { if (bt && now - bt < 5000) { SFX.fx('buzz'); SFX.fart(); } boomSeen = bt; }
    }
    if (r.mode === 'luck' && g.d.ev) { const k = g.startedAt + ':' + g.round + ':' + g.d.ev.i; if (k !== luckSeen) { if (now - (g.d.ev.at || 0) < 4000) { if (g.d.ev.k === 'bbung') SFX.fart(); else if (g.d.ev.k === 'pts') SFX.fx('coin'); else SFX.fx('pop'); } luckSeen = k; } }
  }
  let tickKey = '', autoTextKey = '';
  function updateTimer(r) {
    const g = r.game, now = Date.now();
    $('timer').textContent = isPlaying(r) && r.mode === 'bomb' && g.phase === 'hold' ? '💣 ??' : isPlaying(r) && g.ends ? fmt(g.ends - now) : r.mode === 'chat' ? '' : '--:--';
    n6Fx(r, now);
    // 그림 게임: 시간이 거의 끝나면 그린 데까지 저절로 내요
    const sn = sketchNow(r);
    if (sn && SK.key === sn.key && !SK.sent && g.ends && g.ends - now < 1500) sendSketch();
    const rt = r.mode === 'relay' && isPlaying(r) && g.phase === 'relay' && (g.d.task || {})[Net.myId];
    if (rt && rt.kind === 'write' && !(g.d.sub || {})[Net.myId] && g.ends - now < 1500 && autoTextKey !== g.startedAt + ':' + g.d.step) {
      autoTextKey = g.startedAt + ':' + g.d.step; const v = ($('ptextInput') || {}).value; Net.act('ptext', (v || '').trim() || '(모르겠어요)');
    }
    const sl = $('scoreLbl'); if (sl) sl.hidden = r.mode === 'chat';
    $('timer').classList.toggle('hurry', !!(isPlaying(r) && g.ends && g.ends - now < 10000));
    // 룡 요청(12-24): 남은 시간이 5초 이하면 1초마다 띠 소리 (마지막 1초는 높게)
    if (isPlaying(r) && g.phase !== 'done' && g.phase !== 'story' && g.ends) {
      const left = Math.ceil((g.ends - now) / 1000), key = g.phase + ':' + g.ends + ':' + left;
      if (left >= 1 && left <= 5 && key !== tickKey) { tickKey = key; SFX.tick(left === 1); }
    }
    // 룡 요청(12-24): 다음 라운드·다음 판 시작 카운트다운을 화면 가운데에 크게
    const rp = $('roundPop');
    if (rp) {
      let msg = '', left = 0;
      if (isPlaying(r) && g.phase === 'reveal' && g.round < g.rounds && g.ends) { left = Math.ceil((g.ends - now) / 1000); msg = `${g.round + 1}라운드 시작까지`; }
      else if (r.status === 'play' && g && g.phase === 'done' && g.nextAt && g.set) { left = Math.ceil((g.nextAt - now) / 1000); msg = `${g.set.no + 1}판 시작까지`; }
      if (msg && left > 0 && left <= 15) { rp.innerHTML = `<span>${msg}</span><b>${left}</b>`; rp.hidden = false; } else rp.hidden = true;
    }
    const ev = null;   // 룡 요청(12-24): 방해 이벤트 없음. 예전 버전 방장이 보내도 표시하지 않아요
    $('eventChip').hidden = !ev;
    if (ev) $('eventChip').textContent = `${Game.EVENTS[ev.type].name} 이벤트 ${Math.ceil((ev.ends - now) / 1000)}초`;
  }

  // 룡 요청(12-24): 차례가 바뀌면 "누가 그리는/말하는 중인지" 화면 가운데 위에 크게 알려 줘요
  let turnPopKey = '', turnPopT = 0;
  function turnNow(r) {
    const g = r.game; if (!isPlaying(r) || !g || !g.d) return null;
    if (r.mode === 'draw' && g.phase === 'draw') { const d = (Game.drawInfo(g) || {}).drawer; return d && { id: d, verb: '그릴', k: g.d.turn }; }
    if ((r.mode === 'liar' || r.mode === 'plead' || r.mode === 'debate') && g.phase === 'talk') { const sp = (Game.speakInfo(g) || {}).speaker; return sp && { id: sp, verb: '말할', k: g.d.turn }; }
    if (r.mode === 'novel' && g.phase === 'write') { const w = (Game.novelInfo(g, Net.myId) || {}).writer; return w && { id: w, verb: '이어 쓸', k: (g.d.lines || []).length }; }
    if (r.mode === 'mafia' && g.phase === 'defense') { const mi = Game.mafiaInfo(g, Net.myId); return mi && mi.nominee && { id: mi.nominee, verb: '변론할', k: mi.day }; }
    if (r.mode === 'chain' && g.phase === 'talk') { const ch = Game.chainInfo(g); return ch && ch.cur && { id: ch.cur, verb: '말할', k: ch.n + ':' + ch.out.length }; }
    if (r.mode === 'court' && g.phase === 'talk') { const ci = Game.courtInfo(g); return ci && ci.speaker && { id: ci.speaker, verb: '말할', k: ci.stage + ':' + g.round }; }
    if (r.mode === 'who' && g.phase === 'talk') { const q = (Game.whoInfo(g) || {}).q; return q && { id: q.asker, verb: '질문할', k: q.ends, to: q.target }; }
    return null;
  }
  function turnPop(r) {
    const t = turnNow(r), el = $('turnPop'); if (!el) return;
    if (!t) { turnPopKey = ''; return; }
    const key = r.mode + (r.game.round || 0) + ':' + t.k + ':' + t.id;
    if (key === turnPopKey) return;
    const first = !turnPopKey; turnPopKey = key;
    if (first && firstRender) return;
    const me = t.id === Net.myId, p = r.players[t.id] || {};
    el.innerHTML = `<i style="background:${esc(p.color || '#0a1633')}"></i><b>${me ? '내가' : esc(p.nick || '누군가') + ' 님이'} ${t.verb} 차례${me ? '!' : '예요'}</b>${t.to ? `<span>${t.to === Net.myId ? '나에게' : esc(nick(r, t.to)) + ' 님에게'}</span>` : ''}`;
    el.classList.toggle('me', me); el.hidden = false;
    if (!me) SFX.click();
    clearTimeout(turnPopT); turnPopT = setTimeout(() => { el.hidden = true; }, 1800);
  }
  function renderRoom() {
    const r = Net.room();
    if (!r) { show('s-lobby'); renderLobby(); return; }
    turnPop(r); bgmNow(); try { bingoFx(r); } catch (e) {}
    const myId = Net.myId, isHost = r.host === myId, g = r.game, playing = isPlaying(r);
    const players = Object.values(r.players).sort((a, b) => a.joined - b.joined);

    $('roomTitle').textContent = r.name;
    $('roomState').textContent = playing ? (g.phase === 'done' ? '게임 끝' : '게임 진행 중') : '대기 중';
    $('roomState').classList.toggle('play', playing && g.phase !== 'done');
    $('roomVis').textContent = (r.isPublic ? '공개방' : '비공개방') + (r.pass ? ' · 잠금' : '');
    $('roomCode').textContent = r.code;
    $('gameName').textContent = modeName(r.mode);
    $('gamePhase').textContent = playing ? (r.mode === 'dopple' && g.phase === 'talk' ? '수다 중' : r.mode === 'fanq' && g.phase === 'write' ? '최애 문제 쓰는 중' : r.mode === 'kbal' && g.phase === 'answer' ? '고르는 중' : r.mode === 'land' && g.phase === 'pick' ? '칸 고르는 중' : r.mode === 'court' && g.phase === 'pick' ? '변호사 고르는 중' : r.mode === 'who' && g.phase === 'pick' ? '정체 정하는 중' : PHASE[g.phase] || '진행 중') : r.mode === 'chat' ? '수다 중' : '시작 전';
    const waits = Object.values(r.waits || {}).sort((a, b) => a.joined - b.joined);
    $('roundInfo').textContent = `현재 참가자 ${players.length}명` + (waits.length ? ` · 대기석 ${waits.length}명` : '') + (playing ? ` · 라운드 ${g.round}/${g.rounds}` : '');
    updateTimer(r);

    const roles = playing && r.mode === 'court' && g.d.roles ? g.d.roles : {};
    const list = playing ? players.slice().sort((a, b) => score(r, b.id) - score(r, a.id)) : players;
    $('playerList').innerHTML = list.map(p => {
      const sub = [];
      if (p.id === r.host) sub.push('<span class="tag host">방장</span>');
      const talk = r.mode === 'chat';   // 룡 요청(12-24): 수다방에서는 팀·준비·점수를 안 보여요
      const tm = playing ? Game.teamOf(g, p.id) : (r.teams && !talk ? p.team : '');
      // 룡 요청(12-25): 팀은 칸 색으로만 보여 주고 글자 표시는 안 해요
      if (roles[p.id]) sub.push(`<span class="tag role">${roles[p.id]}</span>`);
      if (!playing && !talk && p.id !== r.host) sub.push(`<span class="st ${p.ready ? 'ok' : ''}">${p.ready ? '준비 완료' : '대기'}</span>`);
      if (p.bot) sub.push('<span class="st">봇</span>');
      // 룡 요청(12-24): 방장 넘기기·강퇴·차단은 따로 한 줄에 같은 모양으로 맞춰요
      const acts = [];
      if (isHost && p.id !== myId && !p.bot) acts.push(`<button class="linkbtn give-host" data-id="${p.id}" type="button">방장 넘기기</button>`);
      if (isHost && p.id !== myId) acts.push(`<button class="linkbtn kick" data-id="${p.id}" type="button">강퇴</button>`);
      if (p.id !== myId && !p.bot) acts.push(`<button class="linkbtn block" data-id="${p.id}" type="button">${isBlocked(p.id) ? '차단 풀기' : '차단'}</button>`);
      if (p.id !== myId && !p.bot && Net.report) acts.push(`<button class="linkbtn report" data-id="${p.id}" type="button">신고</button>`);
      return `<li class="${p.id === myId ? 'me' : ''} ${tm ? 'tm-' + tm : ''}" data-pid="${esc(p.id)}">${avatar(p.color, p.id === r.host ? 'smug' : 'smile', false, p.acc, p.face)}
        <div class="pinfo"><span class="nm">${esc(p.nick)}${p.id === myId ? ' (나)' : ''}</span><span class="sub">${sub.join('')}</span>${acts.length ? `<span class="acts">${acts.join('')}</span>` : ''}</div>
        ${talk ? '' : `<b class="pt">${score(r, p.id)} P</b>`}</li>`;
    }).join('') + (waits.length ? `<li class="wait-h">대기석 ${waits.length}명 · 이번 판이 끝나면 같이 해요</li>` + waits.map(p => {
      const acts = [];
      if (isHost && p.id !== myId) acts.push(`<button class="linkbtn kick" data-id="${p.id}" type="button">강퇴</button>`);
      if (p.id !== myId) acts.push(`<button class="linkbtn block" data-id="${p.id}" type="button">${isBlocked(p.id) ? '차단 풀기' : '차단'}</button>`);
      return `<li class="waiting ${p.id === myId ? 'me' : ''}" data-pid="${esc(p.id)}">${avatar(p.color, 'smile', false, p.acc, p.face)}
        <div class="pinfo"><span class="nm">${esc(p.nick)}${p.id === myId ? ' (나)' : ''}</span><span class="sub"><span class="st">대기석</span></span>${acts.length ? `<span class="acts">${acts.join('')}</span>` : ''}</div></li>`; }).join('') : '')
      + (playing ? '' : Array.from({ length: Math.max(0, r.max - players.length - waits.length) }, () => '<li class="slot">빈 자리</li>').join(''));
    $('addBot').hidden = !Net.botTest || players.length >= r.max || playing;

    const meP = r.players[myId], waitReady = !playing && r.mode !== 'chat' && r.host !== myId && meP;
    showScoreChanges(r);
    $('mStripText').textContent = stripText(r);
    $('mReady').hidden = !waitReady;
    if (waitReady) { $('mReady').textContent = meP.ready ? '준비 완료!' : '준비'; $('mReady').classList.toggle('on', !!meP.ready); }
    renderSide(r);
    mountBoard();
    mountSketch();
    // 그림 게임은 그림판(내 카드)을 가운데 크게, 채팅은 오른쪽에 좁게
    $('s-room').classList.toggle('boardmode', isPlaying(r) && Game.BOARD_MODES.includes(r.mode) && r.game && r.game.phase !== 'done');
    $('s-room').classList.toggle('drawmode', isPlaying(r) && (['doodle', 'blind', 'relay'].includes(r.mode) || (r.mode === 'draw' && r.game && r.game.phase === 'draw')));
    renderChat(r);
    renderVoteSheet(r);
  }

  /* ---------- 그림 라이어 그림판 ---------- */
  // 그림판은 한 번만 만들어서 내 카드가 다시 그려질 때마다 같은 자리에 다시 붙여요 (그리는 중에 안 끊기게)
  let drawW = 8, live = null, pending = [];
  const board = document.createElement('canvas');
  board.className = 'draw-board'; board.width = 1000; board.height = 1000;
  const bctx = board.getContext && board.getContext('2d');
  function mountBoard() {
    const slot = document.getElementById('drawSlot');
    if (!slot) return;
    if (board.parentNode !== slot) slot.appendChild(board);
    drawBoard();
  }
  function myTurnToDraw() {
    const r = Net.room(), g = r && r.game, di = g && r.mode === 'draw' ? Game.drawInfo(g) : null;
    return di && di.drawer === Net.myId ? { r, g, di } : null;
  }
  function line(st) {
    if (!bctx || !st.pts.length) return;
    bctx.strokeStyle = st.color; bctx.lineWidth = st.w * 2; bctx.lineCap = 'round'; bctx.lineJoin = 'round';
    bctx.beginPath(); bctx.moveTo(st.pts[0][0], st.pts[0][1]);
    st.pts.forEach(q => bctx.lineTo(q[0], q[1]));
    if (st.pts.length === 1) bctx.lineTo(st.pts[0][0] + 0.1, st.pts[0][1]);
    bctx.stroke();
  }
  function drawBoard() {
    if (!bctx || !board.parentNode) return;
    const r = Net.room(), g = r && r.game, di = g && r.mode === 'draw' ? Game.drawInfo(g) : null;
    bctx.fillStyle = '#fff'; bctx.fillRect(0, 0, 1000, 1000);
    const strokes = di ? di.strokes : [];
    strokes.forEach(line);
    // 보냈지만 아직 돌아오지 않은 내 선
    const mineNow = di ? strokes.filter(x => x.by === Net.myId && x.turn === di.turn).length : 0;
    pending = pending.filter(p => di && p.turn === di.turn && p.base >= mineNow);
    pending.forEach(line);
    if (live) line(live);
  }
  const ptOf = e => { const b = board.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 1000), Math.round((e.clientY - b.top) / b.height * 1000)]; };
  board.addEventListener('pointerdown', e => {
    const t = myTurnToDraw(); if (!t) return;
    e.preventDefault(); try { board.setPointerCapture(e.pointerId); } catch (x) {}
    const me = t.r.players[Net.myId] || {};
    live = { pts: [ptOf(e)], w: drawW, color: me.color || '#0a1633', turn: t.di.turn };
    drawBoard();
  });
  board.addEventListener('pointermove', e => {
    if (!live) return;
    const p = ptOf(e), q = live.pts[live.pts.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 6 || live.pts.length >= 200) return;
    live.pts.push(p); drawBoard();
  });
  const endLine = () => {
    if (!live) return;
    const t = myTurnToDraw(), st = live; live = null;
    if (!t) { drawBoard(); return; }
    const mineNow = t.di.strokes.filter(x => x.by === Net.myId && x.turn === t.di.turn).length;
    pending.push(Object.assign(st, { base: mineNow + pending.length }));
    Net.act('stroke', { pts: st.pts, w: st.w });
    drawBoard();
  };
  board.addEventListener('pointerup', endLine);
  board.addEventListener('pointercancel', endLine);

  /* ---------- 내 그림판 (낙서 완성·안 보고 그리기·그림 전달, 룡 요청 12-24) ----------
     각자 자기 그림판에 그리고 "다 그렸어"(또는 시간 끝)에 한 번에 보내요. 펜·마커·지우개, 색, 굵기, 타블렛 필압 */
  const sk = document.createElement('canvas'); sk.className = 'sketch-board'; sk.width = 1000; sk.height = 1000;
  const skx = sk.getContext && sk.getContext('2d');
  const SK = { key: '', strokes: [], live: null, sent: false, tool: 'pen', color: '#0a1633', w: 8 };
  // 선 하나 그리기 (필압이 있으면 마디마다 굵기가 달라요)
  function paint(ctx, st, k) {
    if (!ctx || !st.pts || !st.pts.length) return;
    k = k || 1;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = st.t === 'eraser' ? '#ffffff' : st.c || '#0a1633';
    ctx.globalAlpha = st.t === 'marker' ? 0.45 : 1;
    const base = (st.t === 'marker' ? st.w * 3 : st.t === 'eraser' ? st.w * 3 : st.w * 2) * k;
    const pts = st.pts;
    if (pts.some(q => q[2]) && st.t === 'pen') {
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; ctx.lineWidth = base * (0.25 + ((a[2] || 5) + (b[2] || 5)) / 2 / 9 * 1.1); ctx.beginPath(); ctx.moveTo(a[0] * k, a[1] * k); ctx.lineTo(b[0] * k, b[1] * k); ctx.stroke(); }
      if (pts.length === 1) { ctx.lineWidth = base; ctx.beginPath(); ctx.moveTo(pts[0][0] * k, pts[0][1] * k); ctx.lineTo(pts[0][0] * k + 0.1, pts[0][1] * k); ctx.stroke(); }
    } else {
      ctx.lineWidth = base; ctx.beginPath(); ctx.moveTo(pts[0][0] * k, pts[0][1] * k);
      pts.forEach(q => ctx.lineTo(q[0] * k, q[1] * k)); if (pts.length === 1) ctx.lineTo(pts[0][0] * k + 0.1, pts[0][1] * k);
      ctx.stroke();
    }
    ctx.restore();
  }
  // 그림을 작은 이미지로 (갤러리·결과용, 같은 그림은 한 번만 만들어요)
  const picCache = new Map();
  function picImg(pic, base, size) {
    size = size || 360;
    const key = size + ':' + JSON.stringify(base || []).length + ':' + JSON.stringify(pic || []);
    if (picCache.has(key)) return picCache.get(key);
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); if (!x) return '';
    x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
    (base || []).forEach(st => paint(x, Object.assign({}, st, { t: 'pen' }), size / 1000));
    (pic || []).forEach(st => paint(x, st, size / 1000));
    const url = c.toDataURL('image/png');
    if (picCache.size > 120) picCache.clear();
    picCache.set(key, url); return url;
  }
  const picTag = (pic, base, cls) => `<img class="pic ${cls || ''}" src="${picImg(pic, base, cls === 'big' ? 600 : 360)}" alt="그림">`;
  // 지금 내 그림판이 열려야 하는지
  function sketchNow(r) {
    const g = r && r.game; if (!g || !isPlaying(r) || !r.players[Net.myId]) return null;
    if (r.mode === 'doodle' && g.phase === 'draw') return { key: 'd' + g.startedAt + ':' + g.round, base: g.d.squig || [], blind: false };
    if (r.mode === 'blind' && g.phase === 'draw') return { key: 'b' + g.startedAt + ':' + g.round, base: [], blind: true };
    const t = r.mode === 'relay' && g.phase === 'relay' && (g.d.task || {})[Net.myId];
    if (t && t.kind === 'draw') return { key: 'r' + g.startedAt + ':' + g.d.step, base: [], blind: false };
    return null;
  }
  function mountSketch() {
    const slot = document.getElementById('sketchSlot'), r = Net.room(), sn = sketchNow(r);
    if (!slot || !sn) return;
    if (SK.key !== sn.key) { SK.key = sn.key; SK.strokes = []; SK.live = null; SK.sent = false; }
    SK.base = sn.base; SK.blind = sn.blind;
    if (sk.parentNode !== slot) slot.appendChild(sk);
    drawSketch();
  }
  function drawSketch() {
    if (!skx) return;
    skx.fillStyle = '#fff'; skx.fillRect(0, 0, 1000, 1000);
    (SK.base || []).forEach(st => paint(skx, Object.assign({}, st, { t: 'pen' })));
    if (SK.blind && !SK.sent) {
      skx.fillStyle = '#9aa8c4'; skx.font = '700 46px sans-serif'; skx.textAlign = 'center';
      skx.fillText('안 보고 그리는 중!', 500, 470); skx.font = '600 32px sans-serif'; skx.fillText(`선 ${SK.strokes.length + (SK.live ? 1 : 0)}개 그림`, 500, 530);
      return;
    }
    SK.strokes.forEach(st => paint(skx, st)); if (SK.live) paint(skx, SK.live);
  }
  const skPt = e => { const b = sk.getBoundingClientRect(); const a = [Math.round((e.clientX - b.left) / b.width * 1000), Math.round((e.clientY - b.top) / b.height * 1000)]; if (e.pointerType === 'pen' && e.pressure > 0) a.push(Math.max(1, Math.min(9, Math.round(e.pressure * 9)))); return a; };
  sk.addEventListener('pointerdown', e => {
    if (SK.sent || !sketchNow(Net.room()) || SK.strokes.length >= 80) return;
    e.preventDefault(); try { sk.setPointerCapture(e.pointerId); } catch (x) {}
    SK.live = { t: SK.tool, c: SK.color, w: SK.w, pts: [skPt(e)] }; drawSketch();
  });
  sk.addEventListener('pointermove', e => {
    if (!SK.live) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    evs.forEach(ev => {
      const p = skPt(ev), q = SK.live.pts[SK.live.pts.length - 1];
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 5) return;
      SK.live.pts.push(p);
      if (SK.live.pts.length >= 150) { SK.strokes.push(SK.live); SK.live = { t: SK.tool, c: SK.color, w: SK.w, pts: [p] }; }   // 긴 선은 이어서 나눠요
    });
    drawSketch();
  });
  const skEnd = () => { if (!SK.live) return; if (SK.strokes.length < 80) SK.strokes.push(SK.live); SK.live = null; drawSketch(); };
  sk.addEventListener('pointerup', skEnd); sk.addEventListener('pointercancel', skEnd);
  sk.addEventListener('touchmove', e => { if (SK.live) e.preventDefault(); }, { passive: false });
  function sendSketch() {
    if (SK.sent) return; skEnd();
    SK.sent = true; Net.act('pic', SK.strokes); drawSketch();
    skRerender();
  }
  function skRerender() { const r = Net.room(); if (!r) return; sideHtml = ''; renderSide(r); mountSketch(); }
  // 그림판 도구 줄
  function sketchTools() {
    const tl = [['pen', '펜'], ['marker', '마커'], ['eraser', '지우개']];
    return `<div class="sk-tools">
      <div class="sk-row">${tl.map(([k, n]) => `<button type="button" class="sk-b ${SK.tool === k ? 'on' : ''}" data-sktool="${k}">${n}</button>`).join('')}
        <span class="sk-gap"></span><button type="button" class="sk-b" data-skundo="1">되돌리기</button><button type="button" class="sk-b" data-skclear="1">다 지우기</button></div>
      <div class="sk-row">${Game.PEN_COLORS.map(c => `<button type="button" class="sk-c ${SK.color === c ? 'on' : ''}" data-skcolor="${c}" style="background:${c}" aria-label="펜 색"></button>`).join('')}</div>
      <div class="sk-row sk-size"><span class="sk-lbl">굵기</span><input type="range" id="skSize" min="1" max="40" step="1" value="${SK.w}" aria-label="펜 굵기">
        <b id="skSizeVal">${SK.w * 2}px</b><span class="sk-dot" id="skDot" style="width:${Math.min(40, SK.w * 2)}px;height:${Math.min(40, SK.w * 2)}px;background:${SK.tool === 'eraser' ? '#fff' : SK.color}"></span>
        <span class="sk-gap"></span><span class="muted small">타블렛 펜은 필압이 돼요</span></div>
    </div>`;
  }

  /* 오른쪽 칸: 대기실 / 내 비밀 카드 / 결과 */
  function renderSide(r) {
    const iWait = !!(r.waits || {})[Net.myId];
    const html = r.status === 'play' && r.game ? (r.game.phase === 'done' ? sideResult(r, r.game) : iWait ? sideWaitSeat(r, r.game) : sideGame(r, r.game)) : sideWait(r);
    if (html === sideHtml) return;
    const ae = document.activeElement, kid = ae && (ae.id === 'teleInput' || ae.id === 'asInput' || ae.id === 'dsInput' || ae.id === 'tyInput' || ae.id === 'tbInput' || ae.id === 'novelInput' || ae.id === 'textInput' || ae.id === 'guessInput' || ae.id === 'bidInput' || ae.id === 'banInput' || ae.id === 'novelKeyInput' || ae.id === 'nguessInput' || ae.id === 'secsInput' || ae.id === 'bpSecsInput' || ae.id === 'bpInput' || ae.id === 'twWord' || ae.id === 'twgInput' || ae.id === 'cwText' || ae.id === 'cwPrice') ? ae.id : '', keep = kid ? ae.value : null;
    if (sideHtml && isMob() && tab !== 'side') $('dotSide').hidden = false;
    const kept = [...$('sidePanel').querySelectorAll('[data-keep]')].map(x => [x.id, x.value]);   // 여러 칸 쓰는 카드(최애 영업)는 쓰던 글을 지켜요
    sideHtml = html; $('sidePanel').innerHTML = html;
    kept.forEach(([id, v]) => { const el = $(id); if (el && el.hasAttribute('data-keep') && v) el.value = v; });
    if (keep !== null && $(kid)) { $(kid).value = keep; $(kid).focus(); if ($(kid).tagName === 'TEXTAREA') growTa($(kid)); if (kid === 'novelInput') $(kid).dispatchEvent(new Event('input', { bubbles: true })); }
  }

  // 룡 요청(1-1): 게임 중에 들어온 사람은 대기석. 판이 끝나면 자동으로 참가자가 돼요
  function sideWaitSeat(r, g) {
    const n = Object.keys(r.waits || {}).length;
    return `<h3>대기석</h3><div class="secret wait-seat"><span class="lbl">지금 게임: ${esc(modeName(r.mode))}</span><b class="q">이번 판이 끝나면 같이 해요</b>
      <p class="small">기다리는 동안 채팅으로 수다를 떨고 게임을 구경해요. 답, 투표, 비밀 카드는 다음 판부터 있어요</p></div>
      <p class="muted small">진행: ${esc(PHASE[g.phase] || '진행 중')}${g.rounds > 1 ? ` · 라운드 ${g.round}/${g.rounds}` : ''} · 대기석 ${n}명</p>`;
  }
  let modeTab = 'word', modeTabFor = '';
  function sideWait(r) {
    const myId = Net.myId, isHost = r.host === myId;
    const players = Object.values(r.players);
    const others = players.filter(p => p.id !== r.host), allReady = others.every(p => p.ready), me = r.players[myId];
    const mode = Game.MODES.find(m => m.id === r.mode);
    const enough = players.length >= mode.min;
    const note = !enough ? `${mode.min}명부터 시작할 수 있어요` : !allReady ? '모두 준비하면 방장이 시작할 수 있어요'
      : isHost ? '다 모였어요! 시작해 볼까요?' : '방장이 시작하길 기다리는 중';
    const anon = r.voteAnon !== false;
    const last = r.lastGame && r.lastGame.result && r.lastGame.result.rows[0];
    // 게임 선택: 가이드와 같은 키워드 탭으로 나눠요. 처음엔 지금 고른 모드의 탭이 열려요
    if (r.mode !== modeTabFor) { modeTabFor = r.mode; modeTab = (GUIDE_MODE[r.mode] || ['mind'])[0]; }
    const tabs = GUIDE_TABS.filter(([id]) => id !== 'basic');
    const talkOnly = r.mode === 'chat';
    return `<div class="start-top">${talkOnly ? `<div class="chat-only"><b>수다방이에요</b><span>게임 없이 편하게 이야기해요. 게임을 하고 싶으면 방장이 아래에서 다른 게임을 고르면 돼요</span></div>` : `      <div class="start-row">
        ${isHost ? `<button class="btn big" data-act="start" type="button" ${enough && allReady ? '' : 'disabled'}>게임 시작</button>`
          : `<button class="btn big ready ${me && me.ready ? 'on' : ''}" data-act="ready" type="button">${me && me.ready ? '준비 완료!' : '준비'}</button>`}
      </div>
      <p class="muted center-note">${note}</p>`}
      </div>
      <h3>게임 선택</h3>
      <div class="mode-tabs" role="tablist">${tabs.map(([id, t]) => {
        const has = Game.MODES.some(m => m.id === r.mode && (GUIDE_MODE[m.id] || [])[0] === id);
        return `<button type="button" data-mtab="${id}" class="${modeTab === id ? 'on' : ''} ${has ? 'has' : ''}">${t} <b>${Game.MODES.filter(m => (GUIDE_MODE[m.id] || [])[0] === id).length}</b></button>`;
      }).join('')}</div>
      <div class="mode-list">${Game.MODES.filter(m => (GUIDE_MODE[m.id] || [])[0] === modeTab).map(m => `<button class="mode-row ${m.id === r.mode ? 'sel' : ''}" data-mode="${m.id}" type="button" ${isHost ? '' : 'disabled'}>
        <b>${m.name}</b><span>${m.desc}</span></button>`).join('')}</div>
      ${isHost ? '' : '<p class="muted small">모드는 방장이 골라요</p>'}
      ${talkOnly ? '' : `<div class="opt-row"><span>팀</span>
        <div class="seg2"><button type="button" data-teams="0" class="${r.teams ? '' : 'on'}" ${isHost ? '' : 'disabled'}>개인전</button><button type="button" data-teams="1" class="${r.teams ? 'on' : ''}" ${isHost ? '' : 'disabled'}>팀전</button>${isHost && r.teams ? '<button type="button" data-act="shuffleTeams">팀 섞기</button>' : ''}</div></div>
      ${Game.TEAM_MODES.includes(r.mode) ? `<p class="muted small"><b>이 게임은 늘 팀전이에요.</b> 레드·블루를 섞으려면 [팀 섞기]를 눌러요</p>` : ''}
      ${r.teams ? `<p class="muted small">레드 vs 블루, 팀원 점수를 합쳐요. 4명부터 팀전이 돼요${{ taboo: '. 설명 금지는 우리 팀만 맞힐 수 있어요', tele: '. 텔레파시는 팀원끼리 같은 답이어야 점수', ban: '. 금칙어는 상대 팀을 걸리게 해야 점수', assoc: '. 연상 퀴즈는 맞힌 사람 팀 모두가 점수를 받아요' }[r.mode] || ''}</p>` : ''}
      `}<div class="opt-row"><span>최대 인원 ${isHost ? '' : '<i>(방장이 정해요)</i>'}</span>
        ${(() => { const mv = isHost && maxDraft != null ? maxDraft : r.max, dirty = isHost && maxDraft != null && maxDraft !== r.max;   // 룡 요청(12-24): 다 고른 뒤 [확정]을 눌러야 바뀌어요
          return `<div class="max-wrap"><div class="seg2 maxrow">${isHost ? `<button type="button" data-max="${mv - 1}" ${mv - 1 < Math.max(2, Object.keys(r.players).length) ? 'disabled' : ''}>−</button>` : ''}<b class="maxv ${dirty ? 'dirty' : ''}">${mv}명</b>${isHost ? `<button type="button" data-max="${mv + 1}" ${mv >= 12 ? 'disabled' : ''}>+</button>` : ''}</div>
          ${dirty ? '<button type="button" class="btn tiny" data-maxok="1">확정</button><button type="button" class="btn tiny ghost" data-maxno="1">취소</button>' : ''}</div>`; })()}</div>
      <div class="opt-row"><span>대기실 배경음 ${isHost ? '' : '<i>(방장이 골라요)</i>'}</span>
        <div class="seg2 four">${SFX.TRACKS.map((n, i) => `<button type="button" data-music="${i}" class="${(r.music != null ? r.music : SFX.wt) === i ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${n}</button>`).join('')}</div></div>
      ${talkOnly || !['novel', 'worst', 'fake', 'liar', 'draw', 'plead', 'debate', 'mafia', 'doodle', 'court'].includes(r.mode) ? '' : `<div class="opt-row"><span>투표 방식</span>
        <div class="seg2"><button type="button" data-anon="1" class="${anon ? 'on' : ''}" ${isHost ? '' : 'disabled'}>익명</button><button type="button" data-anon="0" class="${anon ? '' : 'on'}" ${isHost ? '' : 'disabled'}>공개</button></div></div>`}
      ${r.mode === 'novel' ? `<div class="opt-row"><span>소설 방식</span>
        <div class="seg2 two">${Object.entries(Game.NOVEL_KINDS).map(([k, t]) => `<button type="button" data-nkind="${k}" class="${(r.novelKind || 'free') === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${t}</button>`).join('')}</div></div>
        ${r.novelKind === 'key' ? (isHost ? `<form class="set-row" id="novelKeyForm" autocomplete="off"><input id="novelKeyInput" maxlength="15" placeholder="키워드 (비우면 랜덤)" value="${esc(r.novelKey || '')}" aria-label="소설 키워드"><button class="btn tiny" type="submit">정하기</button></form>` : '')
          + `<p class="muted small">키워드: ${r.novelKey ? '<b>' + esc(r.novelKey) + '</b>' : '시작할 때 랜덤'}</p>` : ''}
        ${{ word: '<p class="muted small">차례마다 단어가 하나씩 나와요. 그 단어를 넣어야 제출돼요</p>', friend: '<p class="muted small">첫 문장 주인공이 우리 중 한 명! 차례마다 받은 친구 닉네임을 넣어야 제출돼요</p>' }[r.novelKind] || ''}` : ''}
      ${r.mode === 'ban' ? `<div class="opt-row"><span>금칙어</span>
        <div class="seg2"><button type="button" data-banpick="0" class="${r.banPick ? '' : 'on'}" ${isHost ? '' : 'disabled'}>랜덤</button><button type="button" data-banpick="1" class="${r.banPick ? 'on' : ''}" ${isHost ? '' : 'disabled'}>우리가 정하기</button></div></div>
        ${r.banPick ? `<p class="muted small">시작하면 각자 다른 한 사람의 금칙어를 직접 써 줘요. 내 건 누가 정했는지 몰라요</p>
          <div class="opt-row"><span>금칙어 정하는 시간</span><div class="seg2">${[20, 30, 45, 60, 90].map(n => `<button type="button" data-bpsecs="${n}" class="${(r.banPickSecs || 45) === n ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${n}초</button>`).join('')}</div>
          ${isHost ? '<form class="set-row secs-form" id="bpSecsForm" autocomplete="off"><input id="bpSecsInput" type="number" min="10" max="300" step="5" placeholder="직접 입력 (10~300초)" aria-label="금칙어 정하는 시간 직접 입력"><button class="btn tiny" type="submit">적용</button></form>' : ''}</div>` : ''}` : ''}
      ${(() => { const ro = Game.ROUND_OPTS[r.mode]; if (!ro) return ''; const v = (r.rounds || {})[r.mode] || 0, lb = ro.unit === '판' ? '판 수' : ro.unit === '바퀴' ? '바퀴 수' : '라운드 수';
        return `<div class="opt-row"><span>몇 ${ro.unit}</span><div class="seg2"><button type="button" data-rounds="0" class="${ro.opts.includes(v) ? '' : 'on'}" ${isHost ? '' : 'disabled'}>기본</button>${ro.opts.map(n => `<button type="button" data-rounds="${n}" class="${v === n ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${n}</button>`).join('')}</div></div>
          <p class="muted small">기본: ${ro.def}${ro.unit}${ro.unit === '판' ? ' · 여러 판이면 한 판이 끝나고 12초 뒤 새로 시작해요. 점수는 이어서 합쳐요' : ro.unit === '바퀴' ? ' · 한 바퀴 = 모두 한 번씩' : ''}</p>`; })()}
      ${r.mode === 'mafia' ? `<div class="opt-row"><span>특수 역할 ${isHost ? '<i>(눌러서 켜고 끄기)</i>' : '<i>(방장이 정해요)</i>'}</span>
        <div class="seg2 mroles">${['암살자', '스파이', '사기꾼', '군인', '방귀쟁이', '기자', '정치인', '영매', '탐정', '겁쟁이', '연인'].map(x => { const on = !Array.isArray(r.mafRoles) || r.mafRoles.includes(x); return `<button type="button" data-mrole="${x}" class="${on ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${x}</button>`; }).join('')}</div>
        <p class="muted small">인원이 많을수록 켜 둔 역할이 하나씩 더 들어가요. 마피아가 2명이 되는 7명부터 둘 중 한 명이 암살자예요. 스파이·사기꾼은 10명부터(둘 다 켜면 랜덤), 연인은 7명부터예요</p>
        <div class="opt-row"><span>랜덤 밤 이벤트</span><div class="seg2"><button type="button" data-mafopt="ev" data-v="1" class="${r.mafEv === false ? '' : 'on'}" ${isHost ? '' : 'disabled'}>켜기</button><button type="button" data-mafopt="ev" data-v="0" class="${r.mafEv === false ? 'on' : ''}" ${isHost ? '' : 'disabled'}>끄기</button></div></div>
        <div class="opt-row"><span>마피아 암호 단어</span><div class="seg2"><button type="button" data-mafopt="code" data-v="1" class="${r.mafCode === false ? '' : 'on'}" ${isHost ? '' : 'disabled'}>켜기</button><button type="button" data-mafopt="code" data-v="0" class="${r.mafCode === false ? 'on' : ''}" ${isHost ? '' : 'disabled'}>끄기</button></div></div>
        <button type="button" class="btn tiny ghost" data-mafguide="1">역할 설명 보기</button></div>` : ''}
      ${r.mode === 'bingo' ? (() => { const n = [3, 4, 5, 6].includes(r.bingoN) ? r.bingoN : 5, auto = { 3: 1, 4: 2, 5: 3, 6: 4 }[n], GEN = Game.n5Info({ mode: 'bingo', d: {} }).BINGO_GEN; return `<div class="opt-row"><span>빙고판 크기</span>
        <div class="seg2">${[3, 4, 5, 6].map(k => `<button type="button" data-whoopt="bsize" data-v="${k}" class="${n === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${k}×${k}</button>`).join('')}</div></div>
        <div class="opt-row"><span>이기는 줄 수</span><div class="seg2">${[0, 1, 2, 3, 4, 5, 6].filter(k => k <= n + 1).map(k => `<button type="button" data-whoopt="blines" data-v="${k}" class="${(r.bingoLines || 0) === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${k ? k + '줄' : `자동 (${auto}줄)`}</button>`).join('')}</div></div>
        <div class="opt-row"><span>장르</span><div class="seg2 sgen"><button type="button" data-whoopt="bgen" data-v="random" class="${r.bingoGen ? '' : 'on'}" ${isHost ? '' : 'disabled'}>랜덤</button>${Object.entries(GEN).map(([k, v]) => `<button type="button" data-whoopt="bgen" data-v="${k}" class="${r.bingoGen === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${v[0]}</button>`).join('')}</div></div>
        <div class="opt-row"><span>뿡 칸</span><div class="seg2"><button type="button" data-whoopt="bfree" data-v="1" class="${r.bingoFree === false ? '' : 'on'}" ${isHost ? '' : 'disabled'}>켜기</button><button type="button" data-whoopt="bfree" data-v="0" class="${r.bingoFree === false ? 'on' : ''}" ${isHost ? '' : 'disabled'}>끄기</button></div></div>
        <p class="muted small">장르마다 주제가 5개씩 있어요. 판이 클수록 채우는 시간이 길어요 (3×3 40초 · 4×4 1분 · 5×5 1분 30초 · 6×6 2분)${r.bingoFree === false ? '' : ' · 뿡 칸: 가운데 한 칸이 처음부터 지워져 있어요 (4×4·6×6은 가운데 4칸 중 1칸)'}</p>`; })() : ''}
      ${r.mode === 'truth' ? `<div class="opt-row"><span>이야기 주제</span><div class="seg2"><button type="button" data-whoopt="ttopic" data-v="1" class="${r.truthTopic === false ? '' : 'on'}" ${isHost ? '' : 'disabled'}>켜기</button><button type="button" data-whoopt="ttopic" data-v="0" class="${r.truthTopic === false ? 'on' : ''}" ${isHost ? '' : 'disabled'}>끄기 (자유)</button></div></div>
        <p class="muted small">${r.truthTopic === false ? '아무 이야기나 자유롭게 써요' : '시작하면 "어린 시절", "흑역사" 같은 주제가 하나 나와요 (30개). 3줄 모두 그 주제로 써요'}</p>` : ''}
      ${r.mode === 'assoc' ? (() => { const C = Game.n5Info({ mode: 'assoc', d: {} }).ASSOC_CATS; return `<div class="opt-row"><span>분야</span><div class="seg2 sgen"><button type="button" data-whoopt="acat" data-v="all" class="${r.assocCat ? '' : 'on'}" ${isHost ? '' : 'disabled'}>전부</button>${Object.entries(C).map(([k, v]) => `<button type="button" data-whoopt="acat" data-v="${k}" class="${r.assocCat === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${v}</button>`).join('')}</div></div>
        <p class="muted small">문제 200개 · 첫 힌트 옆에 분야가 보여요. 팀전으로 하면 맞힌 사람 팀 모두가 점수를 받아요</p>`; })() : ''}
      ${r.mode === 'skit' ? `<div class="opt-row"><span>역할</span>
        <div class="seg2"><button type="button" data-whoopt="skit" data-v="0" class="${r.skitOwn ? '' : 'on'}" ${isHost ? '' : 'disabled'}>상황 역할 받기</button><button type="button" data-whoopt="skit" data-v="1" class="${r.skitOwn ? 'on' : ''}" ${isHost ? '' : 'disabled'}>내 캐릭터로</button></div></div>
        <p class="muted small">${r.skitOwn ? '역할 없이 각자 자기 캐릭터(자캐)로 상황에 들어가요' : '상황에 맞는 역할이 랜덤으로 정해져요 (예: 졸린 알바생, 라면 사러 온 손님)'}</p>
        <div class="opt-row"><span>장르</span>
        <div class="seg2 sgen">${Object.entries(Game.SKIT_GENRE).map(([k, nm]) => `<button type="button" data-whoopt="sgen" data-v="${k}" class="${(r.skitGenre || 'all') === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${nm} <i>${k === 'all' ? Game.SKIT_SIT.length : Game.SKIT_SIT.filter(x => x.g === k).length}</i></button>`).join('')}</div></div>
        ${r.skitGenre === 'dream' ? '<p class="muted small">드림페어: 한 명은 드림주(내 자캐), 한 명은 드림캐(원작 캐릭터)를 맡아요. 상황 역할은 참고용이고, 3명 이상이면 남는 사람은 조연이에요</p>' : ''}` : ''}
      ${r.mode === 'who' ? `<div class="opt-row"><span>질문 방식</span>
        <div class="seg2"><button type="button" data-whofree="0" class="${r.whoFree ? '' : 'on'}" ${isHost ? '' : 'disabled'}>차례대로</button><button type="button" data-whofree="1" class="${r.whoFree ? 'on' : ''}" ${isHost ? '' : 'disabled'}>자유</button></div></div>
        <p class="muted small">${r.whoFree ? '순서 없이 아무나 질문해요' : '30초씩 한 사람이 정해진 사람에게 질문하고, 다음 사람으로 넘어가요'}</p>
        <div class="opt-row"><span>정체 정하기</span>
        <div class="seg2"><button type="button" data-whoopt="pick" data-v="0" class="${r.whoPick ? '' : 'on'}" ${isHost ? '' : 'disabled'}>랜덤</button><button type="button" data-whoopt="pick" data-v="1" class="${r.whoPick ? 'on' : ''}" ${isHost ? '' : 'disabled'}>서로 정해 주기</button></div></div>
        <p class="muted small">${r.whoPick ? `시작하면 ${(Game.whoInfo({ mode: 'who', d: {} }) || {}).PICK_SECS || 40}초 동안 각자 다음 사람의 정체를 써요. 내 건 못 봐요` : '게임이 단어를 골라 줘요. 한 방에서 나온 단어는 다시 안 나와요'}</p>
        ${r.whoPick ? '' : `<div class="opt-row"><span>단어 난이도</span>
        <div class="seg2">${Object.entries(Game.WHO_LV).map(([k, nm]) => `<button type="button" data-whoopt="lv" data-v="${k}" class="${(r.whoLv || 'normal') === k ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${nm}</button>`).join('')}</div></div>`}
        <div class="opt-row"><span>초성 힌트</span>
        <div class="seg2"><button type="button" data-whoopt="hint" data-v="1" class="${r.whoHint === false ? '' : 'on'}" ${isHost ? '' : 'disabled'}>켜기</button><button type="button" data-whoopt="hint" data-v="0" class="${r.whoHint === false ? 'on' : ''}" ${isHost ? '' : 'disabled'}>끄기</button></div></div>
        <p class="muted small">${r.whoHint === false ? '초성 없이 질문과 블러핑만으로 맞혀요' : '내 정체의 초성이 힌트로 보여요'}</p>` : ''}
      ${Game.TIME_OPTS[r.mode] ? `<div class="opt-row"><span>${Game.TIME_OPTS[r.mode].label}</span><div class="seg2">${Game.TIME_OPTS[r.mode].opts.map(n => `<button type="button" data-secs="${n}" class="${Game.secsFor(r) === n ? 'on' : ''}" ${isHost ? '' : 'disabled'}>${n}초</button>`).join('')}</div></div>
        ${isHost ? `<form class="set-row secs-form" id="secsForm" autocomplete="off"><input id="secsInput" type="number" min="5" max="600" step="5" placeholder="직접 입력 (5~600초)" aria-label="시간 직접 입력"><button class="btn tiny" type="submit">적용</button></form>` : ''}
        ${Game.TIME_OPTS[r.mode].opts.includes(Game.secsFor(r)) ? '' : `<p class="muted small">지금: 직접 정한 ${Game.secsFor(r)}초</p>`}` : ''}
      ${last ? `<p class="muted small center-note">지난 판 MVP: ${esc(last.nick)} 님</p>` : ''}`;
  }

  function voteBlock(r, g) {
    if (g.phase !== 'vote' || !g.vote) return '';
    const myId = Net.myId, mine = g.votes[myId], can = g.vote.voters.includes(myId);
    return `<div class="vote-box"><b>${esc(g.vote.title)}</b>
      <p class="muted small">${r.voteAnon !== false ? '익명 투표' : '공개 투표'} · ${Object.keys(g.votes).length}/${g.vote.voters.length}명 투표</p>
      ${can ? `<div class="vote-opts">${g.vote.opts.filter(o => o.id !== myId && o.by !== myId && !o.mine).map(o =>
        `<button class="btn tiny ${mine === o.id ? 'on' : 'ghost'}" data-vote="${esc(o.id)}" type="button">${esc(o.label)}</button>`).join('')}</div>`
        : '<p class="muted small">이번 투표는 구경만 해요</p>'}</div>`;
  }

  // 새 모드 5개 (룡 요청 12-29)
  let DOPTO = '', TLIE = -1, TLIE_G = 0, RPC = {}, RPS = {}, RP_G = 0;
  // 단어 빙고 판: 지운 칸 + 완성한 줄에 선 (룡 요청 12-30)
  function bingoBoard(b, n, opt) {
    opt = opt || {};
    const lines = Game.bingoLineList(b, n), P = v => v.toFixed(2), sv = lines.map(([k, i]) => {
      const a = 0.25, z = n - 0.25, m = i + 0.5;
      const [x1, y1, x2, y2] = k === 'r' ? [a, m, z, m] : k === 'c' ? [m, a, m, z] : i === 0 ? [a, a, z, z] : [z, a, a, z];
      return `<line x1="${P(x1)}" y1="${P(y1)}" x2="${P(x2)}" y2="${P(y2)}"/>`; }).join('');
    return `<div class="bingo-wrap"><div class="bingo-grid n${n}" style="grid-template-columns:repeat(${n},1fr)">${b.map((c, i) => `<button type="button" class="bcell ${c.hit ? 'hit' : ''} ${c.free ? 'free' : ''} ${(opt.flash || []).includes(i) ? 'flash' : ''}" ${opt.call && c.w && !c.hit ? `data-bcall="${esc(c.w)}"` : 'disabled'}>${esc(c.w || '빈칸')}</button>`).join('')}</div>
      ${sv ? `<svg class="bingo-lines" viewBox="0 0 ${n} ${n}" preserveAspectRatio="none" aria-hidden="true">${sv}</svg>` : ''}</div>`;
  }
  // 반짝: 남이 부른 단어가 내 판에도 있으면 그 칸이 1초 반짝이고 "뿅", 줄이 생기면 띵, 빙고가 나면 가운데에 "빙고!" + 뿡
  let bfx = { g: 0, hit: null, lines: 0, win: false, flash: [], until: 0 };
  function bingoFx(r) {
    const g = r && r.game; if (!g || r.mode !== 'bingo' || !g.d) return;
    if (bfx.g !== g.startedAt) bfx = { g: g.startedAt, hit: null, lines: 0, win: false, flash: [], until: 0 };
    const b = (g.sec[Net.myId] || {}).board;
    if (b && g.phase !== 'fill') {
      const now = b.map((c, i) => c.hit && !c.free ? i : -1).filter(i => i >= 0);
      if (bfx.hit) { const nw = now.filter(i => !bfx.hit.includes(i)); if (nw.length) { bfx.flash = nw; bfx.until = Date.now() + 1100; SFX.fx('pop'); setTimeout(() => { if (Date.now() >= bfx.until) { bfx.flash = []; sideHtml = ''; const rr = Net.room(); if (rr) renderSide(rr); } }, 1150); } }
      const ln = Game.bingoLineList(b, g.d.n).length; if (bfx.hit && ln > bfx.lines) SFX.fx('ding');
      bfx.hit = now; bfx.lines = ln;
    }
    if (g.phase === 'call') bfx.live = true;
    if (g.d.win && g.d.win.length && !bfx.win && bfx.live) {
      bfx.win = true; SFX.fart();
      const el = document.createElement('div'); el.className = 'bingo-pop'; el.innerHTML = `<b>빙고!</b><span>${esc(g.d.win.join(', '))}</span>`;
      document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
    }
  }
  function n5Card(r, g, my, s) {
    const d = g.d, others = Object.keys(r.players).filter(id => id !== my), N = id => esc(nick(r, id));
    if (r.mode === 'dopple') {
      const topic = (d.topics || [])[g.round - 1] || '', two = (d.dops || []).length > 1 || Object.keys(r.players).length >= 7;
      let h = `<div class="secret"><span class="lbl">${g.round}/${g.rounds}판 수다 주제</span><b class="q">${esc(topic)}</b></div>`;
      if (g.phase === 'talk') {
        const dnTxt = s.dn ? '<p class="muted small">이번 판 "내 말 아님"은 썼어요</p>' : '';
        if (s.dop) {
          if (!others.includes(DOPTO)) DOPTO = '';
          // 룡 요청(12-30): 말투 엿보기 · 고른 사람이 최근에 한 말 3개
          const fk = s.fk || [], peek = DOPTO ? (r.chat || []).filter(m => m.from === DOPTO && !m.sys && !m.only && !fk.includes(m.id) && !/^\[\[[ei]:/.test(String(m.text))).slice(-3) : [];
          h += `<div class="secret bad"><span class="lbl">나는 도플갱어!${two ? ' (이번 판은 2명, 누군지는 몰라요)' : ''}</span><b class="q">다른 사람 이름으로 ${s.left}번 더 말할 수 있어요</b>
            <p class="small">이름을 고르고 아래 칸에 쓰면, 그 사람이 말한 것처럼 채팅에 떠요. 남의 진짜 말에 "내 말 아님"을 붙여서 헷갈리게 할 수도 있어요 (한 번)</p></div>
            <div class="maf-pick">${others.map(id => `<button type="button" class="btn ${DOPTO === id ? '' : 'ghost'}" data-dto="${esc(id)}">${N(id)}</button>`).join('')}</div>
            ${DOPTO ? `<div class="dop-peek"><span class="lbl">${N(DOPTO)} 님 말투 엿보기</span>${peek.length ? `<ul>${peek.map(m => `<li>${esc(String(m.text).slice(0, 60))}</li>`).join('')}</ul>` : '<p class="muted small">아직 한 말이 없어요</p>'}</div>` : ''}
            <form class="tele-form" id="dsForm" autocomplete="off"><input id="dsInput" maxlength="100" placeholder="${DOPTO ? N(DOPTO) + ' 님인 척 할 말' : '먼저 이름을 골라요'}" ${s.left > 0 ? '' : 'disabled'} aria-label="가짜 말"><button class="btn" type="submit" ${s.left > 0 && DOPTO ? '' : 'disabled'}>몰래 보내기</button></form>${dnTxt}`;
        } else h += `<p class="small">채팅으로 수다를 떨어요. 이 중 누군가${two ? ' 2명' : ''}는 <b>남의 이름으로</b> 말하고 있어요</p>
          <p class="small">내 이름으로 내가 안 한 말이 뜨면, 그 말 아래 <b>[내 말 아님]</b>을 눌러요. 진짜 가짜면 바로 들켜요 (판마다 한 번)</p>${dnTxt}
          <p class="muted small">끝나면 가짜 말 ${two ? 5 : 3}개까지, 도플갱어${two ? ' 2명' : ' 한 명'}을 골라요</p>`;
        return h;
      }
      if (g.phase === 'dvote') {
        if (s.dop) return h + '<p class="small">나는 도플갱어라 고르지 않아요. 아무도 못 찾은 가짜 말 하나에 +20, 안 들키면 +30</p>';
        const mk = (d.marks || {})[my] || [], dv = [].concat((d.dv || {})[my] || []), nd = (d.dops || []).length || 1;
        return h + `<span class="lbl">가짜 말 고르기 (${mk.length}/${Game.n5Info(g).DOP_MARKS}) · 맞히면 +30, 틀리면 -10</span>
          <ul class="dop-cands">${(d.cands || []).map(c => `<li><button type="button" class="btn ${mk.includes(c.id) ? '' : 'ghost'}" data-dmark="${esc(c.id)}"><b>${esc(c.nick)}</b> ${esc(c.text)}${c.dn === 'deny' ? ' <i class="dn-tag">누군가 부정함</i>' : ''}</button></li>`).join('') || '<li class="muted small">이번 판에 나온 말이 없어요</li>'}</ul>
          <span class="lbl">도플갱어${nd > 1 ? ' 2명' : ''}은 누구? (${nd > 1 ? '한 명 맞힐 때마다 ' : ''}+20)</span><div class="maf-pick">${others.map(id => `<button type="button" class="btn ${dv.includes(id) ? '' : 'ghost'}" data-ddop="${esc(id)}">${N(id)}</button>`).join('')}</div>`;
      }
      return h + '<p class="muted small">결과는 채팅에서 봐요. 곧 다음 판!</p>';
    }
    if (r.mode === 'truth') {
      if (TLIE_G !== g.startedAt) { TLIE_G = g.startedAt; TLIE = -1; }
      const tp = d.topic ? `<span class="truth-topic">주제: ${esc(d.topic)}</span>` : '';
      if (g.phase === 'twrite') {
        const tl = s.tl, done = Object.keys(d.done || {}).filter(id => r.players[id]).length;
        if (tl && TLIE < 0) TLIE = tl.lie;
        return `<div class="secret"><span class="lbl">두 개의 진실</span>${tp}<b class="q">내 이야기 3개를 쓰고, 거짓말 하나를 골라요</b><p class="small">${d.topic ? '3줄 모두 주제에 맞게 써요. ' : ''}진짜 같은 거짓말, 거짓말 같은 진짜일수록 좋아요</p></div>
          <form class="fanq-form" id="twForm" autocomplete="off">${[0, 1, 2].map(i => `<div class="truth-row"><input id="tw${i}" data-keep maxlength="60" placeholder="${i + 1}. ${['예: 번지점프를 해 봤다', '예: 고양이를 두 마리 키운다', '예: 수영을 못 한다'][i]}" value="${esc(tl ? tl.lines[i] : '')}" aria-label="이야기 ${i + 1}">
            <button type="button" class="btn tiny ${TLIE === i ? '' : 'ghost'}" data-tlie="${i}">${TLIE === i ? '거짓말 ✓' : '거짓말'}</button></div>`).join('')}
          <button class="btn" type="submit">${tl ? '고쳐서 다시 내기' : '다 썼어'}</button></form>
          <p class="muted small">${tl ? '냈어요! 시간 안에는 고칠 수 있어요. ' : ''}${done}/${Object.keys(r.players).length}명 다 씀</p>`;
      }
      const c = d.cur; if (!c) return '<p class="muted small">곧 다음 이야기!</p>';
      const mine = (d.ans || {})[my], isMe = c.p === my, ask = g.phase === 'tqa';
      return `<div class="secret ${ask ? 'bad' : ''}"><span class="lbl">${g.round}/${g.rounds} · ${N(c.p)}${isMe ? ' (나)' : ''}의 이야기</span>${tp}<b class="q">${ask ? '캐묻는 시간! 채팅으로 질문해요' : '거짓말은 몇 번?'}</b>${ask ? `<p class="small">${isMe ? '질문에 대답해도 되고, 버텨도 돼요' : '고르기는 잠깐 뒤에 열려요'}</p>` : ''}</div>
        <div class="assn-btns spy-opts">${c.lines.map((l, i) => `<button type="button" class="btn ${c.lie === i ? 'right' : mine === String(i) ? '' : 'ghost'}" data-tg="${i}" ${isMe || g.phase !== 'tguess' ? 'disabled' : ''}>${i + 1}. ${esc(l)}${c.lie === i ? ' (거짓말)' : ''}</button>`).join('')}</div>
        <p class="muted small">${isMe ? '내 이야기예요! 아무도 못 맞히면 +40' : ask ? '맞히면 +20' : g.phase === 'tguess' ? (mine != null ? '골랐어요. 시간 안에는 바꿀 수 있어요' : '맞히면 +20') : '곧 다음 이야기!'}</p>`;
    }
    if (r.mode === 'assoc') {
      const q = (d.list || [])[g.round - 1] || { h: [] }, open = g.phase === 'hint' ? d.open : (q.h || []).length;
      return `<div class="secret"><span class="lbl">연상 퀴즈 ${g.round}/${g.rounds}${q.c ? ` · <b class="cat-tag">${esc(q.c)}</b>` : ''}</span><b class="q">${g.phase === 'hint' ? '정답을 채팅에 써요!' : '정답: ' + esc((q.a || [])[0] || '')}</b>${g.teams ? `<p class="small">팀전: 맞히면 ${esc(Game.TEAM_NAME[g.teams[my]] || '우리')} 팀 모두 점수! 우리 팀 채팅으로 상의해도 돼요</p>` : ''}</div>
        <ol class="assoc-hints">${[0, 1, 2, 3, 4].map(i => `<li class="${i < open ? 'on' : ''}"><span>${i + 1}</span>${i < open ? esc(q.h[i] || '') : '?'}<b>+${[50, 40, 30, 20, 10][i]}</b></li>`).join('')}</ol>
        ${g.phase === 'hint' ? '<form class="tele-form" id="asForm" autocomplete="off"><input id="asInput" maxlength="20" placeholder="정답 (채팅으로 보내져요)" aria-label="정답"><button class="btn" type="submit">보내기</button></form>' : ''}
        <p class="muted small">${g.phase === 'hint' ? '지금 맞히면 +' + [50, 40, 30, 20, 10][Math.max(0, d.open - 1)] : d.win ? N(d.win) + ' 님이 맞혔어요! 곧 다음 문제' : '곧 다음 문제!'}</p>`;
    }
    if (r.mode === 'bingo') {
      const n = d.n, info = `${n}×${n} · ${d.need}줄 · ${esc(d.genName)}`;
      if (g.phase === 'fill') {
        const b = s.board, done = Object.keys(d.done || {}).filter(id => r.players[id]).length, fr = s.free >= 0 ? s.free : -1;
        return `<div class="secret"><span class="lbl">단어 빙고 · ${info}</span><b class="q">주제: ${esc(d.topic)}</b><p class="small">${fr >= 0 ? n * n - 1 : n * n}칸을 채워요. 같은 단어는 한 번만 들어가요${fr >= 0 ? ' · 뿡 칸은 처음부터 지워져 있어요' : ''}</p></div>
          <form id="bfForm" autocomplete="off"><div class="bingo-grid fill n${n}" style="grid-template-columns:repeat(${n},1fr)">${[...Array(n * n)].map((_, i) => i === fr ? '<span class="bcell hit free">뿡</span>' : `<input id="bf${i}" data-keep maxlength="12" value="${esc(b && b[i] ? b[i].w : '')}" aria-label="${i + 1}번 칸">`).join('')}</div>
          <button class="btn" type="submit">${b ? '고쳐서 다시 내기' : '다 채웠어'}</button></form>
          <p class="muted small">${b ? '냈어요! 시간 안에는 고칠 수 있어요. ' : ''}${done}/${Object.keys(r.players).length}명 다 채움 · 시간이 끝나면 빈칸은 빈칸으로 남아요</p>`;
      }
      const b = s.board || [], cur = Game.n5Info(g).cur, myTurn = g.phase === 'call' && cur === my;
      return `<div class="secret ${myTurn ? 'bad' : ''}"><span class="lbl">단어 빙고 · ${info} · ${esc(d.topic)}</span><b class="q">${g.phase === 'done' ? '게임 끝!' : myTurn ? '내 차례! 칸을 누르거나 단어를 써서 불러요' : N(cur) + ' 님이 부르는 중'}</b></div>
        ${bingoBoard(b, n, { call: myTurn, flash: Date.now() < bfx.until ? bfx.flash : [] })}
        ${myTurn ? '<form class="tele-form" id="bcForm" autocomplete="off"><input id="bcInput" data-keep maxlength="12" placeholder="내 판에 없는 단어도 부를 수 있어요" aria-label="부를 단어"><button class="btn" type="submit">부르기</button></form>' : ''}
        <p class="small">줄 수: ${Object.keys(r.players).map(id => `${N(id)} <b>${(d.lines || {})[id] || 0}</b>`).join(' · ')}</p>
        <p class="muted small">부른 단어: ${(d.called || []).slice(-12).map(c => esc(c.w)).join(', ') || '아직 없어요'}</p>`;
    }
    if (r.mode === 'rpaper') {
      const info = Game.n5Info(g), COL = info.RP_COLORS, STK = info.RP_STK;
      const paper = (c, st, inner, cls) => `<div class="rp-paper2 ${cls || ''}" style="background:${esc((COL[c] || COL.yellow)[1])}">${st && STK[st] ? `<i class="rp-stk">${STK[st][1]}</i>` : ''}${inner}</div>`;
      if (g.phase === 'rwrite') {
        if (RP_G !== g.startedAt) { RP_G = g.startedAt; RPC = {}; RPS = {}; }
        const to = s.to || [], sent = s.sent || [];
        return `<div class="secret"><span class="lbl">익명 롤링페이퍼</span><b class="q">${to.map(N).join(', ')} 님에게 칭찬을 써요</b><p class="small">이름은 안 보여요. 편지지 색과 스티커도 골라요</p></div>
          ${to.map((t, i) => { const m = sent.find(x => x.to === t); if (RPC[i] == null) RPC[i] = m ? m.c : 'yellow'; if (RPS[i] == null) RPS[i] = m ? m.st || '' : '';
            return `<div class="rp-box"><span class="lbl">${N(t)} 님에게${m ? ' · 보냄 ✓' : ''}</span>
              <div class="rp-cols">${Object.entries(COL).map(([k, v]) => `<button type="button" class="rp-col ${RPC[i] === k ? 'on' : ''}" style="background:${v[1]}" data-rpc="${i}:${k}" title="${v[0]}" aria-label="편지지 ${v[0]}"></button>`).join('')}</div>
              <div class="rp-stks">${Object.entries(STK).map(([k, v]) => `<button type="button" class="rp-st ${RPS[i] === k ? 'on' : ''}" data-rps="${i}:${k}" title="${v[0]}" aria-label="스티커 ${v[0]}">${v[1]}</button>`).join('')}</div>
              <div class="rp-write" style="background:${esc(COL[RPC[i]][1])}">${RPS[i] && STK[RPS[i]] ? `<i class="rp-stk">${STK[RPS[i]][1]}</i>` : ''}<textarea id="rp${i}" data-keep maxlength="200" rows="3" placeholder="${N(t)} 님에게 하고 싶은 칭찬">${m ? esc(m.text) : ''}</textarea></div>
              <button type="button" class="btn tiny" data-rpsend="${i}">${m ? '고쳐서 다시 보내기' : '보내기'}</button></div>`; }).join('')}`;
      }
      const c = d.cur; if (!c) return '<p class="muted small">곧 다음 롤링페이퍼!</p>';
      const mine = (d.ans || {})[my], isTo = c.to === my, opts = Object.keys(r.players).filter(id => id !== c.to);
      const heart = isTo ? (c.heart ? '<p class="rp-heart on">❤ 하트를 눌렀어요</p>' : '<button type="button" class="btn tiny rp-heart" data-rheart="1">❤ 하트 누르기 (쓴 사람 +10)</button>') : c.heart ? '<p class="rp-heart on">❤ 받은 사람이 하트를 눌렀어요</p>' : '';
      return `<span class="lbl">${g.round}/${g.rounds} · ${esc(c.toNick)} 님에게 온 롤링페이퍼</span>${paper(c.c, c.st, `<b class="q">${esc(c.text)}</b>${c.from ? `<p class="small">- ${esc(c.from)}</p>` : ''}`)}${heart}
        ${g.phase === 'rguess' ? `<span class="lbl">누가 썼을까요? 맞히면 +20</span><div class="maf-pick">${opts.map(id => `<button type="button" class="btn ${mine === id ? '' : 'ghost'}" data-rg="${esc(id)}">${N(id)}${id === my ? ' (나)' : ''}</button>`).join('')}</div>
          <p class="muted small">${isTo ? '나에게 온 거예요! 나도 맞혀 봐요' : '내가 쓴 거면 일부러 다른 사람을 골라도 돼요'}</p>` : '<p class="muted small">곧 다음 롤링페이퍼!</p>'}`;
    }
    return '';
  }
  // 새 모드 6개 (룡 요청 01-03)
  let TWCAT = '';
  function n6Card(r, g, my, s) {
    const d = g.d, info = Game.n6Info(g), N = id => esc(nick(r, id)), cur = info.cur, pl = Object.keys(r.players);
    if (r.mode === 'bomb') {
      const mine = cur === my && g.phase === 'hold', L = d.last;
      let h = `<div class="secret ${mine ? 'bad' : ''}"><span class="lbl">폭탄 돌리기 ${g.round}/${g.rounds}판 · 주제</span><b class="q">${esc(info.topic)}</b></div>`;
      if (g.phase === 'hold') {
        h += `<div class="bomb-box ${mine ? 'hot' : ''}"><span class="bomb-ic">💣</span><b>${mine ? '내가 폭탄을 들고 있어요!' : N(cur) + ' 님이 들고 있어요'}</b><span class="tsm">${mine ? '주제에 맞는 단어를 쓰면 다음 사람에게 넘어가요' : '언제 터질지 아무도 몰라요…'}</span></div>`;
        if (mine) h += '<form class="tele-form" id="bpForm" autocomplete="off"><input id="bpInput" data-keep maxlength="15" placeholder="주제에 맞는 단어 (두 글자 이상)" aria-label="넘길 단어"><button class="btn" type="submit">넘기기</button></form>';
        if (L && L.by !== my) {
          const need = Math.max(1, Math.ceil(pl.filter(id => id !== L.by).length / 2)), n = Object.keys(d.ng || {}).filter(id => r.players[id]).length, did = (d.ng || {})[my];
          h += `<div class="bomb-last"><span>방금 ${N(L.by)}: <b>'${esc(L.w)}'</b></span><button type="button" class="btn tiny ${did ? '' : 'ghost'}" data-bng="1" ${did ? 'disabled' : ''}>🔔 땡! ${n}/${need}</button></div>
            <p class="muted small">주제에 안 맞으면 [땡]! 절반 이상 누르면 폭탄이 ${N(L.by)} 님에게 돌아가요</p>`;
        } else if (L) h += `<p class="muted small">방금 낸 단어 '${esc(L.w)}' · 주제에 안 맞으면 다른 사람들이 [땡]을 누를 수 있어요</p>`;
      } else if (g.phase === 'reveal') h += `<div class="bomb-box boom"><span class="bomb-ic">💥</span><b>펑! ${esc(d.boomBy || '')} 님 손에서 터졌어요</b><span class="tsm">뿡 -20 · 곧 다음 판!</span></div>`;
      const said = (d.said || []).slice(-24);
      h += `<span class="lbl">이번 판에 나온 단어 ${said.filter(x => !x.ng).length}개</span><div class="bomb-words">${said.map(x => `<span class="${x.ng ? 'ng' : ''}" title="${esc(x.nick)}">${esc(x.w)}</span>`).join('') || '<i class="muted small">아직 없어요</i>'}</div>`;
      return h;
    }
    if (r.mode === 'twenty') {
      const isMain = cur === my, C = info.TWENTY_CATS;
      if (g.phase === 'tset') {
        if (!isMain) return `<div class="secret"><span class="lbl">스무고개 ${g.round}/${g.rounds}</span><b class="q">${N(cur)} 님이 정답을 정하는 중이에요</b><p class="small">곧 분야가 공개돼요. 채팅으로 예/아니오 질문을 준비해요</p></div>`;
        if (!C[TWCAT]) TWCAT = 'thing';
        return `<div class="secret bad"><span class="lbl">스무고개 ${g.round}/${g.rounds} · 내가 출제자!</span><b class="q">분야를 고르고 정답을 정해요</b><p class="small">정답은 나만 봐요. 직접 쓰거나 [랜덤 제시어]를 받아요</p></div>
          <div class="maf-pick">${Object.entries(C).map(([k, v]) => `<button type="button" class="btn ${TWCAT === k ? '' : 'ghost'}" data-twcat="${k}">${v}</button>`).join('')}</div>
          <form class="tele-form" id="twsForm" autocomplete="off"><input id="twWord" data-keep maxlength="15" placeholder="정답 (예: 고래)" aria-label="정답"><button class="btn" type="submit">이걸로 정하기</button></form>
          <div class="who-btns"><button type="button" class="btn ghost" data-twrand="1">🎲 ${esc(C[TWCAT])} 랜덤 제시어</button></div>
          <p class="muted small">30초 안에 안 정하면 랜덤으로 정해져요</p>`;
      }
      const L = { y: '예', n: '아니오', m: '애매' }, done = (d.qs || []).filter(q => q.a && q.a !== 'x'), wait = (d.qs || []).filter(q => !q.a), left = info.TW_TRIES - ((d.tries || {})[my] || 0);
      let h = `<div class="secret ${isMain && g.phase === 'tplay' ? 'bad' : ''}"><span class="lbl">스무고개 ${g.round}/${g.rounds} · 출제자 ${N(cur)}${isMain ? ' (나)' : ''}</span><b class="q">분야: ${esc(C[d.cat] || '?')} · 질문 ${d.n || 0}/${info.TW_MAX}</b>
        ${isMain && s.word ? `<p class="small">정답: <b>${esc(s.word)}</b> (나만 보여요)</p>` : ''}${g.phase === 'reveal' && d.word ? `<p class="small">정답: <b>${esc(d.word)}</b>${d.win ? ` · ${N(d.win)} 님이 맞혔어요!` : ''}</p>` : ''}</div>
        <div class="tw-meter"><div style="width:${Math.min(100, (d.n || 0) * 100 / info.TW_MAX)}%"></div></div>`;
      if (g.phase === 'tplay') {
        if (isMain) h += `<span class="lbl">대답할 질문 ${wait.length}개</span><ul class="tw-wait">${wait.slice(-8).map(q => `<li><span><b>${esc(q.nick)}</b> ${esc(q.text)}</span><span class="assn-btns">${['y', 'n', 'm'].map(a => `<button type="button" class="btn tiny" data-twa="${esc(q.id)}:${a}">${L[a]}</button>`).join('')}<button type="button" class="btn tiny ghost" data-twa="${esc(q.id)}:x" title="질문이 아니면 빼요">질문 아님</button></span></li>`).join('') || '<li class="muted small">채팅에 질문이 올라오면 여기에 떠요</li>'}</ul>
          <p class="muted small">대답한 질문만 ${info.TW_MAX}번에서 빠져요. ${info.TW_MAX}번 안에 아무도 못 맞히면 +30</p>`;
        else h += `<p class="small">채팅에 예/아니오로 답할 수 있는 질문을 써요. 출제자가 대답하면 질문 수가 줄어요</p>
          ${left > 0 ? `<form class="tele-form" id="twgForm" autocomplete="off"><input id="twgInput" maxlength="20" placeholder="정답 찍기 (남은 기회 ${left}번)" aria-label="정답 찍기"><button class="btn" type="submit">찍기</button></form>` : '<p class="muted small">정답 찍기 기회를 다 썼어요. 질문으로 다른 사람을 도와요</p>'}
          <p class="muted small">지금 맞히면 +${10 + Math.max(0, info.TW_MAX - (d.n || 0))}</p>`;
      }
      h += `<span class="lbl">대답한 질문</span><ol class="tw-log">${done.slice(-10).reverse().map(q => `<li><span>${q.no || ''}. ${esc(q.text)} <i>${esc(q.nick)}</i></span><b class="a-${q.a}">${L[q.a]}</b></li>`).join('') || '<li class="muted small">아직 없어요</li>'}</ol>`;
      return h;
    }
    if (r.mode === 'ad' || r.mode === 'inner') {
      const q = info.q, ad = r.mode === 'ad', len = info.CAP_LEN;
      let h = ad ? `<div class="secret"><span class="lbl">한 줄 광고 ${g.round}/${g.rounds} · 오늘의 상품</span><b class="q">${esc(q || '')}</b></div>`
        : `<div class="secret"><span class="lbl">속마음 자막 ${g.round}/${g.rounds}</span><p class="small">${esc((q || [])[0] || '')}</p><b class="q">겉으로: "${esc((q || [])[1] || '')}"</b></div>`;
      if (g.phase === 'cwrite') {
        const n = Object.keys(d.done || {}).filter(id => r.players[id]).length;
        h += `<form class="fanq-form" id="cwForm" autocomplete="off"><div class="${ad ? 'ad-card' : 'inner-card'}">
          <textarea id="cwText" data-keep maxlength="${len}" rows="2" placeholder="${ad ? '예: 비 오는 날, 당신의 존재감을 지켜 드립니다' : '예: (아 짜다… 물 어디 있지)'}" aria-label="${ad ? '광고 문구' : '속마음 자막'}">${esc(s.w || '')}</textarea>
          ${ad ? `<input id="cwPrice" data-keep maxlength="12" placeholder="가격 (선택) 예: 9,900원" value="${esc(s.pr || '')}" aria-label="가격">` : ''}</div>
          <button class="btn" type="submit">${s.w ? '고쳐서 다시 내기' : '내기'}</button></form>
          <p class="muted small">${s.w ? '냈어요! 시간 안에는 고칠 수 있어요. ' : ''}${n}/${pl.length}명 냄 · ${len}자까지 · 누가 썼는지는 투표 끝나고 공개</p>`;
      } else if (g.phase === 'vote') h += `<p class="small">${ad ? '제일 사고 싶은 광고' : '제일 찰떡인 속마음'}에 투표해요 (내 것은 빼고). 표마다 +10, 1등 +50</p>`;
      else {
        const last = (d.hist || [])[(d.hist || []).length - 1];
        if (last && last.items.length) h += `<ul class="cap-res">${last.items.map(x => `<li class="${x.win ? 'win' : ''}"><span>${x.win ? '👑 ' : ''}${esc(x.text)}${x.price ? ` <i>${esc(x.price)}</i>` : ''}</span><b>${esc(x.nick)} · ${x.votes}표</b></li>`).join('')}</ul>`;
        h += '<p class="muted small">곧 다음 라운드!</p>';
      }
      return h;
    }
    if (r.mode === 'island') {
      const mineIt = (d.goods || []).find(x => x.own === my), iv = ((d.iv || {})[my]) || [], spk = cur;
      let h = `<div class="secret ${g.phase === 'idef' && spk === my ? 'bad' : ''}"><span class="lbl">무인도 생존 회의 ${g.round}/${g.rounds}판</span><b class="q">${g.phase === 'idef' ? (spk === my ? '내 차례! 채팅으로 내 물건을 변호해요' : `${N(spk)} 님이 변호하는 중`) : g.phase === 'ivote' ? `가져갈 물건 3개를 골라요 (${iv.length}/3)` : '무인도에 가져갈 물건 결정!'}</b>
        ${mineIt ? `<p class="small">내가 맡은 물건: <b>${mineIt.ic} ${esc(mineIt.name)}</b> · 뽑히면 +50, 받은 표마다 +10</p>` : ''}</div>`;
      if (g.phase === 'idef' && spk === my) h += '<div class="who-btns"><button type="button" class="btn" data-idone="1">다 말했어 (다음 사람)</button></div>';
      const keep = d.keep || [], cnt = d.cnt || {};
      h += `<div class="isl-grid">${(d.goods || []).map(x => { const on = iv.includes(x.id), own = x.own === my, k = g.phase === 'reveal' && keep.includes(x.id), now = g.phase === 'idef' && x.own && x.own === spk;
        return `<button type="button" class="isl ${on ? 'on' : ''} ${own ? 'own' : ''} ${k ? 'keep' : ''} ${now ? 'now' : ''}" ${g.phase === 'ivote' && !own ? `data-iv="${esc(x.id)}"` : 'disabled'}><i>${x.ic}</i><b>${esc(x.name)}</b><span>${x.own ? N(x.own) : '주인 없음'}${g.phase === 'reveal' ? ` · ${cnt[x.id] || 0}표` : ''}</span>${k ? '<em>가져감!</em>' : on ? '<em>✓</em>' : ''}</button>`; }).join('')}</div>`;
      h += `<p class="muted small">${g.phase === 'idef' ? '변호가 끝나면 모두 3표씩 투표해요' : g.phase === 'ivote' ? '내 물건은 못 골라요. 다시 누르면 취소돼요' : '곧 다음으로!'}</p>`;
      return h;
    }
    return '';
  }
  function luckView(r, g) {
    const my = Net.myId, d = g.d, info = Game.n6Info(g), LN = info.LUCK_NAME, cur = info.cur, e = d.ev, myTurn = g.phase === 'lpick' && cur === my;
    const rc = i => i <= 5 ? [1, i + 1] : i <= 9 ? [i - 4, 6] : i <= 15 ? [6, 6 - (i - 10)] : [6 - (i - 15), 1];
    const cells = (d.cells || []).map((c, i) => { const [rr, cc] = rc(i), col = c.by ? esc((r.players[c.by] || {}).color || '#ccc') : '';
      return c.o ? `<div class="lcell open k-${c.k} ${e && e.i === i ? 'now' : ''}" style="grid-row:${rr};grid-column:${cc}"><i>${LN[c.k][1]}</i><b>${c.k === 'pts' ? '+' + c.v : c.k === 'bbung' ? '-' + c.v : esc(LN[c.k][0])}</b><span class="ldot" style="background:${col}"></span></div>`
        : `<button type="button" class="lcell" style="grid-row:${rr};grid-column:${cc}" ${myTurn ? `data-lopen="${i}"` : 'disabled'}><b>${i + 1}</b></button>`; }).join('');
    let mid = '';
    if (g.phase === 'lpick') mid = myTurn ? '<p class="bturn">내 차례! 칸을 하나 눌러서 열어요</p><p class="tsmall">시간이 끝나면 아무 칸이나 열려요</p>' : `<p class="bturn">${esc(nick(r, cur))} 님이 칸을 고르는 중</p>`;
    else if (e) {
      const head = `<small>${e.i + 1}번 칸 · ${esc(nick(r, e.by))} 님</small><b>${LN[e.k][1]} ${e.k === 'mis' ? '채팅 미션' : esc(e.text)}</b>`;
      if (g.phase === 'lswap') mid = `<div class="bev">${head}${e.by === my ? `<div class="trow">${Object.keys(r.players).filter(id => id !== my).map(id => `<button type="button" class="btn tiny" data-lswap="${esc(id)}">${esc(nick(r, id))} ${(g.pts || {})[id] || 0}점</button>`).join('')}</div>` : '<p class="tsmall">바꿀 사람을 고르는 중이에요</p>'}</div>`;
      else if (g.phase === 'lmis') { const y = Object.keys(e.yes || {}).length, n = Object.keys(e.no || {}).length;
        mid = `<div class="bev">${head}<p class="lmis">${esc(e.text)}</p><p class="tsmall">채팅으로 해요! 다른 사람 👍가 많으면 +30</p>${e.by === my ? `<p class="tsmall">👍 ${y} · 👎 ${n}</p>` : `<div class="trow"><button type="button" class="btn ${(e.yes || {})[my] ? '' : 'ghost'}" data-lmv="1">👍 성공 ${y}</button><button type="button" class="btn ${(e.no || {})[my] ? '' : 'ghost'}" data-lmv="0">👎 실패 ${n}</button></div>`}</div>`; }
      else mid = `<div class="bev">${head}${e.res ? `<p class="small">${esc(e.res)}</p>` : ''}</div>`;
    }
    const board = `<div class="tbl luck"><div class="lgrid">${cells}<div class="lmid"><p class="lcount">${d.opened || 0}/${info.LUCK_N}칸 열림</p>${mid}<p class="tsmall blog">${esc((d.log || []).slice(-1)[0] || '')}</p></div></div></div>`;
    const rank = Object.keys(r.players).sort((a, b) => ((g.pts || {})[b] || 0) - ((g.pts || {})[a] || 0));
    return `<div class="tbl-wrap">${board}${tInfo(r, g, `<h3>복불복 뽑기판 · ${g.round}/${g.rounds}판</h3>
      <span class="lbl">이번 게임 점수</span><ul class="trank">${rank.map(id => `<li class="${id === cur ? 'on' : ''}"><span><i class="bdot" style="background:${esc((r.players[id] || {}).color || '#ccc')}"></i>${esc(nick(r, id))}</span><b>${(g.pts || {})[id] || 0}</b></li>`).join('')}</ul>
      <span class="lbl">숨은 칸 (20칸)</span><ul class="tlegend"><li>🪙 <b>점수</b> +10~30 (8칸)</li><li>💨 <b>뿡</b> -10~20 (4칸)</li><li>🎤 <b>채팅 미션</b> 👍가 많으면 +30 (4칸)</li><li>🔄 <b>점수 바꾸기</b> 고른 사람과 이번 게임 점수를 통째로 (2칸)</li><li>🔁 <b>한 번 더</b> 한 칸 더 열어요 (2칸)</li></ul>`)}</div>`;
  }
  function sideGame(r, g) {
    const myId = Net.myId, s = g.sec[myId] || {}, isHost = r.host === myId;
    if (Game.BOARD_MODES.includes(r.mode)) return tableView(r, g);   // 룡 요청(12-26): 판 게임은 판 화면
    let card = '';
    if (r.mode === 'ban' && g.phase === 'pick') {
      const tg = g.d.pickFor && g.d.pickFor[myId], tw = tg && g.sec[tg] ? g.sec[tg].word : '';
      const total = Object.keys(g.sec).filter(id => r.players[id]).length, done = Object.keys(g.sec).filter(id => r.players[id] && g.sec[id].word).length;
      card = tg ? `<div class="secret"><span class="lbl">금칙어 정하기</span><b class="q">${esc(nick(r, tg))} 님의 금칙어</b>
          <p class="muted small">${esc(nick(r, tg))} 님이 대화하다 말할 것 같은 말을 써 주세요. 10글자까지</p></div>
        <form class="tele-form" id="banForm" autocomplete="off">
          <input id="banInput" maxlength="10" placeholder="예: 진짜" aria-label="금칙어">
          <button class="btn" type="submit">${tw ? '바꾸기' : '제출'}</button></form>
        ${tw ? `<p class="small">내가 정한 금칙어: <b>${esc(tw)}</b></p>` : ''}
        <p class="muted small">${done}/${total}명 정함. 시간 안에 못 쓰면 랜덤으로 들어가요</p>`
        : '<p class="muted small">다른 사람들이 금칙어를 정하는 중이에요</p>';
    } else if (r.mode === 'ban') {
      const others = Object.keys(g.sec).filter(id => id !== myId && r.players[id]);
      card = `<div class="secret"><span class="lbl">내 금칙어</span><b class="big">???</b><p class="muted small">나만 몰라요. 말하면 벌금 -30</p></div>
        <span class="lbl">다른 사람 금칙어</span>
        <ul class="wordlist">${others.map(id => `<li><span>${esc(r.players[id].nick)}</span><b>${esc(g.sec[id].word)}</b></li>`).join('')}</ul>
        <div class="act-row"><button class="btn tiny ghost" data-act="reroll" type="button" ${s.reroll > 0 ? '' : 'disabled'}>내 금칙어 바꾸기 (${s.reroll || 0})</button></div>
        <div class="act-row"><select id="fakeTarget" aria-label="가짜 뿡 대상">${others.map(id => `<option value="${id}">${esc(r.players[id].nick)}</option>`).join('')}</select>
          <button class="btn tiny ghost" data-act="fake" type="button" ${s.fake > 0 ? '' : 'disabled'}>가짜 뿡 (${s.fake || 0})</button></div>
        <p class="muted small">가짜 뿡: 고른 사람이 금칙어를 말한 척 알림을 띄워요. 점수는 안 바뀌어요</p>`;
    } else if (r.mode === 'know') {
      const mn = g.d.main, isMain = mn === myId, mine = g.d.ans && g.d.ans[myId], sh = g.d.show, q = (g.d.qs || [])[g.round - 1] || '';
      card = `<div class="secret"><span class="lbl">${g.round}/${g.rounds} · 주인공 ${esc(nick(r, mn))}${isMain ? ' (나)' : ''}</span><b class="q">${esc(q)}</b></div>`;
      if (g.phase === 'answer') card += `<form class="tele-form" id="teleForm" autocomplete="off">
          <input id="teleInput" maxlength="30" placeholder="${isMain ? '나의 진짜 답' : esc(nick(r, mn)) + ' 님이 쓸 것 같은 답'}" aria-label="내 답">
          <button class="btn" type="submit">${mine ? '답 바꾸기' : '제출'}</button></form>
          ${mine ? `<p class="small">제출한 답: <b>${esc(mine)}</b></p>` : `<p class="muted small">${isMain ? '솔직하게 써요. 맞힌 사람 한 명마다 나도 +10' : '주인공의 진짜 답을 맞히면 +20'}</p>`}`;
      else if (sh) card += `<p class="small">주인공의 진짜 답: <b>${esc(sh.ans)}</b></p>
          <ul class="wordlist know-list">${sh.list.map((x, i) => `<li><span>${esc(nick(r, x.id))}: ${esc(x.text)}</span>${isMain && g.phase === 'judge'
            ? `<span class="assn-btns"><button type="button" class="btn ${x.ok ? '' : 'ghost'}" data-kj="${i}:1">맞음</button><button type="button" class="btn ${x.ok ? 'ghost' : ''}" data-kj="${i}:0">틀림</button></span>` : `<b>${x.ok ? '맞음 ✓' : '틀림'}</b>`}</li>`).join('')}</ul>
          ${g.phase === 'judge' ? (isMain ? '<div class="who-btns"><button type="button" class="btn" data-kdone="1">다 골랐어</button></div><p class="muted small">뜻이 같으면 맞음으로 골라 주세요. 시간이 끝나면 지금 표시대로 정해져요</p>' : '<p class="muted small">주인공이 맞은 답을 고르는 중이에요</p>') : '<p class="muted small">곧 다음 질문!</p>'}`;
      else card += '<p class="muted small">곧 다음 질문!</p>';
    } else if (r.mode === 'cread') {
      const mn = g.d.main, isMain = mn === myId, mine = g.d.ans && g.d.ans[myId], sh = g.d.show, q = (g.d.qs || [])[g.round - 1] || '';
      card = `<div class="secret"><span class="lbl">${g.round}/${g.rounds} · 주인공 ${esc(nick(r, mn))}${isMain ? ' (나)' : ''}의 캐릭터</span><b class="q">${esc(q)}</b></div>`;
      if (g.phase === 'answer') card += `<form class="long-form" id="longForm" autocomplete="off">
          <textarea id="longInput" maxlength="150" rows="3" placeholder="${isMain ? '내 캐릭터의 진짜 반응' : esc(nick(r, mn)) + ' 님 캐릭터라면 이렇게 할 것 같아'}" aria-label="반응 쓰기"></textarea>
          <button class="btn" type="submit">${mine ? '바꾸기' : '제출'}</button></form>
          ${mine ? `<p class="small">제출함: <b>${esc(mine)}</b></p>` : `<p class="muted small">${isMain ? '캐해를 맞힌 사람 한 명마다 나도 +10' : '완전 똑같으면 +30, 비슷하면 +15'}</p>`}`;
      else if (sh) card += `<p class="small">진짜 반응: <b>${esc(sh.ans)}</b></p>
          <ul class="wordlist know-list cread-list">${sh.list.map((x, i) => `<li><span>${esc(nick(r, x.id))}: ${esc(x.text)}</span>${isMain && g.phase === 'judge'
            ? `<span class="assn-btns">${[2, 1, 0].map(v => `<button type="button" class="btn ${x.v === v ? '' : 'ghost'}" data-crj="${i}:${v}">${Game.CREAD_LV[v]}</button>`).join('')}</span>` : `<b>${g.phase === 'judge' ? '채점 중' : Game.CREAD_LV[x.v]}</b>`}</li>`).join('')}</ul>
          ${g.phase === 'judge' ? (isMain ? '<div class="who-btns"><button type="button" class="btn" data-crdone="1">다 골랐어</button></div><p class="muted small">시간이 끝나면 지금 표시대로 정해져요</p>' : '<p class="muted small">주인공이 예측을 채점하는 중이에요</p>') : '<p class="muted small">곧 다음 상황!</p>'}`;
      else card += '<p class="muted small">곧 다음 상황!</p>';
    } else if (r.mode === 'au') {
      const a = g.d.au || {}, rr = g.d.rr || {}, mine = g.d.ans && g.d.ans[myId];
      card = `<div class="secret au-card"><span class="lbl">AU 뽑기 ${g.round}/${g.rounds}</span>${['rel', 'world', 'event'].map(k => `<p class="au-slot"><span>${Game.AU_NAME[k]}</span><b>${esc(a[k] || '')}</b>${g.phase === 'spin' ? `<button type="button" class="btn tiny ${rr[k] ? 'ghost' : ''}" data-aure="${k}" ${rr[k] ? 'disabled' : ''}>${rr[k] ? '뽑음' : '다시 뽑기'}</button>` : ''}</p>`).join('')}</div>`;
      if (g.phase === 'spin') card += `<p class="muted small">칸마다 한 번씩 누구나 다시 뽑을 수 있어요. 시간이 끝나면 이대로 확정돼요</p>${r.host === myId ? '<div class="who-btns"><button type="button" class="btn" data-auok="1">이걸로 확정</button></div>' : ''}`;
      else if (g.phase === 'answer') card += `<form class="long-form" id="longForm" autocomplete="off">
          <textarea id="longInput" maxlength="500" rows="7" placeholder="이 AU로 짧은 썰을 써요 (500자까지)" aria-label="썰 쓰기"></textarea>
          <button class="btn" type="submit">${mine ? '바꾸기' : '제출'}</button></form>
          ${mine ? `<p class="small">제출한 썰: ${esc(mine)}</p>` : '<p class="muted small">쓰면 +20. 3명 이상이면 베스트 썰 투표 +30</p>'}`;
      else if (g.d.items && g.d.items.length) card += `<span class="lbl">모두의 썰</span>${g.d.items.map((x, i) => `<div class="au-item"><b>${i + 1}번</b> ${esc(x.text)}</div>`).join('')}`;
    } else if (r.mode === 'letter') {
      const to = (g.d.to || {})[myId], c = (g.d.cond || {})[myId], mine = g.d.ans && g.d.ans[myId];
      if (g.phase === 'answer') card = `<div class="secret letter-card"><span class="lbl">편지 ${g.round}/${g.rounds} · 받는 사람</span><b class="q">${esc(nick(r, to))} 님${to === myId ? ' (나)' : ''}</b>
          <p class="small">편지지 조건: <b>${esc(c ? c.t : '')}</b></p></div>
          <form class="long-form" id="longForm" autocomplete="off" ${c && c.need ? `data-need="${esc(c.need)}"` : ''}>
          <textarea id="longInput" maxlength="600" rows="9" placeholder="${esc(nick(r, to))} 님에게" aria-label="편지 쓰기"></textarea>
          <button class="btn" type="submit">${mine ? '다시 넣기' : '봉투에 넣기'}</button></form>
          ${mine ? `<p class="small">봉투에 넣었어요. 고쳐 쓰려면 다시 넣으면 돼요</p>` : `<p class="muted small">${c && c.need ? `'${esc(c.need)}'을(를) 꼭 넣어야 보내져요. ` : ''}보내면 +20</p>`}`;
      else card = `<span class="lbl">편지 개봉</span>${(g.d.shown || []).slice().reverse().map((x, i) => `<div class="letter ${i === 0 ? 'new' : ''}"><p class="small"><b>${esc(x.from)}</b> → <b>${esc(x.to)}</b> · 편지지: ${esc(x.cond)}</p><p class="letter-body">${esc(x.text)}</p></div>`).join('') || '<p class="muted small">보낸 편지가 없어요</p>'}`;
    } else if (r.mode === 'skit') {
      const sit = ((g.d.sits || [])[g.round - 1] || {}).s || '', others = Object.keys(g.d.opts || {}).filter(id => id !== myId && r.players[id]);
      const rl = id => (g.d.roles || {})[id] ? ` (${esc(g.d.roles[id])})` : '';
      card = `<div class="secret"><span class="lbl">상황극 ${g.round}/${g.rounds}</span><b class="q">${esc(sit)}</b>
          <p class="small">내 역할: <b>${s.role ? esc(s.role) : '내 캐릭터'}</b>${{ 드림주: ' · 내 자캐로 연기해요', 드림캐: ' · 원작 캐릭터로 연기해요', 조연: ' · 두 사람 사이에 끼어드는 역할이에요' }[s.role] || ''}</p>
          ${g.d.hint ? `<p class="small">설정 참고: ${g.d.hint.map(esc).join(' / ')} · 누가 어느 쪽을 할지는 둘이 정해요</p>` : ''}</div>`;
      if (g.phase === 'talk') {
        const n = Object.keys(g.d.end || {}).filter(id => r.players[id]).length, need = Math.floor(Object.keys(r.players).length / 2) + 1;
        card += `<div class="secret bad"><span class="lbl">나만 아는 비밀 목표</span><b class="q">${esc(Game.SKIT_GOAL[s.goal] || '')}</b><p class="small">채팅으로 연기하면서 해내요. 끝나면 다른 사람들이 내 목표를 맞혀요</p></div>
          ${others.length ? `<span class="lbl">같이 연기하는 사람</span><ul class="wordlist">${others.map(id => `<li><span>${esc(nick(r, id))}</span><b>${(g.d.roles || {})[id] ? esc(g.d.roles[id]) : '자기 캐릭터'}</b></li>`).join('')}</ul>` : ''}
          <div class="cut-row"><button type="button" class="btn ${(g.d.end || {})[myId] ? '' : 'ghost'}" data-skend="1">${(g.d.end || {})[myId] ? '장면 끝내기 취소' : '장면 끝내기'}</button><span class="small">${n} / ${need}명 · 절반 넘게 누르면 바로 목표 맞히기</span></div>`;
      } else if (g.phase === 'guess') {
        const mg = (g.d.guess || {})[myId] || {}, left = others.filter(t => mg[t] == null).length;
        card += `<p class="small"><b>컷!</b> 다른 사람의 비밀 목표를 골라요. 맞히면 +20 ${left ? `· 남은 사람 ${left}명` : '· 다 골랐어요'}</p>
          ${others.map(t => `<div class="skit-g"><span class="lbl">${esc(nick(r, t))}${rl(t)}의 목표는?</span><div class="assn-btns skit-opts">${(g.d.opts[t] || []).map((k, i) => `<button type="button" class="btn ${mg[t] === i ? 'on' : 'ghost'}" data-skg="${esc(t)}|${i}">${esc(Game.SKIT_GOAL[k] || '')}</button>`).join('')}</div></div>`).join('')}`;
      } else if (g.d.rev) {
        card += `<span class="lbl">비밀 목표 공개</span><ul class="wordlist know-list">${g.d.rev.map(x => `<li><span>${esc(x.nick)}${x.role ? ' (' + esc(x.role) + ')' : ''}: ${esc(x.goal)}</span><b>${x.hits.length ? '맞힘 ' + x.hits.length + '명' : '아무도 못 맞힘'}</b></li>`).join('')}</ul><p class="muted small">곧 다음 상황!</p>`;
      }
    } else if (r.mode === 'kquiz') {
      const q = (g.d.list || [])[g.round - 1] || { q: '', o: null }, mine = (g.d.ans || {})[myId], done = mine != null, rev = g.phase !== 'answer';
      const nAns = Object.keys(g.d.ans || {}).filter(id => r.players[id]).length, total = Object.keys(r.players).length;
      card = `<div class="secret"><span class="lbl">덕질 상식 ${g.round}/${g.rounds}${q.o ? '' : ' · 초성'}</span><b class="q">${esc(q.q)}</b></div>`;
      if (q.o) card += `<div class="assn-btns spy-opts kq-opts">${q.o.map((o, i) => {
          const pickd = done && String(mine) === String(i), right = rev && q.a === i;
          return `<button type="button" class="btn ${right ? 'right' : pickd ? '' : 'ghost'}" data-kq="${i}" ${done || rev ? 'disabled' : ''}>${'ABCD'[i]}. ${esc(o)}${right ? ' ✓' : ''}${pickd ? ' (내 답)' : ''}</button>`; }).join('')}</div>`;
      else if (!rev && !done) card += `<form class="tele-form" id="kqForm" autocomplete="off"><input id="kqInput" maxlength="20" placeholder="초성에 맞는 답" aria-label="답"><button class="btn" type="submit">제출</button></form>`;
      else card += `<p class="small">${done ? `내 답: <b>${esc(mine)}</b>` : '답을 안 냈어요'}${rev && Array.isArray(q.a) ? ` · 정답: <b>${esc(q.a[0])}</b>` : ''}</p>`;
      card += `<p class="muted small">${rev ? '곧 다음 문제!' : done ? `냈어요! ${nAns}/${total}명 냄` : '한 번 내면 못 바꿔요. 빨리 맞힐수록 점수가 커요 (1등 +20, 2등 +15, 그 외 +10)'}</p>`;
    } else if (r.mode === 'kbal') {
      const q = (g.d.qs || [])[g.round - 1] || ['', ''], mine = (g.d.ans || {})[myId], res = g.d.res;
      const nAns = Object.keys(g.d.ans || {}).filter(id => r.players[id]).length, total = Object.keys(r.players).length;
      card = `<div class="secret"><span class="lbl">덕후 밸런스 ${g.round}/${g.rounds} · 다수는 어느 쪽?</span><b class="q">내 취향 말고, 다수가 고를 쪽을 골라요</b></div>
        <div class="kbal-row">${[0, 1].map(i => `<button type="button" class="btn kbal-btn ${mine === String(i) ? '' : 'ghost'}" data-kb="${i}" ${g.phase !== 'answer' ? 'disabled' : ''}><span>${'AB'[i]}</span>${esc(q[i])}${res ? `<b>${i ? res.b : res.a}명</b>` : ''}</button>`).join('<i>vs</i>')}</div>`;
      card += res ? `<p class="small">${res.a === res.b ? '반반이라 모두 +10!' : `다수는 ${res.a > res.b ? 'A' : 'B'}!`} ${mine == null ? '' : (res.a === res.b || (mine === '0') === (res.a > res.b)) ? '맞혔어요 ✓' : '아쉽게 소수 쪽이었어요'}</p><p class="muted small">채팅으로 진짜 취향을 털어놔요. 곧 다음 질문!</p>`
        : `<p class="muted small">${mine != null ? `골랐어요 (${nAns}/${total}명). 시간 안에는 바꿀 수 있어요` : '다수 쪽에 서면 +20, 반반이면 모두 +10'}</p>`;
    } else if (r.mode === 'fanq') {
      const d = g.d, isMain = d.main === myId, mine = (d.ans || {})[myId], fq = s.fq;
      if (g.phase === 'write') {
        const done = Object.keys(d.cnt || {}).filter(id => r.players[id]).length, total = Object.keys(r.players).length, ex = Game.kpopInfo(g).FANQ_EX;
        card = `<div class="secret"><span class="lbl">최애 영업 준비</span><b class="q">내 최애와 최애 문제 ${d.k}개를 써요</b><p class="small">실제 아이돌도, 자캐도 괜찮아요. 다른 사람이 맞히면 그 사람 +20, 나도 +10</p></div>
          <form class="fanq-form" id="fwForm" autocomplete="off">
            <label class="small">최애 이름<input id="fwIdol" data-keep maxlength="20" placeholder="예: ○○ 그룹 막내" value="${esc(d.idol[myId] || '')}"></label>
            ${[...Array(d.k)].map((_, i) => `<div class="fanq-pair"><span class="lbl">문제 ${i + 1}</span><input id="fwQ${i}" data-keep maxlength="60" placeholder="예: ${esc(ex[i % ex.length])}" value="${esc(fq && fq[i] ? fq[i][0] : '')}" aria-label="문제 ${i + 1}"><input id="fwA${i}" data-keep maxlength="30" placeholder="정답 (짧게)" value="${esc(fq && fq[i] ? fq[i][1] : '')}" aria-label="문제 ${i + 1} 정답"></div>`).join('')}
            <button class="btn" type="submit">${fq ? '고쳐서 다시 내기' : '다 썼어'}</button></form>
          <p class="muted small">${fq ? '냈어요! 시간 안에는 고칠 수 있어요. ' : ''}${done}/${total}명 다 씀. 정답은 짧게 써야 맞히기 쉬워요</p>`;
      } else if (g.phase === 'pvote') {
        const opts = Object.keys(d.idol || {}).filter(id => id !== myId && r.players[id]);
        card = `<div class="secret"><span class="lbl">영업왕 투표</span><b class="q">누구 최애한테 제일 영업당했나요?</b></div>
          <div class="maf-pick">${opts.map(id => `<button type="button" class="btn ${d.pv[myId] === id ? '' : 'ghost'}" data-fpv="${esc(id)}">${esc(nick(r, id))} · ${esc(d.idol[id])}</button>`).join('')}</div>
          <p class="muted small">제일 많이 받은 사람이 영업왕 +40</p>`;
      } else {
        const c = d.cur || {}, sh = d.show;
        card = `<div class="secret"><span class="lbl">${g.round}/${g.rounds} · ${esc(nick(r, c.p))}${isMain ? ' (나)' : ''}의 최애 ${esc(c.idol || '')}</span><b class="q">${esc(c.q || '')}</b></div>`;
        if (g.phase === 'answer') card += isMain ? `<p class="small">내 문제예요! 정답: <b>${esc(((fq || [])[c.i] || [])[1] || '')}</b></p><p class="muted small">다른 사람들이 맞히는 중이에요. 채팅으로 힌트를 줘도 돼요 (정답을 말하면 재미없어요)</p>`
          : `<form class="tele-form" id="teleForm" autocomplete="off"><input id="teleInput" maxlength="30" placeholder="정답" aria-label="내 답"><button class="btn" type="submit">${mine ? '답 바꾸기' : '제출'}</button></form>
            ${mine ? `<p class="small">제출한 답: <b>${esc(mine)}</b></p>` : '<p class="muted small">맞히면 +20</p>'}`;
        else if (sh) card += `<p class="small">정답: <b>${esc(sh.ans)}</b></p>
          <ul class="wordlist know-list">${sh.list.map((x, i) => `<li><span>${esc(nick(r, x.id))}: ${esc(x.text)}</span>${isMain && g.phase === 'judge'
            ? `<span class="assn-btns"><button type="button" class="btn ${x.ok ? '' : 'ghost'}" data-kj="${i}:1">맞음</button><button type="button" class="btn ${x.ok ? 'ghost' : ''}" data-kj="${i}:0">틀림</button></span>` : `<b>${x.ok ? '맞음 ✓' : '틀림'}</b>`}</li>`).join('')}</ul>
          ${g.phase === 'judge' ? (isMain ? '<div class="who-btns"><button type="button" class="btn" data-kdone="1">다 골랐어</button></div><p class="muted small">뜻이 같으면 맞음으로 골라 주세요. 시간이 끝나면 지금 표시대로 정해져요</p>' : '<p class="muted small">문제 낸 사람이 맞은 답을 고르는 중이에요</p>') : '<p class="muted small">곧 다음 문제!</p>'}`;
        else card += '<p class="muted small">곧 다음 문제!</p>';
      }
    } else if (Game.N5.includes(r.mode)) {
      card = n5Card(r, g, myId, s);
    } else if (Game.N6.includes(r.mode)) {
      card = n6Card(r, g, myId, s);
    } else if (r.mode === 'tele') {
      const mine = g.d.ans && g.d.ans[myId];
      card = `<div class="secret"><span class="lbl">질문 ${g.round}/${g.rounds}</span><b class="q">${esc(Game.teleQ(g))}</b></div>
        ${g.phase === 'answer' ? `<form class="tele-form" id="teleForm" autocomplete="off">
          <input id="teleInput" maxlength="30" placeholder="남들도 쓸 것 같은 답" aria-label="내 답">
          <button class="btn" type="submit">${mine ? '답 바꾸기' : '제출'}</button></form>
          ${mine ? `<p class="small">제출한 답: <b>${esc(mine)}</b></p>` : '<p class="muted small">같은 답을 낸 사람 수만큼 +10씩</p>'}`
        : '<p class="muted small">답이 채팅에 공개됐어요. 곧 다음 질문!</p>'}`;
    } else if (r.mode === 'court') {
      const role = (g.d.roles || {})[myId] || '방청객';
      const guide = { 피고인: '억울함을 호소하세요. 무죄면 +50', 검사: '유죄로 몰아가세요. 유죄면 +50', 변호사: '피고인을 지키세요. 무죄면 +50',
        판사: '재판을 진행하고 판결 투표를 해요. 동점이면 판사 표가 결정', 배심원: '듣고 유죄인지 무죄인지 투표해요', 방청객: '구경해요' }[role];
      const ci = Game.courtInfo(g);
      const stepBox = ci && g.phase === 'talk' ? (ci.speaker === myId ? `<div class="secret bad"><span class="lbl">내 차례! ${ci.stage + 1}단계</span><b class="q">${esc(ci.role)}: ${esc(ci.stages[ci.stage][1])}</b>
            <div class="who-btns"><button type="button" class="btn" data-cnext="1">다 말했어 (다음 단계로)</button></div></div>`
          : `<p class="small">지금: <b>${ci.stage + 1}단계 · ${esc(ci.role)}</b>${ci.speaker ? ' (' + esc(nick(r, ci.speaker)) + ')' : ''} ${esc(ci.stages[ci.stage][1])}</p>
            ${role === '판사' ? '<div class="who-btns"><button type="button" class="btn ghost" data-cnext="1">판사: 다음 단계로</button></div>' : ''}`) : '';
      const steps = ci ? `<span class="lbl">재판 순서</span><ol class="court-steps">${ci.stages.map((s, i) => `<li class="${g.phase !== 'talk' || i < ci.stage ? 'done' : i === ci.stage ? 'now' : ''}"><b>${esc(s[0])}</b> ${esc(s[1])}</li>`).join('')}
          <li class="${g.phase === 'vote' ? 'now' : g.phase === 'talk' ? '' : 'done'}"><b>판결</b> 판사와 배심원이 유죄·무죄 투표</li></ol>` : '';
      // 룡 요청(12-24): 변호사 고르기, 작전 회의, 증거·반박 카드, 역할별 말 버튼, 판사 의사봉
      const lawyer = Object.keys(g.d.roles || {}).find(i => g.d.roles[i] === '변호사');
      let pre = '';
      if (g.phase === 'pick') pre = g.d.def === myId ? `<div class="secret bad"><span class="lbl">변호사 고르기</span><b class="q">나를 변호해 줄 사람을 골라요</b>
          <div class="assn-btns">${(g.d.cand || []).filter(i => r.players[i]).map(i => `<button type="button" class="btn ghost" data-cpick="${esc(i)}">${esc(nick(r, i))}</button>`).join('')}</div><p class="small">안 고르면 랜덤으로 정해져요</p></div>`
        : `<p class="small">피고인 <b>${esc(nick(r, g.d.def))}</b> 님이 변호사를 고르는 중이에요</p>`;
      else if (g.phase === 'prep') pre = ['피고인', '변호사'].includes(role) ? `<div class="secret bad"><span class="lbl">작전 회의</span><b class="q">${role === '피고인' ? '변호사 ' + esc(nick(r, lawyer)) : '피고인 ' + esc(nick(r, g.d.def))} 님과 말을 맞춰요</b>
          <p class="small">지금 채팅은 둘만 보여요. 무슨 핑계를 댈지, 누구 탓을 할지 정해요</p><div class="who-btns"><button type="button" class="btn" data-cprep="1">${(g.d.ready || []).includes(myId) ? '기다리는 중...' : '작전 끝!'}</button></div></div>`
        : `<p class="small">피고인과 변호사가 몰래 작전 회의 중이에요...${role === '검사' ? ' 검사는 아래 증거 카드로 공격을 준비해요' : ''}</p>`;
      const mine = (s && s.cards) || [];
      const cards = ['검사', '변호사'].includes(role) && ['prep', 'talk'].includes(g.phase) && mine.length ? `<span class="lbl">${role === '검사' ? '증거 카드' : '반박 카드'} (재판 중 눌러서 내기)</span>
          <div class="court-cards">${mine.map((c, i) => `<button type="button" class="court-card" data-ccard="${i}" ${g.phase === 'talk' ? '' : 'disabled'}>${esc(c)}</button>`).join('')}</div>` : '';
      const lines = g.phase === 'talk' && Game.COURT_LINES[role] ? `<span class="lbl">말 버튼 (누르면 채팅으로 말해요)</span><div class="court-lines">${role === '판사' ? '<button type="button" class="btn gavel" data-cgavel="1">땅땅땅! 의사봉</button>' : ''}${Game.COURT_LINES[role].map(t => `<button type="button" class="btn ghost" data-cline="${esc(t)}">${esc(t)}</button>`).join('')}</div>` : '';
      const used = (g.d.used || []).length ? `<span class="lbl">나온 증거·반박</span><ul class="wordlist">${g.d.used.map(u => `<li><span>${esc(u.text)}</span><b>${esc(u.role)}</b></li>`).join('')}</ul>` : '';
      card = `<div class="secret"><span class="lbl">내 역할</span><b class="big">${role}</b><p class="small">${guide}</p></div>
        <p class="small"><b>피고인</b> ${esc((r.players[g.d.def] || {}).nick || '')}<br><b>죄목</b> ${esc(g.d.charge || '')}</p>${pre}${stepBox}${lines}${cards}${used}${steps}`;
    } else if (r.mode === 'doodle' || r.mode === 'blind' || r.mode === 'relay') {
      // 그림 게임 카드 (룡 요청 12-24)
      const pad = (top, sendLbl) => SK.sent && SK.key === (sketchNow(r) || {}).key
        ? `${top}<div class="secret"><span class="lbl">냈어요!</span><b class="q">다른 사람을 기다리는 중이에요</b></div><div class="sk-slot" id="sketchSlot"></div>`
        : `${top}${sketchTools()}<div class="sk-slot" id="sketchSlot"></div><button type="button" class="btn big sk-send" data-sksend="1">${sendLbl}</button><p class="muted small">시간이 끝나면 그린 데까지 저절로 내요</p>`;
      if (r.mode === 'doodle') {
        if (g.phase === 'draw') card = pad(`<div class="secret"><span class="lbl">낙서 완성 ${g.round}/${g.rounds}</span><b class="q">검은 낙서를 이어 그려서 뭔가로 완성해요</b></div>
          <form id="ptitleForm" class="tele-form" autocomplete="off"><input id="ptitleInput" maxlength="20" placeholder="그림 제목 (예: 화난 감자)" value="${esc((g.d.titles || {})[myId] || '')}"><button class="btn" type="submit">제목 저장</button></form>`, '다 그렸어');
        else if (g.d.gal) card = `<div class="secret"><span class="lbl">${g.phase === 'vote' ? '제일 웃긴 그림에 투표해요 (내 그림은 못 골라요)' : '결과'}</span></div>
          <div class="gal">${g.d.gal.map(x => { const owAll = g.d.owner && g.d.owner[x.oid], ow = g.phase === 'vote' ? '' : owAll; const mineV = g.votes && g.votes[myId] === x.oid;
            return `<figure class="gal-i ${mineV ? 'on' : ''}">${picTag(x.pic, g.d.squig)}<figcaption><b>그림 ${x.n}</b>${x.title ? ' · ' + esc(x.title) : ''}${ow ? `<br><span class="muted small">${esc(nick(r, ow))}</span>` : ''}</figcaption>
              ${g.phase === 'vote' && !(owAll === myId) && !(g.vote && g.vote.opts.some(o => o.id === x.oid && (o.mine || o.by === myId))) ? `<button type="button" class="btn tiny ${mineV ? '' : 'ghost'}" data-vote="${esc(x.oid)}">이거!</button>` : ''}</figure>`; }).join('')}</div>`;
        else card = '<p class="small">다음 라운드를 준비하는 중이에요</p>';
      } else if (r.mode === 'blind') {
        if (g.phase === 'draw') card = pad(`<div class="secret bad"><span class="lbl">내 제시어 · 안 보고 그리기</span><b class="big">${esc(s.word || '')}</b><p class="small">그리는 동안 선이 안 보여요. 감으로 그려요!</p></div>`, '다 그렸어');
        else if (g.phase === 'guess' && g.d.show) card = `<div class="secret"><span class="lbl">${g.d.show.id === myId ? '내 그림이에요! 다른 사람들이 맞히는 중' : esc(g.d.show.nick) + ' 님 그림 · 뭘 그린 걸까요?'}</span>
            ${g.d.solved ? `<b class="q">${esc(nick(r, g.d.solved))} 님이 맞혔어요!</b>` : `<b class="q">${g.d.show.id === myId ? '기다려요' : '채팅으로 정답을 써요'}</b>`}</div>${picTag(g.d.show.pic, [], 'big')}`;
        else card = '<p class="small">다음 그림을 준비하는 중이에요</p>';
      } else {
        const t = (g.d.task || {})[myId];
        if (g.phase === 'relay' && t && t.kind === 'draw') card = pad(`<div class="secret bad"><span class="lbl">${g.d.step + 1}/${g.d.steps}단계 · ${t.first ? '제시어' : '받은 글'}을 그려요</span><b class="big">${esc(t.text || '')}</b></div>`, '다 그렸어');
        else if (g.phase === 'relay' && t && t.kind === 'write') card = (g.d.sub || {})[myId] ? `<div class="secret"><span class="lbl">냈어요!</span><b class="q">다른 사람을 기다리는 중이에요</b></div>${picTag(t.pic, [], 'big')}`
          : `<div class="secret bad"><span class="lbl">${g.d.step + 1}/${g.d.steps}단계 · 이 그림은 뭘까요?</span><b class="q">보고 무엇인지 글로 써요</b></div>${picTag(t.pic, [], 'big')}
            <form id="ptextForm" class="tele-form" autocomplete="off"><input id="ptextInput" maxlength="40" placeholder="예: 우산 쓴 고양이"><button class="btn" type="submit">내기</button></form>`;
        else if (g.phase === 'show' && g.d.chains && g.d.chains[g.d.showi]) { const ch = g.d.chains[g.d.showi];
          card = `<div class="secret"><span class="lbl">${g.d.showi + 1}/${g.d.chains.length}번째 이야기</span><b class="q">처음 제시어: ${esc(ch.start)}</b></div>
            <div class="chain-show">${ch.items.map(x => x.kind === 'pic' ? `<figure>${picTag(x.pic, [])}<figcaption>${esc(x.nick)} 님 그림</figcaption></figure>` : `<p class="chain-txt"><b>${esc(x.nick)}</b> "${esc(x.text)}"</p>`).join('<span class="chain-arrow">↓</span>')}</div>`; }
        else card = '<p class="small">다음 단계를 준비하는 중이에요</p>';
      }
    } else if (r.mode === 'mafia') {
      const mi = Game.mafiaInfo(g, myId), me = s || {}, alive = Object.keys(r.players).filter(id => !mi.dead.includes(id));
      const mates = (me.mates || []).map(x => typeof x === 'string' ? { id: x, role: '마피아' } : x), mateIds = mates.map(x => x.id);
      const DESC = { 마피아: '밤마다 동료와 상의해서 한 명을 없애요. 정체를 들키지 말아요', 암살자: '나는 마피아이고, 마피아 둘 중 암살 능력을 받았어요. 밤에는 동료와 같이 죽일 사람을 고르고, 낮에 하루 한 번 누군가의 직업을 맞히면 바로 처형해요. 틀리면 내가 죽어요',
        스파이: '마피아 편. 경찰이 조사해도 시민으로 보여요. 마피아 채팅을 같이 써요', 경찰: '밤마다 한 명을 조사해서 마피아인지 알아내요', 의사: '밤마다 한 명을 골라 마피아에게서 지켜요. 나도 고를 수 있어요',
        군인: '마피아의 공격을 한 번 버텨요', 방귀쟁이: '밤마다 한 명에게 방귀를 뀌어서, 그 사람은 다음 낮에 말을 못 해요', 기자: '게임 중 딱 한 번, 밤에 고른 사람의 직업을 아침에 모두에게 공개해요',
        정치인: '낮 투표에서 내 표는 2표로 세져요', 영매: '죽은 사람들의 채팅을 몰래 볼 수 있어요', 시민: '능력은 없지만 토론과 투표로 마피아를 찾아요',
        사기꾼: '마피아 편. 밤에 시민 한 명에게 누명을 씌워요. 그날 밤 경찰이 그 사람을 조사하면 마피아로 나와요. 경찰이 조사해도 나는 시민으로 보여요',
        탐정: '밤마다 두 사람을 골라요. 아침에 둘이 같은 편인지 다른 편인지 내 카드에 떠요', 겁쟁이: '게임에서 한 번, 밤에 숨을 수 있어요. 그 밤엔 공격이 안 통하지만 다음 날 투표를 못 해요' };
      const pickBtns = (type, chosen, filter) => `<div class="maf-pick">${alive.filter(filter).map(id => `<button type="button" class="btn ${chosen === id ? '' : 'ghost'}" data-maf="${type}:${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div>`;
      const step = mi.nightRole, myStep = g.phase === 'night' && me.alive && (step === '마피아' ? ['마피아', '암살자'].includes(me.role) : step === me.role && !(step === '기자' && mi.newsUsed) && !(step === '겁쟁이' && me.hidUsed));
      let act = '';
      if (g.phase === 'night') {
        const ORDER = ['마피아', '사기꾼', '경찰', '탐정', '의사', '기자', '방귀쟁이', '겁쟁이'].filter(x => x === '마피아' || mi.ROLES_IN.includes(x));
        const steps = `<ol class="court-steps night-steps">${ORDER.map(x => `<li class="${x === step ? 'now' : ORDER.indexOf(x) < ORDER.indexOf(step) ? 'done' : ''}">${x}</li>`).join('')}</ol>`;
        if (myStep && step === '겁쟁이') act = `<div class="secret bad"><span class="lbl">내 차례! 밤 · 숨을까요? (한 번만)</span><b class="q">숨으면 오늘 밤 공격이 안 통하지만, 내일 투표를 못 해요</b>
            <div class="maf-pick"><button type="button" class="btn ${mi.hide === 'y' ? '' : 'ghost'}" data-mhide="1">숨기</button><button type="button" class="btn ${mi.hide === 'n' ? '' : 'ghost'}" data-mhide="0">안 숨기</button></div></div>`;
        else if (myStep && step === '탐정') act = `<div class="secret bad"><span class="lbl">내 차례! 밤 · 두 사람 고르기 (${mi.det.length}/2)</span><b class="q">아침에 둘이 같은 편인지 알려 줘요</b>
            <div class="maf-pick">${alive.filter(id => id !== myId).map(id => `<button type="button" class="btn ${mi.det.includes(id) ? '' : 'ghost'}" data-maf="mdet:${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div></div>`;
        else if (myStep) {
          const T = { 마피아: ['죽일 사람', 'mkill', mi.mine.kill, id => !mateIds.includes(id) && id !== myId], 경찰: ['조사할 사람', 'mcheck', mi.mine.check, id => id !== myId], 의사: ['살릴 사람', 'msave', mi.mine.save, () => true],
            기자: ['직업을 공개할 사람 (한 번만)', 'mnews', mi.mine.news, id => id !== myId], 방귀쟁이: ['방귀 뀔 사람', 'mfart', mi.mine.fart, id => id !== myId],
            사기꾼: ['누명 씌울 사람', 'mframe', mi.frame, id => !mateIds.includes(id) && id !== myId] }[step];
          act = `<div class="secret bad"><span class="lbl">내 차례! 밤 · ${T[0]}</span>${pickBtns(T[1], T[2], T[3])}
            ${step === '마피아' && mates.length ? `<p class="small">동료 선택: ${mates.filter(x => ['마피아', '암살자'].includes(x.role)).map(x => esc(nick(r, x.id)) + ' → ' + (mi.picks[x.id] ? esc(nick(r, mi.picks[x.id])) : '아직')).join(', ')}</p>` : ''}</div>`;
        } else act = `<p class="small">밤이에요. 지금은 <b>${esc(step)}</b> 차례예요. 아침까지 기다려요</p>`;
        act = steps + act;
      } else if (g.phase === 'will') act = mi.willFor === myId ? `<div class="secret bad"><span class="lbl">유언 한 줄 (${'15'}초)</span><b class="q">아래 입력칸에 40자 안으로 남겨요. 모두에게 공개돼요</b></div>`
        : `<p class="small">${esc(nick(r, mi.willFor))} 님이 유언을 쓰는 중이에요</p>`;
      else if (g.phase === 'defense') act = `<div class="secret ${mi.nominee === myId ? 'bad' : ''}"><span class="lbl">최후 변론</span><b class="q">${mi.nominee === myId ? '내가 뽑혔어요! 채팅으로 살아야 하는 이유를 말해요' : esc(nick(r, mi.nominee)) + ' 님의 변론을 들어요'}</b></div>`;
      else if (g.phase === 'talk') {
        act = `<p class="small">낮이에요. 채팅으로 토론하고, 시간이 끝나면 투표해요${mi.muted ? ` · 오늘 ${esc(nick(r, mi.muted))} 님은 방귀를 맞아 말을 못 해요` : ''}</p>`;
        // 시간 단축 (친구 건의 12-25)
        { const al = alive.filter(id => r.players[id]), n = al.filter(id => mi.cut[id]).length, need = Math.floor(al.length / 2) + 1;
          act += mi.cutDone ? `<p class="small cut-note">시간 단축됐어요. 곧 투표해요</p>`
            : `<div class="cut-row"><button type="button" class="btn ${mi.cut[myId] ? '' : 'ghost'}" data-mcut="1" ${me.alive ? '' : 'disabled'}>${mi.cut[myId] ? '시간 단축 취소' : '시간 단축'}</button><span class="small">${n} / ${need}명 · 절반 넘게 누르면 바로 투표</span></div>`; }
        if (me.alive) act += `<p class="small sus-tip">수상한 사람 이름 옆 <b>의심</b>을 눌러요. 다시 누르면 취소예요</p>`;
        if (me.alive && me.role === '암살자' && !mi.assnUsed) act += `<div class="secret bad"><span class="lbl">암살 (하루 한 번)</span><b class="q">직업을 맞히면 바로 처형, 틀리면 내가 죽어요</b>
          <p class="small"><b>1.</b> 노릴 사람 이름을 눌러요</p><div class="assn-btns">${alive.filter(id => id !== myId && !mateIds.includes(id)).map(id => `<button type="button" class="btn ghost ${ASSN.who === id ? 'on' : ''}" data-asswho="${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div>
          <p class="small"><b>2.</b> ${ASSN.who && r.players[ASSN.who] ? `<b>${esc(nick(r, ASSN.who))}</b> 님의 역할을 눌러서 암살해요` : '그다음 역할을 눌러요'}</p><div class="assn-btns">${mi.ROLES.filter(x => !['마피아', '암살자', '스파이'].includes(x)).map(x => `<button type="button" class="btn ghost" data-assrole="${x}" ${ASSN.who ? '' : 'disabled'}>${x}</button>`).join('')}</div></div>`;
      }
      const dayPh = ['talk', 'defense', 'vote', 'will'].includes(g.phase);
      const predBox = me.alive === false && dayPh ? `<div class="secret"><span class="lbl">죽은 사람 예측</span>
          <p class="small"><b>오늘 처형될 사람</b> (맞히면 +15)</p><div class="maf-pick">${alive.filter(id => r.players[id]).map(id => `<button type="button" class="btn ${mi.pred === id ? '' : 'ghost'}" data-mpred="exec:${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div>
          <p class="small"><b>이길 팀</b> (맞히면 +30, 처음 고른 걸로)</p><div class="maf-pick">${[['m', '마피아'], ['c', '시민']].map(([k, n]) => `<button type="button" class="btn ${mi.predWin === k ? '' : 'ghost'}" data-mpred="win:${k}" ${mi.predWin ? 'disabled' : ''}>${n}</button>`).join('')}</div></div>` : '';
      const codeNow = (mi.codes[mi.codes.length - 1] || {});
      const codeBox = me.code && dayPh && codeNow.word === me.code ? `<div class="secret bad"><span class="lbl">오늘의 암호 단어 (마피아만)</span><b class="big">${esc(me.code)}</b><p class="small">${me.codeOk === codeNow.day ? '성공! 게임이 끝나면 +15점 (점수는 몰래 받아요)' : '들키지 않게 채팅에 이 단어를 넣으면 +15'}</p></div>` : '';
      const evBox = mi.ev && mi.EV[mi.ev] ? `<div class="secret maf-ev"><span class="lbl">특별한 밤 · ${esc(mi.EV[mi.ev][0])}</span><p class="small">${esc(mi.EV[mi.ev][1])}</p></div>` : '';
      const susCnt = {}; Object.values(mi.sus).forEach(t => { susCnt[t] = (susCnt[t] || 0) + 1; });
      const susLines = Object.entries(mi.sus).filter(([a, b]) => r.players[a] && r.players[b]).map(([a, b]) => `${esc(nick(r, a))} → ${esc(nick(r, b))}`);
      card = `${me.alive === false ? '<div class="secret bad"><span class="lbl">죽었어요</span><b class="q">이제 관전만 해요. 죽은 사람끼리만 보이는 채팅을 쓸 수 있어요</b></div>' : ''}
        ${mi.noVote === myId && g.phase !== 'night' ? '<div class="secret bad"><span class="lbl">숨었다 나왔어요</span><b class="q">어젯밤 숨어 있어서 오늘은 투표를 못 해요</b></div>' : ''}
        ${evBox}${codeBox}${predBox}
        ${mi.muted === myId && g.phase !== 'night' ? '<div class="secret bad"><span class="lbl">뿡!</span><b class="q">방귀를 맞아서 오늘 낮에는 말을 못 해요. 투표는 할 수 있어요</b></div>' : ''}
        <div class="secret"><span class="lbl">내 역할 · ${mi.day}일째</span><b class="big">${me.role === '암살자' ? '마피아 <small>(암살자)</small>' : esc(me.role || '관전')}</b><p class="small">${DESC[me.role] || ''}</p>
        ${mates.length ? `<p class="small">마피아 편 동료: <b>${mates.map(x => esc(nick(r, x.id)) + '(' + x.role + ')').join(', ')}</b></p>` : ''}
        ${me.lover && r.players[me.lover] ? `<p class="small lover-line">💗 연인: <b>${esc(nick(r, me.lover))}</b> · 한 명이 죽으면 둘 다 쓰러져요</p>` : ''}</div>
        ${me.role === '경찰' && (me.res || []).length ? `<span class="lbl">조사 결과</span><ul class="wordlist">${me.res.map(x => `<li><span>${x.day}일째 ${esc(x.nick)}</span><b>${x.fail ? '정전으로 실패' : x.mafia ? '마피아!' : '마피아 아님'}</b></li>`).join('')}</ul>` : ''}
        ${me.role === '탐정' && (me.dres || []).length ? `<span class="lbl">탐정 결과</span><ul class="wordlist">${me.dres.map(x => `<li><span>${x.day}일째 ${esc(x.a)} · ${esc(x.b)}</span><b>${x.fail ? '정전으로 실패' : x.same ? '같은 편' : '다른 편'}</b></li>`).join('')}</ul>` : ''}
        ${act}
        <span class="lbl">참가자</span><ul class="wordlist maf-ppl">${Object.keys(r.players).map(id => { const dead = mi.dead.includes(id), sc = susCnt[id] || 0;
          const canSus = g.phase === 'talk' && me.alive && !dead && id !== myId;
          return `<li class="${dead ? 'out' : ''} ${sc ? 'sus' : ''}"><span>${esc(nick(r, id))}${id === myId ? ' (나)' : ''}${sc ? ` <i class="sus-n">의심 ${sc}</i>` : ''}</span>${canSus ? `<button type="button" class="btn tiny ${mi.sus[myId] === id ? '' : 'ghost'}" data-msus="${esc(id)}">${mi.sus[myId] === id ? '의심 중' : '의심'}</button>` : `<b>${dead ? '죽음' : '살아 있음'}</b>`}</li>`; }).join('')}</ul>
        ${g.phase === 'talk' && susLines.length ? `<p class="small sus-lines">${susLines.join('<br>')}</p>` : ''}`;
    } else if (r.mode === 'chain') {
      const ch = Game.chainInfo(g), needTxt = ch.need.map(x => `'${esc(x)}'`).join(' 또는 ');
      const lastBtn = ch.last && ch.last.by !== myId && g.phase === 'talk' ? `<div class="who-btns"><button type="button" class="btn ghost ${(ch.last.cno || []).includes(myId) ? 'on' : ''}" data-cno="${ch.n}">'${esc(ch.last.word)}' 그런 말 없어!${(ch.last.cno || []).length ? ' ' + ch.last.cno.length : ''}</button></div>` : '';
      card = `${ch.cur === myId ? `<div class="secret bad"><span class="lbl">내 차례! ${ch.secs}초</span><b class="q">${needTxt}${roJ(ch.need[ch.need.length - 1]).slice(1)} 시작하는 말을 채팅에 써요</b></div>` : ''}
        <div class="secret"><span class="lbl">지금 단어</span><b class="big">${esc(ch.word)}</b><p class="small">다음 말은 ${needTxt}${roJ(ch.need[ch.need.length - 1]).slice(1)} 시작${ch.cur ? ` · 차례: <b>${esc(nick(r, ch.cur))}</b>` : ''}</p>${ch.bonus ? `<p class="chain-bonus">미션 글자 <b>${esc(ch.bonus)}</b> <span class="small">넣으면 +10 · 길게 쓰면 한 글자에 +2</span></p>` : ''}</div>
        ${lastBtn}
        <span class="lbl">살아 있는 사람 (${ch.alive.length})</span>
        <ul class="wordlist">${ch.alive.map(id => `<li><span>${id === ch.cur ? '▶ ' : ''}${esc(nick(r, id))}${id === myId ? ' (나)' : ''}</span><b>${id === ch.cur ? '말하는 중' : '대기'}</b></li>`).join('')}
          ${ch.out.slice().reverse().map(id => `<li class="out"><span>${esc(nick(r, id))}</span><b>탈락</b></li>`).join('')}</ul>
        <span class="lbl">이어진 말</span><p class="small chain-line">${ch.chain.map(c => esc(c.word)).join(' → ')}</p>`;
    } else if (r.mode === 'mission') {
      card = `<div class="secret"><span class="lbl">내 비밀 미션</span><b class="q">${esc(Game.missionText(s.mission))}</b>
        <p class="small">${s.done ? '<b class="ok">성공! 끝나면 +100</b>' : '진행: ' + (s.n || 0) + '회'}</p></div>
        <p class="muted small">내 말이 아니라 다른 사람 말로 판정해요. 미션이 들키지 않게!</p>`;
    } else if (r.mode === 'novel') {
      const n = Game.novelInfo(g, myId);
      const keyLine = n.key ? `<p class="small"><b>키워드</b> ${esc(n.key)}</p>` : '';
      if (g.phase === 'write' && n.writer === myId) {
        card = `<div class="secret"><span class="lbl">내 차례! 바로 앞 문장</span><b class="q">${esc(n.prev)}</b></div>${keyLine}
          ${n.need ? `<div class="secret bad"><span class="lbl">${n.kind === 'friend' ? '꼭 넣을 친구' : '꼭 넣을 단어'}</span><b class="big">${esc(n.need)}</b></div>` : ''}
          <form class="tele-form novel-form" id="novelForm" autocomplete="off">
            <textarea id="novelInput" class="grow" rows="8" maxlength="400" placeholder="다음 문장을 이어 써요" aria-label="이어 쓸 문장"></textarea>
            <button class="btn" type="submit" ${n.need ? 'disabled' : ''}>쓰기</button></form>
          <p class="small enter-warn">조심! 엔터를 누르면 바로 제출돼요. 다 쓴 다음에 눌러 주세요</p>
          ${n.need ? `<p class="small need-chk" id="needChk" data-need="${esc(n.need)}">'${esc(n.need)}'이(가) 아직 안 들어갔어요. 넣어야 쓰기 버튼이 눌려요</p>` : ''}
          <p class="muted small">${n.need ? '꼭 넣을 말을 넣어야 넘어가요. 쓰다가 시간이 끝나면 15초 더 줘요. 아무것도 안 쓰면 "방구만 뀌었다"로 넘어가요' : '시간이 지나면 "방구만 뀌었다"로 넘어가요'}</p>`;
      } else if (g.phase === 'write') {
        card = `<div class="secret"><span class="lbl">지금 쓰는 사람</span><b class="big">${esc(nick(r, n.writer))}</b>
          <p class="small typing">${n.typing ? `${n.typing}글자째 쓰는 중...` : '생각하는 중...'}</p>
          <p class="small">앞 문장은 쓰는 사람만 봐요. 내 차례가 오면 여기에 나와요</p></div>${keyLine}
          <div class="secret soft"><span class="lbl">단어 찍기</span><b class="q">이번 문장에 나올 것 같은 단어를 찍어요. 맞으면 +10</b>${n.need || n.key ? '<p class="small">꼭 넣을 말과 키워드(그 일부도)는 찍을 수 없어요</p>' : ''}
            <form class="tele-form" id="nguessForm" autocomplete="off"><input id="nguessInput" maxlength="10" placeholder="예: 방귀" aria-label="찍을 단어"><button class="btn" type="submit">찍기</button></form>
            ${n.myGuess ? `<p class="small">내가 찍은 단어: <b>${esc(n.myGuess)}</b> (다시 찍으면 바뀌어요)</p>` : ''}</div>
          ${n.need ? `<p class="small">이번에 꼭 넣을 말: <b>${esc(n.need)}</b></p>` : ''}
          <p class="small">지금까지 ${n.lines.length}문장 · 내가 쓴 문장 ${n.mine}개</p>`;
      } else {
        card = `<div class="secret"><span class="lbl">소설 완성</span><b class="q">채팅에 한 문장씩 공개되고 있어요</b>
          <p class="small">문장마다 웃김·반전·노잼을 눌러요. 다 공개되면 제일 웃긴 문장에 투표해요 (1등 +50)</p></div>
          <ol class="nlines">${n.lines.slice(0, n.shown).map((l, i) => !l.by ? '' : `<li><span>${esc(l.text)} <i class="muted">(${esc(l.nick)})</i></span>
            ${l.by === myId ? '<em class="muted small">내 문장</em>' : `<div class="nre">${n.REACTS.map(k => { const who = ((n.reacts[i] || {})[k] || []); return `<button type="button" class="${who.includes(myId) ? 'on' : ''}" data-nr="${i}:${k}">${k} ${who.length || ''}</button>`; }).join('')}</div>`}</li>`).join('')}</ol>`;
      }
    } else if (r.mode === 'worst' || r.mode === 'fake') {
      const mine = g.d.ans && g.d.ans[myId], isRep = r.mode === 'fake' && s.real, isFake = r.mode === 'fake';
      const head = r.mode === 'worst'
        ? `<div class="secret"><span class="lbl">질문 ${g.round}/${g.rounds}</span><b class="q">${esc(Game.worstQ(g))}</b></div>`
        : isRep ? `<div class="secret bad"><span class="lbl">이번엔 내가 진짜 담당! 들키지 마세요</span><b class="q">주제: ${esc(g.d.topic || '')}</b>
            <p class="small">진짜 있었던 내 이야기를 써요. 남들이 가짜에 속을수록 +10</p></div>`
        : `<div class="secret"><span class="lbl">주제: ${esc(g.d.topic || '')}</span><b class="q">진짜 있었던 일처럼 가짜 이야기를 지어내요</b>
            <p class="small">누군가 한 명은 진짜를 써요. 내 가짜에 속은 표마다 +20</p></div>`;
      const form = g.phase === 'answer' ? `<form class="tele-form" id="textForm" autocomplete="off">
          <textarea id="textInput" class="grow" rows="2" maxlength="${isFake ? 150 : 100}" placeholder="${r.mode === 'worst' ? '제일 황당한 답' : isRep ? '진짜 있었던 내 이야기 (한두 줄)' : '진짜처럼 지어낸 이야기 (한두 줄)'}" aria-label="내 답"></textarea>
          <button class="btn" type="submit">${mine ? '바꾸기' : '제출'}</button></form>
          ${mine ? `<p class="small">제출한 답: <b>${esc(mine)}</b></p>` : ''}` : '';
      card = head + form;
    } else if (r.mode === 'taboo') {
      const t = Game.tabooInfo(g);
      if (t && t.desc === myId && s.word) {
        card = `<div class="secret"><span class="lbl">내가 설명할 제시어</span><b class="big">${esc(s.word)}</b>
          <p class="small">금지어: <b>${s.ban.map(esc).join(', ')}</b></p><p class="small">채팅으로 설명해요. 제시어나 금지어를 말하면 뿡! -20</p></div>`;
      } else if (t && g.phase === 'talk') {
        card = `<div class="secret"><span class="lbl">지금 설명하는 사람</span><b class="big">${esc(nick(r, t.desc))}</b>
          <p class="small">제시어는 ${t.len}글자. 채팅으로 정답을 외쳐요! 맞히면 +30</p></div>`;
      } else card = '<p class="muted small">다음 사람 차례를 기다리는 중</p>';
    } else if (r.mode === 'liar' || r.mode === 'draw') {
      if (g.phase === 'guess' && s.caught) {
        card = `<div class="secret bad"><span class="lbl">잡혔어요! 단어를 맞히면 +50</span><b class="q">주제: ${esc(s.cat || '')}</b></div>
          <form class="tele-form" id="textForm" autocomplete="off"><input id="textInput" maxlength="20" placeholder="단어는 뭐였을까?" aria-label="단어 맞히기">
          <button class="btn" type="submit">맞히기</button></form>`;
      } else {
        card = s.liar ? `<div class="secret bad"><span class="lbl">나는 라이어!</span><b class="big">???</b><p class="small">주제: <b>${esc(s.cat || '')}</b> · 단어를 몰라요. 들키지 마세요</p></div>`
          : `<div class="secret"><span class="lbl">내 단어 · 주제 ${esc(s.cat || '')}</span><b class="big">${esc(s.word || '')}</b><p class="small">라이어만 이 단어를 몰라요. 직접 말하면 -10</p></div>`;
        if (r.mode === 'draw') {
          const di = Game.drawInfo(g), mine = di && di.drawer === myId;
          card += `<div class="draw-head">${di && di.drawer ? (mine ? `<b class="ok">내 차례! 그려요</b> <i class="pen-dot" style="background:${esc((r.players[myId] || {}).color || '#0a1633')}"></i><span class="muted small">내 펜 색</span>` : `<i class="pen-dot" style="background:${esc((r.players[di.drawer] || {}).color || '#0a1633')}"></i><b>${esc(nick(r, di.drawer))}</b> 님이 그리는 중`) : g.phase === 'vote' ? '그림을 보고 라이어를 골라요' : ''}
              ${di ? `<span class="muted small">${Math.min(di.turn + 1, di.total)}/${di.total}</span>` : ''}</div>
            <div id="drawSlot" class="draw-slot"></div>
            ${di && di.drawer ? `<div class="nre dre"><span class="lbl">이 그림</span>${di.REACTS.map(k => { const who = di.reacts ? di.reacts.k[k] || [] : [];
              return mine ? `<em>${k} ${who.length}</em>` : `<button type="button" class="${who.includes(myId) ? 'on' : ''}" data-drx="${k}">${k}${who.length ? ' ' + who.length : ''}</button>`; }).join('')}</div>` : ''}
            ${di ? `<div class="pen-key"><span class="lbl">펜 색</span>${di.order.filter(id => r.players[id]).map(id => `<span class="pk ${id === di.drawer ? 'now' : ''}"><i style="background:${esc(r.players[id].color || '#0a1633')}"></i>${esc(nick(r, id))}${id === myId ? '(나)' : ''}</span>`).join('')}</div>` : ''}
            ${mine ? `<div class="draw-tools"><span class="lbl">굵기</span>${[4, 8, 14].map(w => `<button type="button" class="btn tiny ${drawW === w ? 'on' : 'ghost'}" data-dw="${w}">${w === 4 ? '얇게' : w === 8 ? '보통' : '굵게'}</button>`).join('')}
              <button type="button" class="btn tiny ghost" data-act="undo">되돌리기</button><button type="button" class="btn tiny" data-act="drawn">다 그렸어요</button></div>` : ''}`;
        } else {
          card += `<p class="muted small">${g.phase === 'guess' ? '라이어가 단어를 맞히는 중이에요' : '단어를 직접 말하지 말고 한 마디씩 설명해요. 라이어를 맞히면 +30'}</p>`;
          // 지금까지 나온 설명을 사람별로 모아 보여 줘요
          const said = g.d.said || [];
          if (said.length) card += `<span class="lbl">지금까지 나온 설명</span><ul class="said">${(g.d.order || []).filter(id => r.players[id]).map(id => `<li><b>${esc(nick(r, id))}${id === myId ? '(나)' : ''}</b> ${said.filter(x => x.by === id).map(x => esc(x.text)).join(' / ') || '<i class="muted">아직</i>'}</li>`).join('')}</ul>`;
        }
      }
    } else if (r.mode === 'plead' || r.mode === 'debate') {
      const sp = Game.speakInfo(g);
      const who = sp && sp.speaker, side = r.mode === 'debate' && sp ? (sp.turn === 0 ? '찬성' : '반대') : '';
      const picking = r.mode === 'debate' && g.phase === 'side' && g.d.order;
      const mySide = picking && g.d.sides ? g.d.sides[myId] : '';
      card = `<div class="secret"><span class="lbl">${r.mode === 'plead' ? '주제' : '토론 주제 ' + g.round + '/' + g.rounds}</span><b class="q">${esc(sp ? sp.topic : '')}</b></div>
        ${picking ? (g.d.order.includes(myId)
          ? `<span class="lbl">나는 어느 쪽?</span><div class="side-btns"><button class="btn ${mySide === 'pro' ? 'on' : 'ghost'}" data-side="pro" type="button">찬성</button><button class="btn ${mySide === 'con' ? 'on' : 'ghost'}" data-side="con" type="button">반대</button></div>
             <p class="muted small">${mySide ? '골랐어요. 바꿀 수 있어요' : '상대도 같은 쪽을 고르면 랜덤으로 나눠요'}</p>`
          : `<p class="small"><b>${esc(nick(r, g.d.order[0]))}</b> 님과 <b>${esc(nick(r, g.d.order[1]))}</b> 님이 찬성·반대를 고르는 중이에요</p>`) : ''}
        ${r.mode === 'debate' && sp && !picking ? `<p class="small"><b>찬성</b> ${esc(nick(r, sp.order[0]))} · <b>반대</b> ${esc(nick(r, sp.order[1]))}</p>` : ''}
        ${who ? (who === myId ? `<div class="secret bad"><span class="lbl">내 차례!</span><b class="q">${r.mode === 'plead' ? '채팅으로 나를 살려야 하는 이유를 말해요' : side + ' 쪽으로 채팅으로 설득해요'}</b></div>`
          : `<p class="small">지금 말하는 사람: <b>${esc(nick(r, who))}</b>${side ? ' (' + side + ')' : ''}</p>`) : ''}
        ${r.mode === 'plead' ? `<span class="lbl">진행 순서</span><ol class="court-steps"><li class="done"><b>주제 공개</b></li><li class="${g.phase === 'talk' ? 'now' : 'done'}"><b>한 명씩 변론</b> 내 차례에 채팅으로 나를 살려야 하는 이유를 말해요</li><li class="${g.phase === 'vote' ? 'now' : g.phase === 'talk' ? '' : 'done'}"><b>투표</b> 살릴 사람 한 명을 골라요 (나는 못 골라요)</li></ol>` : ''}
        ${r.mode === 'plead' && sp ? `<ul class="wordlist">${sp.order.map((id, i) => `<li><span>${i + 1}. ${esc(nick(r, id))}</span><b>${i < sp.turn ? '끝' : i === sp.turn && g.phase === 'talk' ? '말하는 중' : g.phase === 'talk' ? '대기' : '끝'}</b></li>`).join('')}</ul>` : ''}`;
    } else if (r.mode === 'who' && g.phase === 'pick') {
      // 친구 건의(12-25): 서로 정체 정해 주기
      const wi = Game.whoInfo(g) || {}, tg = wi.pickFor && wi.pickFor[myId], tw = tg && g.sec[tg] ? g.sec[tg].who : '';
      const total = Object.keys(g.sec).filter(id => r.players[id]).length, done = Object.keys(g.sec).filter(id => r.players[id] && g.sec[id].who).length;
      card = tg ? `<div class="secret"><span class="lbl">정체 정하기</span><b class="q">${esc(nick(r, tg))} 님의 정체</b>
          <p class="muted small">${esc(nick(r, tg))} 님이 질문으로 맞혀야 할 정체를 써 주세요. 12글자까지. 사람, 동물, 물건 다 돼요</p></div>
        <form class="tele-form" id="whoPickForm" autocomplete="off">
          <input id="whoPickInput" maxlength="12" placeholder="예: 펭귄" aria-label="정체">
          <button class="btn" type="submit">${tw ? '바꾸기' : '제출'}</button></form>
        ${tw ? `<p class="small">내가 정한 정체: <b>${esc(tw)}</b></p>` : ''}
        <p class="muted small">${done}/${total}명 정함. 시간 안에 못 쓰면 랜덤으로 들어가요</p>`
        : '<p class="muted small">다른 사람들이 정체를 정하는 중이에요</p>';
    } else if (r.mode === 'who') {
      const others = Object.keys(g.sec).filter(id => id !== myId && r.players[id]);
      const wi = Game.whoInfo(g) || {}, wq = wi.q, ansBtns = (wi.ANS || []).map(a => `<button type="button" class="btn ghost ${wq && wq.answered === a ? 'on' : ''}" data-wans="${a}">${a}</button>`).join('');
      const turnBox = wq && g.phase === 'talk' ? (wq.asker === myId ? `<div class="secret bad"><span class="lbl">내 질문 차례!</span><b class="q">${esc(nick(r, wq.target))} 님에게 예/아니오로 물어봐요</b>
            ${wq.answered ? `<p class="small">대답: <b>${esc(wq.answered)}</b></p>` : ''}<div class="who-btns"><button type="button" class="btn" data-wdone="1">다 들었어 (다음 차례로)</button></div></div>`
        : wq.target === myId ? `<div class="secret bad"><span class="lbl">내가 대답할 차례!</span><b class="q">${esc(nick(r, wq.asker))} 님 질문에 대답해요</b>
            <p class="small">채팅으로 말해도 되고 버튼을 눌러도 돼요</p><div class="who-btns">${ansBtns}</div></div>`
        : `<p class="small">질문 차례: <b>${esc(nick(r, wq.asker))}</b> → <b>${esc(nick(r, wq.target))}</b>${wq.answered ? ` · 대답: <b>${esc(wq.answered)}</b>` : ''}</p>`)
        : !wi.turns && g.phase === 'talk' ? `<div class="who-btns"><span class="lbl">방금 질문에 대답</span>${ansBtns}</div>` : '';
      const fin = wi.fin || {}, finSent = g.phase === 'final' && fin[myId];
      card = turnBox + `<div class="secret"><span class="lbl">내 정체</span><b class="big">${s.done ? esc(s.who) : '???'}</b>${!s.done && s.hint ? `<p class="small hint">초성 힌트: <b>${esc(s.hint)}</b></p>` : ''}
          <p class="small">${s.done ? '맞혔어요! 남들 질문에 답해 주세요' : '나만 몰라요. 채팅으로 예/아니오 질문을 해요'}</p></div>
        ${!s.done && g.phase === 'talk' ? `<form class="tele-form" id="guessForm" autocomplete="off"><input id="guessInput" maxlength="20" placeholder="내 정체는..." aria-label="내 정체 맞히기">
          <button class="btn" type="submit">정답 맞히기</button></form><p class="muted small">처음 맞히면 +50, 그다음 +30, 틀리면 -10. 시간이 끝나면 마지막으로 한 번 더 찍을 수 있어요</p>` : ''}
        ${!s.done && g.phase === 'final' ? (finSent ? `<p class="small">마지막 찍기 제출: <b>${esc(fin[myId])}</b> · 다른 사람을 기다려요</p>`
          : `<div class="secret bad"><span class="lbl">마지막 찍기!</span><b class="q">딱 한 번만 적을 수 있어요 (맞히면 +20)</b></div>
          <form class="tele-form" id="guessForm" autocomplete="off"><input id="guessInput" maxlength="20" placeholder="내 정체는..." aria-label="마지막 찍기"><button class="btn" type="submit">마지막 찍기</button></form>`) : ''}
        <span class="lbl">다른 사람 정체</span>
        <ul class="wordlist">${others.map(id => `<li><span>${esc(nick(r, id))}</span><b>${esc(g.sec[id].who || '')}${g.sec[id].done ? ' ✓' : ''}</b></li>`).join('')}</ul>`;
    } else if (r.mode === 'bid') {
      const b = Game.bidInfo(g, myId);
      card = `<div class="secret"><span class="lbl">입찰 ${g.round}/${g.rounds}</span><b class="q">${esc(b.name)}</b>
          <p class="small">공개 힌트: 가치는 ${b.lo}~${b.hi}코인 사이</p></div>
        ${b.tip && g.phase === 'answer' ? `<div class="secret bad"><span class="lbl">나만 아는 감정 결과</span><b class="q">${esc(b.tip)}</b><p class="small">이번 라운드 감정사는 나예요. 알려 줄지, 속일지는 내 마음!</p></div>` : ''}
        <p class="small">내 코인 <b>${b.coins}</b> · 산 물건 ${b.bag.length}개 (가치 합 <b>${b.goods}</b>)</p>
        ${b.bag.length ? `<ul class="wordlist">${b.bag.map(x => `<li><span>${esc(x.name)}${x.kind === 'curse' ? ' (저주)' : x.kind === 'jackpot' ? ' (대박)' : ''}</span><b>${x.bid} → ${x.value}</b></li>`).join('')}</ul>` : ''}
        ${g.phase === 'answer' ? `<form class="tele-form" id="bidForm" autocomplete="off"><input id="bidInput" type="number" inputmode="numeric" min="0" max="${b.coins}" placeholder="0~${b.coins}" aria-label="입찰 금액">
          <button class="btn" type="submit">${b.mine != null ? '바꾸기' : '입찰'}</button></form>
          ${b.mine != null ? `<p class="small">내 입찰: <b>${b.mine}코인</b></p>` : '<p class="muted small">제일 높게 쓴 사람이 사요. 0을 쓰면 안 사요</p>'}` : '<p class="muted small">결과가 채팅에 나왔어요. 곧 다음 물건!</p>'}`;
    }
    if (Game.TEAM_MODES.includes(r.mode)) card = teamCard(r, g, myId);
    const myTeam = Game.teamOf(g, myId);
    return `<h3>내 비밀 카드${myTeam ? ` <span class="tag team-${myTeam}">${Game.TEAM_NAME[myTeam]} 팀</span>` : ''}</h3>${card}${voteBlock(r, g)}
      ${isHost ? `<div class="host-box"><span class="lbl">방장</span><p class="small">모드는 게임을 끝낸 뒤 대기실에서 바꿀 수 있어요</p>
        <button class="btn tiny ghost" data-act="end" type="button">게임 끝내기</button></div>` : ''}`;
  }


  /* ---------- 팀전 게임 4개 (룡 요청 12-28) ---------- */
  function teamCard(r, g, my) {
    const ti = Game.teamInfo(g, my); if (!ti) return '';
    const d = g.d, t = ti.my, TN = ti.TEAM_NAME, s = ti.sec || {}, o = t ? ti.otherT(t) : '';
    if (!t) return '<p class="muted small">이번 판은 구경만 해요</p>';
    const tip = `<p class="small team-tip">채팅 입력칸 옆 <b>[우리 팀]</b>을 켜면 우리 팀한테만 보여요</p>`;
    const repName = id => esc(nick(r, id)) + (id === my ? ' (나)' : '');
    if (r.mode === 'spyteam') {
      const q = d.qs[g.round - 1] || ['', [], 0], isRep = d.rep[t] === my, pk = d.pick || {};
      let h = s.spy ? `<div class="secret bad"><span class="lbl">나는 스파이!</span><b class="q">진짜 팀은 ${TN[s.real]} 팀</b><p class="small">${TN[t]} 팀 사이에 숨어 있어요. 정답(★)을 알고 있으니 티 안 나게 틀린 답으로 끌고 가요. ${TN[s.real]} 팀이 이기면 나도 이겨요</p></div>`
        : `<div class="secret"><span class="lbl">우리 팀 · ${TN[t]}</span><p class="small">우리 팀 안에 상대 팀 스파이가 한 명 숨어 있어요. 끝에 찾아내면 +40</p></div>`;
      if (g.phase === 'quiz') h += `<div class="secret"><span class="lbl">${g.round}/${g.rounds}번 문제 · 우리 대표 ${repName(d.rep[t])}</span><b class="q">${esc(q[0])}</b>
        <div class="spy-opts">${q[1].map((c, i) => `<button type="button" class="btn ${pk[t] === i ? '' : 'ghost'} ${s.spy && s.know === i ? 'spy-know' : ''}" ${isRep ? `data-sans="${i}"` : 'disabled'}>${i + 1}. ${esc(c)}${s.spy && s.know === i ? ' ★' : ''}</button>`).join('')}</div>
        <p class="small">${isRep ? '팀 채팅으로 상의하고 답을 눌러요. 시간 안에 바꿀 수 있어요' : '대표가 골라요. 팀 채팅으로 의견을 내요'}${pk[t] != null && pk[t] >= 0 ? ` · 우리 팀 선택: <b>${pk[t] + 1}번</b>` : ''}${pk[o] != null ? ' · 상대 팀은 골랐어요' : ''}</p></div>${tip}`;
      else if (g.phase === 'svote') h += `<div class="secret bad"><span class="lbl">우리 팀 스파이 찾기</span><b class="q">수상한 팀원을 눌러요</b>
        <div class="maf-pick">${Object.keys(g.teams).filter(id => g.teams[id] === t && id !== my && r.players[id]).map(id => `<button type="button" class="btn ${d.sv[my] === id ? '' : 'ghost'}" data-svote="${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div>
        <p class="small">${s.spy ? '나는 스파이라 내 표는 안 세요. 그래도 눌러서 티 안 나게 해요' : '우리 팀이 제일 많이 고른 사람이 스파이면 +40'}</p></div>`;
      else { const hs = d.hist[d.hist.length - 1]; if (hs) h += `<div class="secret"><span class="lbl">방금 문제</span><b class="q">${esc(hs.q)}</b><p class="small">정답 <b>${esc(hs.a)}</b> · 레드 ${esc(hs.R)} · 블루 ${esc(hs.B)}</p></div>`; }
      return h;
    }
    if (r.mode === 'typing') {
      const pos = 50 - d.rope / ti.TYPE_WIN * 50, mine = (d.res || {})[my];
      let h = `<div class="rope-box"><div class="rope-lbl"><b class="rr">레드</b><span>${d.rope > 0 ? '레드 쪽 ' + d.rope + '칸' : d.rope < 0 ? '블루 쪽 ' + (-d.rope) + '칸' : '가운데'} · 끝까지 ${ti.TYPE_WIN}칸</span><b class="rb">블루</b></div><div class="rope-bar"><i style="left:${pos}%"></i></div></div>`;
      if (g.phase === 'type') h += `<div class="secret"><span class="lbl">${g.round}/${g.rounds}라운드 · 그대로 쳐요</span><b class="q type-line">${esc(d.lines[g.round - 1])}</b></div>
        ${mine ? `<p class="small">냈어요! 정확도 <b>${Math.round(mine.acc * 100)}%</b> · ${mine.sec}초 · 힘 <b>${mine.pow}</b></p>` : `<form class="tele-form" id="tyForm" autocomplete="off"><input id="tyInput" maxlength="120" placeholder="여기에 쳐요 (붙여넣기 안 돼요)" aria-label="문장 치기" spellcheck="false" autocomplete="off"><button class="btn" type="submit">내기</button></form>
        <p class="muted small">빨리, 정확하게 칠수록 힘이 세요. 엔터로 내요</p>`}`;
      else h += `<p class="small">곧 다음 문장이 나와요</p>`;
      return h;
    }
    if (r.mode === 'land') {
      const N = ti.LAND_N, myTurn = d.team === t, isRep = g.phase === 'pick' && d.rep === my, cur = d.cells[d.cur];
      const cells = d.cells.map((c, i) => { const own = c.o === 'R' ? 'own-r' : c.o === 'B' ? 'own-b' : c.o === 'X' ? 'own-x' : '';
        return `<button type="button" class="lcell ${own} ${i === d.cur ? 'cur' : ''} k-${esc(c.k)}" ${isRep && !c.o ? `data-lpick="${i}"` : 'disabled'}><span>${esc(c.k)}</span><b>${c.v}</b></button>`; }).join('');
      const grid = `<div class="land-grid" style="grid-template-columns:repeat(${N},1fr)">${cells}</div>
        <p class="small land-score"><b class="rr">레드 ${d.cells.filter(c => c.o === 'R').length}칸</b> · <b class="rb">블루 ${d.cells.filter(c => c.o === 'B').length}칸</b> · ${d.turn + 1}/${g.rounds}번째 차례</p>`;
      let h = '';   // 문제·차례 안내를 판보다 위에 (휴대폰에서 스크롤 안 해도 보이게)
      if (g.phase === 'pick') h += `<div class="secret ${isRep ? 'bad' : ''}"><span class="lbl">${TN[d.team]} 팀 차례 · 대표 ${repName(d.rep)}</span><b class="q">${isRep ? '판에서 칸을 눌러 골라요 (15초)' : myTurn ? '대표가 칸을 골라요. 팀 채팅으로 상의해요' : '상대 팀이 칸을 고르는 중이에요'}</b></div>`;
      else if (cur && (g.phase === 'solve' || g.phase === 'steal')) { const mine = (g.phase === 'solve') === myTurn;
        h += `<div class="secret ${mine ? 'bad' : ''}"><span class="lbl">${esc(cur.k)} · ${cur.v}점 · ${g.phase === 'steal' ? TN[ti.otherT(d.team)] + ' 팀 가로채기!' : TN[d.team] + ' 팀이 풀어요'}</span><b class="q">${esc(cur.q)}</b><p class="small">${mine ? '채팅에 답을 써요. 우리 팀 채팅으로 쓰면 상대 팀은 못 봐요' : g.phase === 'solve' ? '못 맞히면 우리 팀이 가로챌 수 있어요' : '상대 팀이 가로채는 중이에요'}</p></div>`; }
      return h + grid + tip;
    }
    if (r.mode === 'tbid') {
      const it = d.items[g.round - 1] || {}, isRep = g.phase === 'tbid' && d.rep[t] === my, bids = d.bids || {};
      let h = `<div class="tbid-wal"><span class="rr">레드 지갑 <b>${d.wallet.R}</b></span><span class="rb">블루 지갑 <b>${d.wallet.B}</b></span>${d.dump[t] ? '<span class="small">떠넘기기 카드 1장</span>' : '<span class="small">떠넘기기 씀</span>'}</div>`;
      if (g.phase === 'tbid') h += `<div class="secret"><span class="lbl">경매 ${g.round}/${g.rounds} · 우리 대표 ${repName(d.rep[t])}</span><b class="q">${esc(it.name)}</b><p class="small">공개 힌트: ${it.lo}~${it.hi}코인</p></div>
        ${s.tip ? `<div class="secret bad"><span class="lbl">감정 결과 (나만 알아요)</span><b class="q">${esc(s.tip)}</b><p class="small">팀 채팅으로 알려 줄지는 내 마음이에요</p></div>` : ''}
        ${isRep ? `<form class="tele-form" id="tbForm" autocomplete="off"><input id="tbInput" type="number" min="0" max="${d.wallet[t]}" step="10" placeholder="입찰 금액 (0이면 안 사요)" aria-label="입찰 금액"><button class="btn" type="submit">${bids[t] != null && bids[t] >= 0 ? '바꾸기' : '입찰'}</button></form>` : ''}
        <p class="small">${bids[t] != null && bids[t] >= 0 ? `우리 팀 입찰: <b>${bids[t]}코인</b>` : isRep ? '팀 채팅으로 상의하고 금액을 써요' : '대표가 금액을 써요. 팀 채팅으로 의견을 내요'}${bids[o] != null ? ' · 상대 팀은 냈어요' : ''}</p>${tip}`;
      else if (g.phase === 'dump') h += d.win === t ? `<div class="secret bad"><span class="lbl">저주받은 물건을 샀어요!</span><b class="q">100코인을 내고 ${TN[o]} 팀에 떠넘길까요?</b><div class="maf-pick"><button type="button" class="btn" data-tdump="1">떠넘기기</button></div></div>` : `<p class="small">${TN[d.win]} 팀이 떠넘기기를 고민 중이에요</p>`;
      else h += `<p class="small">곧 다음 물건이 나와요</p>`;
      h += `<span class="lbl">산 물건</span><ul class="wordlist">${['R', 'B'].map(x => `<li><span>${TN[x]}</span><b>${d.bag[x].map(b => esc(b.name) + (b.value != null && g.phase !== 'tbid' ? '(' + b.value + ')' : '')).join(', ') || '없음'}</b></li>`).join('')}</ul>`;
      return h;
    }
    return '';
  }

  /* ---------- 판 게임 화면 (룡 요청 12-26): 네모난 판 + 판 안의 자리·손패, 오른쪽 정보 칸 ---------- */
  let DSEL = '';   // 뿡 결투장에서 고른 카드
  const SEATS = { 1: [[50, 15]], 2: [[30, 15], [70, 15]], 3: [[11, 38], [50, 15], [89, 38]], 4: [[11, 42], [33, 15], [67, 15], [89, 42]],
    5: [[10, 45], [21, 16], [50, 15], [79, 16], [90, 45]], 6: [[10, 46], [14, 18], [38, 14], [62, 14], [86, 18], [90, 46]] };
  function seatXY(i, m) {
    if (isMob()) {   // 룡 요청(12-26): 휴대폰은 판이 좁아서 자리를 안쪽으로 모아 캐릭터가 판 밖으로 안 나가게
      const M = { 1: [[50, 12]], 2: [[28, 12], [72, 12]], 3: [[17, 34], [50, 12], [83, 34]], 4: [[16, 36], [37, 12], [63, 12], [84, 36]], 5: [[15, 38], [24, 12], [50, 22], [76, 12], [85, 38]], 6: [[15, 40], [17, 14], [40, 9], [60, 23], [83, 14], [85, 40]] };
      if (M[m]) return M[m][i];
      const cols = Math.ceil(m / 2), row = i < cols ? 0 : 1, k = row ? i - cols : i, n = row ? m - cols : cols;
      return [12 + (k + 0.5) * 76 / n, row ? 27 : 10];
    }
    if (SEATS[m]) return SEATS[m][i];
    const L = 32 + 80 + 32, d = (i + 0.5) / m * L;
    if (d < 32) return [10, 47 - d]; if (d < 112) return [10 + (d - 32), 14]; return [90, 15 + (d - 112)];
  }
  const hearts = (n, max) => '<span class="thp">' + '♥'.repeat(Math.max(0, n)) + '<i>' + '♥'.repeat(Math.max(0, max - n)) + '</i></span>';
  function tSeats(r, order, opt) {
    const my = Net.myId, mi = order.indexOf(my), others = mi >= 0 ? order.slice(mi + 1).concat(order.slice(0, mi)) : order.slice();
    return others.map((id, i) => {
      const p = r.players[id] || { nick: '나간 사람', color: '#a0a7b8' }, [x, y] = seatXY(i, others.length), o = opt(id) || {};
      return `<div class="tseat ${o.turn ? 'turn' : ''} ${o.ko ? 'ko' : ''} ${o.tgt ? 'tgt' : ''}" style="left:${x}%;top:${y}%" ${o.tgt ? `data-dt="${esc(id)}" role="button" tabindex="0"` : ''}>
        <span class="tav">${avatar(p.color, o.ko ? 'cry' : o.turn ? 'grin' : 'smile', false, p.acc, o.ko ? '' : p.face)}</span>
        <span class="tnm">${esc(p.nick)}</span>${o.n != null ? `<span class="tcnt">🂠 ${o.n}</span>` : ''}${o.sub || ''}</div>`;
    }).join('');
  }
  function tInfo(r, g, body) {
    const isHost = r.host === Net.myId;
    return `<div class="tbl-info">${body}${isHost ? `<div class="host-box"><span class="lbl">방장</span><button class="btn tiny ghost" data-act="end" type="button">게임 끝내기</button></div>` : ''}</div>`;
  }
  function tCard(k, ic, name, desc, attrs, cls) { return `<button type="button" class="tcard ${k} ${cls || ''}" ${attrs || ''}><span class="ic">${ic}</span><b>${esc(name)}</b><span class="ds">${esc(desc)}</span></button>`; }
  function tableView(r, g) {
    const my = Net.myId, s = g.sec[my] || {}, d = g.d || {};
    if (r.mode === 'luck') return luckView(r, g);
    if (r.mode === 'b31') {
      const cur = d.order[d.turn], mine = cur === my && g.phase === 'play', pct = Math.min(100, Math.round(d.total * 100 / Game.B31_MAX));
      const nextId = d.order[(((d.turn + d.dir) % d.order.length) + d.order.length) % d.order.length];
      const seats = tSeats(r, d.order, id => ({ turn: id === cur, n: (d.handN || {})[id], sub: `<span class="tmark">${'💨'.repeat(d.marks[id] || 0) || '&nbsp;'}</span>` }));
      const hand = (s.hand || []).map(c => tCard(c.v ? 'num' : c.t === 'minus' ? 'atk' : c.t === 'zero' ? 'heal' : 'def', c.v ? c.v : { rev: '↩', skip: '⏭', zero: '0', minus: '−5', fix: '31' }[c.t], c.v ? '+' + c.v : Game.B31_SP[c.t][0], c.v ? `합계 ${d.total + c.v}` : Game.B31_SP[c.t][1],
        `data-b31="${esc(c.id)}" ${mine ? '' : 'disabled'}`, c.v && d.total + c.v > Game.B31_MAX ? 'danger' : '')).join('');
      const board = `<div class="tbl b31"><div class="felt"></div>${seats}
        <div class="tcenter"><div class="b31-total ${pct >= 80 ? 'hot' : ''}">${d.total}<small>/ ${Game.B31_MAX} 넘으면 뿡!</small></div><div class="b31-meter"><div style="width:${pct}%"></div></div>
          <p class="tsmall">방향 ${d.dir > 0 ? '↻' : '↺'} · 지금 ${esc(nick(r, cur))} 님 · 다음 ${esc(nick(r, nextId))} 님${d.last ? ` · 방금 ${esc(d.last.by)}: ${esc(d.last.name)}` : ''}</p></div>
        <div class="tlog">${g.phase === 'pause' ? esc((d.log || []).slice(-1)[0] || '') + ' · 잠깐 쉬고 다시 시작해요' : mine ? '내 차례! 카드 한 장을 눌러서 내요' : esc(nick(r, cur)) + ' 님 차례예요'}</div>
        <div class="thand"><span class="tlbl">내 손패${d.marks[my] ? ' · 뿡 ' + d.marks[my] + '번' : ''}</span>${hand || '<span class="tsmall">구경 중이에요</span>'}</div></div>`;
      return `<div class="tbl-wrap">${board}${tInfo(r, g, `<h3>뿡 31 · ${g.round}/${g.rounds}라운드</h3><p class="small">합계가 ${Game.B31_MAX}을 넘기는 사람이 뿡! 맞아요. 뿡이 ${g.rounds}번 터지면 끝나요</p>
        <span class="lbl">뿡 맞은 횟수</span><ul class="trank">${d.order.map(id => `<li class="${id === cur ? 'on' : ''}"><span>${esc(nick(r, id))}</span><b>${d.marks[id] || 0}번</b></li>`).join('')}</ul>
        <span class="lbl">특수 카드</span><ul class="tlegend">${Object.entries(Game.B31_SP).map(([k, v]) => `<li><b>${v[0]}</b> ${v[1]}</li>`).join('')}</ul>
        <p class="tsmall">빨간 테두리 카드는 내면 ${Game.B31_MAX}을 넘겨요. 숫자로 딱 ${Game.B31_MAX}을 맞추면 +20</p>`)}</div>`;
    }
    if (r.mode === 'duel') {
      const cur = d.order[d.turn], C = Game.DUEL_CARDS, p = d.pend, mine = cur === my && g.phase === 'play' && d.alive[my];
      const selC = DSEL && (s.hand || []).find(c => c.id === DSEL); if (DSEL && (!selC || !mine)) DSEL = '';
      const needT = selC && Game.DUEL_TARGET.includes(selC.k);
      const seats = tSeats(r, d.order, id => ({ turn: id === cur, ko: !d.alive[id], tgt: needT && d.alive[id] && id !== my && (selC.k !== 'steal' || (d.handN || {})[id]), n: d.alive[id] ? (d.handN || {})[id] : null,
        sub: (d.alive[id] ? hearts(d.hp[id], Game.DUEL_HP) : '<span class="teq">쓰러짐</span>') + (d.eq[id] ? '<span class="teq">😷 방독면</span>' : '') + (p && p.left.includes(id) ? '<span class="teq warn">막는 중…</span>' : '') }));
      const last = d.last && C[d.last.k];
      const iReact = g.phase === 'react' && p && p.left.includes(my);
      const blocks = iReact ? (s.hand || []).filter(c => c.k === 'block' || (c.k === 'reflect' && p.type === 'bang')) : [];
      const hand = (s.hand || []).map(c => { const k = C[c.k]; const usable = mine && !['block', 'reflect'].includes(c.k) && !(c.k === 'bang' && d.bangs >= d.bangMax) && !(c.k === 'heal' && d.hp[my] >= Game.DUEL_HP) && !(c.k === 'mask' && d.eq[my]);
        return tCard(k[2], k[3], k[0], k[1], `data-dc="${esc(c.id)}" ${usable ? '' : 'disabled'}`, c.id === DSEL ? 'sel' : ''); }).join('');
      const logTxt = iReact ? '' : g.phase === 'react' && p ? `${esc(nick(r, p.from))} 님의 ${p.type === 'bomb' ? '냄새 폭탄' : '뿡!'} · ${p.left.map(id => esc(nick(r, id))).join(', ')} 님이 막을지 고르는 중`
        : needT ? `누구에게 ${esc(C[selC.k][0])}? 판에서 사람을 눌러요 (카드를 다시 누르면 취소)` : mine ? `내 차례! 카드를 눌러서 내요 · 뿡!은 ${Math.max(0, d.bangMax - d.bangs)}번 더` : esc((d.log || []).slice(-1)[0] || nick(r, cur) + ' 님 차례예요');
      const reactBox = iReact ? `<div class="treact"><b>${esc(nick(r, p.from))} 님의 ${p.type === 'bomb' ? '냄새 폭탄!' : '뿡!'}</b><span class="tsmall">막을 카드를 고르거나 그냥 맞아요</span>
          <div class="trow">${blocks.map(c => `<button type="button" class="btn" data-drx="${esc(c.id)}">${C[c.k][3]} ${C[c.k][0]}</button>`).join('')}<button type="button" class="btn ghost" data-drx="-">그냥 맞기</button></div></div>` : '';
      const pk = s.peek && s.peek.until > Date.now() ? `<div class="secret"><span class="lbl">엿보기 · ${esc(s.peek.nick)} 님 손패</span><p class="small">${s.peek.cards.map(k => C[k][3] + ' ' + C[k][0]).join(', ') || '없음'}</p></div>` : '';
      const board = `<div class="tbl duel"><div class="felt"></div>${seats}
        <div class="tcenter row"><div class="tdeck">덱 ${d.deckN || 0}장</div>${last ? `<div class="tcard big ${last[2]}"><span class="ic">${last[3]}</span><b>${last[0]}</b><span class="ds">${esc(d.last.by)}${d.last.to ? ' → ' + esc(d.last.to) : ''}</span></div>` : '<div class="tdeck empty">아직 낸 카드 없음</div>'}</div>
        ${logTxt ? `<div class="tlog">${logTxt}</div>` : ''}${reactBox}
        <div class="thand"><span class="tlbl">내 손패${d.alive[my] != null ? ' · ' + (d.alive[my] ? hearts(d.hp[my], Game.DUEL_HP) : '쓰러짐') + (d.eq[my] ? ' · 😷' : '') : ''}</span>${hand || '<span class="tsmall">카드가 없어요</span>'}
          ${mine ? '<div class="tact"><button type="button" class="btn ghost" data-dend="1">차례 끝</button></div>' : ''}</div></div>`;
      const gl = s.goal ? Game.goalText(r, s.goal) : '';
      return `<div class="tbl-wrap">${board}${tInfo(r, g, `${gl ? `<div class="secret bad"><span class="lbl">나만 아는 비밀 목표</span><b class="q">${esc(gl)}</b>${s.goal.was ? `<p class="small">처음 목표 "${esc(s.goal.was)}"는 이룰 수 없게 돼서 바뀌었어요</p>` : ''}</div>` : ''}${pk}
        <span class="lbl">차례 순서</span><p class="small torder">${d.order.map(id => `<span class="${id === cur ? 'on' : ''} ${d.alive[id] ? '' : 'ko'}">${esc(nick(r, id))}</span>`).join(' → ')}</p>
        <span class="lbl">카드 종류</span><ul class="tlegend">${Object.values(C).map(v => `<li>${v[3]} <b>${v[0]}</b> ${v[1]}</li>`).join('')}</ul>
        <p class="tsmall">내 차례에 2장 뽑아요. 차례가 끝나면 손패는 체력 수만큼만 남아요. 쓰러뜨리면 +20, 비밀 목표 +80</p>`)}</div>`;
    }
    if (r.mode === 'board') {
      const cur = d.order[d.turn], I = Game.BOARD_INFO, e = d.ev, me = e && e.by === my;
      const cellRC = i => i <= 9 ? [1, i + 1] : i <= 15 ? [i - 8, 10] : i <= 24 ? [7, 10 - (i - 15)] : [7 - (i - 24), 1];
      const pawns = {}; d.order.forEach(id => { (pawns[d.pos[id]] = pawns[d.pos[id]] || []).push(id); });
      const cells = Game.BOARD_CELLS.map((k, i) => { const [rr, cc] = cellRC(i);
        return `<div class="bcell c-${k} ${d.pos[cur] === i ? 'now' : ''}" style="grid-row:${rr};grid-column:${cc}"><i>${I[k][1]}</i><span>${I[k][0]}</span>
          <div class="bpawns">${(pawns[i] || []).map(id => `<span class="bpawn ${id === cur ? 'on' : ''}" style="background:${esc((r.players[id] || {}).color || '#ccc')}" title="${esc(nick(r, id))}"></span>`).join('')}</div></div>`; }).join('');
      let mid = '';
      const dice = d.dice ? `<div class="bdice" data-n="${d.dice.n}">${['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][d.dice.v - 1]}<small>${esc(nick(r, d.dice.by))} 님 ${d.dice.v}</small></div>` : '';
      if (g.phase === 'roll') mid = cur === my ? `<button type="button" class="btn big" data-broll="1">🎲 주사위 굴리기</button><p class="tsmall">12초 안에 안 누르면 저절로 굴려요</p>` : `<p class="bturn">${esc(nick(r, cur))} 님이 주사위를 굴릴 차례예요</p>`;
      else if (e) {
        const head = `<small>${I[e.k][1]} ${I[e.k][0]} 칸 · ${esc(nick(r, e.by))} 님</small><b>${esc(e.text)}</b>`;
        if (g.phase === 'swap') mid = `<div class="bev">${head}${me ? `<div class="trow">${d.order.filter(id => id !== my && r.players[id]).map(id => `<button type="button" class="btn tiny" data-bsw="${esc(id)}">${esc(nick(r, id))}</button>`).join('')}</div>` : '<p class="tsmall">고르는 중이에요</p>'}</div>`;
        else if (g.phase === 'mission') { const y = Object.keys(e.yes).length, n = Object.keys(e.no).length;
          mid = `<div class="bev">${head}<p class="tsmall">채팅으로 해 보고, 다른 사람이 👍/👎를 눌러요. 👍가 많으면 코인 +30</p>${me ? `<p class="tsmall">👍 ${y} · 👎 ${n}</p>` : `<div class="trow"><button type="button" class="btn ${e.yes[my] ? '' : 'ghost'}" data-bv="1">👍 성공 ${y}</button><button type="button" class="btn ${e.no[my] ? '' : 'ghost'}" data-bv="0">👎 실패 ${n}</button></div>`}</div>`; }
        else if (g.phase === 'answer') { const mineA = d.ans && d.ans[my];
          mid = `<div class="bev">${head}<p class="tsmall">${esc(nick(r, e.by))} 님과 같은 답이면 둘 다 코인 +20</p>${mineA ? `<p class="small">내 답: <b>${esc(mineA)}</b></p>` : `<form class="tele-form" id="teleForm" autocomplete="off"><input id="teleInput" maxlength="20" placeholder="내 답" aria-label="텔레파시 답"><button class="btn" type="submit">제출</button></form>`}</div>`; }
        else mid = `<div class="bev">${head}${e.result ? `<p class="small">${esc(e.result)}</p>` : ''}</div>`;
      }
      const board = `<div class="tbl board"><div class="bgrid">${cells}<div class="bmid">${dice}${mid}<p class="tsmall blog">${esc((d.log || []).slice(-1)[0] || '')}</p></div></div></div>`;
      const rank = d.order.slice().sort((a, b) => (d.coins[b] || 0) - (d.coins[a] || 0));
      return `<div class="tbl-wrap">${board}${tInfo(r, g, `<h3>뿡망 보드 · ${Math.min(g.round, g.rounds)}/${g.rounds}라운드</h3>
        <span class="lbl">순위</span><ul class="trank">${rank.map(id => `<li class="${id === cur ? 'on' : ''}"><span><i class="bdot" style="background:${esc((r.players[id] || {}).color || '#ccc')}"></i>${esc(nick(r, id))}</span><b>🪙 ${d.coins[id] || 0}</b></li>`).join('')}</ul>
        <span class="lbl">칸 종류</span><ul class="tlegend">${Object.values(I).map(v => `<li>${v[1]} <b>${v[0]}</b> ${v[2]}</li>`).join('')}</ul>`)}</div>`;
    }
    return '';
  }

  function sideResult(r, g) {
    const res = g.result || { rows: [], titles: [] }, isHost = r.host === Net.myId;
    const title = id => res.titles.filter(t => t.id === id).map(t => `<span class="tag ${t.t === '오늘의 뿡' ? 'low' : 'mvp'}">${t.t}</span>`).join('');
    // 이미지로 저장은 남길 거리가 있는 모드에만 (소설 이어쓰기, 최악의 답변, 입 털기 대회)
    const img = g.record && IMG_MODES.includes(g.record.mode);
    const story = g.record ? `<div class="story-box">${recordBody(g.record, ['점수', '흑역사'])}
        ${img ? '<div class="story-btns"><button class="btn tiny" data-act="saveImg" type="button">이미지로 저장</button></div>' : ''}</div>` : '';
    const tsc = res.teams ? `<div class="team-score"><span class="t-R ${res.teams.R > res.teams.B ? 'win' : ''}">레드 ${res.teams.R}</span><b>vs</b><span class="t-B ${res.teams.B > res.teams.R ? 'win' : ''}">블루 ${res.teams.B}</span></div>` : '';
    // 그림 게임 3개: 결과에 그림 모아 보기 (룡 요청 12-24)
    const d = g.d || {};
    // 룡 요청(12-24): 그림은 하나씩, 또는 전부 한 장으로 이미지 저장
    artList = [];
    const fig = (pic, base, capHtml, capText, cls) => { artList.push({ pic, base, cap: capText }); const i = artList.length - 1;
      return `<figure class="gal-i ${cls || ''}">${picTag(pic, base)}<figcaption>${capHtml}</figcaption><button type="button" class="btn tiny ghost" data-savepic="${i}">이 그림 저장</button></figure>`; };
    let art = r.mode === 'doodle' && d.hist ? d.hist.map((h, i) => `<span class="lbl">${i + 1}라운드 낙서 완성</span><div class="gal">${h.items.map(x => fig(x.pic, h.squig, `<b>${esc(x.nick)}</b>${x.title ? ' · ' + esc(x.title) : ''}<br><span class="muted small">${x.votes}표${x.win ? ' · 1등' : ''}</span>`, `${x.nick}${x.title ? ' · ' + x.title : ''}`, x.win ? 'on' : '')).join('')}</div>`).join('')
      : r.mode === 'blind' && d.hist ? `<span class="lbl">안 보고 그린 그림</span><div class="gal">${d.hist.map(x => fig(x.pic, [], `<b>${esc(x.nick)}</b> · ${esc(x.word)}<br><span class="muted small">${x.by ? esc(x.by) + ' 님이 맞힘' : '아무도 못 맞힘'}</span>`, `${x.nick} · ${x.word}`)).join('')}</div>`
      : r.mode === 'relay' && d.chains ? d.chains.map((c, i) => `<span class="lbl">${i + 1}. 처음 제시어 '${esc(c.start)}'</span><div class="chain-show">${c.items.map(x => x.kind === 'pic' ? fig(x.pic, [], `${esc(x.nick)} 님 그림`, `${i + 1}. ${c.start} · ${x.nick} 님 그림`) : `<p class="chain-txt"><b>${esc(x.nick)}</b> "${esc(x.text)}"</p>`).join('<span class="chain-arrow">↓</span>')}</div>`).join('') : '';
    if (r.mode === 'draw' && d.hist) d.hist.filter(h => h.pic && h.pic.length).forEach((h, i) => artList.push({ pic: h.pic.map(x => ({ c: x.c, w: x.w, t: 'pen', pts: x.p })), base: [], cap: `${i + 1}라운드 · 단어 '${h.word}' · 라이어 ${h.liar}` }));
    if (artList.length) art += `<div class="story-btns art-btns"><button class="btn tiny" type="button" data-saveall="1">그림 전부 한 장으로 저장</button></div>`;
    // 그림 라이어: 라운드마다 완성 그림과 누가 무슨 색으로 그렸는지
    const pics = r.mode === 'draw' && g.d && g.d.hist ? g.d.hist.filter(h => h.pic && h.pic.length).map((h, i) => {
      const who = []; h.pic.forEach(x => { if (!who.some(w => w.by === x.by)) who.push({ by: x.by, c: x.c }); });
      const lines = h.pic.map(x => x.p.length === 1 ? `<circle cx="${x.p[0][0]}" cy="${x.p[0][1]}" r="${x.w}" fill="${esc(x.c)}"/>`
        : `<polyline points="${x.p.map(q => q[0] + ',' + q[1]).join(' ')}" fill="none" stroke="${esc(x.c)}" stroke-width="${x.w * 2}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
      return `<div class="pic-box"><p class="pic-cap"><b>${i + 1}라운드</b> · 단어 '${esc(h.word)}' · 라이어 ${esc(h.liar)}</p>
        <svg viewBox="0 0 1000 1000" class="pic-svg">${lines}</svg>
        <div class="pen-key">${who.map(w => `<span class="pk"><i style="background:${esc(w.c)}"></i>${esc(w.by)}</span>`).join('')}</div>
        <button type="button" class="btn tiny ghost" data-savepic="${i}">이 그림 저장</button></div>`;
    }).join('') : '';
    const myRp = r.mode === 'rpaper' && (d.hist || []).some(h => h.toId === Net.myId) ? `<div class="story-btns art-btns rp-save"><span class="lbl">내가 받은 롤링페이퍼를 한 장으로</span><button class="btn tiny" type="button" data-myrp="1">내 롤링페이퍼 저장 (이름 넣기)</button><button class="btn tiny ghost" type="button" data-myrp="0">이름 빼고 저장</button></div>` : '';
    return `<h3>결과</h3>${tsc}${myRp}${story}${art}${pics ? `<span class="lbl">누가 뭘 그렸을까</span>${pics}` : ''}
      <ol class="rank">${res.rows.map(x => `<li><span class="nm">${esc(x.nick)}</span>${title(x.id)}<b>${x.pts > 0 ? '+' : ''}${x.pts}</b><span class="muted small">누적 ${x.total}</span></li>`).join('')}</ol>
      <span class="lbl">흑역사 기록</span>
      <ul class="blackbook">${g.log.length ? g.log.slice(-8).map(l => `<li><b>${esc(l.who)}</b> "${esc(l.text)}" <span class="muted small">${esc(l.why)}</span></li>`).join('')
        : '<li class="muted small">이번 판은 깨끗했어요. 채팅 말풍선의 박제 버튼으로 남길 수 있어요</li>'}</ul>
      ${isHost ? '<button class="btn big" data-act="back" type="button">대기실로</button>' : '<p class="muted center-note">방장이 대기실로 돌아가길 기다리는 중</p>'}`;
  }

  // 펜 굵기 바 (룡 요청 12-24): 1~40, 다시 그리지 않고 숫자와 점만 바꿔요
  document.addEventListener('input', e => {
    if (e.target.id !== 'skSize') return;
    SK.w = Math.max(1, Math.min(40, Math.round(+e.target.value) || 8));
    const px = SK.w * 2; if ($('skSizeVal')) $('skSizeVal').textContent = px + 'px';
    if ($('skDot')) $('skDot').style.width = $('skDot').style.height = Math.min(40, px) + 'px';
  });
  // 소설: 쓰는 동안 글자 수만 1초에 한 번 보내요 (내용은 안 보내요)
  let typeSent = 0, typeT = 0;
  // 룡 요청(12-24): 긴 문장도 다 보이게 입력칸이 글에 맞춰 늘어나요. 엔터는 보내기, 줄바꿈은 안 써요
  function growTa(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 4, el.id === 'novelInput' ? 520 : 220) + 'px'; }
  $('sidePanel').addEventListener('input', e => { if (e.target.matches && e.target.matches('textarea.grow')) growTa(e.target); });
  $('sidePanel').addEventListener('keydown', e => {
    if (e.target.matches && e.target.matches('textarea.grow') && e.key === 'Enter' && !e.isComposing) {
      e.preventDefault(); const f = e.target.closest('form'); if (f) f.requestSubmit();
    }
  });
  $('sidePanel').addEventListener('input', e => {
    if (e.target.id !== 'novelInput') return;
    const nc = $('needChk');
    if (nc) { const need = nc.dataset.need, ok = Game.novelHas(e.target.value, need), btn = e.target.form.querySelector('button[type=submit]');
      if (btn) btn.disabled = !ok; nc.classList.toggle('ok', ok);
      nc.textContent = ok ? `'${need}' 들어갔어요 ✓` : `'${need}'이(가) 아직 안 들어갔어요. 넣어야 쓰기 버튼이 눌려요`; }
    if (!e.isTrusted) return;   // 다시 그릴 때 보낸 가짜 입력은 글자 수를 안 보내요
    clearTimeout(typeT);
    const send = () => { typeSent = Date.now(); Net.act('ntype', [...e.target.value].length); };
    if (Date.now() - typeSent > 1000) send(); else typeT = setTimeout(send, 1000);
  });
  $('sidePanel').addEventListener('click', e => {
    const st = e.target.closest('[data-dt]');   // 뿡 결투장: 고른 카드를 판 위의 사람에게
    if (st && DSEL) { SFX.click(); const c = DSEL; DSEL = ''; Net.act('dplay', { c, t: st.dataset.dt }); return; }
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    SFX.click();
    if (b.dataset.mtab) { modeTab = b.dataset.mtab; const r = Net.room(); if (r) renderSide(r); }
    else if (b.dataset.mode) Net.setMode(b.dataset.mode);
    else if (b.dataset.anon) Net.setVoteAnon(b.dataset.anon === '1');
    else if (b.dataset.secs) Net.setSecs(+b.dataset.secs);
    else if (b.dataset.banpick) Net.setBanPick(b.dataset.banpick === '1');
    else if (b.dataset.whofree) Net.setWhoFree(b.dataset.whofree === '1');
    else if (b.dataset.whoopt) { const k = b.dataset.whoopt, v = b.dataset.v; Net.setWhoOpt(k, k === 'lv' || k === 'sgen' || k === 'bsize' || k === 'blines' || k === 'bgen' || k === 'acat' ? v : v === '1'); }
    else if (b.dataset.mhide) Net.act('mhide', b.dataset.mhide === '1');
    else if (b.dataset.sans) Net.act('sans', +b.dataset.sans);
    else if (b.dataset.svote) Net.act('svote', b.dataset.svote);
    else if (b.dataset.lpick) Net.act('lpick', +b.dataset.lpick);
    else if (b.dataset.tdump) Net.act('tdump', 1);
    else if (b.dataset.msus) { const r = Net.room(), mi = r && r.game && Game.mafiaInfo(r.game, Net.myId); Net.act('msus', mi && mi.sus[Net.myId] === b.dataset.msus ? '' : b.dataset.msus); }
    else if (b.dataset.mpred) { const [k, v] = b.dataset.mpred.split(':'); Net.act('mpred', k === 'exec' ? { k, id: v } : { k, t: v }); }
    else if (b.dataset.mafopt) { if (Net.setWhoOpt) Net.setWhoOpt('maf' + b.dataset.mafopt, b.dataset.v === '1'); }
    else if (b.dataset.mrole) { const r = Net.room(); if (r && Net.setMafRoles) { const all = ['암살자', '스파이', '사기꾼', '군인', '방귀쟁이', '기자', '정치인', '영매', '탐정', '겁쟁이', '연인'], cur = Array.isArray(r.mafRoles) ? r.mafRoles : all; Net.setMafRoles(cur.includes(b.dataset.mrole) ? cur.filter(x => x !== b.dataset.mrole) : cur.concat(b.dataset.mrole)); } }
    else if (b.dataset.wans) Net.act('wans', b.dataset.wans);
    else if (b.dataset.wdone) Net.act('wdone', 1);
    else if (b.dataset.cnext) Net.act('cnext', 1);
    else if (b.dataset.sktool) { SK.tool = b.dataset.sktool; skRerender(); }
    else if (b.dataset.skcolor) { SK.color = b.dataset.skcolor; if (SK.tool === 'eraser') SK.tool = 'pen'; skRerender(); }
    else if (b.dataset.skw) { SK.w = +b.dataset.skw; skRerender(); }
    else if (b.dataset.skundo) { SK.strokes.pop(); drawSketch(); }
    else if (b.dataset.skclear) { if (SK.strokes.length) ask('그림을 다 지울까요?', '다 지우기').then(ok => { if (ok) { SK.strokes = []; drawSketch(); } }); }
    else if (b.dataset.sksend) sendSketch();
    else if (b.dataset.cno) Net.act('cno', +b.dataset.cno);
    else if (b.dataset.maf) { const [t, id] = b.dataset.maf.split(':'); Net.act(t, id); }
    else if (b.dataset.music) Net.setMusic(+b.dataset.music);
    else if (b.dataset.max) { const r = Net.room(); maxDraft = Math.max(2, Math.min(12, +b.dataset.max)); if (r && maxDraft === r.max) maxDraft = null; renderRoom(); }
    else if (b.dataset.maxok) { if (maxDraft != null) Net.setMax(maxDraft); maxDraft = null; renderRoom(); }
    else if (b.dataset.maxno) { maxDraft = null; renderRoom(); }
    else if (b.dataset.rounds) Net.setRounds(+b.dataset.rounds);
    else if (b.dataset.teams) Net.setTeams(b.dataset.teams === '1');
    else if (b.dataset.act === 'shuffleTeams') Net.shuffleTeams();
    else if (b.dataset.side) Net.act('side', b.dataset.side);
    else if (b.dataset.nkind) { const r = Net.room(); Net.setNovel(b.dataset.nkind, r && r.novelKey); }
    else if (b.dataset.drx) Net.act('dreact', b.dataset.drx);
    else if (b.dataset.nr) { const [i, k] = b.dataset.nr.split(':'); Net.act('nreact', { i: +i, k }); }
    else if (b.dataset.dw) { drawW = +b.dataset.dw; const r = Net.room(); if (r) renderSide(r); mountBoard(); }
    else if (b.dataset.act === 'undo') Net.act('undo');
    else if (b.dataset.act === 'drawn') Net.act('drawn');
    else if (b.dataset.mafguide) showRules('mafia', true);
    else if (b.dataset.bpsecs) { if (Net.setBanPickSecs) Net.setBanPickSecs(+b.dataset.bpsecs); }
    else if (b.dataset.cpick) { SFX.click(); Net.act('cpick', b.dataset.cpick); }
    else if (b.dataset.cprep) { SFX.click(); Net.act('cprep', 1); }
    else if (b.dataset.ccard) { SFX.click(); Net.act('ccard', +b.dataset.ccard); }
    else if (b.dataset.cgavel) Net.act('cgavel', 1);
    else if (b.dataset.cline) { const now = Date.now(); if (now - (window._clineT || 0) < 1500) return; window._clineT = now; mySaid.push(b.dataset.cline); Net.chat(b.dataset.cline, 'game'); }
    else if (b.dataset.mcut) Net.act('mcut');
    else if (b.dataset.dto) { DOPTO = b.dataset.dto; SFX.click(); sideHtml = ''; renderSide(Net.room()); }
    else if (b.dataset.dmark) { SFX.click(); Net.act('dmark', b.dataset.dmark); }
    else if (b.dataset.ddop) { SFX.click(); Net.act('ddop', b.dataset.ddop); }
    else if (b.dataset.tlie) { TLIE = +b.dataset.tlie; SFX.click(); sideHtml = ''; renderSide(Net.room()); }
    else if (b.dataset.tg) { SFX.click(); Net.act('tg', +b.dataset.tg); }
    else if (b.dataset.bcall) { SFX.click(); Net.act('bcall', b.dataset.bcall); }
    else if (b.dataset.rg) { SFX.click(); Net.act('rg', b.dataset.rg); }
    else if (b.dataset.rpsend) { const i = +b.dataset.rpsend, t = ($('rp' + i) || {}).value || ''; if (!t.trim()) { toast('칭찬을 써 주세요'); return; } SFX.click(); Net.act('rp', { i, text: t.trim(), c: RPC[i] || 'yellow', st: RPS[i] || '' }); toast('보냈어요'); }
    else if (b.dataset.rpc) { const [i, k] = b.dataset.rpc.split(':'); RPC[i] = k; SFX.click(); sideHtml = ''; renderSide(Net.room()); }
    else if (b.dataset.rps) { const [i, k] = b.dataset.rps.split(':'); RPS[i] = RPS[i] === k ? '' : k; SFX.click(); sideHtml = ''; renderSide(Net.room()); }
    else if (b.dataset.rheart) { SFX.click(); Net.act('rheart', 1); }
    else if (b.dataset.bng) { SFX.click(); Net.act('bng', 1); }
    else if (b.dataset.twcat) { TWCAT = b.dataset.twcat; SFX.click(); sideHtml = ''; renderSide(Net.room()); }
    else if (b.dataset.twrand) { SFX.click(); Net.act('twset', { cat: TWCAT, word: '' }); }
    else if (b.dataset.twa) { const [id, a] = b.dataset.twa.split(':'); SFX.click(); Net.act('twans', { id, a }); }
    else if (b.dataset.idone) { SFX.click(); Net.act('idone', 1); }
    else if (b.dataset.iv) { SFX.click(); Net.act('iv', b.dataset.iv); }
    else if (b.dataset.lopen) { SFX.click(); Net.act('lopen', +b.dataset.lopen); }
    else if (b.dataset.lswap) { SFX.click(); Net.act('lswap', b.dataset.lswap); }
    else if (b.dataset.lmv) { SFX.click(); Net.act('lmv', +b.dataset.lmv); }
    else if (b.dataset.myrp) { const r = Net.room(); if (r && r.game) saveRpImage(r, b.dataset.myrp === '1'); }
    else if (b.dataset.kq) { SFX.click(); Net.act('kq', +b.dataset.kq); }
    else if (b.dataset.kb) { SFX.click(); Net.act('kb', +b.dataset.kb); }
    else if (b.dataset.fpv) { SFX.click(); Net.act('fpv', b.dataset.fpv); }
    else if (b.dataset.kj) { const [i, ok] = b.dataset.kj.split(':'); SFX.click(); Net.act('kjudge', { i: +i, ok: ok === '1' }); }
    else if (b.dataset.b31) { SFX.click(); Net.act('b31', b.dataset.b31); }
    else if (b.dataset.dc) { const r = Net.room(), g = r && r.game, c = g && (g.sec[Net.myId] || {}).hand && g.sec[Net.myId].hand.find(x => x.id === b.dataset.dc); if (!c) return;
      SFX.click(); if (DSEL === c.id) { DSEL = ''; renderSide(r); return; }
      if (Game.DUEL_TARGET.includes(c.k)) { DSEL = c.id; renderSide(r); return; }
      DSEL = ''; Net.act('dplay', { c: c.id }); }
    else if (b.dataset.dend) { SFX.click(); DSEL = ''; Net.act('dend', 1); }
    else if (b.dataset.drx) { SFX.click(); Net.act('dreact', { c: b.dataset.drx === '-' ? '' : b.dataset.drx }); }
    else if (b.dataset.broll) { SFX.click(); Net.act('broll', 1); }
    else if (b.dataset.bsw) { SFX.click(); Net.act('bswap', b.dataset.bsw); }
    else if (b.dataset.bv) { SFX.click(); Net.act('bvote', b.dataset.bv === '1' ? 1 : 0); }
    else if (b.dataset.crj) { const [i, v] = b.dataset.crj.split(':'); SFX.click(); Net.act('crjudge', { i: +i, v: +v }); }
    else if (b.dataset.crdone) { SFX.click(); Net.act('crdone', 1); }
    else if (b.dataset.aure) { SFX.click(); Net.act('aure', b.dataset.aure); }
    else if (b.dataset.auok) { SFX.click(); Net.act('auok', 1); }
    else if (b.dataset.kdone) { SFX.click(); Net.act('kdone', 1); }
    else if (b.dataset.skend) { SFX.click(); Net.act('skend', 1); }
    else if (b.dataset.skg) { const k = b.dataset.skg, j = k.lastIndexOf('|'); SFX.click(); Net.act('skguess', { t: k.slice(0, j), i: +k.slice(j + 1) }); }
    else if (b.dataset.asswho) { ASSN.who = ASSN.who === b.dataset.asswho ? '' : b.dataset.asswho; renderRoom(); }
    else if (b.dataset.assrole) { const r = Net.room(), id = ASSN.who, role = b.dataset.assrole; if (!r || !id || !r.players[id]) return;
      ask(`${nick(r, id)} 님이 '${role}'일까요?`, '암살하기', '맞으면 그 사람이 바로 처형되고, 틀리면 내가 죽어요. 하루에 한 번만 할 수 있어요.').then(ok => { if (ok) { Net.act('massn', { id, role }); ASSN.who = ''; } }); }
    else if (b.dataset.savepic) savePic(+b.dataset.savepic);
    else if (b.dataset.saveall) saveAllPics();
    else if (b.dataset.act === 'saveImg') {
      const r = Net.room(), rec = r && r.game && r.game.record; if (rec) saveStoryImage(rec);
    }
    else if (b.dataset.vote) Net.act('vote', b.dataset.vote);
    else if (b.dataset.act === 'start') Net.start();
    else if (b.dataset.act === 'ready') { const r = Net.room(); Net.setReady(!(r && r.players[Net.myId].ready)); }
    else if (b.dataset.act === 'end') ask('게임을 끝낼까요?', '끝내기', '지금까지 점수로 결과 화면이 나와요.').then(ok => ok && Net.act('stop'));
    else if (b.dataset.act === 'back') Net.end();
    else if (b.dataset.act === 'reroll') Net.act('reroll');
    else if (b.dataset.act === 'fake') { const t = $('fakeTarget'); if (t && t.value) Net.act('fake', t.value); }
  });
  $('sidePanel').addEventListener('submit', e => {
    if (e.target.id === 'longForm') {   // 룡 요청(12-25): 캐해 대결 · AU 뽑기 · 편지 교환
      e.preventDefault();
      const inp = $('longInput'), v = inp.value.trim(), need = e.target.dataset.need; if (!v) return;
      if (need && !Game.novelHas(v, need)) { toast(`'${need}'을(를) 꼭 넣어 주세요`); inp.focus(); return; }
      inp.value = ''; SFX.click(); Net.act('answer', v); return;
    }
    if (e.target.id === 'novelKeyForm') {
      e.preventDefault(); SFX.click(); Net.setNovel('key', $('novelKeyInput').value); return;
    }
    if (e.target.id === 'whoPickForm') {
      e.preventDefault();
      const inp = $('whoPickInput'), v = inp.value.trim(); if (!v) return;
      inp.value = ''; SFX.click(); Net.act('whopick', v); return;
    }
    if (e.target.id === 'banForm') {
      e.preventDefault();
      const inp = $('banInput'), v = inp.value.trim(); if (!v) return;
      inp.value = ''; SFX.click(); Net.act('banword', v); return;
    }
    if (e.target.id === 'guessForm' || e.target.id === 'bidForm') {
      e.preventDefault();
      const inp = $(e.target.id === 'guessForm' ? 'guessInput' : 'bidInput'), v = inp.value.trim(); if (!v) return;
      inp.value = ''; SFX.click(); Net.act(e.target.id === 'guessForm' ? 'guess' : 'bid', e.target.id === 'bidForm' ? +v : v); return;
    }
    if (e.target.id === 'textForm') {
      e.preventDefault();
      const inp = $('textInput'), v = inp.value.trim(); if (!v) return;
      inp.value = ''; SFX.click(); Net.act('text', v); return;
    }
    if (e.target.id === 'bpSecsForm') {
      e.preventDefault();
      const v = Math.round(+$('bpSecsInput').value);
      if (!(v >= 10 && v <= 300)) { toast('10초에서 300초 사이로 적어 주세요'); return; }
      $('bpSecsInput').value = ''; SFX.click(); if (Net.setBanPickSecs) Net.setBanPickSecs(v); return;
    }
    if (e.target.id === 'secsForm') {
      e.preventDefault();
      const v = Math.round(+$('secsInput').value);
      if (!Game.secsOk(v)) { toast('10초에서 600초 사이로 적어 주세요'); return; }
      $('secsInput').value = ''; SFX.click(); Net.setSecs(v); return;
    }
    if (e.target.id === 'nguessForm') {
      e.preventDefault();
      const inp = $('nguessInput'), v = inp.value.trim(); if (!v) return;
      const r = Net.room(); if (r && r.game && Game.novelGuessBad(r.game, v)) { toast('모두에게 보이는 꼭 넣을 말·키워드(또는 그 일부)는 찍을 수 없어요'); inp.select(); return; }
      inp.value = ''; SFX.click(); Net.act('nguess', v); return;
    }
    if (e.target.id === 'ptitleForm') { e.preventDefault(); const v = $('ptitleInput').value.trim(); Net.act('ptext', v); toast('제목을 저장했어요'); return; }
    if (e.target.id === 'ptextForm') { e.preventDefault(); const v = $('ptextInput').value.trim(); if (!v) return; SFX.click(); Net.act('ptext', v); return; }
    if (e.target.id === 'assnForm') {
      e.preventDefault();
      const id = $('assnWho').value, role = $('assnRole').value, r = Net.room(); if (!id || !role || !r) return;
      ask(`${nick(r, id)} 님이 '${role}'일까요?`, '암살하기', '맞으면 그 사람이 바로 처형되고, 틀리면 내가 죽어요. 하루에 한 번만 할 수 있어요.').then(ok => { if (ok) Net.act('massn', { id, role }); });
      return;
    }
    if (e.target.id === 'novelForm') {
      e.preventDefault();
      const inp = $('novelInput'), v = inp.value.trim(); if (!v) return;
      const r = Net.room(), need = r && r.game ? Game.novelInfo(r.game, Net.myId).need : '';
      if (!Game.novelHas(v, need)) { toast(`'${need}'${need ? '을(를)' : ''} 문장에 꼭 넣어 주세요`); inp.focus(); return; }
      inp.value = ''; SFX.click(); Net.act('line', v); return;
    }
    if (e.target.id === 'asForm') { e.preventDefault(); const inp = $('asInput'), v = inp.value.trim(); if (!v) return; inp.value = ''; SFX.click(); mySaid.push(v); Net.chat(v, 'game'); return; }
    if (e.target.id === 'dsForm') { e.preventDefault(); const inp = $('dsInput'), v = inp.value.trim(); if (!v || !DOPTO) { toast('이름을 고르고 할 말을 써 주세요'); return; } inp.value = ''; SFX.click(); Net.act('dsay', { as: DOPTO, text: v }); return; }
    if (e.target.id === 'twForm') {
      e.preventDefault(); const lines = [0, 1, 2].map(i => ($('tw' + i) || {}).value.trim());
      if (lines.some(x => !x)) { toast('이야기 3개를 다 써 주세요'); return; }
      if (TLIE < 0) { toast('거짓말 하나를 골라 주세요'); return; }
      SFX.click(); Net.act('tw', { lines, lie: TLIE }); toast('냈어요'); return;
    }
    if (e.target.id === 'bfForm') {
      e.preventDefault(); const r = Net.room(), n = r && r.game && r.game.d ? r.game.d.n : 5;
      const cells = [...Array(n * n)].map((_, i) => (($('bf' + i) || {}).value || '').trim()), filled = cells.filter(Boolean);
      if (!filled.length) { toast('칸을 채워 주세요'); return; }
      if (new Set(filled.map(x => x.replace(/\s+/g, '').toLowerCase())).size < filled.length) { toast('같은 단어가 두 번 들어갔어요'); return; }
      SFX.click(); Net.act('bfill', { cells }); toast(filled.length < n * n ? `${n * n - filled.length}칸은 빈칸으로 냈어요` : '빙고판을 냈어요'); return;
    }
    if (e.target.id === 'bpForm') { e.preventDefault(); const inp = $('bpInput'), v = inp.value.trim(); if (v.replace(/[^0-9a-zA-Z가-힣ㄱ-ㅎ]/g, '').length < 2) { toast('두 글자 이상 써 주세요'); return; } inp.value = ''; SFX.click(); Net.act('bpass', v); return; }
    if (e.target.id === 'twsForm') { e.preventDefault(); const v = ($('twWord').value || '').trim(); if (!v) { toast('정답을 쓰거나 랜덤 제시어를 눌러요'); return; } SFX.click(); Net.act('twset', { cat: TWCAT || 'thing', word: v }); return; }
    if (e.target.id === 'twgForm') { e.preventDefault(); const inp = $('twgInput'), v = inp.value.trim(); if (!v) return; inp.value = ''; SFX.click(); Net.act('twguess', v); return; }
    if (e.target.id === 'cwForm') { e.preventDefault(); const t = ($('cwText').value || '').trim(); if (!t) { toast('먼저 써 주세요'); return; } SFX.click(); Net.act('cw', { text: t, price: (($('cwPrice') || {}).value || '').trim() }); toast('냈어요'); return; }
    if (e.target.id === 'bcForm') { e.preventDefault(); const inp = $('bcInput'), v = inp.value.trim(); if (!v) return; inp.value = ''; SFX.click(); Net.act('bcall', v); return; }
    if (e.target.id === 'kqForm') { e.preventDefault(); const inp = $('kqInput'), v = inp.value.trim(); if (!v) return; inp.value = ''; SFX.click(); Net.act('kq', v); return; }
    if (e.target.id === 'fwForm') {
      e.preventDefault(); const r = Net.room(), k = r && r.game && r.game.d ? r.game.d.k : 3;
      const idol = $('fwIdol').value.trim(), list = [...Array(k)].map((_, i) => [($('fwQ' + i) || {}).value || '', ($('fwA' + i) || {}).value || ''].map(x => x.trim())).filter(x => x[0] && x[1]);
      if (!idol) { toast('최애 이름을 써 주세요'); $('fwIdol').focus(); return; }
      if (!list.length) { toast('문제와 정답을 하나 이상 써 주세요'); return; }
      SFX.click(); Net.act('fw', { idol, list }); toast(`문제 ${list.length}개를 냈어요`); return;
    }
    if (e.target.id === 'tyForm') { e.preventDefault(); const inp = $('tyInput'), v = inp.value.trim(); if (!v) return; inp.value = ''; SFX.click(); Net.act('type', v); return; }
    if (e.target.id === 'tbForm') { e.preventDefault(); const inp = $('tbInput'), v = Math.round(+inp.value); if (!(v >= 0)) return; inp.value = ''; SFX.click(); Net.act('tb', v); return; }
    if (e.target.id !== 'teleForm') return;
    e.preventDefault();
    const inp = $('teleInput'), v = inp.value.trim(); if (!v) return;
    inp.value = ''; SFX.click(); Net.act('answer', v);
  });
  $('playerList').addEventListener('click', e => {
    const bl = e.target.closest('.block');
    if (bl) {
      const r = Net.room(); const p = r && (r.players[bl.dataset.id] || (r.waits || {})[bl.dataset.id]); if (!p) return;
      if (isBlocked(p.id)) { setBlocked(blocked().filter(x => x.id !== p.id)); toast(p.nick + ' 님 차단을 풀었어요'); renderRoom(); return; }
      const host = r.host === Net.myId;
      ask(p.nick + ' 님을 차단할까요?', '차단', '내 화면에서 이 사람 채팅이 안 보여요.' + (host ? '\n방장이라서 방에서도 내보내고, 앞으로 내가 만드는 방에 못 들어와요.' : '\n설정에서 언제든 풀 수 있어요.')).then(ok => {
        if (!ok) return;
        setBlocked(blocked().filter(x => x.id !== p.id).concat([{ id: p.id, nick: p.nick }]));
        SFX.click();
        if (host) Net.kick(p.id);
        toast(p.nick + ' 님을 차단했어요'); renderRoom();
      });
      return;
    }
    const rp = e.target.closest('.report');
    if (rp) { const r = Net.room(), p = r && r.players[rp.dataset.id]; if (p) showReport(p); return; }
    const k = e.target.closest('.kick');
    if (k) {
      const r = Net.room(); const p = r && (r.players[k.dataset.id] || (r.waits || {})[k.dataset.id]); if (!p) return;
      ask(p.nick + ' 님을 내보낼까요?', '내보내기', '이 방에는 다시 못 들어와요.' + (r.status === 'play' ? '\n이번 판 점수도 지워져요.' : '')).then(ok => {
        if (!ok) return;
        SFX.click(); Net.kick(p.id); toast(p.nick + ' 님을 내보냈어요');
      });
      return;
    }
    const b = e.target.closest('.give-host'); if (!b) return;
    const r = Net.room(); const p = r && r.players[b.dataset.id]; if (!p) return;
    ask(p.nick + ' 님에게 방장을 넘길까요?', '넘기기', '모드 고르기와 게임 시작을 이제 그 사람이 해요.').then(ok => {
      if (!ok) return;
      Net.giveHost(p.id); toast(p.nick + ' 님이 방장이 됐어요');
    });
  });
  ['chatLog', 'freeLog'].forEach(id => $(id).addEventListener('click', e => {
    const dn = e.target.closest('[data-dnot]');   // 도플갱어: 내 말 아님 (룡 요청 12-30)
    if (dn) { e.stopPropagation(); SFX.click(); Net.act('dnot', dn.dataset.dnot); return; }
    const b = e.target.closest('[data-mr]'); if (!b) return;
    e.stopPropagation(); SFX.click();
    const i = b.dataset.mr.lastIndexOf(':'); Net.act('mreact', { id: b.dataset.mr.slice(0, i), k: b.dataset.mr.slice(i + 1) });
  }, true));
  $('chatLog').addEventListener('click', e => {
    const b = e.target.closest('.pin');
    if (!b) {  // 휴대폰: 말풍선을 누르면 박제 버튼이 보여요
      const bub = e.target.closest('.bub'); if (!bub) return;
      const on = !bub.classList.contains('tap');
      $('chatLog').querySelectorAll('.bub.tap').forEach(x => x.classList.remove('tap'));
      if (on) { bub.classList.add('tap'); tapped = bub.closest('.msg').dataset.id; } else tapped = '';
      return;
    }
    tapped = ''; Net.act('pin', b.dataset.id); toast('흑역사로 박제했어요');
  });
  $('freeLog').addEventListener('click', e => {   // 도플갱어: 수다 채팅에서도 말풍선을 누르면 숨은 버튼이 보여요
    const bub = e.target.closest('.bub'); if (!bub || e.target.closest('button,img')) return;
    const on = !bub.classList.contains('tap');
    $('freeLog').querySelectorAll('.bub.tap').forEach(x => x.classList.remove('tap'));
    if (on) { bub.classList.add('tap'); tapped = bub.closest('.msg').dataset.id; } else tapped = '';
  });


  // 채팅 2개: 게임 채팅(판정, 이번 판 참가자만) / 기본 채팅(판정 없음, 누구나)
  // 대기실에서는 기본 채팅만 보여요
  /* 차단: 이 기기에 기억해요. 차단한 사람 채팅은 내 화면에서 안 보여요 */
  const BLOCK_KEY = 'bbung-blocked';
  function blocked() { try { const a = JSON.parse(localStorage.getItem(BLOCK_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function setBlocked(a) { try { localStorage.setItem(BLOCK_KEY, JSON.stringify(a.slice(-100))); } catch (e) {} }
  const isBlocked = id => blocked().some(x => x.id === id);
  const isFree = m => m.ch === 'free' || (m.sys && m.ch !== 'game');
  const shown = m => m.kind !== 'bbung' && m.kind !== 'react' && !(m.from && isBlocked(m.from)) && (!m.only || Game.chatSeen(Net.room() || {}, Net.myId, m));   // 뿡·반응 버튼: 채팅엔 안 띄우고 프로필 위에만
  const REACTS = { boo: '우우우~', good: '좋다!', lol: 'ㅋㅋㅋ', clap: '짝짝짝', ready: '준비해라!', wow: '헐!', boing: '띠용~', dun: '두둥!', sad: '와와와~', cry: '엉엉 ㅠㅠ', yay: '야호!', mad: '빡침!', panic: '어버버' };
  // 변론·토론: 말하는 사람 말 아래 웃김·반전·노잼
  function mreacts(m) {
    const r = Net.room(), g = r && r.game; if (!g || !g.d || (r.mode !== 'plead' && r.mode !== 'debate')) return '';
    const o = (g.d.mr || {})[m.id], mine = m.from === Net.myId, open = isPlaying(r) && g.phase !== 'done';
    return `<span class="mre">${Game.MSG_REACTS.map(k => { const who = o ? o.k[k] || [] : []; if (mine || !open) return who.length ? `<em>${k} ${who.length}</em>` : '';
      return `<button type="button" class="${who.includes(Net.myId) ? 'on' : ''}" data-mr="${esc(m.id)}:${k}">${k}${who.length ? ' ' + who.length : ''}</button>`; }).join('')}</span>`;
  }
  // 룡 요청(12-24): 이모티콘 "[[e:이름]]"과 사진 "[[i:번호]]"는 그림으로 보여요 (작게)
  function media(t) {
    const e = /^\[\[e:([a-z]+)\]\]$/.exec(t || ''); if (e && window.EMO && EMO.svg(e[1])) return `<span class="emo" title="${esc(EMO.name(e[1]))}">${EMO.svg(e[1])}</span>`;
    const i = /^\[\[i:([\w-]+)\]\]$/.exec(t || ''); if (!i) return '';
    const src = Net.imgOf ? Net.imgOf(i[1]) : '';
    return src ? `<img class="chat-img" src="${esc(src)}" alt="사진" data-img="${esc(i[1])}">` : '<span class="muted small">사진 불러오는 중…</span>';
  }
  let chatTeams = null, chatMaf = null;
  // 룡 요청(12-28): 우리 팀 채팅 켜기/끄기
  let teamTalk = false;
  const teamChatOk = r => !!r && isPlaying(r) && r.game && r.game.teams && r.game.teams[Net.myId] && r.mode !== 'mafia' && r.game.phase !== 'done';   // 룡 요청(12-28): 마피아 편이 쓴 말은 마피아 편에게만 빨간색
  // 도플갱어: 내 이름으로 뜬 말(도플갱어는 남의 말도)에 "내 말 아님" 버튼, 붙은 말에는 표시 (룡 요청 12-30)
  const mySaid = [];   // 내가 직접 보낸 말 (내 이름으로 뜬 말 중 내가 안 쓴 말에만 버튼이 떠요)
  function dopTag(m) {
    const r = Net.room(), g = r && r.game; if (!g || r.mode !== 'dopple' || !g.d || m.sys || m.only || m.ch !== 'game') return '';
    if (m.dn === 'fake') return '<i class="dn-tag fake">가짜 말! (도플갱어가 씀)</i>';
    if (m.dn === 'deny') return '<i class="dn-tag">누군가 "내 말 아님"</i>';
    const s = g.sec[Net.myId] || {};
    if (g.phase !== 'talk' || !isPlaying(r) || s.dn || !r.players[Net.myId] || !(m.t >= g.d.t0) || (s.fk || []).includes(m.id)) return '';
    if (m.from !== Net.myId && !s.dop) return '';
    if (m.from === Net.myId && !s.dop && mySaid.slice(-80).includes(String(m.text).trim())) return '';
    return `<button type="button" class="dn-btn ${m.from !== Net.myId ? 'soft' : ''}" data-dnot="${esc(m.id)}">내 말 아님</button>`;   // 도플갱어가 남의 말에 붙이는 버튼은 말풍선을 눌렀을 때만
  }
  function msgHtml(m, roles, canPin) {
    // 룡 요청(12-24): 게임이 내는 글은 일반 채팅과 구분되게 "게임" 표시와 다른 바탕
    if (m.sys) return `<div class="sys k-${esc(m.kind || 'sys')} ${m.ch === 'game' ? 'gm' : ''}" data-id="${esc(m.id || '')}">${m.ch === 'game' ? '<i class="gtag">게임</i>' : ''}${esc(m.text)}</div>`;
    const mine = m.from === Net.myId;
    if (m.anon) m = Object.assign({}, m, { anon: false });
    if (m.hideFor && m.hideFor.includes(Net.myId)) m = Object.assign({}, m, { text: '(내 비밀 단어가 들어 있어서 나한테만 가렸어요)' });   // 룡 요청(12-28)
    const who = m.anon ? '???' : esc(m.nick) + (roles[m.from] ? ` <i class="role-i">${roles[m.from]}</i>` : '');
    const pin = canPin && !m.pinned ? `<button class="pin" data-id="${esc(m.id)}" type="button" title="흑역사로 박제">박제</button>` : (m.pinned ? '<span class="pinned">박제됨</span>' : '');
    const tm = chatTeams && chatTeams[m.from], mred = chatMaf && !m.only && chatMaf.includes(m.from);
    return `<div class="msg ${tm ? 'tm-' + tm : ''} ${mred ? 'maf-red' : ''} ${mine && !m.anon ? 'mine' : ''} ${m.caught ? 'caught' : ''} ${m.pending ? 'pending' : ''}" data-id="${esc(m.id)}" ${m.anon ? '' : `data-pid="${esc(m.from)}"`}>${avatar(m.anon ? '#9aa8c4' : (m.color || '#ccc'), 'smile', m.anon, m.acc, m.face)}
        <div class="bub ${tapped === m.id ? 'tap' : ''} ${media(m.text) ? 'media' : ''} ${m.only ? 'only-' + esc(m.only) : ''} ${m.only === 'team' && m.team ? 'ot-' + esc(m.team) : ''}"><span class="who">${who}${m.only ? ` <i class="only-tag">${m.only === 'mafia' ? '마피아끼리' : m.only === 'court' ? '작전 회의' : m.only === 'team' ? '우리 팀끼리' : m.only === 'self' ? '나만 보임' : '죽은 사람끼리'}</i>` : ''}</span>${media(m.text) || esc(m.text)}${pin}${m.spk ? mreacts(m) : ''}${dopTag(m)}</div></div>`;
  }
  function fillLog(log, list, roles, canPin) {
    const html = list.map(m => msgHtml(m, roles, canPin)).join('');
    if (log._html === html) return;
    // 룡 요청(12-24): 위로 올려서 읽는 중이면 화면이 밀리지 않게 보던 자리를 지키고, 아래에 "새 메시지" 버튼을 띄워요
    // 룡 요청(12-24): 기본은 늘 맨 아래로 따라가요. 직접 위로 올려서 읽는 중(최근 10초 안에 휠·터치로 올림)일 때만 자리를 지켜요
    if (!log._watch) { log._watch = true; ['wheel', 'touchmove', 'mousedown', 'keydown'].forEach(ev => log.addEventListener(ev, () => { log._userAt = Date.now(); }, { passive: true }));
      // 사진·이모티콘이 늦게 뜨면서 높이가 바뀌어도 맨 아래를 지켜요
      log.addEventListener('load', () => { const rd = log._userAt && Date.now() - log._userAt < 10000 && log.scrollHeight - log.scrollTop - log.clientHeight > 120; if (!rd) log.scrollTop = log.scrollHeight; }, true); }
    const reading = log._userAt && Date.now() - log._userAt < 10000 && log.scrollHeight - log.scrollTop - log.clientHeight > 120;
    const nearBottom = !reading;
    let anchor = null, off = 0;
    if (!nearBottom && !firstRender) {
      const top = log.getBoundingClientRect().top;
      anchor = [...log.children].find(el => el.dataset.id && el.getBoundingClientRect().bottom > top + 2);
      if (anchor) { off = anchor.getBoundingClientRect().top - top; anchor = anchor.dataset.id; }
    }
    log._html = html; log.innerHTML = html;
    if (nearBottom || firstRender) { log.scrollTop = log.scrollHeight; newPill(log, false); return; }
    const el = anchor && log.querySelector(`[data-id="${CSS.escape(anchor)}"]`);
    if (el) log.scrollTop += el.getBoundingClientRect().top - log.getBoundingClientRect().top - off;
    newPill(log, true);
  }
  function newPill(log, on) {
    let p = log._pill;
    if (!p) {
      p = log._pill = document.createElement('button'); p.type = 'button'; p.className = 'newpill'; p.textContent = '새 메시지 ↓';
      p.onclick = () => { log.scrollTop = log.scrollHeight; p.hidden = true; };
      log.parentNode.insertBefore(p, log.nextSibling);
      log.addEventListener('scroll', () => { if (log.scrollHeight - log.scrollTop - log.clientHeight < 40) p.hidden = true; });
    }
    p.hidden = !on;
  }
  let wasPlaying = false, wasTwo = false, autoTabKey = '', pendingMsgs = [], ruleShownFor = 0;
  // 룡 요청(12-24): 규칙을 몰라서 썰이나 답을 채팅에 쓰는 일이 많아서, 게임이 시작되면 그 게임 규칙을 가운데에 띄워요
  const CARD_MODES = { worst: '답', fake: '썰', tele: '답', novel: '문장', bid: '입찰 코인', ban: '금칙어', draw: '그림', who: '정답', doodle: '그림', relay: '그림과 설명', know: '답', skit: '목표 맞히기', cread: '반응', au: '썰', letter: '편지' };
  // 룡 요청(12-24): 마피아 역할을 줄글 말고 역할 이름 + 설명 표로
  const ASSN = { who: '' };
  let maxDraft = null;   // 최대 인원: 확정 전 값
  // 암살: 고른 사람
  const MAF_ROLES = [
    ['마피아', 'maf', '밤마다 마피아끼리 상의해서 한 명을 없애요. 마피아끼리만 보이는 채팅이 있어요.'],
    ['암살자', 'maf', '마피아 중 한 명(마피아 2명 이상일 때). 낮에 한 번, 내 비밀 카드에서 사람 이름을 누르고 그 사람 역할을 누르면 암살해요. 맞히면 그 사람이 바로 처형, 틀리면 내가 죽고 정체가 들켜요.'],
    ['스파이', 'maf', '마피아 편(10명부터). 경찰이 조사해도 시민으로 나와요. 마피아 채팅을 같이 써요.'],
    ['사기꾼', 'maf', '마피아 편(10명부터, 스파이 대신 나올 수 있어요). 밤에 시민 한 명에게 누명을 씌워요. 그날 밤 경찰이 그 사람을 조사하면 마피아로 나와요.'],
    ['경찰', 'cit', '밤마다 한 명을 골라 마피아인지 조사해요. 결과는 내 카드에만 떠요.'],
    ['의사', 'cit', '밤마다 한 명을 골라 지켜요. 마피아가 그 사람을 노렸으면 살아나요.'],
    ['기자', 'cit', '게임에서 한 번, 밤에 한 명을 골라 아침에 그 사람 직업을 모두에게 공개해요.'],
    ['방귀쟁이', 'cit', '밤마다 한 명에게 방귀를 뀌어요. 그 사람은 다음 낮에 채팅을 못 해요.'],
    ['군인', 'cit', '마피아에게 한 번 공격당해도 버텨요.'],
    ['정치인', 'cit', '낮 투표에서 내 표가 2표로 세져요.'],
    ['탐정', 'cit', '밤마다 두 사람을 골라요. 다음 날 아침 내 카드에 둘이 같은 편인지 다른 편인지 떠요.'],
    ['겁쟁이', 'cit', '게임에서 한 번, 밤에 숨을 수 있어요. 그 밤엔 마피아 공격이 안 통하지만 다음 날 투표를 못 해요.'],
    ['연인', 'cit', '7명부터. 시민 편 두 명이 서로 연인인 걸 알고 시작해요(원래 역할은 그대로). 한 명이 죽으면 다른 한 명도 슬픔에 쓰러져요.'],
    ['영매', 'cit', '죽은 사람들끼리 하는 채팅을 몰래 볼 수 있어요.'],
    ['시민', 'cit', '능력은 없어요. 토론과 투표로 마피아를 찾아요.']];
  function mafRoleHtml() {
    return `<div class="night-order"><b>밤 순서</b>${['마피아', '사기꾼', '경찰', '탐정', '의사', '기자', '방귀쟁이', '겁쟁이'].map(x => `<span>${x}</span>`).join('<i>→</i>')}</div>
      <h3 class="role-h">역할 한눈에 보기</h3><div class="role-grid">${MAF_ROLES.map(([n, t, d]) => `<div class="role-c ${t}"><div class="role-top"><b>${n}</b><span class="role-team">${t === 'maf' ? '마피아 편' : '시민 편'}</span></div><p>${esc(d)}</p></div>`).join('')}</div>`;
  }
  // 신고 (룡 요청 12-24): 이유를 고르면 방장 컴퓨터로 가요. 누가 했는지는 안 보여요
  function showReport(p) {
    let v = $('reportModal');
    if (!v) {
      v = document.createElement('div'); v.className = 'modal'; v.id = 'reportModal';
      v.innerHTML = '<div class="card modal-card rep-card"><h2 id="repTitle"></h2><p class="muted small">누가 신고했는지는 아무에게도 안 보여요. 방 사람 절반 이상(최소 2명)이 신고하면 그 사람은 방에서 나가요.</p>'
        + '<div class="rep-why">' + ['욕설·비하', '도배', '이상한 이름', '게임 방해', '기타'].map(w => `<button type="button" class="btn ghost" data-why="${w}">${w}</button>`).join('') + '</div>'
        + '<label class="rule-skip"><input type="checkbox" id="repBlock"> 이 사람 차단도 하기 (내 화면에서 채팅이 안 보여요)</label><div class="modal-btns"><button class="btn ghost" type="button" id="repNo">취소</button></div></div>';
      document.body.appendChild(v);
      $('repNo').onclick = () => { v.hidden = true; };
      v.addEventListener('click', e => {
        if (e.target === v) { v.hidden = true; return; }
        const b = e.target.closest('[data-why]'); if (!b) return;
        const r = Net.room(), t = r && r.players[v.dataset.id]; v.hidden = true; if (!t) return;
        Net.report(t.id, b.dataset.why);
        if ($('repBlock').checked && !isBlocked(t.id)) setBlocked(blocked().concat([{ id: t.id, nick: t.nick }]));
        toast(t.nick + ' 님을 신고했어요'); renderRoom();
      });
    }
    v.dataset.id = p.id; $('repBlock').checked = false;
    $('repTitle').textContent = p.nick + ' 님을 신고할까요?';
    v.hidden = false;
  }
  function showRules(mode, force) {
    const gm = GUIDE_MODE[mode], m = Game.MODES.find(x => x.id === mode);
    if (!gm || !m || mode === 'chat') return;
    try { if (!force && localStorage.getItem('bbung-rule-skip-' + mode) === '1') return; } catch (e) {}
    let v = $('ruleModal');
    if (!v) {
      v = document.createElement('div'); v.className = 'modal'; v.id = 'ruleModal';
      v.innerHTML = '<div class="card modal-card rule-card"><h2 id="ruleTitle"></h2><p id="ruleHow"></p><ol id="ruleSteps"></ol><p id="ruleWhere" class="rule-where"></p><div id="ruleMore" class="rule-more"></div>'
        + '<label class="rule-skip"><input type="checkbox" id="ruleSkip"> 다음부터 이 게임 설명은 안 보기</label><div class="modal-btns"><button class="btn" type="button" id="ruleOk">알겠어요</button></div></div>';
      document.body.appendChild(v);
      $('ruleOk').onclick = () => { if ($('ruleSkip').checked) { try { localStorage.setItem('bbung-rule-skip-' + v.dataset.mode, '1'); } catch (e) {} } v.hidden = true; };
    }
    v.dataset.mode = mode; $('ruleSkip').checked = false;
    $('ruleTitle').textContent = m.name + ' 이렇게 해요';
    $('ruleHow').textContent = gm[1];
    $('ruleSteps').innerHTML = gm[2].map(s => `<li>${esc(s)}</li>`).join('');
    // 룡 요청(12-24): 점수, 주의할 점, 예시까지 자세히
    $('ruleMore').innerHTML = (mode === 'mafia' ? mafRoleHtml() : '') + [['점수', gm[3]], ['알아 둘 것', gm[4]], ['예시', gm[5]]].filter(x => x[1]).map(([h, t]) => `<p><b>${h}</b> ${esc(t)}</p>`).join('');
    const w = CARD_MODES[mode];
    $('ruleWhere').textContent = w ? `${eunJ(w)} 채팅이 아니라 ${isMob() ? '위쪽 "내 카드" 탭' : '오른쪽 "내 비밀 카드"'}에 써요. 채팅에 쓰면 모두에게 그대로 보여요.` : '이 게임은 채팅으로 해요.';
    v.hidden = false;
  }
  // 지금 카드에 써야 하는 게 있는데 채팅에 쓰면 물어봐요
  const jong = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
  const roJ = w => w + (jong(w) && jong(w) !== 8 ? '으로' : '로'), eulJ = w => w + (jong(w) ? '을' : '를'), eunJ = w => w + (jong(w) ? '은' : '는');
  function cardAns(r) {
    const g = r && r.game, my = Net.myId; if (!g || !g.d || !isPlaying(r) || !r.players[my]) return null;
    const ans = g.d.ans || {};
    if ((r.mode === 'worst' || r.mode === 'fake') && g.phase === 'answer' && !(my in ans)) return { act: 'text', label: r.mode === 'fake' ? '썰' : '답', max: r.mode === 'fake' ? 150 : 100 };
    if (r.mode === 'cread' && g.phase === 'answer' && !(my in ans)) return { act: 'answer', label: '반응', max: 150 };
    if (r.mode === 'board' && g.phase === 'answer' && !(my in ans)) return { act: 'answer', label: '텔레파시 답', max: 20 };
    if (r.mode === 'au' && g.phase === 'answer' && !(my in ans)) return { act: 'answer', label: '썰', max: 500 };
    if (r.mode === 'letter' && g.phase === 'answer' && !(my in ans) && g.d.to && g.d.to[my]) return { act: 'answer', label: '편지', max: 600, need: (g.d.cond[my] || {}).need };
    if ((r.mode === 'tele' || r.mode === 'know') && g.phase === 'answer' && !(my in ans)) return { act: 'answer', label: '답', max: r.mode === 'know' ? 30 : 20 };
    if (r.mode === 'kquiz' && g.phase === 'answer' && !(my in ans)) { const q = (g.d.list || [])[g.round - 1]; if (q && !q.o) return { act: 'kq', label: '초성 답', max: 20 }; }
    if (r.mode === 'fanq' && g.phase === 'answer' && g.d.main !== my && !(my in ans)) return { act: 'answer', label: '답', max: 30 };
    if (r.mode === 'relay' && g.phase === 'relay' && ((g.d.task || {})[my] || {}).kind === 'write' && !(g.d.sub || {})[my]) return { act: 'ptext', label: '설명', max: 40 };
    if ((r.mode === 'liar' || r.mode === 'draw') && g.phase === 'guess' && g.sec[my] && g.sec[my].caught) return { act: 'text', label: '정답', max: 20 };
    if (r.mode === 'novel' && g.phase === 'write' && (Game.novelInfo(g, my) || {}).writer === my) return { act: 'line', label: '소설 문장', max: 400, need: Game.novelInfo(g, my).need };
    if (r.mode === 'mafia' && g.phase === 'will' && (Game.mafiaInfo(g, my) || {}).willFor === my) return { act: 'mwill', label: '유언', max: 40 };
    return null;
  }
  const ONE_CHAT = ['bomb', 'twenty', 'ad', 'inner', 'island', 'luck', 'dopple', 'truth', 'assoc', 'bingo', 'rpaper', 'kquiz', 'kbal', 'fanq', 'spyteam', 'typing', 'land', 'tbid', 'tele', 'worst', 'fake', 'bid', 'novel', 'know', 'cread', 'au', 'letter', 'b31', 'duel', 'board'];
  // 지금 내 카드에서 써야 하는 게 있으면 그 안내 문구, 없으면 ''
  function cardTurn(r) {
    const g = r.game, my = Net.myId; if (!g || !g.d) return '';
    const ans = g.d.ans || {};
    if ((r.mode === 'worst' || r.mode === 'tele' || r.mode === 'fake' || r.mode === 'know') && g.phase === 'answer' && !(my in ans) && r.players[my]) return '답 쓸 차례!';
    if (r.mode === 'know' && g.phase === 'judge' && g.d.main === my) return '맞은 답 고를 차례!';
    if ((r.mode === 'kquiz' || r.mode === 'kbal') && g.phase === 'answer' && !(my in ans) && r.players[my]) return r.mode === 'kbal' ? '고를 차례!' : '답할 차례!';
    if (r.mode === 'dopple' && g.phase === 'dvote' && g.d.dv && !(g.d.dv[my] || []).length && !(g.sec[my] || {}).dop && r.players[my]) return '가짜 말 찾을 차례!';
    if (r.mode === 'truth' && g.phase === 'twrite' && !(g.sec[my] || {}).tl && r.players[my]) return '이야기 쓸 차례!';
    if (r.mode === 'truth' && g.phase === 'tguess' && g.d.cur && g.d.cur.p !== my && ans[my] == null && r.players[my]) return '거짓말 찾을 차례!';
    if (r.mode === 'bingo' && g.phase === 'fill' && !(g.sec[my] || {}).board && r.players[my]) return '빙고판 채울 차례!';
    if (r.mode === 'bingo' && g.phase === 'call' && Game.n5Info(g).cur === my) return '단어 부를 차례!';
    if (r.mode === 'rpaper' && g.phase === 'rwrite' && r.players[my] && (g.sec[my] || {}).sent && g.sec[my].sent.length < g.sec[my].to.length) return '롤링페이퍼 쓸 차례!';
    if (Game.N6.includes(r.mode) && r.players[my]) {
      const c = Game.n6Info(g).cur;
      if (r.mode === 'bomb' && g.phase === 'hold' && c === my) return '💣 폭탄을 넘겨요!';
      if (r.mode === 'twenty' && g.phase === 'tset' && c === my) return '정답 정할 차례!';
      if (r.mode === 'twenty' && g.phase === 'tplay' && c === my && (g.d.qs || []).some(q => !q.a)) return '질문에 대답할 차례!';
      if ((r.mode === 'ad' || r.mode === 'inner') && g.phase === 'cwrite' && !(g.sec[my] || {}).w) return r.mode === 'ad' ? '광고 쓸 차례!' : '속마음 쓸 차례!';
      if (r.mode === 'island' && g.phase === 'idef' && c === my) return '변호할 차례!';
      if (r.mode === 'island' && g.phase === 'ivote' && ((g.d.iv || {})[my] || []).length < 3) return '물건 고를 차례!';
      if (r.mode === 'luck' && g.phase === 'lpick' && c === my) return '칸 열 차례!';
      if (r.mode === 'luck' && g.phase === 'lswap' && g.d.ev && g.d.ev.by === my) return '점수 바꿀 사람 고르기!';
      if (r.mode === 'luck' && g.phase === 'lmis' && g.d.ev && g.d.ev.by !== my && !g.d.ev.yes[my] && !g.d.ev.no[my]) return '미션 👍/👎 누르기!';
    }
    if (r.mode === 'rpaper' && g.phase === 'rguess' && g.d.cur && g.d.cur.to !== my && !ans[my] && r.players[my]) return '누가 썼는지 고를 차례!';
    if (r.mode === 'fanq' && g.phase === 'write' && !(g.sec[my] || {}).fq && r.players[my]) return '최애 문제 쓸 차례!';
    if (r.mode === 'fanq' && g.phase === 'answer' && g.d.main !== my && !(my in ans) && r.players[my]) return '답 쓸 차례!';
    if (r.mode === 'fanq' && g.phase === 'judge' && g.d.main === my) return '맞은 답 고를 차례!';
    if (r.mode === 'fanq' && g.phase === 'pvote' && !(g.d.pv || {})[my] && r.players[my]) return '영업왕 투표!';
    if (r.mode === 'cread' && g.phase === 'answer' && !(my in ans) && r.players[my]) return '반응 쓸 차례!';
    if (r.mode === 'b31' && g.phase === 'play' && g.d.order[g.d.turn] === my) return '내 차례! 카드를 내요';
    if (r.mode === 'duel' && g.phase === 'react' && g.d.pend && g.d.pend.left.includes(my)) return '뿡! 막을지 골라요';
    if (r.mode === 'duel' && g.phase === 'play' && g.d.order[g.d.turn] === my) return '내 차례!';
    if (r.mode === 'board' && g.phase === 'roll' && g.d.order[g.d.turn] === my) return '주사위 굴릴 차례!';
    if (r.mode === 'board' && g.phase === 'answer' && !(my in ans) && r.players[my]) return '텔레파시 답 쓸 차례!';
    if (r.mode === 'cread' && g.phase === 'judge' && g.d.main === my) return '예측 채점할 차례!';
    if (r.mode === 'au' && g.phase === 'answer' && !(my in ans) && r.players[my]) return '썰 쓸 차례!';
    if (r.mode === 'letter' && g.phase === 'answer' && !(my in ans) && r.players[my]) return '편지 쓸 차례!';
    if (r.mode === 'skit' && g.phase === 'guess' && g.d.opts && g.d.opts[my] && Object.keys(g.d.opts).some(t => t !== my && r.players[t] && !(((g.d.guess || {})[my] || {})[t] != null))) return '목표 맞힐 차례!';
    if (r.mode === 'ban' && g.phase === 'pick') { const tg = g.d.pickFor && g.d.pickFor[my]; if (tg && !(g.sec[tg] && g.sec[tg].word)) return '금칙어 정할 차례!'; }
    if (r.mode === 'novel' && g.phase === 'write' && (Game.novelInfo(g, my) || {}).writer === my) return '내가 이어 쓸 차례!';
    if (r.mode === 'draw' && g.phase === 'draw' && (Game.drawInfo(g) || {}).drawer === my) return '내가 그릴 차례!';
    if (r.mode === 'draw' && g.phase === 'draw' && g.d.next === my) return '곧 내가 그릴 차례!';
    if (r.mode === 'liar' && (Game.speakInfo(g) || {}).speaker === my) return '내가 말할 차례!';
    if (r.mode === 'liar' && (Game.speakInfo(g) || {}).next === my) return '곧 내 차례!';
    return '';
  }
  function renderChat(r) {
    const now = Date.now(), g = r.game, playing = isPlaying(r);
    const roles = playing && r.mode === 'court' && g.d.roles ? g.d.roles : {};
    { const ms0 = playing && r.mode === 'mafia' && g.sec ? g.sec[Net.myId] : null;
      chatMaf = ms0 && Array.isArray(ms0.mates) && Game.ROLE_TEAM && Game.ROLE_TEAM[ms0.role] === 'm' ? [Net.myId].concat(ms0.mates.map(x => typeof x === 'string' ? x : x.id)) : null; }
    chatTeams = playing && g.teams ? g.teams : (!playing && r.teams && r.mode !== 'chat' ? Object.fromEntries(Object.values(r.players).filter(p => p.team).map(p => [p.id, p.team])) : null);   // 룡 요청(12-25): 팀전은 채팅에도 팀 색
    const vis = r.chat;
    // 답을 내 카드에 쓰는 게임은 게임 채팅이 따로 필요 없어요: 채팅 하나에 게임 안내와 수다를 같이 보여요
    // 룡 결정(12-24): 채팅은 모든 게임에서 하나로. 게임 판정은 그 채팅에서 그대로 해요
    const two = false;
    const gameList = two ? vis.filter(m => shown(m) && !isFree(m) && m.t >= g.startedAt - 1000) : [];
    // 아직 도착 확인이 안 된 내 메시지: 같은 글이 방장에게서 돌아오면 지우고, 20초가 지나도 안 오면 지워요
    pendingMsgs = pendingMsgs.filter(p => Date.now() - p.t < 20000 && !r.chat.some(m => m.from === Net.myId && m.text === p.text && !p.before.has(m.id)));
    const freeList = vis.filter(m => shown(m) && (isFree(m) || (playing && !two && m.t >= g.startedAt - 1000))).concat(pendingMsgs);

    // 화면 모양: 대기실과 채팅 하나짜리 게임은 기본 채팅 하나, 나머지 게임 중엔 두 개 (PC는 나란히, 휴대폰은 탭)
    const panel = $('chatPanel');
    panel.dataset.mode = two ? 'two' : 'one';
    $('cTabs').hidden = !two; $('chatTitle').hidden = two;
    $('chatTitle').textContent = playing && !two ? '채팅' : '기본 채팅';
    document.querySelector('.chatcol[data-col=game]').hidden = !two;
    // 안내 줄(내 카드에 쓰기, 점수, 정체)은 보이는 채팅 칸 위에 붙여요
    const host = two ? $('chatLog') : $('freeLog');
    ['whoStrip', 'scoreBar', 'ansHint'].forEach(id => { const el = $(id); if (el.parentNode !== host.parentNode) host.parentNode.insertBefore(el, host); });
    if (two && (!wasPlaying || !wasTwo)) setCh('game');
    // 룡 요청(12-24): 새로고침하고 돌아와도 같은 판 설명은 다시 안 띄워요
    if (playing && g.startedAt && ruleShownFor !== g.startedAt) {
      ruleShownFor = g.startedAt;
      const rk = 'bbung-rule-seen-' + r.code + '-' + g.startedAt; let seen = false;
      try { seen = sessionStorage.getItem(rk) === '1'; sessionStorage.setItem(rk, '1'); } catch (e) {}
      if (!seen && Date.now() - g.startedAt < 90000) showRules(r.mode);
    }
    $('ruleBtn').hidden = !playing || r.mode === 'chat';
    // 룡 요청(12-24): 카드에 따로 쓰는 게임은 쓰는 동안 채팅을 막아요. 다 내면 다시 열려요
    const ca = playing && cardAns(r), fi = $('freeInput');
    const ms = playing && r.mode === 'mafia' && g.sec ? g.sec[Net.myId] : null, mNight = playing && r.mode === 'mafia' && g.phase === 'night';
    fi.dataset.lock = ca ? `지금은 ${eulJ(ca.label)} ${isMob() ? '"내 카드" 탭' : '오른쪽 카드'}에 쓰는 시간이에요. 다 내면 채팅할 수 있어요`
      : playing && Game.chatLock(r, Net.myId) ? Game.chatLock(r, Net.myId)
      : mNight && ms && ms.alive && !['마피아', '암살자', '스파이', '사기꾼'].includes(ms.role) ? '밤이에요. 아침이 될 때까지 채팅할 수 없어요'
      : !mNight && ms && ms.alive && g.d && g.d.muted === Net.myId ? '뿡! 방귀를 맞아서 오늘 낮에는 말을 못 해요' : '';
    const cPrep = playing && r.mode === 'court' && g.phase === 'prep' && ['피고인', '변호사'].includes((g.d.roles || {})[Net.myId]);
    fi.dataset.hint = ms && ms.alive === false ? '죽은 사람끼리만 보이는 채팅이에요' : mNight && ms && ['마피아', '암살자', '스파이', '사기꾼'].includes(ms.role) ? '마피아끼리만 보이는 채팅이에요'
      : cPrep ? '작전 회의: 피고인과 변호사 둘만 보이는 채팅이에요' : '';
    { const tc = teamChatOk(r); $('teamBtn').hidden = !tc; if (!tc) teamTalk = false; $('teamBtn').classList.toggle('on', teamTalk);
      $('teamBtn').textContent = isMob() ? (teamTalk ? '팀 ✓' : '팀') : (teamTalk ? '우리 팀 ✓' : '우리 팀'); $('freeForm').classList.toggle('team-on', teamTalk);
      if (tc && teamTalk) fi.dataset.hint = '우리 팀한테만 보이는 채팅이에요'; else if (!fi.dataset.hint) fi.placeholder = '메시지를 입력해...'; }
    $('s-room').classList.toggle('night', !!mNight);
    const lockOn = !!fi.dataset.lock;
    if (lockOn !== !!fi.disabled) { fi.disabled = lockOn; $('emoBtn').disabled = lockOn; $('picBtn').disabled = lockOn; $('freeForm').classList.toggle('locked', lockOn); }
    if (lockOn) fi.placeholder = fi.dataset.lock; else if (fi.dataset.hint) fi.placeholder = fi.dataset.hint;
    if (!two && chatCh !== 'free') setCh('free');
    wasPlaying = playing; wasTwo = two;
    const can = playing && Game.gameChatOk(r, Net.myId);
    $('chatInput').disabled = !can;
    const turnCard0 = playing && cardTurn(r), soon = /^곧 /.test(turnCard0 || '');
    const turnCard = soon ? '' : turnCard0, say = turnCard === '내가 말할 차례!', card = say ? '' : turnCard;
    $('chatInput').placeholder = !can ? '이번 판 참가자만 쓸 수 있어요. 기본 채팅을 써 주세요' : card ? '여기는 수다! 답은 내 카드에 적어요' : (r.mode === 'ban' ? '게임 채팅 (금칙어 조심!)' : '게임 채팅...');
    $('freeInput').placeholder = say ? '내 차례! 단어를 한 마디로 설명해요 (단어는 말하면 안 돼요)' : playing && card ? '여기는 수다! 답은 내 카드에 적어요' : playing && r.mode === 'ban' ? '채팅 (금칙어 조심!)' : '메시지를 입력해...';
    if ($('freeInput').dataset.lock) $('freeInput').placeholder = $('freeInput').dataset.lock; else if ($('freeInput').dataset.hint) $('freeInput').placeholder = $('freeInput').dataset.hint;
    // 답을 내 카드에 써야 할 때: 채팅 위에 안내, 휴대폰은 내 카드 탭으로 한 번 넘겨 줘요
    $('ansHint').hidden = !turnCard && !soon;
    $('ansHint').classList.toggle('soon', soon);
    if (soon) {
      $('ansHint').textContent = r.mode === 'draw' ? '다음이 내가 그릴 차례예요. 뭘 그릴지 미리 생각해 두세요' : '다음이 내 차례예요. 단어를 어떻게 설명할지 미리 생각해 두세요';
    } else if (say) {
      $('ansHint').textContent = '내가 말할 차례! → 아래 채팅으로 단어를 한 마디로 설명해요';
      const key = r.mode + g.round + 'say' + g.d.turn;
      if (key !== autoTabKey) { autoTabKey = key; SFX.join(); if (isMob() && tab !== 'chat') setTab('chat'); }
    } else if (card) {
      const verb = /그릴/.test(card) ? '그려요' : '써요';
      $('ansHint').textContent = isMob() ? card + ` → 위쪽 "내 카드" 탭에서 ${verb}` : card + ` → 오른쪽 "내 비밀 카드"에서 ${verb}`;
      const key = r.mode + g.round + g.phase + (g.d.turn || '');
      if (key !== autoTabKey) { autoTabKey = key; SFX.join(); if (isMob() && tab !== 'side') setTab('side'); }
    }
    // 나는 누구일까: 휴대폰에서 다른 사람 정체를 채팅 위에 같이 보여요
    const whoOn = playing && r.mode === 'who' && g.phase === 'talk';
    $('whoStrip').hidden = !whoOn;
    if (whoOn) $('whoStrip').textContent = '정체: ' + Object.keys(g.sec).filter(id => id !== Net.myId && r.players[id]).map(id => nick(r, id) + '=' + (g.sec[id].who || '?') + (g.sec[id].done ? '✓' : '')).join(' · ');

    fillLog($('chatLog'), gameList, roles, playing);
    fillLog($('freeLog'), freeList, roles, playing);

    const inGame = new Set(gameList.map(m => m.id));
    // 룡 요청(12-24): 방장을 넘겨받으면 안 본 옛 메시지가 한꺼번에 들어와 소리가 겹쳐 크게 났어요. 한 번에 많이 들어오면 소리를 안 내요
    const burst = vis.filter(m => !seenMsgs.has(m.id)).length > 6;
    vis.forEach(m => {
      if (seenMsgs.has(m.id)) return;
      seenMsgs.add(m.id);
      if (firstRender || burst) return;
      if (m.kind === 'fart' || m.kind === 'bbung') { SFX.fart(); if (m.pid) shakeProfile(m.pid); }
      else if (m.kind === 'react' && REACTS[m.text]) { SFX.react(m.text); if (m.pid) shakeProfile(m.pid, REACTS[m.text], 'r-' + m.text); }
      else if (m.kind === 'join') SFX.join();
      else if (m.kind === 'leave') SFX.leave();
      // 룡 요청(12-24): 게임 소리 (정답 딩동댕, 걸림 땡, 투표 종, 게임 끝 빵빠레)
      else if (m.kind === 'end') SFX.fx('fanfare');
      else if (m.kind === 'vote') SFX.fx('bell');
      else if (m.sys && /땡/.test(m.text)) SFX.fx('buzz');
      else if (m.sys && /^정답!|찍기 성공|→ 정답!/.test(m.text)) SFX.fx('ding');
      else if (m.kind === 'event' || m.kind === 'q') SFX.click();
      else if (!m.sys && m.from !== Net.myId) SFX.msg();
      if (!m.sys && isMob() && tab !== 'chat') $('dotChat').hidden = false;
      if (!m.sys && playing && isMob()) {
        const c = inGame.has(m.id) ? 'game' : 'free';
        if (c !== chatCh) $(c === 'game' ? 'dotGame' : 'dotFree').hidden = false;
      }
    });
    firstRender = false;
  }

  setInterval(() => {
    if (cur !== 's-room') { $('roundPop').hidden = true; $('turnPop').hidden = true; return; }
    const r = Net.room(); if (!r) { $('roundPop').hidden = true; return; }
    updateTimer(r);
  }, 500);

  $('chatForm').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('chatInput').value.trim(); if (!t || $('chatInput').disabled) return;
    mySaid.push(t); Net.chat(t, 'game'); $('chatInput').value = '';
  });
  $('freeForm').addEventListener('submit', e => {
    e.preventDefault();
    const t = $('freeInput').value.trim(); if (!t) return;
    sendFree(t); $('freeInput').value = '';
  });
  function sendFree(t, imgData, force) {
    ['chatLog', 'freeLog'].forEach(id => { const l = $(id); if (l) { l._userAt = 0; setTimeout(() => { l.scrollTop = l.scrollHeight; }, 50); } });   // 룡 요청(12-24): 내가 보내면 늘 맨 아래로
    const ca = !imgData && !force && !/^\[\[e:/.test(t) && cardAns(Net.room());
    // 라이어: 내 단어를 그대로 말하면 라이어도 알게 돼요
    const lr = Net.room(), lg = lr && lr.game, lw = !force && lg && isPlaying(lr) && (lr.mode === 'liar' || lr.mode === 'draw') && lg.phase !== 'guess' && lg.sec && lg.sec[Net.myId] && lg.sec[Net.myId].word;
    if (lw && t.replace(/\s+/g, '').includes(String(lw).replace(/\s+/g, ''))) {
      ask('단어를 그대로 말할까요?', '다시 쓸게요', `'${lw}'를 채팅에 그대로 쓰면 라이어도 단어를 알게 돼요. 단어는 말하지 말고 힌트만 말해요.`, '그래도 보내기').then(ok => {
        if (ok) { $('freeInput').value = t; $('freeInput').focus(); } else sendFree(t, null, true);
      });
      return;
    }
    if (ca) {
      ask(`이 말을 ${roJ(ca.label)} 낼까요?`, `${roJ(ca.label)} 내기`, `지금은 ${eulJ(ca.label)} ${isMob() ? '"내 카드" 탭' : '오른쪽 카드'}에 쓰는 시간이에요. 채팅으로 보내면 모두에게 그대로 보여요.\n"${t.slice(0, 60)}"`, '그냥 채팅으로').then(ok => {
        if (!ok) { sendFree(t, null, true); return; }
        if (ca.need && !Game.novelHas(t, ca.need)) { toast(`'${ca.need}'을(를) 문장에 꼭 넣어 주세요`); $('freeInput').value = t; return; }
        SFX.click(); Net.act(ca.act, t.slice(0, ca.max)); toast(`${roJ(ca.label)} 냈어요`);
      });
      return;
    }
    // 게임 중이고 이번 판 참가자면 게임 채팅으로 보내서 금칙어 같은 게임 판정이 그대로 돼요
    const r = Net.room(), inGame = r && isPlaying(r) && Game.gameChatOk(r, Net.myId);
    // 룡 요청(12-24): 엔터를 누르면 내 화면에는 바로 올라가요 (친구들에게 도착하면 진짜 메시지로 바뀌어요)
    if (r && r.host !== Net.myId) {
      const me = r.players[Net.myId] || {};
      pendingMsgs.push({ id: 'pend-' + Date.now() + Math.random(), from: Net.myId, nick: me.nick || '', color: me.color, text: t, ch: inGame ? 'game' : 'free', t: Date.now(), pending: true,
        before: new Set(r.chat.filter(m => m.from === Net.myId).map(m => m.id)) });
    }
    if (imgData) { const id = Net.img(imgData, inGame ? 'game' : 'free'); if (!id) { if (pendingMsgs.length && pendingMsgs[pendingMsgs.length - 1].text === t) pendingMsgs.pop(); toast('사진을 보내지 못했어요'); if (r) renderRoom(); return; } if (pendingMsgs.length && pendingMsgs[pendingMsgs.length - 1].text === t) pendingMsgs[pendingMsgs.length - 1].text = '[[i:' + id + ']]'; }
    else { mySaid.push(t); Net.chat(t, inGame ? (teamTalk && teamChatOk(r) ? 'team' : 'game') : 'free'); }
    if (r) renderRoom();
    setTimeout(() => { const l = $('freeLog'); l.scrollTop = l.scrollHeight; }, 60);   // 내가 보내면 맨 아래로
  }
  // 이모티콘 판
  $('emoPanel').innerHTML = (window.EMO ? EMO.keys : []).map(k => `<button type="button" data-emo="${k}" title="${EMO.name(k)}">${EMO.svg(k)}<span>${EMO.name(k)}</span></button>`).join('');
  $('emoBtn').addEventListener('click', () => { SFX.click(); $('emoPanel').hidden = !$('emoPanel').hidden; });
  $('emoPanel').addEventListener('click', e => {
    const b = e.target.closest('[data-emo]'); if (!b) return;
    $('emoPanel').hidden = true; sendFree('[[e:' + b.dataset.emo + ']]');
  });
  document.addEventListener('click', e => { if (!$('emoPanel').hidden && !e.target.closest('#emoPanel, #emoBtn')) $('emoPanel').hidden = true; });
  // 사진: 룡 요청(12-24) 긴 쪽 1024px까지 보내고, 채팅에는 조금 크게, 누르면 원래 크기로
  let lastPic = 0;
  $('teamBtn').addEventListener('click', () => { teamTalk = !teamTalk; SFX.click(); renderRoom(); $('freeInput').focus(); });
  // 타자 줄다리기: 붙여넣기·끌어다 놓기는 안 돼요
  ['paste', 'drop'].forEach(ev => document.addEventListener(ev, e => { if (e.target && e.target.id === 'tyInput') { e.preventDefault(); toast('직접 쳐야 해요'); } }, true));
  $('picBtn').addEventListener('click', () => {
    if (!Net.img) { toast('사진 올리기를 쓸 수 없어요'); return; }
    if (Date.now() - lastPic < 3000) { toast('사진은 3초에 한 장씩 올릴 수 있어요'); return; }
    $('picFile').value = ''; $('picFile').click();
  });
  $('picFile').addEventListener('change', async () => {
    const f = $('picFile').files && $('picFile').files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { toast('사진 파일만 올릴 수 있어요'); return; }
    try {
      const url = URL.createObjectURL(f), im = new Image();
      await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = url; });
      const k = Math.min(1, 1024 / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      let q = 0.82, d = c.toDataURL('image/webp', q); const type = d.startsWith('data:image/webp') ? 'image/webp' : 'image/jpeg';
      if (type === 'image/jpeg') d = c.toDataURL(type, q);
      while (d.length > 200000 && q > 0.35) { q -= 0.12; d = c.toDataURL(type, q); }
      if (d.length > 250000) { toast('사진이 너무 커요'); return; }
      lastPic = Date.now(); sendFree('[[i:new]]', d);
    } catch (e) { toast('사진을 열 수 없어요'); }
  });
  // 사진을 누르면 크게 보기
  ['chatLog', 'freeLog'].forEach(id => $(id).addEventListener('click', e => {
    const im = e.target.closest('.chat-img'); if (!im) return;
    let v = $('imgView');
    if (!v) { v = document.createElement('div'); v.id = 'imgView'; v.innerHTML = '<img alt="사진 크게 보기">'; v.onclick = () => { v.hidden = true; }; document.body.appendChild(v); }
    v.querySelector('img').src = im.src; v.hidden = false;
  }));
  // 뿡과 반응 버튼: 너무 연타하지 않게 0.6초 간격
  let lastReact = 0;
  $('bbungBtn').addEventListener('click', () => { SFX.unlock(); if (Date.now() - lastReact < 600) return; lastReact = Date.now(); Net.fart(); });
  $('reactRow').addEventListener('click', e => {
    const b = e.target.closest('[data-react]'); if (!b) return;
    SFX.unlock(); if (Date.now() - lastReact < 600) return; lastReact = Date.now(); Net.react(b.dataset.react);
  });
  $('addBot').addEventListener('click', () => Net.addBot());
  $('leaveBtn').addEventListener('click', () => {
    const r = Net.room(), others = r ? Object.values(r.players).filter(p => !p.bot && p.id !== Net.myId).length : 0;
    const go = () => { SFX.leave(); Net.leave(); };
    // 방장이 나가면 방이 없어져요. 다른 사람이 있으면 한 번 물어봐요
    if (r && r.host === Net.myId && others) ask('방을 나갈까요?', '나가기', '방장이 나가면 방이 없어지고 모두 로비로 가요.\n방을 남기려면 먼저 방장을 넘겨 주세요.').then(ok => ok && go());
    else go();
  });
  $('copyLink').addEventListener('click', async () => {
    const r = Net.room(); if (!r) return;
    // 룡 요청(12-25): 링크 말고 방 코드만 복사해요
    try { await navigator.clipboard.writeText(r.code); toast('방 코드 ' + r.code + ' 를 복사했어요'); }
    catch (e) { toast('복사가 막혀 있어요. 코드 ' + r.code + ' 를 알려 주세요'); }
  });

  /* ---------- 결과 기록, 이미지 저장 ---------- */
  const nick = (r, id) => (r.players[id] || {}).nick || '누군가';
  // 룡 요청(12-24): 기록이 남는 게임은 다 이미지로 저장 (그림 게임 3개는 그림 저장이 따로 있어요)
  const IMG_MODES = ['bomb', 'twenty', 'ad', 'inner', 'island', 'luck', 'dopple', 'truth', 'assoc', 'bingo', 'rpaper', 'kquiz', 'kbal', 'fanq', 'spyteam', 'typing', 'land', 'tbid', 'novel', 'worst', 'debate', 'plead', 'fake', 'court', 'tele', 'chain', 'mafia', 'mission', 'liar', 'draw', 'ban', 'taboo', 'who', 'bid', 'know', 'skit', 'cread', 'au', 'letter', 'b31', 'duel', 'board'];   // 이미지로 저장할 수 있는 게임 (점수는 이미지에 안 넣어요)
  function recordBody(rec, skip) {
    skip = skip || [];
    return `<b class="story-title">${esc(rec.title)}</b>` + rec.sections.filter(sec => !skip.includes(sec.h)).map(sec => sec.grid ?
      `<span class="rec-h">${esc(sec.h)}</span><div class="rec-boards">${sec.grid.boards.map(b => `<div class="rec-board ${b.lines >= sec.grid.need ? 'win' : ''}"><b>${esc(b.nick)} · ${b.lines}줄</b>${bingoBoard(b.cells, sec.grid.n)}</div>`).join('')}</div>` :
      `<span class="rec-h">${esc(sec.h)}</span><ol class="story">${sec.rows.map(r => `<li class="${r.hl ? 'best' : ''} ${r.dim ? 'skip' : ''}"><span>${boldIn(r.t, r.b)}</span>${r.s ? `<i>${esc(r.s)}</i>` : ''}</li>`).join('')}</ol>`).join('');
  }
  // 문장 안의 넣을 말(정해진 단어, 친구 닉네임)을 굵게
  function boldIn(t, w) {
    const i = w ? String(t).indexOf(w) : -1;
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<b class="need">' + esc(w) + '</b>' + esc(t.slice(i + w.length));
  }
  const inPreview = /(^|\.)claude(usercontent)?\.(ai|site|com)$/.test(location.hostname);
  let artList = [];
  function downloadCanvas(c, name) {
    c.toBlob(blob => {
      if (!blob) { toast('이미지를 만들지 못했어요'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, 'image/png');
  }
  // 그림 한 장 저장: 그림 + 아래에 설명
  async function savePic(i) {
    if (inPreview) { toast('미리보기에서는 이미지 저장이 막혀 있어요. 사이트에 올리면 돼요'); return; }
    const a = artList[i]; if (!a) return;
    try { await document.fonts.ready; } catch (e) {}
    const F = '"Pretendard Variable", Pretendard, sans-serif', c = document.createElement('canvas'), x = c.getContext('2d'); if (!x) return;
    c.width = 2160; c.height = 2480; x.scale(2, 2);   // 화질 두 배
    x.fillStyle = '#4d8bff'; x.fillRect(0, 0, 1080, 1240); x.fillStyle = '#fff'; x.fillRect(30, 30, 1020, 1180); x.strokeStyle = '#0a1633'; x.lineWidth = 8; x.strokeRect(30, 30, 1020, 1180);
    const im = new Image(); im.src = picImg(a.pic, a.base, 1920); await new Promise(ok => { im.onload = ok; im.onerror = ok; });
    x.drawImage(im, 60, 60, 960, 960); x.lineWidth = 3; x.strokeRect(60, 60, 960, 960);
    x.fillStyle = '#0a1633'; x.font = `800 40px ${F}`; x.fillText(String(a.cap).slice(0, 34), 60, 1090);
    x.fillStyle = '#5b6b8c'; x.font = `700 26px ${F}`; x.fillText('뿡망진창 · ' + new Date().toLocaleDateString('ko-KR'), 60, 1160);
    downloadCanvas(c, '뿡망진창-그림.png'); toast('그림을 저장했어요');
  }
  // 그림 전부 한 장으로: 2칸씩 줄 세우기
  async function saveAllPics() {
    if (inPreview) { toast('미리보기에서는 이미지 저장이 막혀 있어요. 사이트에 올리면 돼요'); return; }
    if (!artList.length) return;
    try { await document.fonts.ready; } catch (e) {}
    const F = '"Pretendard Variable", Pretendard, sans-serif', cols = artList.length === 1 ? 1 : 2, cell = cols === 1 ? 900 : 445, gap = 50, capH = 70;
    const rows = Math.ceil(artList.length / cols), W = 1080, H = 190 + rows * (cell + capH + gap) + 60;
    const c = document.createElement('canvas'), x = c.getContext('2d'); if (!x) return;
    c.width = W * 2; c.height = H * 2; x.scale(2, 2);
    x.fillStyle = '#4d8bff'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.fillRect(30, 30, W - 60, H - 60); x.strokeStyle = '#0a1633'; x.lineWidth = 8; x.strokeRect(30, 30, W - 60, H - 60);
    const r = Net.room(), m = r && Game.MODES.find(q => q.id === r.mode);
    x.fillStyle = '#0a1633'; x.font = `800 52px ${F}`; x.fillText('뿡망진창 · ' + (m ? m.name : '그림'), 70, 120);
    for (let i = 0; i < artList.length; i++) {
      const a = artList[i], cx = 70 + (i % cols) * (cell + gap), cy = 170 + Math.floor(i / cols) * (cell + capH + gap);
      const im = new Image(); im.src = picImg(a.pic, a.base, cell * 2); await new Promise(ok => { im.onload = ok; im.onerror = ok; });
      x.drawImage(im, cx, cy, cell, cell); x.lineWidth = 3; x.strokeStyle = '#0a1633'; x.strokeRect(cx, cy, cell, cell);
      x.fillStyle = '#0a1633'; x.font = `800 26px ${F}`; let t = String(a.cap); while (x.measureText(t).width > cell && t.length > 2) t = t.slice(0, -2) + '…'; x.fillText(t, cx, cy + cell + 40);
    }
    x.fillStyle = '#5b6b8c'; x.font = `700 24px ${F}`; x.fillText('뿡망진창 · ' + new Date().toLocaleDateString('ko-KR'), 70, H - 60);
    downloadCanvas(c, '뿡망진창-그림모음.png'); toast('그림을 한 장으로 저장했어요');
  }
  async function saveStoryImage(st) {
    if (inPreview) { toast('미리보기에서는 이미지 저장이 막혀 있어요. 사이트에 올리면 돼요'); return; }
    try { await document.fonts.ready; } catch (e) {}
    const W = 1080, pad = 70, F = '"Pretendard Variable", Pretendard, sans-serif';
    const c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) { toast('이 브라우저에서는 이미지를 만들 수 없어요'); return; }
    const wrap = (t, font, max) => { x.font = font; const out = []; let line = '';
      for (const ch of String(t)) { if (x.measureText(line + ch).width > max && line) { out.push(line); line = ch; } else line += ch; }
      if (line) out.push(line); return out; };
    const TW = W - pad * 2;
    // 넣을 말은 굵고 파랗게: 글자마다 굵기를 기억해서 줄을 나눠요
    const FN = `700 28px ${F}`, FB = `900 28px ${F}`;
    const richWrap = (t, w, max) => {
      t = String(t); const i = w ? t.indexOf(w) : -1, out = []; let line = [], width = 0;
      [...t].forEach((c, k) => { const b = i >= 0 && k >= i && k < i + w.length; x.font = b ? FB : FN; const cw = x.measureText(c).width;
        if (width + cw > max && line.length) { out.push(line); line = []; width = 0; } line.push({ c, b, cw }); width += cw; });
      if (line.length) out.push(line); return out; };
    const titleRows = wrap(st.title, `800 44px ${F}`, TW);
    // 룡 요청(12-24): 점수는 이미지에 넣지 않아요
    const noPts = t => String(t || '').replace(/\s*·?\s*[+-]\d+(씩|점)?\s*$/, '').replace(/\s[+-]\d+(씩|점)?(?=\s|·|$)/g, '');   // '최악의 답변 +50' → '최악의 답변'
    st = Object.assign({}, st, { sections: st.sections.map(sec => Object.assign({}, sec, { rows: (sec.rows || []).map(r => Object.assign({}, r, { s: noPts(r.s) })) })) });
    // 룡 요청(12-24): 소설은 채팅창처럼 이름 + 말풍선으로 그려요
    const BP = 22, BMAX = TW - 80;
    const bubH = rw => BP * 2 + rw.t.length * 38 - 10;
    const GB = (TW - 30) / 2, GH = 44 + GB + 34;   // 빙고판 그림: 두 개씩 한 줄 (룡 요청 12-30)
    const blocks = st.sections.filter(sec => !/점수/.test(sec.h || '')).map(sec => ({ h: wrap(sec.h, `800 28px ${F}`, TW), chat: !!sec.chat, grid: sec.grid || null,
      rows: sec.rows.map(r => ({ r, t: richWrap(r.t, r.b, sec.chat ? BMAX - BP * 2 : TW - 20), s: r.s ? wrap(r.s, `700 21px ${F}`, TW - 20) : [] })) }));
    // 내용을 긴 그림 한 장에 먼저 그리고, 길면 여러 장으로 나눠 저장해요 (룡 요청 12-24)
    let CH = 40;
    blocks.forEach(b => { CH += 30 + b.h.length * 36 + 10; if (b.grid) CH += Math.ceil(b.grid.boards.length / 2) * GH; b.rows.forEach(rw => { CH += b.chat ? rw.s.length * 28 + 12 + bubH(rw) + 30 : rw.t.length * 38 + rw.s.length * 28 + 24; }); });
    const K = 2;   // 룡 요청(12-24): 화질 좋게 두 배로 그려요
    c.width = W * K; c.height = (CH + 20) * K; x.scale(K, K);
    const CHT = CH + 20;
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, CHT);
    const cuts = [];
    let y = 12;
    blocks.forEach(b => {
      cuts.push(y);
      y += 30; x.fillStyle = '#1846e0'; x.font = `800 28px ${F}`; b.h.forEach(t => { x.fillText(t, pad, y); y += 36; }); y += 10;
      if (b.grid) {
        const n = b.grid.n, cs = GB / n;
        b.grid.boards.forEach((bd, k) => {
          const bx = pad + (k % 2) * (GB + 30), by = y + Math.floor(k / 2) * GH;
          if (k % 2 === 0) cuts.push(by - 30);
          x.fillStyle = bd.lines >= b.grid.need ? '#1846e0' : '#0a1633'; x.font = `800 26px ${F}`; x.fillText(`${bd.nick} · ${bd.lines}줄` + (bd.lines >= b.grid.need ? ' · 빙고!' : ''), bx, by + 4);
          const gy = by + 22;
          bd.cells.forEach((c, i) => {
            const cx = bx + (i % n) * cs, cy = gy + Math.floor(i / n) * cs;
            x.fillStyle = c.free ? '#e6dbff' : c.hit ? '#ffd84d' : '#ffffff'; x.fillRect(cx, cy, cs, cs);
            x.lineWidth = 2; x.strokeStyle = '#0a1633'; x.strokeRect(cx, cy, cs, cs);
            let fs = Math.min(26, Math.floor(cs * 0.3)), t = String(c.w || ''); x.font = `800 ${fs}px ${F}`;
            while (t.length > 1 && x.measureText(t).width > cs - 8) { if (fs > 13) { fs--; x.font = `800 ${fs}px ${F}`; } else t = t.slice(0, -1); }
            x.fillStyle = c.w ? '#0a1633' : '#b6c0d4'; x.textAlign = 'center'; x.fillText(t || '·', cx + cs / 2, cy + cs / 2 + fs * 0.35); x.textAlign = 'left';
          });
          x.strokeStyle = '#e8384f'; x.lineWidth = 6; x.lineCap = 'round';
          Game.bingoLineList(bd.cells, n).forEach(([q, i]) => {
            const a = 0.25 * cs, z = (n - 0.25) * cs, m = (i + 0.5) * cs;
            const [x1, y1, x2, y2] = q === 'r' ? [a, m, z, m] : q === 'c' ? [m, a, m, z] : i === 0 ? [a, a, z, z] : [z, a, a, z];
            x.beginPath(); x.moveTo(bx + x1, gy + y1); x.lineTo(bx + x2, gy + y2); x.stroke();
          });
          x.lineCap = 'butt';
        });
        y += Math.ceil(b.grid.boards.length / 2) * GH;
        return;
      }
      if (b.chat) {
        y += 6;
        b.rows.forEach(({ r, t, s }) => {
          cuts.push(y - 30);
          x.fillStyle = r.dim ? '#8e9cba' : '#1846e0'; x.font = `800 21px ${F}`; s.forEach(l => { x.fillText(l, pad, y); y += 28; });
          const top = y - 20, bw = Math.min(BMAX, Math.max(...t.map(l => l.reduce((a, q) => a + q.cw, 0))) + BP * 2), bh = bubH({ t });
          x.beginPath(); if (x.roundRect) x.roundRect(pad, top, bw, bh, 18); else x.rect(pad, top, bw, bh);
          x.fillStyle = r.hl ? '#fff3a8' : r.dim ? '#eef1f6' : '#eaf1ff'; x.fill();
          x.lineWidth = 3; x.strokeStyle = '#0a1633'; x.stroke();
          let ty = top + BP + 24;
          t.forEach(l => { let xx = pad + BP; l.forEach(({ c, b: bold, cw }) => { x.font = bold ? FB : FN; x.fillStyle = r.dim ? '#8e9cba' : bold ? '#1846e0' : '#0a1633'; x.fillText(c, xx, ty); xx += cw; }); ty += 38; });
          y = top + bh + 50;
        });
        return;
      }
      b.rows.forEach(({ r, t, s }) => {
        cuts.push(y - 36);
        const h = t.length * 38 + s.length * 28 + 12;
        if (r.hl) { x.fillStyle = '#dbe8ff'; x.fillRect(pad - 14, y - 31, TW + 28, h + 8); }
        t.forEach(l => { let xx = pad; l.forEach(({ c, b, cw }) => { x.font = b ? FB : FN; x.fillStyle = r.dim ? '#8e9cba' : b ? '#1846e0' : '#0a1633'; x.fillText(c, xx, y); xx += cw; }); y += 38; });
        x.fillStyle = '#5b6b8c'; x.font = `700 21px ${F}`; s.forEach(l => { x.fillText(l, pad, y - 6); y += 28; });
        y += 24;
      });
    });
    cuts.push(CHT);
    const PAGE = 1500, pages = [];
    for (let st0 = 0; st0 < CHT - 30;) {
      const fit = cuts.filter(v => v > st0 + 200 && v <= st0 + PAGE);
      const end = st0 + PAGE + 350 >= CHT ? CHT : fit.length ? fit[fit.length - 1] : st0 + PAGE;   // 마지막 장이 너무 짧으면 앞 장에 붙여요
      pages.push([st0, end]); st0 = end;
    }
    const files = pages.map(([p0, p1], i) => {
      const pc = document.createElement('canvas'), px = pc.getContext('2d'), sh = p1 - p0;
      const top = pad + 40 + titleRows.length * 54 + 10, PH = top + sh + 110;
      pc.width = W * K; pc.height = PH * K; px.scale(K, K);
      px.fillStyle = '#4d8bff'; px.fillRect(0, 0, W, PH);
      px.fillStyle = '#ffffff'; px.fillRect(30, 30, W - 60, PH - 60);
      px.strokeStyle = '#0a1633'; px.lineWidth = 8; px.strokeRect(30, 30, W - 60, PH - 60);
      let ty = pad + 40; px.fillStyle = '#0a1633'; px.font = `800 44px ${F}`; titleRows.forEach(t => { px.fillText(t, pad, ty); ty += 54; });
      if (pages.length > 1) { px.fillStyle = '#5b6b8c'; px.font = `800 28px ${F}`; px.textAlign = 'right'; px.fillText(`${i + 1} / ${pages.length}`, W - pad, pad + 40); px.textAlign = 'left'; }
      px.drawImage(c, 34 * K, p0 * K, (W - 68) * K, sh * K, 34, top, W - 68, sh);
      px.fillStyle = '#5b6b8c'; px.font = `700 21px ${F}`;
      px.fillText('뿡망진창 · ' + new Date(st.date).toLocaleDateString('ko-KR') + (pages.length > 1 ? ` · ${i + 1}/${pages.length}` : ''), pad, PH - 70);
      return pc;
    });
    let done = 0;
    files.forEach((pc, i) => setTimeout(() => pc.toBlob(blob => {
      if (!blob) { toast('이미지를 만들지 못했어요'); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = files.length > 1 ? `뿡망진창-결과-${i + 1}.png` : '뿡망진창-결과.png';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      if (++done === files.length) toast(files.length > 1 ? `이미지 ${files.length}장으로 나눠 저장했어요` : '이미지로 저장했어요');
    }, 'image/png'), i * 700));
  }
  // 룡 요청(12-30): 내가 받은 롤링페이퍼를 편지지 모양 그대로 한 장에 (쓴 사람 이름 넣기·빼기)
  async function saveRpImage(r, withNames) {
    if (inPreview) { toast('미리보기에서는 이미지 저장이 막혀 있어요. 사이트에 올리면 돼요'); return; }
    const g = r.game, list = ((g && g.d && g.d.hist) || []).filter(h => h.toId === Net.myId); if (!list.length) return;
    try { await document.fonts.ready; } catch (e) {}
    const info = Game.n5Info(g), COL = info.RP_COLORS, STK = info.RP_STK;
    const W = 1080, pad = 70, gap = 30, cw = (W - pad * 2 - gap) / 2, F = '"Pretendard Variable", Pretendard, sans-serif';
    const c = document.createElement('canvas'), x = c.getContext('2d'); if (!x) return;
    const wrap = (t, font, max) => { x.font = font; const out = []; let line = '';
      for (const ch of String(t)) { if (ch === '\n') { out.push(line); line = ''; continue; } if (x.measureText(line + ch).width > max && line) { out.push(line); line = ch; } else line += ch; }
      if (line) out.push(line); return out; };
    const FT = `700 30px ${F}`, cards = list.map(h => { const t = wrap(h.text, FT, cw - 60); return { h, t, hh: 70 + t.length * 42 + (withNames ? 50 : 10) + (h.heart ? 10 : 0) }; });
    const colY = [0, 0]; cards.forEach(cd => { const k = colY[0] <= colY[1] ? 0 : 1; cd.col = k; cd.y = colY[k]; colY[k] += cd.hh + gap; });
    const top = 190, H = top + Math.max(...colY) + 110, K = 2;
    c.width = W * K; c.height = H * K; x.scale(K, K);
    x.fillStyle = '#ffb8d2'; x.fillRect(0, 0, W, H); x.fillStyle = '#fffaf2'; x.fillRect(30, 30, W - 60, H - 60); x.strokeStyle = '#0a1633'; x.lineWidth = 8; x.strokeRect(30, 30, W - 60, H - 60);
    x.fillStyle = '#0a1633'; x.font = `800 48px ${F}`; x.fillText(`${nick(r, Net.myId)} 님의 롤링페이퍼`, pad, 120);
    x.fillStyle = '#5b6b8c'; x.font = `700 24px ${F}`; x.fillText(`받은 편지 ${list.length}장`, pad, 160);
    cards.forEach(({ h, t, hh, col, y }) => {
      const cx = pad + col * (cw + gap), cy = top + y;
      x.beginPath(); if (x.roundRect) x.roundRect(cx, cy, cw, hh, 22); else x.rect(cx, cy, cw, hh);
      x.fillStyle = (COL[h.c] || COL.yellow)[1]; x.fill(); x.lineWidth = 3; x.strokeStyle = '#0a1633'; x.stroke();
      if (h.st && STK[h.st]) { x.font = `48px ${F}`; x.textAlign = 'right'; x.fillText(STK[h.st][1], cx + cw - 16, cy + 58); x.textAlign = 'left'; }
      x.fillStyle = '#0a1633'; x.font = FT; t.forEach((l, i) => x.fillText(l, cx + 30, cy + 70 + i * 42));
      let fy = cy + 70 + t.length * 42 + 14;
      if (withNames) { x.fillStyle = '#5b6b8c'; x.font = `800 24px ${F}`; x.fillText('- ' + h.from, cx + 30, fy); }
      if (h.heart) { x.fillStyle = '#e8384f'; x.font = `800 28px ${F}`; x.textAlign = 'right'; x.fillText('❤', cx + cw - 22, fy); x.textAlign = 'left'; }
    });
    x.fillStyle = '#5b6b8c'; x.font = `700 21px ${F}`; x.fillText('뿡망진창 · 익명 롤링페이퍼 · ' + new Date().toLocaleDateString('ko-KR'), pad, H - 60);
    downloadCanvas(c, '뿡망진창-내-롤링페이퍼.png'); toast('내 롤링페이퍼를 저장했어요');
  }
  /* ---------- 못 쓰는 말 거르기: 모든 입력칸 (채팅, 게임 답, 닉네임, 방 이름) ---------- */
  // 막히면 그 입력칸 바로 아래에 "금지어입니다."가 잠깐 떠요
  function badMsg(form, input, msg) {
    const clear = () => document.querySelectorAll('.bad-msg').forEach(x => x.remove());
    clear();
    if (form.id === 'nickForm') { $('nickErr').textContent = Game.BAD_ERR; return; }
    // 한 줄짜리(입력칸+버튼) 칸은 그 줄 아래, 나머지는 그 입력칸 바로 아래
    const anchor = getComputedStyle(form).display.includes('flex') ? form : input;
    // 다른 칸이 밀리지 않게 그 자리 위에 떠요
    const op = anchor.offsetParent || document.body;
    const el = document.createElement('p'); el.className = 'bad-msg'; el.setAttribute('aria-live', 'polite');
    el.textContent = msg || Game.BAD_ERR;
    el.style.left = anchor.offsetLeft + 'px'; el.style.top = (anchor.offsetTop + anchor.offsetHeight + 3) + 'px';
    op.appendChild(el);
    setTimeout(() => el.remove(), 2500);
  }
  document.addEventListener('submit', e => {
    const bad = Array.from(e.target.querySelectorAll('input:not([type=password]):not([type=number]), textarea'))
      .find(i => Game.badWord(i.value));
    const roomIn = !bad && e.target.id === 'createForm' && $('cName') && Game.roomBad($('cName').value) ? $('cName') : null;   // 방 이름만
    if (!bad && !roomIn) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (roomIn) { badMsg(e.target, roomIn, Game.ROOM_ERR); roomIn.focus(); return; }
    badMsg(e.target, bad); bad.focus();
  }, true);
  document.addEventListener('input', e => {
    if (e.target.form) document.querySelectorAll('.bad-msg').forEach(x => x.remove());
  });

  /* ---------- 갱신 ---------- */
  Net.subscribe(() => {
    const note = Net.takeKicked && Net.takeKicked();   // 강퇴, 또는 방장이 나가서 방이 없어짐
    if (note) { show('s-lobby'); renderLobby(); toast(note); return; }
    if (cur === 's-lobby') renderLobby();
    if (cur === 's-room' || Net.room()) { if (Net.room()) show('s-room'); renderRoom(); }
  });

  function start(data) {
    if (data && data.nick) $('nickInput').value = data.nick;
    // 새로고침이면 타이틀을 건너뛰고 로비나 하던 방으로 바로 돌아가요
    const rs = Net.takeResume && Net.takeResume();
    if (rs && rs.nick && !Game.badWord(rs.nick) && !Game.nickErr(rs.nick)) {
      $('nickInput').value = rs.nick;
      loginAs(rs.nick);
      if (rs.code && Net.resume) {
        const res0 = Net.resume(rs);
        const done = res => { joining = false; if (res && res.ok) enterRoom(); else toast((res && res.err) || '방에 다시 들어가지 못했어요'); };
        if (res0 && typeof res0.then === 'function') { joining = true; toast('하던 방으로 돌아가는 중이에요...'); res0.then(done); } else done(res0);
      } else if (pendingCode) { tryJoin(pendingCode); pendingCode = ''; }
      return;
    }
    show('s-title');
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
