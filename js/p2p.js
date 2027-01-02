/* 친구 기기끼리 연결 (P2P)
   계정이나 서버 없이 Trystero로 기기끼리 바로 연결해요.
   - 로비: 모두가 들어가는 'lobby' 채널. 공개방 방장이 몇 초마다 방 정보를 알려요.
   - 방: 'room-코드' 채널. 방장 기기가 게임 규칙(Game)을 돌리고,
     참가자에게는 각자 봐도 되는 것만 골라서 보내요(내 금칙어, 남의 비밀 카드는 빼고).
   - 방장이 나가면 남은 사람 중 먼저 들어온 사람이 방장이 되고, 하던 판은 대기실로 돌아가요.
   app.js는 Net.* 함수만 쓰니 MockNet과 똑같은 이름으로 맞췄어요. */
window.makePeerNet = function (joinRoom, opt) {
  opt = opt || {};
  const APP = { appId: opt.appId || 'bbungmangjinchang-party-v1' };
  const COLORS = ['#ff4f8b', '#3ddc97', '#5b8cff', '#ff9f1c', '#b26bff', '#00c2d1', '#ff6b4a', '#8bd346'];
  const BOT_NAMES = ['감자도리', '방구대장', '눈치백단', '라면왕', '말많은곰', '졸린판다', '킹받는오리', '조용한척'];
  const BOT_LINES = ['ㅋㅋㅋㅋㅋ', '아 진짜 웃기다', '나 이번엔 안 걸림', '누가 방금 뿡했어', '빨리 시작하자', '나 화장실 좀',
    '이거 무슨 게임이야', '오늘 MVP 내 거', '헐 대박', '배고프다', '조용히 해 봐', '아니 그게 아니라'];
  const JOIN_WAIT = opt.joinWait || 15000;   // 방장 답을 기다리는 시간
  const AWAY_MS = opt.awayMs || 60000;       // 연결이 끊긴 사람을 내보내기까지 기다리는 시간 (새로고침하고 돌아올 시간 포함)
  const HOST_GONE_MS = opt.hostGoneMs || 45000;   // 방장 연결이 끊기면 이만큼 기다렸다가 방을 닫아요 (방장 새로고침 시간 포함)
  const RELOAD_MS = opt.reloadMs || 60000;    // 새로고침하는 사람을 기다려 주는 시간
  // 룡 요청(12-24): 최대한 안 튕기게. 게임 중에는 연결이 끊겨도 더 오래(3분) 자리를 지켜 주고, 빠졌다가 돌아와도 다시 들어올 수 있어요
  const PLAY_AWAY_MS = opt.playAwayMs || 180000;
  const rid = () => Math.random().toString(36).slice(2, 9);
  const clone = o => JSON.parse(JSON.stringify(o));
  // 다른 창을 봐도 시계가 느려지지 않게 (relay.js의 일꾼 시계)
  const every = (fn, ms) => (typeof window !== 'undefined' && window.bbungSteady ? window.bbungSteady(fn, ms) : setInterval(fn, ms));

  // 새로고침해도 같은 사람으로 알아보도록 내 id를 이 기기에 기억
  let myId = '';
  try { myId = opt.pid || localStorage.getItem('bbung-pid') || ''; if (!myId) { myId = 'p' + rid(); localStorage.setItem('bbung-pid', myId); } }
  catch (e) { myId = 'p' + rid(); }

  let me = null;
  const subs = [];
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { console.error(e); } });

  /* ================= 로비 ================= */
  let lobby = null, annAct = null;
  const ads = {};   // 코드 → 방 정보
  function openLobby() {
    if (lobby) return;
    lobby = joinRoom(APP, 'lobby');
    annAct = lobby.makeAction('ann');
    annAct.onMessage((d, ctx) => {
      if (!d || typeof d !== 'object') return;
      if (d.gone) { delete ads[d.gone]; emit(); return; }
      const priv = !!d.priv;
      const key = priv ? d.aid : d.code;
      if (typeof key !== 'string' || !(priv ? /^a[a-z0-9]{4,12}$/ : /^[A-Z0-9]{6}$/).test(key)) return;
      ads[key] = {
        code: priv ? '' : d.code, aid: priv ? key : '', priv, name: String(d.name || '').slice(0, 20), hostNick: String(d.host || '').slice(0, 10), pass: !!d.pass, max: Math.min(12, Math.max(2, +d.max || 6)),
        n: Math.min(12, Math.max(0, +d.n || 0)), mode: String(d.mode || ''), status: d.status === 'play' ? 'play' : 'wait',
        created: +d.created || 0, seen: Date.now(), peer: ctx.peerId
      };
      emit();
    });
    lobby.onPeerJoin(({ peerId }) => announce(peerId));
  }
  function summary(r) {
    // 비공개방은 코드를 빼고 이름만 알려요. 코드를 아는 사람만 들어와요
    const h = r.players[r.host];
    const base = { name: r.name, host: h ? h.nick : '', max: r.max, n: Object.keys(r.players).length + Object.keys(r.waits || {}).length, mode: r.mode, status: r.status, created: r.created };
    return r.isPublic ? Object.assign(base, { code: r.code }) : Object.assign(base, { priv: true, aid: r.aid });
  }
  function announce(target) {
    if (!annAct || !room || !isHost()) return;
    if (!room.isPublic && !room.aid) room.aid = 'a' + rid();
    try { annAct.send(summary(room), target ? { target } : undefined); } catch (e) {}
  }
  function unannounce(c) { if (annAct && c) { try { annAct.send({ gone: c }); } catch (e) {} } }
  const adKey = r => r.isPublic ? r.code : r.aid;
  every(() => {
    const now = Date.now();
    let changed = false;
    Object.keys(ads).forEach(c => { if (now - ads[c].seen > 13000) { delete ads[c]; changed = true; } });
    announce();
    if (changed) emit();
  }, 4000);

  /* ================= 방 연결 ================= */
  let rt = null, msgAct = null, code = null, room = null, hostPeer = null, myPeer = null;
  let pending = null;          // 들어가는 중: { pass, resolve, timer }
  let kicked = '';             // 강퇴되거나 방이 없어졌을 때 한 번 보여 줄 안내
  let hostGoneAt = 0, lastState = 0, skip = [], hostBrb = false;
  // 룡 요청(1-1): 방장 넘기기가 중계에서 사라지면 아무도 방장이 아니게 돼서 멈췄어요. 새 방장이 상태를 보낼 때까지 몇 번 다시 보내고, 끝내 안 되면 되돌려요
  let handoff = null;   // { to, peer, room, tries, at }
  let tookAt = 0;       // (새 방장) 넘겨받은 때
  const peerOf = {};           // (방장) peerId → 참가자 id
  const isHost = () => !!room && room.host === myId;

  function connect(c) {
    rt = joinRoom(APP, 'room-' + c);
    msgAct = rt.makeAction('m');
    msgAct.onMessage(onMsg);
    rt.onPeerJoin(onPeerJoin);
    rt.onPeerLeave(onPeerLeave);
    rt.getSelf().then(s => {
      myPeer = s.peerId;
      if (room && room.players[myId]) room.players[myId].peer = myPeer;
    }).catch(() => {});
  }
  function disconnect() {
    if (rt) { try { rt.leave(); } catch (e) {} }
    rt = null; msgAct = null; hostPeer = null; hostGoneAt = 0; skip = [];
    Object.keys(peerOf).forEach(k => delete peerOf[k]);
  }
  // 룡 요청(12-24): 채팅 사진. 방 상태에는 "[[i:번호]]"만 넣고, 사진 자체는 한 번씩만 따로 보내요
  const imgs = {}, imgQ = [], imgAsked = {}, imgLast = {};
  const okImg = d => typeof d === 'string' && /^data:image\/(webp|jpeg|png);base64,/.test(d) && d.length < 260000;
  function keepImg(id, data) {
    if (!okImg(data) || imgs[id]) return;
    imgs[id] = data; imgQ.push(id);
    while (imgQ.length > 40) delete imgs[imgQ.shift()];
  }
  function sendImgTo(id, peers) { if (imgs[id]) peers.forEach(pr => send({ t: 'imgd', id, data: imgs[id] }, pr)); }
  const otherPeers = () => Object.values(room.players).filter(p => !p.bot && p.id !== myId && p.peer && !p.away).map(p => p.peer);
  function askImgs() {   // 방 채팅에 있는데 나한테 없는 사진은 방장에게 달라고 해요
    if (!room || isHost() || !hostPeer) return;
    const ids = [];
    (room.chat || []).forEach(m => { const k = /^\[\[i:([\w-]+)\]\]$/.exec(m.text || ''); if (k && !imgs[k[1]] && Date.now() - (imgAsked[k[1]] || 0) > 15000) { imgAsked[k[1]] = Date.now(); ids.push(k[1]); } });
    if (ids.length) send({ t: 'imgq', ids: ids.slice(0, 12) }, hostPeer);
  }
  function send(data, peer) {
    if (!msgAct || !peer) return;
    try { msgAct.send(data, { target: peer }); } catch (e) {}
  }

  function newCode() {
    const ch = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 6 }, () => ch[Math.floor(Math.random() * ch.length)]).join(''); } while (ads[c]);
    return c;
  }
  function pickColor(r) {
    const used = Object.values(r.players).map(p => p.color);
    return COLORS.find(c => !used.includes(c)) || COLORS[Math.floor(Math.random() * COLORS.length)];
  }
  const sysSet = (r, text) => sys(r, text, "set");   // 방장이 바꾼 설정 알림은 다른 색
  function sys(r, text, kind, pid) {
    r.chat.push({ id: rid(), sys: true, text, kind: kind || 'sys', t: Date.now(), pid: pid || '' });
    trim(r);
  }
  function trim(r) { if (r.chat.length > 250) r.chat.splice(0, r.chat.length - 250); }
  const ro = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'; };

  /* ---------- 방장: 각자에게 보여도 되는 것만 골라 보내기 ---------- */
  // 신고 (룡 요청 12-24): 방장 컴퓨터에만 기억해요. 누가 신고했는지는 아무에게도 안 보여요
  // 신고한 사람이 '나머지 사람의 절반 이상(최소 2명)'이 되면 그 사람을 내보내요. 방장이 신고당하면 방장을 넘겨요
  const REPORT_WHY = ['욕설·비하', '도배', '이상한 이름', '게임 방해', '기타'];
  let reports = {};
  function doReport(pid, target, why) {
    if (!room || pid === target) return;
    const t = room.players[target], by = room.players[pid]; if (!t || !by || t.bot) return;
    why = REPORT_WHY.includes(why) ? why : '기타';
    const rs = reports[target] = reports[target] || {}; const again = pid in rs; rs[pid] = why;
    const others = Object.values(room.players).filter(p => !p.bot && p.id !== target).length, need = Math.max(2, Math.ceil(others / 2)), n = Object.keys(rs).filter(k => room.players[k]).length;
    if (!again) sys(room, `${t.nick} 님이 신고를 받았어요 (${why}) · ${n}/${need}`, 'leave');
    if (n >= need) {
      delete reports[target];
      if (target === room.host) {
        const next = Object.values(room.players).find(p => !p.bot && p.id !== target && p.peer);
        if (next && target === myId) { sys(room, `신고가 많아서 방장을 ${next.nick} 님에게 넘겨요`, 'leave'); api.giveHost(next.id); return; }
      } else {
        if (t.peer) send({ t: 'kicked', why: 'report' }, t.peer);
        Game.kick(room, target); if (t.peer) delete peerOf[t.peer];
        sys(room, `신고가 많아서 ${t.nick} 님을 내보냈어요`, 'leave');
        announce();
      }
    }
    broadcast(); emit();
  }
  function viewFor(pid) {
    const v = clone(room);
    delete v.left; delete v.used; delete v.whoUsed;
    v.chat = v.chat.filter(m => Game.chatSeen(room, pid, m)).slice(-80)
      .map(m => !m.hideFor ? m : Object.assign({}, m, { hideFor: m.hideFor.includes(pid) ? [pid] : undefined }, m.hideFor.includes(pid) ? { text: '(내 비밀 단어가 들어 있어서 나한테만 가렸어요)' } : {}));   // 룡 요청(12-28): 남이 말한 내 금칙어·정체는 나한테만 가려요   // 룡 요청(12-24): 보내는 양을 줄여 채팅이 더 빨리 도착하게
    if (v.lastGame) v.lastGame = { result: v.lastGame.result || null };
    const g = v.game;
    if (g) {
      if (g.mode === 'ban' || g.mode === 'who') {
        // 남의 것은 보이고 내 것만 가려요
        Object.keys(g.sec).forEach(id => { if (id === pid) { g.sec[id].word = ''; if (g.mode === 'who' && !g.sec[id].done) g.sec[id].who = ''; } });
      } else {
        g.sec = g.sec[pid] ? { [pid]: g.sec[pid] } : {};
      }
      if (g.vote && Array.isArray(g.vote.opts)) g.vote.opts = g.vote.opts.map(o => ({ id: o.id, label: o.label, mine: !!o.by && o.by === pid }));
      const open = g.phase === 'reveal' || g.phase === 'done';
      if (g.d) {
        delete g.d.culprit; delete g.d.words;
        if (g.mode === 'b31' || g.mode === 'duel') { delete g.d.deck; delete g.d.pile; }   // 판 게임: 덱 순서는 아무도 몰라요
        // 그림 게임: 남의 그림은 공개할 때만, 주인은 결과 때만
        if (g.mode === 'doodle') { if (g.d.pics) g.d.pics = g.d.pics[pid] ? { [pid]: g.d.pics[pid] } : {}; if (!open) delete g.d.owner; if (g.phase !== 'done') delete g.d.hist; }
        if (g.mode === 'blind') { delete g.d.pics; if (g.phase !== 'done') delete g.d.hist; }
        if (g.mode === 'relay') {
          if (g.d.task) g.d.task = g.d.task[pid] ? { [pid]: g.d.task[pid] } : {};
          if (g.d.sub) g.d.sub = g.d.sub[pid] ? { [pid]: '(제출)' } : {};
          if (g.phase === 'relay') delete g.d.chains; else if (g.phase === 'show' && g.d.chains) g.d.chains = g.d.chains.map((c, i) => i <= g.d.showi ? c : { start: '', items: [] });
        }
        if (g.mode === 'mafia' && !open) {   // 마피아: 밤에 누가 뭘 골랐는지는 그 역할만
          const me = room.game.sec[pid] || {};
          if (me.role !== '마피아') g.d.picks = {};
          if (me.role !== '의사') g.d.save = '';
          if (me.role !== '경찰') g.d.check = '';
          if (me.role !== '사기꾼') g.d.frame = '';
          if (me.role !== '탐정') g.d.det = [];
          if (me.role !== '겁쟁이') g.d.hide = '';
          if (g.d.pred) g.d.pred = g.d.pred[pid] ? { [pid]: g.d.pred[pid] } : {};
          if (g.d.predWin) g.d.predWin = g.d.predWin[pid] ? { [pid]: g.d.predWin[pid] } : {};
          if (Array.isArray(g.d.codes)) g.d.codes = g.d.codes.map((c, i) => i === g.d.codes.length - 1 ? { day: c.day, word: '', hits: [] } : c);
        }
        if (!open) {
          if (!(Game.TEAM_MODES || []).includes(g.mode)) delete g.d.rep;   // 팀전 대표는 모두 알아야 해요
          delete g.d.liar; delete g.d.topics;
          if ((g.mode === 'worst' || g.mode === 'fake' || g.mode === 'au' || g.mode === 'ad' || g.mode === 'inner') && Array.isArray(g.d.items)) g.d.items = g.d.items.map(x => ({ id: x.id, text: x.text, price: x.price }));
        }
        // 팀전 (룡 요청 12-28): 스파이 정체, 경매 물건 가치, 땅따먹기 답은 가려요
        if (g.mode === 'spyteam' && g.phase !== 'done') delete g.d.spy;
        if (g.mode === 'spyteam' && Array.isArray(g.d.qs)) g.d.qs = g.d.qs.map((q, i) => (i < g.round - 1 || g.phase === 'done' || (i === g.round - 1 && g.phase !== 'quiz')) ? q : i === g.round - 1 ? [q[0], q[1], -1] : null);   // 정답은 스파이 카드(sec.know)로만
        { const myT = (room.game.teams || {})[pid];   // 상대 팀이 고른 답·입찰은 공개 전까지 안 보여요
          if (g.mode === 'spyteam' && g.phase === 'quiz' && g.d.pick) Object.keys(g.d.pick).forEach(t => { if (t !== myT) g.d.pick[t] = -1; });
          if (g.mode === 'tbid' && g.phase === 'tbid' && g.d.bids) Object.keys(g.d.bids).forEach(t => { if (t !== myT) g.d.bids[t] = -1; }); }
        // 새 모드 5개 (룡 요청 12-29): 비밀은 공개 전까지 안 보여요
        if (g.mode === 'dopple' && g.phase !== 'reveal' && g.phase !== 'done') { delete g.d.dops; delete g.d.fakeBy; delete g.d.pen; g.d.fakes = []; if (g.d.marks) g.d.marks = g.d.marks[pid] ? { [pid]: g.d.marks[pid] } : {}; if (g.d.dv) g.d.dv = g.d.dv[pid] ? { [pid]: g.d.dv[pid] } : {}; }
        if (g.mode === 'assoc' && Array.isArray(g.d.list)) g.d.list = g.d.list.map((q, i) => (i < g.round - 1 || g.phase === 'done' || (i === g.round - 1 && g.phase !== 'hint')) ? q : i === g.round - 1 ? { a: [], h: q.h.slice(0, g.d.open), c: q.c } : null);
        if (g.mode === 'rpaper') delete g.d.queue;
        // 새 모드 6개 (룡 요청 01-03): 폭탄 터지는 시간, 뽑기판 숨은 칸은 아무도 몰라요
        if (g.mode === 'bomb') delete g.d.boom;
        if (g.mode === 'luck') delete g.d.hid;
        // 덕질 상식 퀴즈: 지금 문제의 정답과 다음 문제는 공개 전까지 안 보여요
        if (g.mode === 'kquiz' && Array.isArray(g.d.list)) g.d.list = g.d.list.map((q, i) => (i < g.round - 1 || g.phase === 'done' || (i === g.round - 1 && g.phase !== 'answer')) ? q : i === g.round - 1 ? { q: q.q, o: q.o, a: null } : null);
        if (g.mode === 'land' && Array.isArray(g.d.cells)) g.d.cells = g.d.cells.map((c, i) => c.o ? c : { k: c.k, v: c.v, q: i === g.d.cur ? c.q : '', a: [], o: '' });
        if (g.mode === 'tbid' && Array.isArray(g.d.items)) g.d.items = g.d.items.map((it, i) => (i < g.round - 1 || (i === g.round - 1 && (g.phase === 'show' || g.phase === 'dump')) || g.phase === 'done') ? it : { name: it.name, lo: it.lo, hi: it.hi });
        if (g.mode === 'bid' && Array.isArray(g.d.items)) {
          // 물건의 진짜 가치는 그 라운드가 공개된 뒤에만
          g.d.items = g.d.items.map((it, i) => (i < g.round - 1 || (i === g.round - 1 && open)) ? it : { name: it.name, lo: it.lo, hi: it.hi });
        }
        if (g.d.ans) Object.keys(g.d.ans).forEach(id => { if (id !== pid) g.d.ans[id] = '(제출)'; });
        if (g.mode === 'novel' && g.phase === 'write' && Array.isArray(g.d.lines)) {
          const last = g.d.lines.length - 1;
          const writer = g.d.order[g.d.turn % g.d.order.length];
          g.d.lines = g.d.lines.map((l, i) => (i === last && writer === pid) ? l : Object.assign({}, l, { text: '' }));
        }
      }
    }
    return v;
  }
  let bcastT = null, stateSeq = 0;
  const lastSeq = {};   // 중계로 오면 순서가 바뀔 수 있어서, 더 오래된 상태는 버려요
  function broadcast() {
    if (!room) return;
    if (!bcastT) bcastT = setTimeout(() => {
      bcastT = null;
      if (!room || !isHost()) return;
      Object.values(room.players).concat(Object.values(room.waits || {})).forEach(p => {
        if (p.bot || p.id === myId || !p.peer || p.away) return;
        send({ t: 'state', room: viewFor(p.id), now: Date.now(), seq: ++stateSeq }, p.peer);
      });
    }, 40);
    emit();
  }
  // 방장을 넘기는 순간 한 번: 다른 사람들에게 "이제 방장은 누구" 상태를 보내요 (새 방장 상태가 오기 전까지 거기로 말을 보내게)
  function broadcast0(full) {
    const keep = room; room = full;
    try { Object.values(full.players).concat(Object.values(full.waits || {})).forEach(p => { if (p.bot || p.id === myId || p.id === full.host || !p.peer || p.away) return; send({ t: 'state', room: viewFor(p.id), now: Date.now(), seq: ++stateSeq }, p.peer); }); }
    finally { room = keep; }
  }
  function hostDo(fn) {
    if (!isHost()) return;
    const before = room.status + room.isPublic;
    fn(room);
    broadcast();
    if (before !== room.status + room.isPublic) announce();
  }

  /* ---------- 메시지 받기 ---------- */
  function onMsg(d, ctx) {
    if (!d || typeof d !== 'object') return;
    const from = ctx.peerId;
    // 방장이 받는 것
    if (isHost()) {
      if (d.t === 'hello') return onHello(d, from);
      if (d.t === 'become' && d.room && d.room.code === code) { broadcast(); return; }   // 이미 넘겨받았어요: 다시 온 건 무시하고 상태만 보내요
      if (d.t === 'unbecome' && d.code === code && Date.now() - tookAt < 90000) {   // 넘겨준 사람이 되돌렸어요 (내 상태가 그쪽에 안 닿았어요)
        const pid0 = peerOf[from]; if (pid0 && room.players[pid0]) { room.host = pid0; hostPeer = from; hostGoneAt = 0; lastState = Date.now(); tookAt = 0; emit(); }
        return;
      }
      const pid = peerOf[from];
      const p = pid && room.players[pid];
      if (!p) {   // 룡 요청(1-1): 대기석 사람은 수다 채팅, 뿡·반응, 나가기만 돼요
        const w = pid && room.waits && room.waits[pid]; if (!w) return;
        const now = Date.now();
        if (d.t === 'chat' && typeof d.text === 'string' && d.text.trim()) { Game.chatAs(room, w, d.text.trim().slice(0, 300), now, 'free'); trim(room); }
        else if (d.t === 'fart') sys(room, w.nick + ' 님이 뿡!', 'bbung', pid);
        else if (d.t === 'leave') { delete room.waits[pid]; delete peerOf[from]; sys(room, w.nick + ' 님이 대기석에서 나갔어요', 'leave'); announce(); }
        else if (d.t === 'brb') { w.away = now; w.brb = true; }
        else if (d.t === 'look' && d.look && Game.lookOk(d.look.c, d.look.a, d.look.f)) { w.color = d.look.c; w.acc = d.look.a || ''; w.face = d.look.f || ''; }
        else return;
        broadcast(); return;
      }
      const now = Date.now();
      if (d.t === 'chat' && typeof d.text === 'string' && d.text.trim()) { Game.chatAs(room, p, d.text.trim().slice(0, 300), now, d.ch === 'game' || d.ch === 'team' ? d.ch : 'free'); trim(room); }
      else if (d.t === 'act' && typeof d.type === 'string') Game.act(room, pid, d.type, d.data, now);
      else if (d.t === 'img' && typeof d.id === 'string' && /^[\w-]{4,24}$/.test(d.id) && okImg(d.data)) {
        if (now - (imgLast[pid] || 0) < 3000) return;   // 너무 연달아 올리지 않게
        imgLast[pid] = now; keepImg(d.id, d.data);
        sendImgTo(d.id, otherPeers().filter(pr => pr !== from));
        Game.chatAs(room, p, '[[i:' + d.id + ']]', now, d.ch === 'game' ? 'game' : 'free'); trim(room);
      }
      else if (d.t === 'imgq' && Array.isArray(d.ids)) { d.ids.slice(0, 12).forEach(id => sendImgTo(String(id), [from])); return; }
      else if (d.t === 'ready') p.ready = !!d.v;
      else if (d.t === 'report' && typeof d.id === 'string') { doReport(pid, d.id, d.why); return; }
      else if (d.t === 'look' && d.look && Game.lookOk(d.look.c, d.look.a, d.look.f)) { p.color = d.look.c; p.acc = d.look.a || ''; p.face = d.look.f || ''; }
      else if (d.t === 'nick' && typeof d.n === 'string' && d.n.trim() && !Game.badWord(d.n) && !Game.nickErr(d.n)) { const old = p.nick; p.nick = d.n.trim().slice(0, 10); sys(room, old + ' 님이 이름을 ' + p.nick + ro(p.nick) + ' 바꿨어요'); }
      else if (d.t === 'fart') sys(room, p.nick + ' 님이 뿡!', 'bbung', pid);
      else if (d.t === 'react' && ['boo', 'good', 'lol', 'clap', 'ready', 'wow', 'boing', 'dun', 'sad', 'cry', 'yay', 'mad', 'panic'].includes(d.k)) sys(room, d.k, 'react', pid);
      else if (d.t === 'leave') { removePlayer(pid); }
      else if (d.t === 'brb') { p.away = now; p.brb = true; }
      else return;
      broadcast();
      return;
    }
    // 참가자가 받는 것
    if (d.t === 'state' && d.room && d.room.code === code) {
      if (typeof d.seq === 'number') { if (d.seq <= (lastSeq[from] || 0)) return; lastSeq[from] = d.seq; }
      if (handoff && from === handoff.peer) handoff = null;   // 새 방장이 잘 받았어요
      room = d.room;
      const h = room.players[room.host];
      hostPeer = (h && h.peer) || from;
      hostGoneAt = 0; hostBrb = false; lastState = Date.now(); skip = [];
      if (!room.players[myId] && !(room.waits || {})[myId]) { // 내가 방에서 빠졌어요
        if (!pending && (room.banned || []).includes(myId)) kicked = '방장이 방에서 내보냈어요';
        const done = pending; pending = null;
        leaveRoom(true);
        if (done) { clearTimeout(done.timer); done.resolve({ ok: false, err: '방에 들어가지 못했어요' }); }
        return;
      }
      if (pending) { clearTimeout(pending.timer); const done = pending; pending = null; done.resolve({ ok: true }); }
      emit();
      askImgs();
    } else if (d.t === 'imgd' && typeof d.id === 'string' && from === hostPeer) {
      keepImg(d.id, d.data); emit();
    } else if (d.t === 'err' && pending) {
      clearTimeout(pending.timer); const done = pending; pending = null;
      leaveRoom(true);
      done.resolve({ ok: false, err: String(d.err || '들어갈 수 없어요') });
    } else if (d.t === 'become' && d.room && d.room.code === code) {
      // 방장을 넘겨받았어요
      room = d.room; room.host = myId; tookAt = Date.now(); handoff = null;
      if (room.players[myId]) { room.players[myId].peer = myPeer; room.players[myId].ready = false; }
      Object.values(room.players).forEach(p => { if (!p.bot) p.away = 0; });
      rebuildPeers(); hostGoneAt = 0; skip = [];
      broadcast(); announce();
    } else if (d.t === 'kicked' && from === hostPeer && room) {
      kicked = d.why === 'report' ? '신고가 많이 들어와서 방에서 나가게 됐어요' : '방장이 방에서 내보냈어요';
      leaveRoom(true); emit();
    } else if (d.t === 'closed' && from === hostPeer && room) {
      // 방장이 나가서 방이 없어졌어요
      kicked = '방장이 나가서 방이 없어졌어요';
      leaveRoom(true); emit();
    } else if (d.t === 'brb' && from === hostPeer && room) {
      // 방장이 새로고침해요: 조금 더 기다려 줘요
      hostBrb = true; hostGoneAt = Date.now();
    } else if (d.t === 'bye' && from === hostPeer) {
      hostGoneAt = Date.now() - HOST_GONE_MS;
    }
  }

  function onHello(d, from) {
    const pid = typeof d.pid === 'string' ? d.pid.slice(0, 20) : '';
    const nick = typeof d.nick === 'string' ? d.nick.trim().slice(0, 10) : '';
    if (!pid || !nick || pid === myId) return;
    const r = room, now = Date.now();
    if ((r.banned || []).includes(pid)) return send({ t: 'err', err: Game.KICK_ERR }, from);
    if (blockedByMe(pid)) return send({ t: 'err', err: '이 방에는 들어갈 수 없어요' }, from);
    if (Game.badWord(nick)) return send({ t: 'err', err: '닉네임이 ' + Game.BAD_ERR }, from);
    if (Game.nickErr(nick)) return send({ t: 'err', err: Game.nickErr(nick) }, from);
    const old = r.players[pid];
    if (old) {   // 새로고침하고 다시 들어온 사람
      Object.keys(peerOf).forEach(k => { if (peerOf[k] === pid) delete peerOf[k]; });
      old.peer = from; old.away = 0; old.brb = false; old.seen = now;
      peerOf[from] = pid;
      if (old.awaySaid) { sys(r, old.nick + ' 님이 다시 연결됐어요', 'join'); old.awaySaid = false; }
      broadcast(); announce();
      return;
    }
    const ow = r.waits && r.waits[pid];
    if (ow) {   // 대기석에서 새로고침하고 돌아왔어요
      Object.keys(peerOf).forEach(k => { if (peerOf[k] === pid) delete peerOf[k]; });
      ow.peer = from; ow.away = 0; ow.brb = false; ow.seen = now; peerOf[from] = pid;
      broadcast(); return;
    }
    const back = r.left && r.left[pid];
    if (back && r.status === 'play' && r.game && back.g === r.game.startedAt) {   // 게임 중에 빠졌던 사람이 돌아왔어요
      delete r.left[pid]; delete back.g;
      r.players[pid] = Object.assign(back, { peer: from, away: 0, brb: false, awaySaid: false, seen: now });
      peerOf[from] = pid;
      sys(r, back.nick + ' 님이 다시 들어왔어요', 'join');
      broadcast(); announce();
      return;
    }
    if (Object.keys(r.players).length + Object.keys(r.waits || {}).length >= r.max) return send({ t: 'err', err: '방이 꽉 찼어요' }, from);
    if (r.pass && r.pass !== d.pass) return send({ t: 'err', err: d.pass ? '비밀번호가 달라요' : 'pass' }, from);
    if (r.status === 'play' && r.game && r.game.phase !== 'done') {   // 룡 요청(1-1): 게임 중이면 대기석에 앉아서 이번 판이 끝나길 기다려요
      r.waits = r.waits || {};
      r.waits[pid] = { id: pid, nick, color: pickColor(r), joined: now, seen: now, peer: from, wait: true };
      if (d.look && Game.lookOk(d.look.c, d.look.a, d.look.f)) { r.waits[pid].color = d.look.c; r.waits[pid].acc = d.look.a || ''; r.waits[pid].face = d.look.f || ''; }
      peerOf[from] = pid;
      sys(r, nick + ' 님이 대기석에 앉았어요. 이번 판이 끝나면 같이 해요', 'join');
      broadcast(); announce();
      return;
    }
    r.players[pid] = { id: pid, nick, ready: false, color: pickColor(r), joined: now, seen: now, peer: from };
    if (d.look && Game.lookOk(d.look.c, d.look.a, d.look.f)) { r.players[pid].color = d.look.c; r.players[pid].acc = d.look.a || ''; r.players[pid].face = d.look.f || ''; }
    if (r.teams) Game.balanceTeams(r, false);
    peerOf[from] = pid;
    sys(r, nick + ' 님이 들어왔어요', 'join');
    broadcast(); announce();
  }

  // 방장이 차단한 사람 (이 기기에 기억, app.js의 차단 목록)
  function blockedByMe(pid) { try { return (JSON.parse(localStorage.getItem('bbung-blocked') || '[]') || []).some(x => x && x.id === pid); } catch (e) { return false; } }
  function onPeerJoin({ peerId }) {
    // 들어가는 중이면 새로 연결된 모든 사람에게 인사. 방장만 답해요.
    if (pending && me) send({ t: 'hello', pid: myId, nick: me.nick, pass: pending.pass || '', look: me.look || null }, peerId);
    // (방장) 새로고침하고 돌아왔을 때: 그대로 남아 있던 사람을 다시 알아봐요
    if (isHost()) {
      const p = peerOf[peerId] && (room.players[peerOf[peerId]] || (room.waits || {})[peerOf[peerId]]);
      if (p && p.away) { p.away = 0; p.brb = false; if (p.awaySaid) { p.awaySaid = false; } broadcast(); }
    }
  }
  function onPeerLeave({ peerId }) {
    if (isHost()) {
      const pid = peerOf[peerId]; delete peerOf[peerId];
      const p = pid && (room.players[pid] || (room.waits || {})[pid]);
      if (p) { p.away = Date.now(); broadcast(); }
    } else if (room && peerId === hostPeer) {
      hostGoneAt = Date.now();
    }
  }
  function rebuildPeers() {
    Object.keys(peerOf).forEach(k => delete peerOf[k]);
    Object.values(room.players).concat(Object.values(room.waits || {})).forEach(p => { if (p.peer && p.id !== myId) peerOf[p.peer] = p.id; });
  }

  // 판이 끝나면(또는 대기실이면) 대기석 사람을 참가자로 옮겨요
  function seatWaits() {
    const ws = Object.values(room.waits || {}); if (!ws.length) return false;
    if (room.status === 'play' && room.game && room.game.phase !== 'done') return false;
    ws.forEach(w => { delete room.waits[w.id]; if (room.players[w.id]) return; delete w.wait; room.players[w.id] = Object.assign(w, { ready: false, joined: Date.now() }); });
    if (room.teams) Game.balanceTeams(room, false);
    sys(room, ws.map(w => w.nick).join(', ') + ' 님이 대기석에서 참가자가 됐어요', 'join');
    return true;
  }
  function removePlayer(pid) {
    const p = room.players[pid]; if (!p) return;
    if (room.status === 'play' && room.game) { room.left = room.left || {}; room.left[pid] = Object.assign({}, p, { g: room.game.startedAt }); }
    delete room.players[pid];
    if (p.peer) delete peerOf[p.peer];
    sys(room, p.nick + ' 님이 나갔어요', 'leave');
  }

  /* ---------- 방장이 사라졌을 때: 먼저 들어온 사람이 이어받기 ---------- */
  function electHost() {
    const old = room.host;
    if (!skip.includes(old)) skip.push(old);
    const cands = Object.values(room.players).filter(p => !p.bot && !skip.includes(p.id))
      .sort((a, b) => a.joined - b.joined);
    const next = cands[0];
    if (!next) { leaveRoom(true); emit(); return; }
    if (next.id === myId) {
      const gone = room.players[old];
      skip.forEach(id => { if (id !== myId) delete room.players[id]; });
      room.host = myId;
      if (room.players[myId]) room.players[myId].peer = myPeer;
      if (room.status === 'play') {
        room.status = 'wait'; room.game = null;
        sys(room, '방장 연결이 끊겨서 이번 판은 끝났어요. 대기실로 돌아왔어요');
        seatWaits();
      }
      Object.values(room.players).forEach(p => { if (!p.bot) p.ready = false; p.away = 0; });
      sys(room, (gone ? gone.nick + ' 님이 나가서 ' : '') + me.nick + ' 님이 새 방장이 됐어요');
      rebuildPeers();
      hostGoneAt = 0; skip = [];
      broadcast(); announce();
    } else {
      hostPeer = next.peer; room.host = next.id;
      hostGoneAt = Date.now();   // 새 방장이 상태를 안 보내면 다음 사람으로
      emit();
    }
  }

  /* ---------- 시간 흐름 ---------- */
  every(() => {
    if (!room) return;
    const now = Date.now();
    if (isHost()) {
      let changed = false;
      Object.values(room.players).forEach(p => {
        if (p.away && now - p.away > Math.max(p.brb ? RELOAD_MS : AWAY_MS, room.status === 'play' ? PLAY_AWAY_MS : 0)) { removePlayer(p.id); changed = true; }
        else if (p.away && !p.awaySaid && now - p.away > 2500) { p.awaySaid = true; sys(room, p.nick + ' 님 연결이 끊겼어요. 잠시 기다려요'); changed = true; }
      });
      Object.values(room.waits || {}).forEach(w => { if (w.away && now - w.away > (w.brb ? RELOAD_MS : AWAY_MS)) { delete room.waits[w.id]; sys(room, w.nick + ' 님이 대기석에서 나갔어요', 'leave'); changed = true; } });
      if (room.status === 'play' && Game.tick(room, now)) { trim(room); changed = true; }
      if (seatWaits()) changed = true;
      if (changed) { broadcast(); announce(); }
    } else if (handoff) {
      const h = handoff, p = room.players[h.to];
      if (!p || !p.peer) h.tries = 99;
      if (h.tries < 6 && now - h.at >= 2500 * h.tries) { h.tries++; send({ t: 'become', room: h.room }, h.peer); }
      else if (h.tries >= 6 && now - h.at >= 18000) {   // 끝내 못 넘겼어요: 내가 다시 방장
        handoff = null;
        send({ t: 'unbecome', code }, h.peer);
        room.host = myId; if (room.players[myId]) room.players[myId].peer = myPeer;
        Object.values(room.players).forEach(q => { if (!q.bot) q.away = 0; });
        sys(room, `${p ? p.nick + ' 님에게 ' : ''}방장을 넘기지 못해서 ${me.nick} 님이 다시 방장이에요. 잠시 뒤 다시 넘겨 보세요`, 'leave');
        rebuildPeers(); hostGoneAt = 0; skip = [];
        broadcast(); announce();
      }
    } else if (hostGoneAt && now - hostGoneAt >= (hostBrb ? RELOAD_MS : HOST_GONE_MS)) {
      // 방장 연결이 끊기면 방이 없어져요 (방장을 넘기고 나간 게 아니면 방은 방장 것)
      kicked = '방장 연결이 끊겨서 방이 없어졌어요';
      leaveRoom(true); emit();
    }
  }, 1000);

  // 봇 수다 (방장 기기에서만)
  every(() => {
    if (!room || !isHost()) return;
    const bots = Object.values(room.players).filter(p => p.bot);
    if (!bots.length || Math.random() > 0.35) return;
    const b = bots[Math.floor(Math.random() * bots.length)];
    if (Math.random() < 0.05) sys(room, b.nick + ' 님이 뿡!', 'bbung', b.id);
    else Game.chatAs(room, b, Game.botLine(room, BOT_LINES[Math.floor(Math.random() * BOT_LINES.length)]), Date.now());
    trim(room); broadcast();
  }, 4000);

  function leaveRoom(silent) {
    if (!silent && room) {
      if (isHost()) {
        // 방장이 나가면 방이 없어져요: 모두에게 알리고 로비 목록에서도 지워요
        Object.values(room.players).forEach(p => { if (p.peer && p.id !== myId) send({ t: 'closed' }, p.peer); });
        unannounce(adKey(room));
      } else send({ t: 'leave' }, hostPeer);
    }
    const r = rt;
    room = null; code = null;
    if (r) setTimeout(() => { try { r.leave(); } catch (e) {} }, 300);
    rt = null; msgAct = null; hostPeer = null; hostGoneAt = 0; hostBrb = false; skip = []; handoff = null; tookAt = 0;
    Object.keys(peerOf).forEach(k => delete peerOf[k]);
  }

  /* ---------- 새로고침: 닉네임과 방을 이 탭에 기억해 두었다가 이어서 ---------- */
  const RS = 'bbung-resume';
  let lastPass = '';
  function onUnload() {
    if (!me) return;
    const d = { nick: me.nick, t: Date.now() };
    if (room && code) {
      d.code = code; d.pass = lastPass;   // 비밀번호 방이어도 새로고침 뒤 다시 들어갈 수 있게
      if (isHost()) {
        d.room = room;
        Object.values(room.players).forEach(p => { if (p.peer && p.id !== myId && !p.bot) send({ t: 'brb' }, p.peer); });
      } else send({ t: 'brb' }, hostPeer);
    }
    try { sessionStorage.setItem(RS, JSON.stringify(d)); } catch (e) {}
    if (rt) { try { rt.leave(); } catch (e) {} }
  }

  /* ================= app.js가 쓰는 함수 ================= */
  const api = {
    get me() { return me; },
    get myId() { return myId; },
    mock: false, p2p: true, shared: true,

    takeResume() {
      let d = null;
      try { d = JSON.parse(sessionStorage.getItem(RS) || 'null'); sessionStorage.removeItem(RS); } catch (e) {}
      if (!d || typeof d.nick !== 'string') return null;
      if (d.code && Date.now() - (+d.t || 0) > RELOAD_MS) { delete d.code; delete d.room; }   // 너무 오래 지났으면 방은 빼고
      return d;
    },
    // 새로고침 뒤 다시 들어가기. 방장이었으면 저장해 둔 방을 이어서 진행해요
    resume(d) {
      if (d.room && d.room.host === myId && d.room.code === d.code && d.room.players && d.room.players[myId]) {
        if (room) leaveRoom(true);
        code = d.code; room = d.room;
        Object.values(room.players).forEach(p => { if (!p.bot && p.id !== myId) { p.away = Date.now(); p.brb = true; p.awaySaid = true; } });
        sys(room, me.nick + ' 님(방장)이 새로고침했어요');
        rebuildPeers();
        connect(code);
        emit(); announce();
        return { ok: true };
      }
      // 손님: 다시 들어가기. 중계 연결이 늦으면 한 번 더 시도해요
      return api.join(d.code, d.pass).then(res => res && res.ok ? res : api.join(d.code, d.pass));
    },
    login(nick) { if (Game.badWord(nick)) return; me = { id: myId, nick }; openLobby(); },
    takeKicked() { const k = kicked; kicked = ''; return k; },
    kick(id) {
      if (!isHost() || id === myId) return;
      const w = room.waits && room.waits[id];
      if (w) { if (w.peer) { send({ t: 'kicked' }, w.peer); delete peerOf[w.peer]; } delete room.waits[id]; room.banned = (room.banned || []).concat([id]); sys(room, w.nick + ' 님을 방장이 내보냈어요', 'leave'); broadcast(); announce(); emit(); return; }
      const p = room.players[id]; if (!p) return;
      if (p.peer) send({ t: 'kicked' }, p.peer);
      Game.kick(room, id);
      if (p.peer) delete peerOf[p.peer];
      sys(room, p.nick + ' 님을 방장이 내보냈어요', 'leave');
      broadcast(); announce(); emit();
    },
    subscribe(f) { subs.push(f); },

    listRooms() {
      const list = Object.values(ads).filter(a => !Game.badWord(a.name) && !Game.roomBad(a.name)).map(a => ({ code: a.code, aid: a.aid, name: a.name, hostNick: a.hostNick, pass: '', max: a.max, mode: a.mode,
        status: a.status, created: a.created, isPublic: !a.priv, players: Object.fromEntries(Array.from({ length: a.n }, (_, i) => ['x' + i, 1])) }));
      if (room && !ads[adKey(room)]) list.push(Object.assign({}, room));
      return list.sort((a, b) => (a.status === 'play') - (b.status === 'play') || b.created - a.created);
    },
    room() { return room; },
    findRoom(c) { const a = ads[(c || '').toUpperCase()]; return a ? { code: a.code, name: a.name } : null; },

    create({ name, isPublic, pass, max }) {
      if (Game.badWord(name) || Game.roomBad(name)) return null;
      if (room) leaveRoom();
      code = newCode();
      room = { code, aid: isPublic ? '' : 'a' + rid(), name, isPublic, pass: pass || '', max, host: myId, mode: 'ban', status: 'wait',
        players: {}, chat: [], created: Date.now(), voteAnon: true, total: {} };
      room.players[myId] = { id: myId, nick: me.nick, ready: false, color: (me.look && me.look.c) || COLORS[0], acc: (me.look && me.look.a) || '', face: (me.look && me.look.f) || '', joined: Date.now(), seen: Date.now(), peer: myPeer };
      sys(room, me.nick + ' 님이 방을 만들었어요');
      connect(code);
      emit(); announce();
      return code;
    },

    join(c, pass) {
      c = (c || '').toUpperCase();
      if (room && code === c) return Promise.resolve({ ok: true });
      if (pending) { clearTimeout(pending.timer); pending.resolve({ ok: false, err: '다른 방을 찾는 중이었어요' }); pending = null; }
      if (room) leaveRoom();
      code = c; lastPass = pass || '';
      return new Promise(resolve => {
        pending = { pass: pass || '', resolve };
        pending.timer = setTimeout(() => {
          if (!pending) return;
          const done = pending; pending = null;
          leaveRoom(true);
          done.resolve({ ok: false, err: '방을 찾지 못했어요. 코드가 맞는지, 방장이 아직 방에 있는지 확인해 주세요' });
        }, JOIN_WAIT);
        connect(c);
        // 이미 연결된 사람이 있으면 바로 인사
        try { Object.keys(rt.getPeers()).forEach(peerId => onPeerJoin({ peerId })); } catch (e) {}
      });
    },

    leave() { if (!room && !pending) return; if (pending) { clearTimeout(pending.timer); pending = null; } leaveRoom(); emit(); },

    chat(text, ch) {
      if (!room) return;
      ch = ch === 'game' ? 'game' : 'free';
      if (isHost()) { const p = room.players[myId]; if (!p) return; Game.chatAs(room, p, text, Date.now(), ch); trim(room); broadcast(); }
      else send({ t: 'chat', text, ch }, hostPeer);
    },
    img(data, ch) {
      if (!room || !okImg(data)) return false;
      const id = rid().replace(/[^\w-]/g, '').slice(0, 20) || String(Date.now());
      keepImg(id, data); ch = ch === 'game' ? 'game' : 'free';
      if (isHost()) { const p = room.players[myId]; if (!p) return false; sendImgTo(id, otherPeers()); Game.chatAs(room, p, '[[i:' + id + ']]', Date.now(), ch); trim(room); broadcast(); }
      else send({ t: 'img', id, data, ch }, hostPeer);
      return id;
    },
    imgOf(id) { return imgs[id] || ''; },
    react(k) {
      if (!room || !['boo', 'good', 'lol', 'clap', 'ready', 'wow', 'boing', 'dun', 'sad', 'cry', 'yay', 'mad', 'panic'].includes(k)) return;
      if (isHost()) { sys(room, k, 'react', myId); broadcast(); } else send({ t: 'react', k }, hostPeer);
    },
    fart() {
      if (!room) return;
      if (isHost()) { sys(room, me.nick + ' 님이 뿡!', 'bbung', myId); broadcast(); } else send({ t: 'fart' }, hostPeer);
    },
    act(type, data) {
      if (!room) return;
      if (isHost()) { Game.act(room, myId, type, data, Date.now()); broadcast(); } else send({ t: 'act', type, data }, hostPeer);
    },
    setLook(look) {
      if (!me || !look || !Game.lookOk(look.c, look.a, look.f)) return; me.look = { c: look.c, a: look.a || '', f: look.f || 'smile' };
      if (!room) { emit(); return; }
      if (isHost()) { const p = room.players[myId]; if (p) { p.color = me.look.c; p.acc = me.look.a; p.face = me.look.f; } broadcast(); emit(); }
      else send({ t: 'look', look: me.look }, hostPeer);
    },
    setNick(n) {
      n = String(n || '').trim().slice(0, 10); if (!n || !me || Game.badWord(n) || Game.nickErr(n)) return;
      const old = me.nick; me.nick = n;
      if (!room) { emit(); return; }
      if (isHost()) { const p = room.players[myId]; if (p) { p.nick = n; sys(room, old + ' 님이 이름을 ' + n + ro(n) + ' 바꿨어요'); } broadcast(); announce(); }
      else send({ t: 'nick', n }, hostPeer);
    },
    setReady(v) {
      if (!room) return;
      if (isHost()) { if (room.players[myId]) room.players[myId].ready = v; broadcast(); } else send({ t: 'ready', v: !!v }, hostPeer);
    },

    setMode(m) {
      hostDo(r => {
        if (r.mode === m || r.status === 'play') return;
        r.mode = m;
        if (Game.TEAM_MODES && Game.TEAM_MODES.includes(m) && !r.teams) { r.teams = true; Game.balanceTeams(r, true); }   // 룡 요청(12-28): 팀전 게임은 팀이 자동으로 켜져요
        const name = Game.MODES.find(x => x.id === m).name;
        if (r.status === 'play') { sysSet(r, '방장이 모드를 ' + name + ro(name) + ' 바꿨어요. 새 판 시작!'); Game.start(r, Date.now()); }
        else sysSet(r, '모드를 ' + name + ro(name) + ' 골랐어요');
      });
    },
    setNovel(kind, key) { hostDo(r => { if (r.status === 'play' || !Game.NOVEL_KINDS[kind]) return;
      r.novelKind = kind; r.novelKey = String(key || '').trim().slice(0, 15); if (Game.badWord(r.novelKey)) r.novelKey = '';
      sys(r, '소설 방식: ' + Game.NOVEL_KINDS[kind] + (kind === 'key' ? ' · 키워드 ' + (r.novelKey ? '"' + r.novelKey + '"' : '랜덤') : '')); }); },
    setTeams(v) { hostDo(r => { if (r.status === 'play') return; r.teams = !!v; if (v) Game.balanceTeams(r, true); sysSet(r, v ? '팀전으로 바꿨어요 (레드 vs 블루)' : '개인전으로 바꿨어요'); }); },
    shuffleTeams() { hostDo(r => { if (r.status === 'play' || !r.teams) return; Game.balanceTeams(r, true); sysSet(r, '팀을 다시 섞었어요'); }); },
    setRounds(n) { hostDo(r => { const o = Game.ROUND_OPTS[r.mode]; if (r.status === 'play' || !o || !(n === 0 || o.opts.includes(n))) return; r.rounds = Object.assign({}, r.rounds, { [r.mode]: n }); sysSet(r, (o.unit === '판' ? '판 수: ' : o.unit === '바퀴' ? '바퀴 수: ' : '라운드 수: ') + (n ? n + o.unit : '기본')); }); },
    // 룡 요청(12-24): 방장이 방에서 최대 인원을 바꿔요 (지금 인원보다 적게는 못 해요)
    setMax(n) { hostDo(r => { n = n | 0; if (n < 2 || n > 12 || n < Object.keys(r.players).length + Object.keys(r.waits || {}).length) return; r.max = n; sysSet(r, '최대 인원: ' + n + '명'); }); },
    setMusic(i) { hostDo(r => { i = i | 0; if (i < 0 || i > 20) return; r.music = i; sysSet(r, '대기실 배경음: ' + ((window.SFX && SFX.TRACKS[i]) || (i + 1) + '번 곡')); }); },
    setMafRoles(list) { hostDo(r => { if (r.status === 'play' || !Array.isArray(list)) return; const all = ['암살자', '스파이', '사기꾼', '군인', '방귀쟁이', '기자', '정치인', '영매', '탐정', '겁쟁이', '연인']; r.mafRoles = all.filter(x => list.includes(x)); sysSet(r, '마피아 특수 역할: ' + (r.mafRoles.join(', ') || '없음')); }); },
    // 친구 건의(12-25): 나는 누구일까 설정 (초성 힌트 / 난이도 / 서로 정해 주기)
    setWhoOpt(k, v) { hostDo(r => { if (r.status === 'play') return;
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
    setWhoFree(v) { hostDo(r => { if (r.status === 'play') return; r.whoFree = !!v; sysSet(r, '질문 방식: ' + (v ? '자유' : '차례대로')); }); },
    setBanPickSecs(n) { hostDo(r => { n = Math.round(+n); if (r.status === 'play' || !(n >= 10 && n <= 300)) return; r.banPickSecs = n; sysSet(r, '금칙어 정하는 시간: ' + n + '초'); }); },
    setBanPick(v) { hostDo(r => { if (r.status === 'play') return; r.banPick = !!v; sysSet(r, '금칙어: ' + (v ? '우리가 정하기' : '랜덤')); }); },
    setVoteAnon(v) { hostDo(r => { r.voteAnon = v; sysSet(r, '투표: ' + (v ? '익명' : '공개')); }); },
    setSecs(n) { hostDo(r => { const o = Game.TIME_OPTS[r.mode]; if (o && Game.secsOk(n)) { r.secs = Object.assign({}, r.secs, { [r.mode]: n }); sysSet(r, o.label + ' ' + n + '초'); } }); },
    start() { hostDo(r => { r.status = 'play'; Game.start(r, Date.now()); }); },
    end() {
      hostDo(r => {
        if (r.game && r.game.phase !== 'done') Game.finish(r, r.game, Date.now());
        r.status = 'wait'; r.lastGame = r.game; r.game = null;
        Object.values(r.players).forEach(p => { if (!p.bot) p.ready = false; });
        sys(r, '대기실로 돌아왔어요');
        seatWaits();
      });
    },
    addBot() {
      hostDo(r => {
        if (Object.keys(r.players).length + Object.keys(r.waits || {}).length >= r.max) return;
        const used = Object.values(r.players).map(p => p.nick);
        const nick = BOT_NAMES.find(n => !used.includes(n)) || ('봇' + Math.floor(Math.random() * 99));
        const id = 'b' + rid();
        r.players[id] = { id, nick, bot: true, ready: true, color: pickColor(r), joined: Date.now(), seen: Date.now() };
        if (r.teams) Game.balanceTeams(r, false);
        sys(r, nick + ' 님이 들어왔어요 (봇)', 'join');
      });
    },
    report(id, why) {
      if (!room || id === myId) return;
      if (isHost()) doReport(myId, id, why); else send({ t: 'report', id, why }, hostPeer);
    },
    giveHost(id) {
      if (!isHost()) return;
      const p = room.players[id]; if (!p || p.bot || id === myId || !p.peer) return;
      room.host = id; p.ready = false;
      if (room.players[myId]) room.players[myId].ready = false;
      sys(room, p.nick + ' 님이 방장이 됐어요');
      const full = clone(room);
      if (full.chat.length > 120) full.chat = full.chat.slice(-120);   // 넘기는 짐을 가볍게 (잘 닿게)
      send({ t: 'become', room: full }, p.peer);
      handoff = { to: id, peer: p.peer, room: full, tries: 1, at: Date.now() };
      hostPeer = p.peer; hostGoneAt = 0; lastState = Date.now();
      broadcast0(full);   // 다른 사람들도 방장이 바뀐 걸 바로 알게
      emit();
    }
  };

  addEventListener('pagehide', () => { try { onUnload(); } catch (e) {} });
  return api;
};
