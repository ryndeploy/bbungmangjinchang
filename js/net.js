/* 네트워크 층
   지금은 테스트용 MockNet: 같은 브라우저의 탭끼리만 공유돼요(탭 여러 개로 여러 명 흉내).
   2단계에서 같은 함수 이름을 가진 진짜 서버 버전으로 바꿔 끼웁니다.
   app.js는 Net.* 함수만 부르니 화면 코드는 그대로 둬도 돼요. */
window.Net = (() => {
  const KEY = 'bbungparty-mock-v1';
  const COLORS = ['#ff4f8b', '#3ddc97', '#5b8cff', '#ff9f1c', '#b26bff', '#00c2d1', '#ff6b4a', '#8bd346'];
  const BOT_NAMES = ['감자도리', '방구대장', '눈치백단', '라면왕', '말많은곰', '졸린판다', '킹받는오리', '조용한척'];
  const BOT_LINES = ['ㅋㅋㅋㅋㅋ', '아 진짜 웃기다', '나 이번엔 안 걸림', '누가 방금 뿡했어', '빨리 시작하자', '나 화장실 좀',
    '이거 무슨 게임이야', '오늘 MVP 내 거', '헐 대박', '배고프다', '조용히 해 봐', '아니 그게 아니라'];

  // 새로고침해도 같은 사람으로: 이 탭에만 id를 기억해요 (탭마다 다른 사람)
  let myId = '';
  try { myId = sessionStorage.getItem('bbung-mock-pid') || ''; if (!myId) { myId = 'p' + Math.random().toString(36).slice(2, 9); sessionStorage.setItem('bbung-mock-pid', myId); } }
  catch (e) { myId = 'p' + Math.random().toString(36).slice(2, 9); }
  let me = null, myRoom = null, subs = [], kicked = '';
  let store = { rooms: {} };

  // 저장소: localStorage가 막혀 있으면 메모리만 씀
  let canLS = false;
  try { localStorage.setItem(KEY + '-t', '1'); localStorage.removeItem(KEY + '-t'); canLS = true; } catch (e) {}
  let bc = null;
  try { bc = new BroadcastChannel('bbungparty'); } catch (e) {}

  function load() {
    if (!canLS) return;
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.rooms) store = s; } catch (e) {}
  }
  function save() {
    if (canLS) { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
    if (bc) { try { bc.postMessage(store); } catch (e) {} }
    emit();
  }
  function emit() { checkKicked(); subs.forEach(f => f()); }
  // 내가 내보내졌는지, 방장이 나가서 방이 없어졌는지 확인 (다른 탭에서 일어난 일)
  function checkKicked() {
    if (!myRoom) return;
    const r = store.rooms[myRoom];
    if (!r) { kicked = '방장이 나가서 방이 없어졌어요'; myRoom = null; return; }
    if (!r.players[myId] && (r.banned || []).includes(myId)) { kicked = '방장이 방에서 내보냈어요'; myRoom = null; }
  }
  function mutate(fn) { load(); fn(); save(); }

  if (bc) bc.onmessage = e => { if (e.data && e.data.rooms) { store = e.data; emit(); } };
  addEventListener('storage', e => { if (e.key === KEY) { load(); emit(); } });

  // 6자리 코드: 헷갈리는 글자(0 O 1 I L) 뺌
  function newCode() {
    const ch = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 6 }, () => ch[Math.floor(Math.random() * ch.length)]).join(''); } while (store.rooms[c]);
    return c;
  }
  function pickColor(room) {
    const used = Object.values(room.players).map(p => p.color);
    return COLORS.find(c => !used.includes(c)) || COLORS[Math.floor(Math.random() * COLORS.length)];
  }
  const sysSet = (r, text) => sys(r, text, "set");   // 방장이 바꾼 설정 알림은 다른 색
  function sys(room, text, kind, pid) {
    room.chat.push({ id: Math.random().toString(36).slice(2), sys: true, text, kind: kind || 'sys', t: Date.now(), pid: pid || '' });
    if (room.chat.length > 200) room.chat.splice(0, room.chat.length - 200);
  }
  function mkBot(room) {
    const used = Object.values(room.players).map(p => p.nick);
    const nick = BOT_NAMES.find(n => !used.includes(n)) || ('봇' + Math.floor(Math.random() * 99));
    const id = 'b' + Math.random().toString(36).slice(2, 8);
    room.players[id] = { id, nick, bot: true, ready: true, color: pickColor(room), joined: Date.now(), seen: Date.now() };
    if (room.teams) Game.balanceTeams(room, false);
    return room.players[id];
  }

  // 로비 샘플 방 (테스트용, 처음 한 번만)
  function seed() {
    mutate(() => {
      if (Object.values(store.rooms).some(r => r.sample)) return;
      const samples = [
        { name: '금칙어 지옥 들어올 사람', mode: 'ban', n: 4, max: 6 },
        { name: '텔레파시 통하는 사람만', mode: 'tele', n: 3, max: 8 },
        { name: '친구 재판소 개정', mode: 'court', n: 5, max: 6, status: 'play' },
        { name: '심심한 사람 아무나', mode: 'mission', n: 2, max: 8 },
        { name: '꽉 찬 라이어 방', mode: 'liar', n: 4, max: 4 }
      ];
      samples.forEach(s => {
        const code = newCode();
        const room = { code, name: s.name, isPublic: true, pass: s.pass || '', max: s.max, host: null, mode: s.mode,
          status: s.status || 'wait', players: {}, chat: [], sample: true, created: Date.now(), voteAnon: true };
        for (let i = 0; i < s.n; i++) mkBot(room);
        room.host = Object.keys(room.players)[0];
        store.rooms[code] = room;
      });
    });
  }

  function heartbeat() {
    if (!me || !myRoom) return;
    mutate(() => {
      const r = store.rooms[myRoom];
      if (!r) return;   // 방이 없어졌으면 checkKicked가 알려 줘요
      const mw = (r.waits || {})[myId];
      if (!r.players[myId] && !mw) { myRoom = null; return; }
      (r.players[myId] || mw).seen = Date.now();
      seatWaits(r);
      // 오래 응답 없는 사람(창 닫은 탭) 정리
      Object.values(r.players).forEach(p => {
        if (!p.bot && p.id !== myId && Date.now() - p.seen > 20000) {
          // 방장 탭이 사라지면 방도 없어져요
          if (r.host === p.id && !r.sample) { delete store.rooms[myRoom]; return; }
          delete r.players[p.id]; sys(r, p.nick + ' 님이 나갔어요');
        }
      });
    });
  }
  setInterval(heartbeat, 5000);

  // 봇 수다 (테스트용)
  setInterval(() => {
    if (!myRoom) return;
    const r = store.rooms[myRoom]; if (!r) return;
    const bots = Object.values(r.players).filter(p => p.bot);
    if (!bots.length || Math.random() > 0.35) return;
    const b = bots[Math.floor(Math.random() * bots.length)];
    if (Math.random() < 0.05) { api.fart(b.id); return; }
    mutate(() => {
      const rr = store.rooms[myRoom]; if (!rr || !rr.players[b.id]) return;
      Game.chatAs(rr, b, Game.botLine(rr, BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)]), Date.now());
      trim(rr);
    });
  }, 4000);

  // 게임 시간 흐름: 방장 탭만 1초마다 규칙을 돌려요
  setInterval(() => {
    if (!myRoom) return;
    load();
    const r = store.rooms[myRoom];
    if (!r || r.host !== myId || r.status !== 'play') return;
    if (Game.tick(r, Date.now())) { trim(r); save(); }
  }, 1000);
  // 룡 요청(1-1): 게임 중에 들어온 사람은 대기석. 판이 끝나거나 대기실이면 참가자로 옮겨요
  function seatWaits(r) {
    const ws = Object.values(r.waits || {}); if (!ws.length) return;
    if (r.status === 'play' && r.game && r.game.phase !== 'done') return;
    ws.forEach(w => { delete r.waits[w.id]; if (r.players[w.id]) return; delete w.wait; r.players[w.id] = Object.assign(w, { ready: false, joined: Date.now() }); });
    if (r.teams) Game.balanceTeams(r, false);
    sys(r, ws.map(w => w.nick).join(', ') + ' 님이 대기석에서 참가자가 됐어요', 'join');
  }
  function trim(r) { if (r.chat.length > 250) r.chat.splice(0, r.chat.length - 250); }
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };

  function passHost(r) {
    const humans = Object.values(r.players).filter(p => !p.bot).sort((a, b) => a.joined - b.joined);
    const next = humans[0] || Object.values(r.players)[0];
    r.host = next ? next.id : null;
    if (next) sys(r, next.nick + ' 님이 방장이 됐어요');
  }

  const api = {
    get me() { return me; },
    get myId() { return myId; },
    mock: true,
    shared: canLS || !!bc,

    login(nick) { if (Game.badWord(nick)) return; me = { id: myId, nick }; load(); seed(); },
    takeKicked() { const k = kicked; kicked = ''; return k; },
    kick(id) {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r || r.host !== myId || id === myId) return;
        const p = Game.kick(r, id); if (!p) return;
        sys(r, p.nick + ' 님을 방장이 내보냈어요', 'leave');
      });
      emit();
    },
    subscribe(f) { subs.push(f); },

    listRooms() {
      return Object.values(store.rooms)
        .sort((a, b) => (a.status === 'play') - (b.status === 'play') || b.created - a.created);
    },
    room() { return myRoom ? store.rooms[myRoom] || null : null; },
    findRoom(code) { return store.rooms[(code || '').toUpperCase()] || null; },

    create({ name, isPublic, pass, max }) {
      if (Game.badWord(name) || Game.roomBad(name)) return null;
      let code;
      mutate(() => {
        code = newCode();
        const room = { code, name, isPublic, pass: pass || '', max, host: myId, mode: 'ban', status: 'wait',
          players: {}, chat: [], created: Date.now(), voteAnon: true, total: {} };
        room.players[myId] = { id: myId, nick: me.nick, ready: false, color: (me.look && me.look.c) || COLORS[0], acc: (me.look && me.look.a) || '', face: (me.look && me.look.f) || '', joined: Date.now(), seen: Date.now() };
        sys(room, me.nick + ' 님이 방을 만들었어요');
        store.rooms[code] = room;
      });
      myRoom = code; emit();
      return code;
    },

    join(code, pass) {
      code = (code || '').toUpperCase();
      load();
      const r = store.rooms[code];
      if (!r) return { ok: false, err: '그런 코드의 방이 없어요' };
      if (r.players[myId] || (r.waits || {})[myId]) { myRoom = code; emit(); return { ok: true }; }
      if ((r.banned || []).includes(myId)) return { ok: false, err: Game.KICK_ERR };
      if (Object.keys(r.players).length + Object.keys(r.waits || {}).length >= r.max) return { ok: false, err: '방이 꽉 찼어요' };
      if (r.pass && r.pass !== pass) return { ok: false, err: pass ? '비밀번호가 달라요' : 'pass' };
      if (r.status === 'play' && r.game && r.game.phase !== 'done') {   // 게임 중이면 대기석
        mutate(() => {
          const rr = store.rooms[code]; rr.waits = rr.waits || {};
          rr.waits[myId] = { id: myId, nick: me.nick, color: (me.look && me.look.c) || pickColor(rr), acc: (me.look && me.look.a) || '', face: (me.look && me.look.f) || '', joined: Date.now(), seen: Date.now(), wait: true };
          sys(rr, me.nick + ' 님이 대기석에 앉았어요. 이번 판이 끝나면 같이 해요', 'join');
        });
        myRoom = code; emit(); return { ok: true };
      }
      mutate(() => {
        const rr = store.rooms[code];
        rr.players[myId] = { id: myId, nick: me.nick, ready: false, color: (me.look && me.look.c) || pickColor(rr), acc: (me.look && me.look.a) || '', face: (me.look && me.look.f) || '', joined: Date.now(), seen: Date.now() };
        if (rr.teams) Game.balanceTeams(rr, false);
        if (!rr.host || !rr.players[rr.host]) rr.host = myId;
        sys(rr, me.nick + ' 님이 들어왔어요', 'join');
      });
      myRoom = code; emit();
      return { ok: true };
    },

    leave() {
      if (!myRoom) return;
      const code = myRoom;
      mutate(() => {
        const r = store.rooms[code]; if (!r) return;
        // 방장이 나가면 방이 없어져요 (방장을 넘기고 나가면 남아요)
        if (r.host === myId && !r.sample) { delete store.rooms[code]; return; }
        if (r.waits && r.waits[myId]) { delete r.waits[myId]; sys(r, me.nick + ' 님이 대기석에서 나갔어요', 'leave'); return; }
        delete r.players[myId];
        const humans = Object.values(r.players).filter(p => !p.bot);
        if (!humans.length && !r.sample) { delete store.rooms[code]; return; }
        sys(r, me.nick + ' 님이 나갔어요', 'leave');
        if (r.host === myId) passHost(r);
      });
      myRoom = null; emit();
    },

    // 채팅 사진 (미리보기용: 같은 브라우저 안에만 저장)
    img(data, ch) {
      if (!myRoom || typeof data !== 'string' || !/^data:image\//.test(data)) return false;
      const id = 'i' + Math.random().toString(36).slice(2, 9);
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r) return; const p = r.players[myId]; if (!p) return;
        store.imgs = store.imgs || {}; store.imgs[id] = data;
        const ks = Object.keys(store.imgs); while (ks.length > 8) delete store.imgs[ks.shift()];
        Game.chatAs(r, p, '[[i:' + id + ']]', Date.now(), ch === 'game' ? 'game' : 'free'); trim(r);
      });
      return id;
    },
    imgOf(id) { return (store.imgs || {})[id] || ''; },
    chat(text, ch) {
      if (!myRoom) return;
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r) return;
        const w = (r.waits || {})[myId]; if (w && !r.players[myId]) { Game.chatAs(r, w, text, Date.now(), 'free'); trim(r); return; }
        const p = r.players[myId]; if (!p) return;
        Game.chatAs(r, p, text, Date.now(), ch === 'game' || ch === 'team' ? ch : 'free');
        trim(r);
      });
    },

    // 반응 (우우우, 좋다, ㅋㅋㅋ, 박수): 채팅엔 안 뜨고 프로필 위에만
    react(k) {
      if (!myRoom || !['boo', 'good', 'lol', 'clap', 'ready', 'wow', 'boing', 'dun', 'sad', 'cry', 'yay', 'mad', 'panic'].includes(k)) return;
      mutate(() => { const r = store.rooms[myRoom]; const p = r && r.players[myId]; if (p) sys(r, k, 'react', p.id); });
    },
    fart(fromId) {
      if (!myRoom) return;
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r) return;
        const p = r.players[fromId || myId]; if (!p) return;
        sys(r, p.nick + ' 님이 뿡!', 'bbung', p.id);
      });
    },

    setMode(m) {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r || r.host !== myId || r.mode === m || r.status === 'play') return;
        r.mode = m;
        if (Game.TEAM_MODES && Game.TEAM_MODES.includes(m) && !r.teams) { r.teams = true; Game.balanceTeams(r, true); }   // 룡 요청(12-28): 팀전 게임은 팀이 자동으로 켜져요
        const name = Game.MODES.find(x => x.id === m).name;
        if (r.status === 'play') {
          sysSet(r, '방장이 모드를 ' + name + ro(name) + ' 바꿨어요. 새 판 시작!');
          Game.start(r, Date.now());
        } else sysSet(r, '모드를 ' + name + ro(name) + ' 골랐어요');
      });
    },
    // 미리보기: 봇은 신고를 안 하니 알림만 남겨요
    report(id, why) {
      mutate(() => { const r = store.rooms[myRoom]; const t = r && r.players[id]; if (!t || id === myId) return; sys(r, `${t.nick} 님이 신고를 받았어요 (${why || '기타'}) · 1/2`, 'leave'); });
    },
    giveHost(id) {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r || r.host !== myId) return;
        const p = r.players[id]; if (!p || p.bot || id === myId) return;
        r.host = id; p.ready = false;
        if (r.players[myId]) r.players[myId].ready = false;
        sys(r, p.nick + ' 님이 방장이 됐어요');
      });
    },
    act(type, data) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.players[myId]) Game.act(r, myId, type, data, Date.now()); }); },
    setNovel(kind, key) { mutate(() => { const r = store.rooms[myRoom]; if (!r || r.host !== myId || r.status === 'play' || !Game.NOVEL_KINDS[kind]) return;
      r.novelKind = kind; r.novelKey = String(key || '').trim().slice(0, 15); if (Game.badWord(r.novelKey)) r.novelKey = '';
      sys(r, '소설 방식: ' + Game.NOVEL_KINDS[kind] + (kind === 'key' ? ' · 키워드 ' + (r.novelKey ? '"' + r.novelKey + '"' : '랜덤') : '')); }); },
    setTeams(v) { mutate(() => { const r = store.rooms[myRoom]; if (!r || r.host !== myId || r.status === 'play') return; r.teams = !!v; if (v) Game.balanceTeams(r, true); sysSet(r, v ? '팀전으로 바꿨어요 (레드 vs 블루)' : '개인전으로 바꿨어요'); }); },
    shuffleTeams() { mutate(() => { const r = store.rooms[myRoom]; if (!r || r.host !== myId || r.status === 'play' || !r.teams) return; Game.balanceTeams(r, true); sysSet(r, '팀을 다시 섞었어요'); }); },
    setRounds(n) { mutate(() => { const r = store.rooms[myRoom]; const o = r && Game.ROUND_OPTS[r.mode]; if (r && r.host === myId && r.status !== 'play' && o && (n === 0 || o.opts.includes(n))) { r.rounds = Object.assign({}, r.rounds, { [r.mode]: n }); sysSet(r, (o.unit === '판' ? '판 수: ' : o.unit === '바퀴' ? '바퀴 수: ' : '라운드 수: ') + (n ? n + o.unit : '기본')); } }); },
    setMax(n) { mutate(() => { const r = store.rooms[myRoom]; n = n | 0; if (r && r.host === myId && n >= 2 && n <= 12 && n >= Object.keys(r.players).length) { r.max = n; sysSet(r, '최대 인원: ' + n + '명'); } }); },
    setMusic(i) { mutate(() => { const r = store.rooms[myRoom]; i = i | 0; if (r && r.host === myId && i >= 0 && i <= 20) { r.music = i; sysSet(r, '대기실 배경음: ' + ((window.SFX && SFX.TRACKS[i]) || (i + 1) + '번 곡')); } }); },
    setMafRoles(list) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.host === myId && r.status !== 'play' && Array.isArray(list)) { const all = ['암살자', '스파이', '사기꾼', '군인', '방귀쟁이', '기자', '정치인', '영매', '탐정', '겁쟁이', '연인']; r.mafRoles = all.filter(x => list.includes(x)); sysSet(r, '마피아 특수 역할: ' + (r.mafRoles.join(', ') || '없음')); } }); },
    setWhoOpt(k, v) { mutate(() => { const r = store.rooms[myRoom]; if (!r || r.host !== myId || r.status === 'play') return;
      if (k === 'hint') { r.whoHint = !!v; sysSet(r, '초성 힌트: ' + (v ? '켜기' : '끄기')); }
      else if (k === 'lv' && Game.WHO_LV[v]) { r.whoLv = v; sysSet(r, '단어 난이도: ' + Game.WHO_LV[v]); }
      else if (k === 'pick') { r.whoPick = !!v; sysSet(r, '정체 정하기: ' + (v ? '서로 정해 주기' : '랜덤')); }
      else if (k === 'skit') { r.skitOwn = !!v; sysSet(r, '상황극 역할: ' + (v ? '내 캐릭터로' : '상황 역할 받기')); }
      else if (k === 'sgen' && Game.SKIT_GENRE[v]) { r.skitGenre = v; sysSet(r, '상황극 장르: ' + Game.SKIT_GENRE[v]); }
      else if (k === 'mafev') { r.mafEv = !!v; sysSet(r, '랜덤 밤 이벤트: ' + (v ? '켜기' : '끄기')); }
      else if (k === 'mafcode') { r.mafCode = !!v; sysSet(r, '마피아 암호 단어: ' + (v ? '켜기' : '끄기')); }
      else if (k === 'bsize' && [3, 4, 5, 6].includes(+v)) { r.bingoN = +v; r.bingoLines = 0; sysSet(r, `빙고판: ${+v}×${+v}`); }
      else if (k === 'blines' && +v >= 0 && +v <= 6) { r.bingoLines = +v; sysSet(r, '빙고 이기는 줄 수: ' + (+v ? +v + '줄' : '칸 수에 맞춤')); }
      else if (k === 'bfree') { r.bingoFree = !!v; sysSet(r, '빙고 뿡 칸: ' + (r.bingoFree ? '켜기' : '끄기')); }
      else if (k === 'ttopic') { r.truthTopic = !!v; sysSet(r, '두 개의 진실 주제: ' + (r.truthTopic ? '켜기' : '끄기 (자유)')); }
      else if (k === 'acat' && (v === 'all' || ((Game.n5Info({ mode: 'assoc', d: {} }) || {}).ASSOC_CATS || {})[v])) { r.assocCat = v === 'all' ? '' : v; sysSet(r, '연상 퀴즈 분야: ' + (v === 'all' ? '전부' : Game.n5Info({ mode: 'assoc', d: {} }).ASSOC_CATS[v])); }
      else if (k === 'bgen' && (v === 'random' || (Game.n5Info({ mode: 'bingo', d: {} }) || {}).BINGO_GEN[v])) { r.bingoGen = v === 'random' ? '' : v; sysSet(r, '빙고 장르: ' + (v === 'random' ? '랜덤' : Game.n5Info({ mode: 'bingo', d: {} }).BINGO_GEN[v][0])); } }); },
    setWhoFree(v) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.host === myId && r.status !== 'play') { r.whoFree = !!v; sysSet(r, '질문 방식: ' + (v ? '자유' : '차례대로')); } }); },
    setBanPickSecs(n) { mutate(() => { const r = store.rooms[myRoom]; n = Math.round(+n); if (r && r.host === myId && r.status !== 'play' && n >= 10 && n <= 300) { r.banPickSecs = n; sysSet(r, '금칙어 정하는 시간: ' + n + '초'); } }); },
    setBanPick(v) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.host === myId && r.status !== 'play') { r.banPick = !!v; sysSet(r, '금칙어: ' + (v ? '우리가 정하기' : '랜덤')); } }); },
    setVoteAnon(v) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.host === myId) { r.voteAnon = v; sysSet(r, '투표: ' + (v ? '익명' : '공개')); } }); },
    setSecs(n) { mutate(() => { const r = store.rooms[myRoom]; const o = r && Game.TIME_OPTS[r.mode]; if (r && r.host === myId && o && Game.secsOk(n)) { r.secs = Object.assign({}, r.secs, { [r.mode]: n }); sysSet(r, o.label + ' ' + n + '초'); } }); },
    setLook(look) {
      if (!me || !look || !Game.lookOk(look.c, look.a, look.f)) return; me.look = { c: look.c, a: look.a || '', f: look.f || 'smile' };
      if (!myRoom) { emit(); return; }
      mutate(() => { const r = store.rooms[myRoom]; const p = r && r.players[myId]; if (p) { p.color = me.look.c; p.acc = me.look.a; p.face = me.look.f; } });
    },
    setNick(n) {
      n = String(n || '').trim().slice(0, 10); if (!n || !me || Game.badWord(n) || Game.nickErr(n)) return;
      const old = me.nick; me.nick = n;
      if (!myRoom) { emit(); return; }
      mutate(() => { const r = store.rooms[myRoom]; const p = r && r.players[myId]; if (p) { p.nick = n; sys(r, old + ' 님이 이름을 ' + n + ro(n) + ' 바꿨어요'); } });
    },
    setReady(v) { mutate(() => { const r = store.rooms[myRoom]; if (r && r.players[myId]) r.players[myId].ready = v; }); },
    start() {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r || r.host !== myId) return;
        r.status = 'play'; Game.start(r, Date.now());
      });
    },
    end() {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r) return;
        if (r.game && r.game.phase !== 'done') Game.finish(r, r.game, Date.now());
        r.status = 'wait'; r.lastGame = r.game; r.game = null;
        Object.values(r.players).forEach(p => { if (!p.bot) p.ready = false; p.out = false; });
        sys(r, '대기실로 돌아왔어요');
      });
    },
    botTest: true,   // 혼자 테스트 모드에서만 봇 추가 버튼을 보여요
    addBot() {
      mutate(() => {
        const r = store.rooms[myRoom]; if (!r) return;
        if (Object.keys(r.players).length >= r.max) return;
        const b = mkBot(r); sys(r, b.nick + ' 님이 들어왔어요 (봇)', 'join');
      });
    }
  };

  // 새로고침: 방에서 나가지 않고 닉네임과 방 코드를 이 탭에 기억해 두어요
  const RS = 'bbung-resume';
  addEventListener('pagehide', () => {
    if (!me) return;
    try { sessionStorage.setItem(RS, JSON.stringify({ nick: me.nick, code: myRoom || '', t: Date.now() })); } catch (e) {}
  });
  api.takeResume = () => {
    let d = null;
    try { d = JSON.parse(sessionStorage.getItem(RS) || 'null'); sessionStorage.removeItem(RS); } catch (e) {}
    if (!d || typeof d.nick !== 'string') return null;
    if (d.code && Date.now() - (+d.t || 0) > 25000) delete d.code;
    return d;
  };
  api.resume = d => api.join(d.code);
  return api;
})();
