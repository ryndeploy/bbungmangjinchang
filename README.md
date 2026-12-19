# 뿡망진창

친구들과 링크 하나로 모여 채팅으로 노는 웃긴 파티 웹게임이에요.

- 모드: 금칙어 사냥, 텔레파시, 친구 재판소, 비밀 미션 채팅, 알리바이, 소설 이어쓰기
- PC는 창 전체를 채우는 16:9 기준 화면, 휴대폰은 탭이 있는 세로 화면
- 계정이나 서버 없이 기기끼리 바로 연결해요 (WebRTC, [Trystero](https://github.com/dmotz/trystero) 0.27.0, MIT)
- 방장 기기가 게임을 진행하고, 비밀 카드는 각자 자기 것만 받아요

## 혼자 테스트

주소 끝에 `?bots` 를 붙이면 봇과 함께 혼자 해 볼 수 있어요.

## 파일

- `index.html`, `css/style.css`: 화면
- `js/game.js`: 게임 규칙
- `js/app.js`: 화면 동작
- `js/p2p.js`: 친구 기기 연결
- `js/net.js`: 혼자 테스트용 가짜 연결(봇)
- `js/boot.js`: 시작할 때 연결 방식 고르기
- `vendor/trystero-0.27.0.js`: Trystero 라이브러리 묶음 (MIT)
