/* 시작: 진짜 사이트에서는 공개 중계로 친구 기기와 연결, claude.ai 미리보기에서는 봇과 하는 혼자 테스트 모드.
   주소 끝에 ?bots 를 붙이면 진짜 사이트에서도 혼자 테스트 모드로 열려요.
   ?p2p 를 붙이면 예전 방식(기기끼리 직접 연결, Trystero)으로 열려요.
   ?selftest 를 붙이면 이 기기 안에서 방장·친구 두 사람을 만들어 실제 중계 서버로 연결 시험을 해요. */
// 새로 올린 파일을 바로 받도록 주소에 버전을 붙여요 (index.html의 boot.js?v=와 같은 값)
const V = new URL(import.meta.url).searchParams.get('v') || '';
// 새 버전으로 새로고침: 주소에 버전을 붙여 예전 화면(캐시)을 건너뛰어요. 같은 버전으로는 한 번만 알려요
window.bbungReload = t => {
  try { if (t) sessionStorage.setItem('bbung-reload-for', String(t)); } catch (e) {}
  const u = new URL(location.href); if (t) u.searchParams.set('r', t); else u.searchParams.delete('r');
  location.replace(u.toString());
};
(async () => {
  const q = location.search;
  const inPreview = /(^|\.)claude(usercontent)?\.(ai|site|com)$/.test(location.hostname);
  const forceBots = /[?&]bots\b/.test(q);
  if (/[?&]selftest\b/.test(q)) { await import('./selftest.js'); return; }
  if (!inPreview && !forceBots && window.makePeerNet) {
    try {
      if (/[?&]p2p\b/.test(q) && window.RTCPeerConnection) {
        const m = await import('../vendor/trystero-0.27.0.js');
        window.Net = window.makePeerNet(m.joinRoom);
      } else {
        const m = await import('./relay.js' + (V ? '?v=' + V : ''));
        window.Net = window.makePeerNet(m.makeJoinRoom());
      }
    } catch (e) { console.warn('연결 준비 실패, 혼자 테스트 모드로 시작해요', e); }
  }
  const s = document.createElement('script');
  s.src = 'js/app.js' + (V ? '?v=' + V : '');
  document.body.appendChild(s);
})();

// 새 버전 알림: 사이트에 새 버전이 올라오면 위에 "새로고침" 줄을 띄워요 (브라우저가 예전 화면을 기억해도 알 수 있게)
if (V && !/(^|\.)claude(usercontent)?\.(ai|site|com)$/.test(location.hostname)) {
  const check = async () => {
    try {
      const t = (await (await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' })).text()).trim();
      if (!/^\d+$/.test(t) || t === V || +t < +V) return;
      // 룡 요청(12-24): 새로고침했는데 사이트 쪽 캐시가 아직 예전 화면이면 알림을 또 띄우지 않아요
      let tried = ''; try { tried = sessionStorage.getItem('bbung-reload-for') || ''; } catch (e) {}
      if (tried === t) return;
      // 룡 요청(12-24): 화면 위쪽 가운데 빈 곳에 알림으로 띄워요
      window.bbungNewVerT = t; if (!window.bbungNewVer) { window.bbungNewVer = true; window.dispatchEvent(new Event('bbung-newver')); }
      if (document.getElementById('newVer')) return;
      // 룡 요청(12-25): 알림이 너무 자주 떠요 → 위쪽 알림 줄은 창마다 한 번만. 그다음부터는 [공지] 버튼만 깜빡여요
      let shown = ''; try { shown = sessionStorage.getItem('bbung-newver-bar') || ''; } catch (e) {}
      if (shown) return;
      try { sessionStorage.setItem('bbung-newver-bar', '1'); } catch (e) {}
      const bar = document.createElement('div'); bar.id = 'newVer';
      bar.innerHTML = '<span>새 버전이 나왔어요</span><button type="button">새로고침</button><button type="button" class="x" aria-label="닫기">✕</button>';
      bar.querySelector('button').onclick = () => window.bbungReload(t);
      bar.querySelector('.x').onclick = () => bar.remove();
      document.body.appendChild(bar);
    } catch (e) {}
  };
  setTimeout(check, 5000); setInterval(check, 180000);   // 3분마다 확인
}

// 공지 (룡 요청 12-24): 정해진 날까지 화면 위쪽에 띄워요. ✕를 누르면 그 사람한테는 다시 안 떠요
(() => {
  const N = { id: 'new-1228', until: Date.UTC(2026, 11, 28, 16, 0), text: '새 게임 7개! 팀전 4개(잠입 스파이 팀전, 타자 줄다리기, 땅따먹기 퀴즈판, 팀 경매전)와 커뮤 탭 케이팝 퀴즈 3개(덕질 상식 퀴즈, 최애 영업 퀴즈, 덕후 밸런스 눈치). 마피아도 새 역할과 밤 이벤트가 생겼어요. 안 보이면 새로고침해 주세요' };
  try { if (Date.now() > N.until || localStorage.getItem('bbung-notice-' + N.id) === '1') return; } catch (e) {}
  const bar = document.createElement('div'); bar.id = 'notice';
  bar.innerHTML = '<i class="ntag">오늘의 공지</i><span></span><button type="button" class="nb">새로고침</button><button type="button" class="nb x" aria-label="공지 닫기">✕</button>';
  bar.querySelector('span').textContent = N.text;
  bar.querySelector('button').onclick = () => window.bbungReload(window.bbungNewVerT || '');
  bar.querySelector('.x').onclick = () => { try { localStorage.setItem('bbung-notice-' + N.id, '1'); } catch (e) {} bar.remove(); document.body.classList.remove('has-notice'); };
  document.body.appendChild(bar); document.body.classList.add('has-notice');
})();
