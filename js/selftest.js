/* 연결 시험 (?selftest): 이 기기 안에서 방장과 친구 두 사람을 만들어 실제 공개 중계 서버로 주고받아 봐요.
   진짜 로비와 섞이지 않게 시험용 이름(appId)을 따로 써요. */
import { makeJoinRoom } from './relay.js';
const out = document.createElement('pre');
out.style.cssText = 'position:fixed;inset:0;margin:0;padding:24px;background:#fff;color:#0a1633;font:16px/1.6 monospace;z-index:99;overflow:auto;white-space:pre-wrap';
document.body.appendChild(out);
const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(1) + '초';
const log = s => { out.textContent += s + '\n'; };
const W = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms) { const end = Date.now() + ms; while (Date.now() < end) { try { if (fn()) return true; } catch (e) {} await W(250); } return false; }
let fails = 0;
const check = (ok, what) => { if (!ok) fails++; log((ok ? '✓ ' : '✗ ') + what + ' (' + sec() + ')'); return ok; };
(async () => {
  log('뿡망진창 연결 시험 시작');
  const appId = 'bbung-selftest-' + Math.random().toString(36).slice(2, 6);
  const jA = makeJoinRoom(), jB = makeJoinRoom();
  const A = window.makePeerNet(jA, { pid: 'tA' + Date.now(), appId, joinWait: 25000 });
  const B = window.makePeerNet(jB, { pid: 'tB' + Date.now(), appId, joinWait: 25000 });
  A.login('방장'); B.login('친구');
  check(await until(() => jA.pool.openCount > 0 && jB.pool.openCount > 0, 15000), '중계 서버 연결: 방장 ' + jA.pool.openCount + '곳, 친구 ' + jB.pool.openCount + '곳');
  const code = A.create({ name: '연결 시험방', isPublic: true, max: 6 });
  check(await until(() => B.listRooms().some(r => r.code === code), 25000), '친구 로비에 방장 방이 보임');
  const res = await B.join(code);
  check(res && res.ok, '친구가 코드로 방에 들어감' + (res && !res.ok ? ': ' + res.err : ''));
  check(await until(() => A.room() && Object.keys(A.room().players).length === 2, 10000), '방장 화면에 친구가 보임');
  B.chat('안녕 나 친구야', 'free');
  check(await until(() => A.room().chat.some(m => m.text === '안녕 나 친구야'), 10000), '친구 채팅이 방장에게 감');
  A.chat('어서 와', 'free');
  check(await until(() => B.room() && B.room().chat.some(m => m.text === '어서 와'), 10000), '방장 채팅이 친구에게 감');
  A.addBot(); await W(300);
  B.setReady(true);
  await until(() => A.room().players[B.myId] && A.room().players[B.myId].ready, 8000);
  A.start();
  check(await until(() => B.room() && B.room().status === 'play', 10000), '게임 시작이 친구에게 보임');
  const g = B.room() && B.room().game, mine = g && g.sec[B.myId], other = g && g.sec[A.myId];
  check(!!mine && mine.word === '' && !!other && !!other.word, '친구는 남의 금칙어만 보이고 자기 것은 안 보임');
  A.kick(B.myId);
  check(await until(() => !B.room(), 10000), '강퇴하면 친구가 방에서 나감');
  check(B.takeKicked() === '방장이 방에서 내보냈어요', '친구에게 강퇴 안내가 감');
  const again = await B.join(code);
  check(again && !again.ok, '강퇴된 친구는 다시 못 들어감');
  A.leave();
  log('');
  log(fails ? '✗ ' + fails + '개 실패' : '✓ 모두 통과');
  document.title = fails ? '시험 실패 ' + fails : '시험 통과';
})().catch(e => { log('✗ 오류: ' + (e && e.message || e)); document.title = '시험 오류'; });
