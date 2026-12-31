/* 공개 중계(nostr)로 메시지 주고받기
   기기끼리 직접 잇지 않아요. 모두가 무료 공개 중계 서버 몇 곳에 접속하고, 서버가 메시지를 전해 줘요.
   그래서 와이파이·LTE가 섞여도 방 목록이 뜨고 게임이 돼요. 가입은 필요 없어요.
   - 방 메시지는 방 이름(코드)으로 만든 열쇠로 잠가요. 코드를 모르는 사람은 못 읽어요.
   - 한 사람에게만 보내는 메시지(내 카드 등)는 그 사람과 나만 아는 열쇠로 한 번 더 잠가요.
   - 중계 서버가 하나 죽어도 되게 여러 곳에 동시에 보내고, 같은 메시지는 한 번만 받아요.
   p2p.js가 쓰던 Trystero joinRoom과 같은 모양(makeAction, onPeerJoin, onPeerLeave, getPeers, getSelf, leave)으로 만들었어요. */
import * as secp from '../vendor/noble-secp256k1-3.3.0.js';

const DEFAULT_RELAYS = ['wss://relay.damus.io', 'wss://nos.lol', 'wss://relay.primal.net', 'wss://relay.nostr.net', 'wss://relay.snort.social', 'wss://nostr.mom', 'wss://offchain.pub', 'wss://nostr-pub.wellorder.net'];
const KIND = 20311;            // 저장하지 않고 전달만 하는 종류(20000~29999)
const PRESENCE_MS = 3000;      // "나 여기 있어" 알림 간격
const GONE_MS = 25000;         // 이만큼 소식이 없으면 나간 사람 (룡 요청 12-24: 잠깐 끊겨도 안 튕기게 12초 → 25초)
// 다른 창을 보고 있으면 브라우저가 타이머를 느리게 돌려요(1분에 한 번까지). 그러면 "나 여기 있어"가 끊겨서 튕겨요.
// 그래서 작은 일꾼(Worker)에게 시계를 맡겨요. 일꾼 시계는 거의 안 느려져요.
export function steadyEvery(fn, ms) {
  try {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) throw 0;
    const src = `setInterval(()=>postMessage(0),${ms|0})`;
    const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
    w.onmessage = () => { try { fn(); } catch (e) { console.error(e); } };
    return { stop() { try { w.terminate(); } catch (e) {} } };
  } catch (e) { const t = setInterval(fn, ms); return { stop() { clearInterval(t); } }; }
}
if (typeof window !== 'undefined') window.bbungSteady = steadyEvery;
// 룡 요청(1-1): 휴대폰 시계가 1~2분 늦은 사람이 방을 만들면 중계 서버가 그 사람 메시지를 '옛날 것'으로 버려서 아무도 못 들어왔어요. 3분까지 봐줘요
// (이 종류는 중계 서버가 저장하지 않아서 옛날 메시지가 다시 오지는 않아요)
const CLOCK_SLACK = 180;
const CHUNK = 28000;           // 큰 메시지는 이 크기로 나눠 보내요

const enc = new TextEncoder(), dec = new TextDecoder();
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
const unhex = h => Uint8Array.from(h.match(/../g) || [], x => parseInt(x, 16));
const sha = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', typeof s === 'string' ? enc.encode(s) : s));
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rid = () => Math.random().toString(36).slice(2, 10);
const canZip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
async function zip(u8) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); }
async function unzip(u8) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
const aesKey = raw => crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);

/* ---------- 중계 서버 연결 묶음: 여러 방이 같이 써요 ---------- */
function makePool(urls, WS) {
  const socks = {}, subs = {}, seen = new Set(), seenQ = [];
  let closed = false;
  function open(url, wait) {
    if (closed) return;
    let ws;
    try { ws = new WS(url); } catch (e) { return retry(url, wait); }
    socks[url] = ws;
    ws.onopen = () => { wait = 0; lastMsg[url] = Date.now(); Object.entries(subs).forEach(([id, s]) => send(ws, ['REQ', id, s.filter])); };
    ws.onmessage = e => {
      lastMsg[url] = Date.now();
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m[0] === 'EVENT' && subs[m[1]] && m[2] && typeof m[2].id === 'string') {
        if (seen.has(m[2].id)) return;
        seen.add(m[2].id); seenQ.push(m[2].id); if (seenQ.length > 4000) seen.delete(seenQ.shift());
        subs[m[1]].fn(m[2]);
      } else if (m[0] === 'OK' && m[2] === false) { if (pool.debug) console.warn('중계 서버가 거절', url, m[3]); }
      else if (m[0] === 'NOTICE' && pool.debug) console.warn('중계 서버 알림', url, m[1]);
    };
    ws.onclose = () => { if (socks[url] === ws) { delete socks[url]; retry(url, wait); } };
    ws.onerror = () => { try { ws.close(); } catch (e) {} };
  }
  function retry(url, wait) { if (closed) return; const w = Math.min(8000, (wait || 500) * 2); setTimeout(() => open(url, w), w); }
  // 연결이 겉으로만 살아 있고 아무것도 안 오면(노트북 덮었다 열기, 와이파이 바뀜) 끊고 다시 붙어요
  const lastMsg = {};
  function revive(force) {
    if (closed) return;
    const now = Date.now();
    urls.forEach(u => {
      const ws = socks[u];
      if (!ws) { open(u, 0); return; }
      if (ws.readyState === 1 && Object.keys(subs).length && (force ? now - (lastMsg[u] || 0) > 8000 : now - (lastMsg[u] || now) > 40000)) {
        delete socks[u]; try { ws.close(); } catch (e) {} open(u, 0);
      }
    });
  }
  steadyEvery(() => revive(false), 5000);
  if (typeof addEventListener === 'function') {
    addEventListener('online', () => revive(true));
    addEventListener('visibilitychange', () => { if (typeof document !== 'undefined' && document.visibilityState === 'visible') revive(true); });
  }
  function send(ws, msg) { if (ws && ws.readyState === 1) { try { ws.send(JSON.stringify(msg)); } catch (e) {} } }
  const pool = {
    debug: false,
    get openCount() { return Object.values(socks).filter(ws => ws.readyState === 1).length; },
    sub(filter, fn) { const id = 's' + rid(); subs[id] = { filter, fn }; Object.values(socks).forEach(ws => send(ws, ['REQ', id, filter])); return id; },
    unsub(id) { delete subs[id]; Object.values(socks).forEach(ws => send(ws, ['CLOSE', id])); },
    publish(ev) { seen.add(ev.id); Object.values(socks).forEach(ws => send(ws, ['EVENT', ev])); },
    close() { closed = true; Object.values(socks).forEach(ws => { try { ws.close(); } catch (e) {} }); }
  };
  urls.forEach(u => open(u, 0));
  return pool;
}

async function signEvent(sk, selfId, tags, content) {
  const ev = { pubkey: selfId, created_at: Math.floor(Date.now() / 1000), kind: KIND, tags, content };
  ev.id = hex(await sha(JSON.stringify([0, ev.pubkey, ev.created_at, ev.kind, ev.tags, ev.content])));
  ev.sig = hex(await secp.schnorr.signAsync(unhex(ev.id), sk));
  return ev;
}

/* ---------- joinRoom: Trystero와 같은 모양 ---------- */
export function makeJoinRoom(opt) {
  opt = opt || {};
  const WS = opt.WebSocket || globalThis.WebSocket;
  // 내 열쇠 (이 창을 여는 동안만 써요)
  const sk = secp.utils.randomSecretKey();
  const selfId = hex(secp.schnorr.getPublicKey(sk));
  const pool = makePool(opt.relays || DEFAULT_RELAYS, WS);
  const pairKeys = {};   // 상대 → 둘만 아는 열쇠
  async function pairKey(peer) {
    if (!pairKeys[peer]) pairKeys[peer] = (async () => {
      const shared = secp.getSharedSecret(sk, Uint8Array.from([2, ...unhex(peer)]));
      return aesKey(await sha(shared.slice(1)));
    })();
    return pairKeys[peer];
  }
  function joinRoom(cfg, name) {
    const ns = String(cfg.appId) + '|' + name;
    const actions = {}, joinFns = [], leaveFns = [], peers = {}, parts = {};
    let roomKeyP = sha('key|' + ns).then(aesKey), topic = '', myTopic = '', subId = null, left = false, ready;
    const topicOf = async peer => hex(await sha('peer|' + ns + '|' + peer)).slice(0, 40);
    ready = (async () => {
      topic = hex(await sha('topic|' + ns)).slice(0, 40);
      myTopic = await topicOf(selfId);
      if (left) return;
      subId = pool.sub({ kinds: [KIND], '#t': [topic, myTopic], since: Math.floor(Date.now() / 1000) - CLOCK_SLACK }, onEvent);
      hello();
    })();
    const started = Math.floor(Date.now() / 1000) - CLOCK_SLACK - 15;

    async function post(payload, target) {
      await ready; if (left && payload.a !== '_bye') return;
      let body = enc.encode(JSON.stringify(payload)), z = 0;
      if (canZip && body.length > 600) { body = await zip(body); z = 1; }
      const key = target ? await pairKey(target) : await roomKeyP;
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const c = b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, body)));
      const t = target ? await topicOf(target) : topic;
      const head = { v: 1, iv: b64(iv), z, p: target ? 1 : 0 };
      if (c.length <= CHUNK) { pool.publish(await signEvent(sk, selfId, [['t', t]], JSON.stringify(Object.assign(head, { c })))); return; }
      const id = rid(), n = Math.ceil(c.length / CHUNK);
      for (let i = 0; i < n; i++) pool.publish(await signEvent(sk, selfId, [['t', t]], JSON.stringify(Object.assign({}, head, { id, i, n, c: c.slice(i * CHUNK, (i + 1) * CHUNK) }))));
    }
    async function onEvent(ev) {
      if (left || ev.pubkey === selfId || ev.created_at < started) return;
      let m; try { m = JSON.parse(ev.content); } catch (e) { return; }
      if (!m || m.v !== 1) return;
      let c = m.c;
      if (m.n) {   // 나눠 온 메시지 모으기
        const k = ev.pubkey + m.id, box = parts[k] = parts[k] || { got: {}, at: Date.now() };
        box.got[m.i] = m.c;
        if (Object.keys(box.got).length < m.n) return;
        delete parts[k]; c = Array.from({ length: m.n }, (_, i) => box.got[i]).join('');
      }
      let data;
      try {
        const key = m.p ? await pairKey(ev.pubkey) : await roomKeyP;
        let body = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(m.iv) }, key, unb64(c)));
        if (m.z) body = await unzip(body);
        data = JSON.parse(dec.decode(body));
      } catch (e) { return; }   // 열쇠가 다르면(다른 방) 무시
      const from = ev.pubkey;
      if (data.a === '_bye') { gone(from); return; }
      const isNew = !peers[from];
      peers[from] = Date.now();
      if (isNew) { joinFns.forEach(f => { try { f({ peerId: from }); } catch (e) { console.error(e); } }); hello(); }
      if (data.a === '_hi') return;
      (actions[data.a] || []).forEach(f => { try { f(data.d, { peerId: from }); } catch (e) { console.error(e); } });
    }
    function gone(p) { if (!peers[p]) return; delete peers[p]; leaveFns.forEach(f => { try { f({ peerId: p }); } catch (e) {} }); }
    let lastHi = 0;
    function hello() { const now = Date.now(); if (now - lastHi < 400) return; lastHi = now; post({ a: '_hi' }).catch(() => {}); }
    const onVis = () => { if (typeof document !== 'undefined' && document.visibilityState === 'visible' && !left) { Object.keys(peers).forEach(p => { peers[p] = Math.max(peers[p], Date.now() - 5000); }); lastHi = 0; hello(); } };
    if (typeof addEventListener === 'function') addEventListener('visibilitychange', onVis);
    const timer = steadyEvery(() => {
      if (left) return;
      hello();
      const now = Date.now();
      Object.keys(peers).forEach(p => { if (now - peers[p] > GONE_MS) gone(p); });
      Object.keys(parts).forEach(k => { if (now - parts[k].at > 20000) delete parts[k]; });
    }, PRESENCE_MS);

    return {
      makeAction(a) {
        return {
          send(data, o) { const tg = o && o.target; return (Array.isArray(tg) ? Promise.all(tg.map(t => post({ a, d: data }, t))) : post({ a, d: data }, tg)).catch(e => console.warn(e)); },
          onMessage(fn) { (actions[a] = actions[a] || []).push(fn); }
        };
      },
      onPeerJoin(fn) { joinFns.push(fn); },
      onPeerLeave(fn) { leaveFns.push(fn); },
      getPeers() { return Object.fromEntries(Object.keys(peers).map(p => [p, 1])); },
      getSelf() { return Promise.resolve({ peerId: selfId }); },
      leave() {
        if (left) return;
        post({ a: '_bye' }).catch(() => {});
        left = true; timer.stop(); if (typeof removeEventListener === "function") removeEventListener("visibilitychange", onVis);
        setTimeout(() => { if (subId) pool.unsub(subId); }, 500);
      }
    };
  }
  joinRoom.pool = pool;
  joinRoom.selfId = selfId;
  return joinRoom;
}
