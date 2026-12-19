/* 시작: 진짜 사이트에서는 친구 기기 연결(P2P), claude.ai 미리보기에서는 봇과 하는 혼자 테스트 모드.
   주소 끝에 ?bots 를 붙이면 진짜 사이트에서도 혼자 테스트 모드로 열려요. */
(async () => {
  const inPreview = /(^|\.)claude(usercontent)?\.(ai|site|com)$/.test(location.hostname);
  const forceBots = /[?&]bots\b/.test(location.search);
  if (!inPreview && !forceBots && window.RTCPeerConnection && window.makePeerNet) {
    try {
      const m = await import('../vendor/trystero-0.27.0.js');
      window.Net = window.makePeerNet(m.joinRoom);
    } catch (e) { console.warn('P2P 연결 준비 실패, 혼자 테스트 모드로 시작해요', e); }
  }
  const s = document.createElement('script');
  s.src = 'js/app.js';
  document.body.appendChild(s);
})();
