/* 뿡망진창 게임 규칙
   방(room) 객체 하나만 받아서 바꾸는 순수한 규칙 모음이에요.
   지금은 MockNet이 부르고, 2단계에서는 방장 기기가 이 함수를 돌려 결과만 나눠 줍니다. */
window.Game = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uid = () => Math.random().toString(36).slice(2);
  const norm = s => String(s).replace(/\s+/g, '').toLowerCase();
  // 초성: '고양이' → 'ㄱㅇㅇ' (한글이 아닌 글자는 그대로, 띄어쓰기는 유지)
  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const chosung = s => [...String(s)].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : c; }).join('');
  const S = 1000;

  function sys(room, text, kind, pid) {
    // 게임 규칙이 내는 알림은 게임 채팅에만 떠요
    room.chat.push({ id: uid(), sys: true, ch: 'game', text, kind: kind || 'sys', t: Date.now(), pid: pid || '' });
    if (room.chat.length > 250) room.chat.splice(0, room.chat.length - 250);
  }
  const players = room => Object.values(room.players).sort((a, b) => a.joined - b.joined);
  const nick = (room, id) => (room.players[id] || {}).nick || '누군가';
  function addPts(g, id, n) { g.pts[id] = (g.pts[id] || 0) + n; }

  // 룡 결정(12-24): 말을 거르거나 가리는 기능은 없어요. 마음에 안 드는 사람은 방장이 강퇴하거나 각자 차단해요
  // (다른 파일이 부르는 이름이라 함수는 남겨 두고, 늘 '괜찮음'으로 답해요)
  function badWord() { return false; }
  // 룡 요청(12-24): 알아볼 수 있는 이름만. 낱자(ㄱㄴㄷ), 가나다라·abc·123 순서, 같은 글자 반복은 안 돼요
  const NICK_SEQ = ['가나다라마바사아자차카타파하', 'abcdefghijklmnopqrstuvwxyz', '0123456789', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  function nickErr(n) {
    const c = String(n || '').replace(/\s+/g, '').toLowerCase();
    if (!c) return '닉네임을 적어 주세요';
    if (/[\u3131-\u318e\u1100-\u11ff]/.test(c)) return 'ㄱ, ㅏ 같은 낱자 말고 완성된 글자로 써 주세요';
    if (!/[가-힣a-z]/.test(c)) return '글자가 들어간 이름으로 써 주세요';
    if (c.length >= 2 && new Set([...c]).size === 1) return '같은 글자만 되풀이한 이름은 안 돼요';
    for (const q of NICK_SEQ) {
      const run = /[가-힣]/.test(q) ? 3 : 4, both = [q, [...q].reverse().join('')];
      for (const z of both) for (let i = 0; i + run <= z.length; i++) if (c.includes(z.slice(i, i + run))) return "'가나다라', 'abcd'처럼 순서대로 적은 이름은 안 돼요. 알아볼 수 있는 이름으로 써 주세요";
    }
    return '';
  }

  // 방장이 내보내기: 방에서 빼고, 이번 판 점수도 지우고, 그 방에 다시 못 들어오게 기억해요
  function kick(room, id) {
    const p = room.players[id]; if (!p || id === room.host) return null;
    delete room.players[id];
    room.banned = (room.banned || []).filter(x => x !== id).concat(id).slice(-50);
    const g = room.game;
    if (g && g.pts) delete g.pts[id];
    if (room.total) delete room.total[id];
    return p;
  }
  const KICK_ERR = '방장이 내보낸 방이라 다시 들어갈 수 없어요';
  const BAD_ERR = '금지어입니다.';

  /* ================= 데이터 ================= */
  const BAN_WORDS = ['진짜', '아니', '근데', '대박', '그래', '뭐야', '오늘', '게임', '지금', '우리', '너무', '완전', '졸려',
    '헐', '혹시', '일단', '그냥', 'ㅋㅋㅋ', '치킨', '라면', '친구', '맞아', '좋아', '몰라', '빨리', '잠깐', '배고', '이거',
    '나도', '미안', '왜', '어떡해', '시작', '하자', '누가', '방금', '조용', '웃기', '많이', '제발'];

  const TELE_Q = [
    ['세상에서 가장 쓸모없는 초능력은?', ['투명인간(옷은 보임)', '방구 냄새 맡기', '1초 미래 보기', '손톱 빨리 자라기']],
    ['친구가 갑자기 100억을 받으면 가장 먼저 할 행동은?', ['잠수', '집 사기', '치킨 시키기', '퇴사']],
    ['무인도에 딱 하나 가져갈 수 있다면?', ['칼', '라이터', '휴대폰', '친구']],
    ['가장 먼저 좀비에게 물릴 것 같은 직업은?', ['유튜버', '택배기사', '의사', '경찰']],
    ['편의점에서 제일 먼저 집는 것은?', ['삼각김밥', '컵라면', '음료수', '과자']],
    ['겨울 간식 하나만 고른다면?', ['붕어빵', '호떡', '군고구마', '어묵']],
    ['시험 전날 밤 제일 많이 하는 것은?', ['벼락치기', '잠', '유튜브', '청소']],
    ['돈 생기면 제일 먼저 살 것은?', ['게임', '옷', '맛있는 거', '저축']],
    ['친구가 제일 많이 하는 거짓말은?', ['거의 다 왔어', '나 안 졸려', '다이어트 중', '돈 없어']],
    ['좀비 세상에서 들 무기 하나는?', ['프라이팬', '야구방망이', '우산', '삽']],
    ['제일 무서운 상황은?', ['바퀴벌레 날 때', '엄마가 이름 부를 때', '휴대폰 1%', '시험 결과 발표']],
    ['치킨 시키면 제일 먼저 먹는 부위는?', ['다리', '날개', '가슴살', '목']],
    ['라면에 꼭 넣는 것 하나는?', ['계란', '파', '치즈', '김치']],
    ['치킨 하면 떠오르는 브랜드는?', ['BBQ', '교촌', 'BHC', '굽네']],
    ['붕어빵은 무슨 맛?', ['팥', '슈크림', '피자', '고구마']],
    ['월요일 아침 첫 마디는?', ['아', '출근하기 싫다', '졸려', '집에 가고 싶다']],
    ['편의점에서 제일 많이 사는 것은?', ['삼각김밥', '컵라면', '음료수', '과자']],
    ['겨울 하면 떠오르는 간식은?', ['붕어빵', '군고구마', '호빵', '귤']],
    ['노래방 첫 곡 장르는?', ['발라드', '아이돌', '트로트', '랩']],
    ['외계인이 지구에 오면 제일 먼저 갈 나라는?', ['미국', '한국', '일본', '중국']],
    ['다시 태어나면 되고 싶은 동물은?', ['고양이', '강아지', '독수리', '나무늘보']],
    ['방학 때 제일 많이 하는 것은?', ['잠', '게임', '유튜브', '알바']],
    ['가장 무서운 소리는?', ['알람', '엄마 부르는 소리', '모기', '카톡']],
    ['배달 앱 최애 메뉴는?', ['치킨', '떡볶이', '피자', '마라탕']],
    ['제일 쓸데없는 발명품은?', ['셀카봉', '전동 포크', '바나나 케이스', '물 없는 정수기']],
    ['시험 전날 밤에 하는 것은?', ['벼락치기', '게임', '잠', '포기']],
    ['친구한테 제일 듣기 싫은 말은?', ['나 할 말 있어', '돈 좀 빌려줘', '살쪘다', '그거 별로']],
    ['로또 1등 되면 제일 먼저 말할 사람은?', ['아무도', '엄마', '친구', '애인']],
    ['아침 메뉴 하나만 고르면?', ['밥', '빵', '시리얼', '안 먹음']],
    ['여름에 제일 많이 먹는 것은?', ['아이스크림', '수박', '냉면', '빙수']],
    ['비 오는 날 생각나는 음식은?', ['파전', '라면', '짬뽕', '수제비']],
    ['가장 짜증나는 게임 상황은?', ['렉', '트롤', '핵', '튕김']],
    ['영화관 간식은?', ['팝콘', '나초', '콜라', '오징어']],
    ['방구를 뀌었을 때 제일 좋은 대처는?', ['모른 척', '남 탓', '사과', '한 번 더']],
    ['좀비 사태 때 숨을 곳은?', ['마트', '학교', '산', '집']],
    ['MBTI 중 제일 친구 하고 싶은 것은?', ['ENFP', 'INFP', 'ESTP', 'INTJ']],
    ['제일 먼저 생각나는 과일은?', ['사과', '바나나', '딸기', '수박']],
    ['인생 최고의 낮잠 장소는?', ['소파', '침대', '버스', '교실']]
  ];

  const CHARGES = ['단톡방에서 읽씹 37회', '친구 치킨 마지막 조각 무단 섭취', '엘리베이터 방구 후 남 탓', '노래방 마이크 독점 2시간',
    '조별과제 무임승차', '새벽 3시에 "자니?" 전송', '친구 사진 몰래 이상하게 저장', '빌린 우산 3개째 안 돌려줌',
    '게임 지고 와이파이 탓', '약속 시간 "거의 다 왔어" 거짓말', '민초 강요', '남의 라면 국물 한 입만 하고 다 마심',
    '단톡방에 혼자 "ㅋ" 하나 보내고 사라짐', '친구 생일 하루 늦게 축하하고 "자정 넘어서"라고 우김', '배달 음식 혼자 먹고 영수증 숨김',
    '남의 넷플릭스 프로필 몰래 사용', '친구 사진에 내 얼굴만 보정', '노래방에서 남의 노래 번호 취소', '빌린 충전기 고장 내고 모른 척',
    '모임 장소 바꾸고 단톡에 안 알림', '줄 서 있는데 "친구가 먼저 서 있었어요" 새치기', '여행 사진 단톡에 300장 투척', '고양이 영상 보느라 약속 1시간 지각'];
  const SENTENCES = ['일주일간 방구 금지', '단톡방 이모티콘 금지 3일', '모두에게 치킨 한 마리', '다음 판 내내 존댓말',
    '프로필 사진 1일간 감자로 변경', '노래방 첫 곡 트로트 확정', '다음 약속 30분 먼저 도착'];

  const MISSIONS = [
    { id: 'kk', text: "다른 사람이 'ㅋㅋ'를 2번 치게 만들기", need: 2, test: (t) => /ㅋㅋ/.test(t) },
    { id: 'name', text: '다른 사람이 내 닉네임을 3번 부르게 하기', need: 3, test: (t, me) => norm(t).includes(norm(me)) },
    { id: 'food', text: '다른 사람이 음식 이야기를 2번 하게 만들기', need: 2, test: t => /(치킨|피자|라면|떡볶이|밥|햄버거|마라탕|과자|김밥|고기|아이스크림|배고)/.test(t) },
    { id: 'sorry', text: '누군가에게 사과받기 (미안, 죄송, 쏘리)', need: 1, test: t => /(미안|죄송|쏘리|ㅈㅅ|sorry)/i.test(t) },
    { id: 'game', text: "다른 사람이 먼저 '게임'이라는 말을 하게 만들기", need: 1, test: t => t.includes('게임') },
    { id: 'q', text: '다른 사람이 물음표로 질문을 2번 하게 만들기', need: 2, test: t => /\?|？/.test(t) },
    { id: 'why', text: "누군가 '왜'라고 2번 묻게 만들기", need: 2, test: t => t.includes('왜') },
    { id: 'agree', text: "다른 사람이 '맞아'나 '인정'을 2번 말하게 하기", need: 2, test: t => /(맞아|ㅇㅇ|인정)/.test(t) },
    { id: 'sleep', text: "누군가 '졸려'나 '자고 싶다'라고 말하게 하기", need: 1, test: t => /(졸려|졸리|자고\s?싶)/.test(t) },
    { id: 'wow', text: "다른 사람이 '헐'이나 '대박'을 2번 말하게 하기", need: 2, test: t => /(헐|대박)/.test(t) },
    // 룡 요청(12-24): 더 쉬운 미션
    { id: 'hi', text: "누군가 '안녕'이나 'ㅎㅇ'라고 말하게 하기", need: 1, test: t => /(안녕|ㅎㅇ|하이|hi)/i.test(t) },
    { id: 'cry', text: "다른 사람이 'ㅠ'나 'ㅜ'를 쓰게 만들기", need: 1, test: t => /[ㅠㅜ]/.test(t) },
    { id: 'hh', text: "다른 사람이 'ㅎㅎ'를 2번 치게 만들기", need: 2, test: t => /ㅎㅎ/.test(t) },
    { id: 'k1', text: "다른 사람이 'ㅋ'를 쓰게 만들기 (2번)", need: 2, test: t => /ㅋ/.test(t) },
    { id: 'thx', text: "누군가에게 고맙다는 말 듣기 (고마워, 땡큐, ㄱㅅ)", need: 1, test: t => /(고마|감사|땡큐|ㄱㅅ|thx|thank)/i.test(t) },
    { id: 'num', text: '다른 사람이 숫자를 말하게 만들기 (2번)', need: 2, test: t => /\d|하나|둘|셋|넷/.test(t) },
    { id: 'bang', text: '다른 사람이 느낌표(!)를 쓰게 만들기 (2번)', need: 2, test: t => /!|！/.test(t) },
    { id: 'what', text: "누군가 '뭐'라고 묻게 만들기", need: 1, test: t => t.includes('뭐') },
    { id: 'yes', text: "다른 사람이 '응'이나 'ㅇㅇ'로 대답하게 하기 (2번)", need: 2, test: t => /(응|웅|ㅇㅇ|ㅇㅋ|오키|그래)/.test(t) },
    { id: 'hungry', text: "누군가 '배고파'나 '먹고 싶다'라고 말하게 하기", need: 1, test: t => /(배고|먹고\s?싶)/.test(t) },
    { id: 'real', text: "다른 사람이 '진짜'라는 말을 2번 하게 하기", need: 2, test: t => /(진짜|ㄹㅇ|레알)/.test(t) },
    // 룡 요청(12-24): 여러 가지 종류로
    { id: 'animal', text: '다른 사람이 동물 이야기를 하게 만들기', need: 1, test: t => /(강아지|개|고양이|냥|멍|토끼|햄스터|곰|호랑이|사자|새|물고기|돼지|오리|펭귄|동물)/.test(t) },
    { id: 'weather', text: '누군가 날씨 이야기를 하게 만들기', need: 1, test: t => /(날씨|춥|추워|덥|더워|눈 와|눈와|비 와|비와|바람|맑)/.test(t) },
    { id: 'song', text: "누군가 '노래' 이야기를 하게 만들기", need: 1, test: t => /(노래|음악|가수|플리|노래방)/.test(t) },
    { id: 'love', text: "누군가 '좋아해'나 '사랑해'라고 말하게 하기", need: 1, test: t => /(좋아해|사랑해|사랑|조아|ㅅㄹㅎ)/.test(t) },
    { id: 'no', text: "다른 사람이 '아니'라고 2번 말하게 하기", need: 2, test: t => /(아니|ㄴㄴ|노노)/.test(t) },
    { id: 'eng', text: '다른 사람이 영어 단어를 쓰게 만들기', need: 1, test: t => /[a-zA-Z]{2,}/.test(t.replace(/\[\[[ei]:[^\]]*\]\]/g, '')) },
    { id: 'emo', text: '다른 사람이 이모티콘을 보내게 만들기', need: 1, test: t => /^\[\[e:/.test(t) },
    { id: 'pic', text: '누군가 사진을 올리게 만들기', need: 1, test: t => /^\[\[i:/.test(t) },
    { id: 'color', text: '누군가 색깔 이야기를 하게 만들기', need: 1, test: t => /(빨강|빨간|파랑|파란|노랑|노란|초록|검정|검은|하얀|흰색|보라|분홍|핑크|색깔|무슨 색)/.test(t) },
    { id: 'time', text: '누군가 시간 이야기를 하게 만들기 (몇 시, 새벽, 아침)', need: 1, test: t => /(몇\s?시|시간|새벽|아침|저녁|밤이|오늘 밤)/.test(t) },
    { id: 'trip', text: '누군가 여행이나 놀러 간 이야기를 하게 만들기', need: 1, test: t => /(여행|바다|비행기|제주|놀러|캠핑|해외)/.test(t) },
    { id: 'scary', text: '누군가 무섭다는 말을 하게 만들기', need: 1, test: t => /(무서|귀신|공포|소름|ㄷㄷ)/.test(t) },
    { id: 'praise', text: '누군가에게 칭찬 듣기 (최고, 천재, 귀여워 등)', need: 1, test: t => /(잘한|최고|천재|멋있|멋져|귀여|예쁘|이쁘|잘생|짱)/.test(t) },
    { id: 'lie', text: "누군가 '거짓말'이라고 말하게 하기", need: 1, test: t => /(거짓말|구라|뻥)/.test(t) },
    { id: 'sigh', text: "누군가 한숨 쉬게 만들기 ('하...', '휴', '에휴')", need: 1, test: t => /(하\.\.|하아|휴|에휴|후\.\.)/.test(t) }
  ];


  // 소설 방식: free 자유 / key 키워드 / word 정해진 단어 / friend 친구 등장
  const NOVEL_KINDS = { free: '자유', key: '키워드', word: '정해진 단어', friend: '친구 등장' };
  const NOVEL_KEYS = ['학교 괴담', '좀비 로맨스', '편의점 미스터리', '우주 여행', '조선 시대 사극', '막장 드라마', '첫사랑', '회사 생활',
    '무인도 생존', '동물 농장', '탐정 추리', '헬스장 이야기', '크리스마스', '수학여행',
    '재벌 막장 가족', '타임슬립 사극', '고양이 대통령', '외계인 교환학생', '좀비 편의점 알바', '방귀로 세상 구하기', '귀신 나오는 고시원',
    '냉장고 속 왕국', '은퇴한 슈퍼히어로', '로봇 소개팅', '할머니 무협지', '병아리 조폭', '우주 택배 기사', '엘리베이터 갇힘',
    '복권 당첨 대소동', '마법 학교 낙제생', '이세계 전생', '아이돌 데뷔 서바이벌', '시골 방탈출', '공룡 동물원'];
  const NOVEL_WORDS = ['치킨', '엘리베이터', '방구', '고양이', '마라탕', '외계인', '숙제', '택배', '붕어빵', '할머니', '유튜브', '지하철',
    '로봇', '눈사람', '라면', '선생님', '비둘기', '노래방', '양말', '냉장고', '공룡', '떡볶이', '우산', '편의점',
    // 룡 요청(12-24): 드라마에 나올 법한 황당한 말
    '출생의 비밀', '김치 싸대기', '물 싸대기', '재벌 3세', '기억상실', '시한부', '본부장님', '돈 봉투', '이 돈 받고 떠나', '쌍둥이 동생',
    '첫사랑', '복수', '사모님', '시어머니', '유산 상속', '친자 확인', '납치', '배신', '손목을 잡았다', '눈물의 키스',
    '흑화', '정략결혼', '비밀 일기장', '옥상', '빗속에서', '내 여자', '감히', '오열', '흰 가운', '혼수상태',
    '맞선', '계약 연애', '전생', '타임슬립', '빙의', '좀비', '흑막', '반전', '도플갱어', '사이비 교주',
    '대왕 오징어', '방탄 조끼', '황금 변기', '말하는 감자', '훈제 오리', '스님', '해적', '닌자', '우주선', '마법 소녀',
    '틀니', '가발', '단톡방', '전 남친', '전 여친', '헬리콥터', '탈모', '중고나라', '국밥', '민트초코',
    // 영화에 나올 법한 대사 (지어낸 말)
    '여기서 나가야 해', '이건 함정이야', '뒤를 조심해', '나만 믿어', '시간이 없어', '내가 다 설명할게', '아직 끝나지 않았어',
    '넌 누구냐', '살아서 돌아와', '이 선을 넘지 마', '절대 열지 마', '불을 켜지 마', '나를 잊지 마', '마지막 부탁이야',
    '다 계획이 있었어', '이제 와서?', '거기 누구 있어요?', '우린 친구잖아', '안 돼에에', '돈은 준비됐나',
    // 웃기고 황당한 말
    '방귀 대장', '엉덩이 탐정', '배꼽 도둑', '콧털', '대머리 독수리', '춤추는 냉장고', '날아다니는 돼지', '분노의 김밥',
    '인생 2회차', '월요병', '알람 10개', '엄마 몰래', '빨간 팬티', '삼겹살 파티', '고무장갑', '꽃게 춤', '똥손', '라면 국물',
    '오징어 다리', '할머니 슬리퍼', '수상한 아저씨', '편의점 도시락', '세탁기 안', '변기 뚜껑', '닭발', '왕눈이', '무지개 똥'];
  const NOVEL_FRIEND_START = [
    n => `비가 오는 금요일 저녁, ${josa(n, '은', '는')} 우산을 두고 온 걸 깨달았다.`,
    n => `${josa(n, '이', '가')} 편의점 계산대 앞에서 지갑이 없다는 걸 알았다.`,
    n => `아침에 일어난 ${n}의 휴대폰에 부재중 전화가 열두 통 와 있었다.`,
    n => `${josa(n, '은', '는')} 동아리 방 구석에서 오래된 일기장을 찾았다.`,
    n => `크리스마스이브, ${n}에게 모르는 번호로 문자가 왔다.`,
    n => `알바 첫날, 사장님은 ${n}에게 열쇠를 맡기고 사라졌다.`];
  // 첫 문장: 평범한 하루에 작은 사건이 생기는 자연스러운 시작 (뒤를 이어 쓰기 쉽게)
  const NOVEL_START = ['비가 오는 금요일 저녁, 우산을 두고 온 걸 깨달았다.', '수학여행 첫날 밤, 우리 방 문을 누군가 두드렸다.',
    '오랜만에 연락이 온 친구가 급하게 만나자고 했다.', '편의점 계산대 앞에서 지갑이 없다는 걸 알았다.', '새로 이사 온 집 베란다에서 낯선 편지를 발견했다.',
    '시험이 끝난 날, 선생님이 우리 반만 남으라고 하셨다.', '아침에 일어나 보니 휴대폰에 부재중 전화가 열두 통 와 있었다.', '첫눈이 오던 날, 버스를 잘못 탔다.',
    '동아리 방 구석에서 오래된 일기장을 찾았다.', '엘리베이터가 갑자기 멈추더니 불이 꺼졌다.', '알바 첫날, 사장님이 열쇠를 맡기고 사라졌다.',
    '크리스마스이브에 모르는 번호로 문자가 왔다.', '할머니 댁 다락방에서 이상한 상자가 나왔다.', '단톡방에 "다들 지금 창밖 좀 봐"라는 메시지가 올라왔다.',
    '졸업식 날, 아무도 모르는 사진 한 장이 칠판에 붙어 있었다.'];
  const NOVEL_BOT = ['그런데 그때 뒤에서 누가 내 이름을 불렀다.', '나는 잠깐 숨을 고르고 다시 생각해 봤다.', '알고 보니 그건 꿈이 아니었다.',
    '갑자기 휴대폰이 울리기 시작했다.', '그래서 일단 친구에게 전화를 걸었다.', '하지만 아무도 그 말을 믿어 주지 않았다.',
    '그 순간 창밖에서 큰 소리가 났다.', '나는 못 본 척하고 집으로 걸어갔다.', '결국 그날은 엄마한테 엄청 혼났다.',
    '그리고 그날 이후 아무도 그 얘기를 하지 않았다.', '옆에 있던 강아지가 모든 걸 보고 있었다.', '나는 조용히 그 자리를 빠져나왔다.'];

  const WORST_Q = ['세상에서 제일 쓸모없는 발명품은?', '첫 데이트에서 절대 하면 안 되는 말은?', '선생님한테 혼날 때 최악의 대답은?',
    '면접 자기소개 첫마디로 최악인 것은?', '단톡방에 실수로 보내면 큰일 나는 메시지는?', '할머니 댁에 가져가면 안 되는 선물은?',
    '편의점 알바생이 손님에게 하면 안 되는 말은?', '결혼식 축사 첫 문장으로 최악인 것은?', '외계인을 처음 만났을 때 하면 안 되는 말은?',
    '헬스장에서 절대 외치면 안 되는 말은?', '택시 기사님께 하면 안 되는 말은?', '조별 과제 첫 모임에서 최악의 한마디는?',
    // 룡 요청(12-24): 더 웃긴 주제
    '소개팅 상대 프로필 사진에 대한 최악의 칭찬은?', '엄마한테 성적표 보여 주면서 할 최악의 변명은?', '치과 의자에 누워서 의사에게 할 최악의 말은?',
    '첫 출근 날 사장님께 보내면 큰일 나는 카톡은?', '전 애인 결혼식 방명록에 남길 최악의 한 줄은?', '고양이가 사람 말을 하게 됐을 때 첫마디로 최악인 것은?',
    '세상에서 제일 쓸데없는 초능력은?', '라면 끓이다 망한 이유로 제일 황당한 것은?', '산타 할아버지가 받으면 서운할 편지 첫 줄은?',
    '수능 날 아침에 엄마가 하면 안 되는 말은?', '노래방에서 첫 곡으로 부르면 분위기 끝나는 노래 제목은 (지어내도 됨)?', '영화관에서 옆 사람에게 속삭이면 안 되는 말은?',
    '반려견이 일기를 쓴다면 제일 무서운 한 줄은?', '단골 식당 사장님이 나를 기억하는 최악의 방법은?', '로또 1등 당첨 후 회사에 보내는 최악의 퇴사 문자는?',
    '미용실에서 "알아서 해 주세요" 했을 때 최악의 결과는?', '우주 정거장에서 절대 하면 안 되는 행동은?', '좀비 사태에서 제일 먼저 탈락할 이유는?',
    '부모님 휴대폰에 내 이름이 저장된 최악의 이름은?', '가족 단톡방에 잘못 보낸 최악의 사진 설명은?', '첫 월급으로 산 최악의 물건은?',
    '중요한 발표 도중 화면에 뜨면 안 되는 알림은?', '배달 앱 요청사항에 쓰면 안 되는 말은?', '귀신이 나에게 할 수 있는 가장 김빠지는 말은?',
    '산타가 선물 대신 두고 갈 수 있는 최악의 물건은?', '이력서 특기란에 쓰면 안 되는 것은?', '애인 부모님께 첫인사로 최악인 말은?', '비행기 기장이 방송으로 하면 안 되는 말은?',
    '수학여행 장기자랑으로 최악인 것은?', '중고거래 판매글 제목으로 최악인 것은?', '고양이가 집사에게 남긴 최악의 쪽지는?', '프러포즈 반지 상자에서 나오면 안 되는 것은?',
    '로봇 청소기가 말을 한다면 제일 무서운 한마디는?', '단톡방 이름으로 최악인 것은?', '자기소개 첫 줄로 최악인 것은?', '알람 소리로 최악인 것은?'];
  const WORST_BOT = ['저 사실 방구 대장입니다', '제 꿈은 치킨이에요', '엄마한테 이를 거예요', '와이파이 비번 뭐예요?', '저 오늘 양말 안 신었어요',
    '일단 배고파요', '그건 제 쌍둥이가 한 거예요', '저는 붕어빵 팥파입니다', '잠깐 화장실 좀', '아 그거 제가 먹었어요'];
  const TABOO = [
    ['치킨', ['닭', '튀김', '배달'], ['다리랑 날개 중에 뭐부터 먹어?', '양념이냐 후라이드냐 그것이 문제']],
    ['라면', ['국물', '끓이', '농심'], ['봉지에 들어 있고 몇 분이면 돼', '계란 넣으면 더 맛있음']],
    ['붕어빵', ['붕어', '팥', '겨울'], ['길거리에서 파는 생선 모양 간식', '슈크림 맛도 있음']],
    ['방구', ['냄새', '뿡', '엉덩이'], ['소리 나면 민망한 거', '참으면 배 아파']],
    ['노래방', ['노래', '마이크', '점수'], ['친구들이랑 가서 소리 지르는 곳', '탬버린 있는 데']],
    ['편의점', ['24시', '삼각김밥', '알바'], ['밤에도 불 켜져 있는 가게', '1+1 행사 자주 함']],
    ['고양이', ['야옹', '냥', '집사'], ['꾹꾹이 하는 동물', '상자 엄청 좋아함']],
    ['눈사람', ['눈덩이', '겨울', '당근'], ['굴려서 만드는 거', '코에 채소 꽂음']],
    ['시험', ['공부', '점수', '문제'], ['학생들이 제일 싫어하는 날', '전날 밤새게 되는 거']],
    ['지하철', ['전철', '환승', '교통카드'], ['땅 밑으로 다니는 거', '출근 시간에 꽉 참']],
    ['유튜브', ['영상', '구독', '좋아요'], ['알림 설정까지 부탁드립니다', '광고 건너뛰기']],
    ['산타', ['크리스마스', '선물', '루돌프'], ['굴뚝으로 들어오는 할아버지', '빨간 옷 입음']],
    ['냉장고', ['차갑', '음식', '냉동'], ['문 열고 멍하니 서 있게 되는 곳', '부엌에 있는 큰 상자']],
    ['아이스크림', ['차갑', '콘', '녹'], ['여름에 많이 사 먹는 거', '바닐라 맛 초코 맛']],
    ['알람', ['시계', '아침', '소리'], ['5분만 더 외치게 만드는 거', '끄고 다시 잠']],
    ['택배', ['상자', '배송', '기사'], ['문 앞에 두고 가요', '언제 오나 계속 조회함']],
    ['다이어트', ['살빼', '운동', '굶'], ['내일부터 한다는 그거', '야식이 적']],
    ['비행기', ['하늘', '공항', '날개'], ['여권 들고 타는 거', '창가 자리 좋아']],
    ['축구', ['공차', '골키퍼', '월드컵'], ['손 쓰면 반칙', '11명이 한 팀']],
    ['졸업식', ['졸업', '꽃다발', '학교'], ['사진 엄청 찍는 날', '끝나고 짜장면']]];
  // 진짜 썰 찾기 주제: 지식 없이 누구나 쓸 수 있는 내 이야기
  const STORY_TOPICS = ['내가 겪은 제일 황당한 일', '어릴 때 했던 제일 이상한 짓', '최근에 먹은 제일 이상한 음식', '받아 본 선물 중 제일 웃긴 것',
    '나만 있는 이상한 습관', '학교에서 있었던 제일 웃긴 일', '부모님께 혼났던 이유 중 제일 웃긴 것', '꿈에서 본 제일 이상한 장면',
    '편의점이나 가게에서 생긴 일', '잘못 사서 후회한 물건', '나만의 이상한 입맛', '제일 민망했던 순간', '길 잃었던 이야기', '처음 해 본 알바나 일 이야기',
    '단톡방에 잘못 보냈던 메시지', '여행 가서 생긴 사건', '동물 때문에 생긴 일', '버스나 지하철에서 본 제일 이상한 사람', '내가 믿었던 이상한 미신',
    '처음 요리했다가 망한 이야기', '연예인이나 유명인을 본 적 있는 이야기', '선생님께 들은 제일 웃긴 말', '내 이름 때문에 생긴 일', '거짓말했다가 들킨 일'];
  const STORY_BOT = ['초등학생 때 친구 집 강아지랑 같이 개집에서 잠든 적 있어', '라면에 초코우유 넣어서 먹어 봤는데 생각보다 괜찮았어',
    '수학여행 때 버스를 혼자 잘못 타서 다른 학교랑 하루 다녔어', '엄마 생일 선물로 내 사진 붙인 달력을 줬다가 혼났어',
    '자기 전에 양말을 꼭 왼쪽부터 벗어야 잠이 와', '편의점에서 1+1 행사 하는 줄 알고 두 개 샀는데 아니었어',
    '꿈에서 내가 붕어빵 가게 사장이었는데 손님이 다 비둘기였어', '버스에서 졸다가 종점까지 가서 기사님이랑 같이 돌아왔어'];
  const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };

  // 라이어 단어: 주제별. 그림 라이어에도 써서 그릴 수 있는 것 위주
  const LIAR_WORDS = {
    '음식': ['치킨', '피자', '라면', '떡볶이', '김밥', '햄버거', '수박', '붕어빵', '아이스크림', '케이크', '바나나', '계란후라이'],
    '동물': ['고양이', '강아지', '펭귄', '기린', '코끼리', '토끼', '상어', '문어', '거북이', '닭', '돼지', '오리'],
    '장소': ['학교', '병원', '바다', '놀이공원', '편의점', '도서관', '영화관', '수영장', '공항', '캠핑장', '찜질방', '노래방'],
    '물건': ['우산', '안경', '시계', '휴대폰', '가위', '칫솔', '모자', '양말', '의자', '거울', '열쇠', '컵'],
    '탈것': ['자전거', '비행기', '배', '버스', '기차', '로켓', '자동차', '헬리콥터', '킥보드', '오토바이'],
    '직업': ['요리사', '소방관', '의사', '경찰', '선생님', '가수', '농부', '우주비행사', '마술사', '택배기사']
  };
  const PLEAD_TOPICS = ['좀비 세상에서 나를 살려야 하는 이유', '무인도 구조선에 나를 태워야 하는 이유', '외계인이 지구인 한 명만 데려간다면 나여야 하는 이유',
    '마지막 치킨 한 조각을 내가 먹어야 하는 이유', '조별 과제 조장을 내가 해야 하는 이유', '구명보트 마지막 자리에 내가 타야 하는 이유',
    '지구 대표로 우주에 가야 하는 사람이 나인 이유', '이 방의 왕이 나여야 하는 이유', '방구 뀐 범인이 내가 아닌 이유',
    // 룡 요청(12-24): 주제 더
    '타이타닉 마지막 문짝에 내가 올라가야 하는 이유', '로또 1등 당첨금을 나한테 줘야 하는 이유', '엘리베이터 정원 초과! 내가 내리면 안 되는 이유',
    '마지막 남은 붕어빵 슈크림 맛을 내가 먹어야 하는 이유', '외계인 침공 때 지구 협상 대표가 나여야 하는 이유', '타임머신 한 자리에 내가 타야 하는 이유',
    '무인도에서 투표로 리더를 뽑는다면 나여야 하는 이유', '헬스장 마지막 러닝머신을 내가 써야 하는 이유', '오늘 밤 치킨값을 내가 안 내도 되는 이유',
    '아이돌 오디션 마지막 합격자가 나여야 하는 이유', '좀비 바이러스 백신을 나 먼저 맞아야 하는 이유', '사장님이 한 명만 승진시킨다면 나여야 하는 이유'];
  const PLEAD_BOT = ['저는 치킨을 잘 나눠 먹습니다', '저 없으면 이 방 재미없어요', '저는 방구를 참을 줄 압니다', '제가 살아야 다 같이 삽니다',
    '저는 좀비보다 빨리 뛸 수 있어요', '저 요리 잘해요. 라면만', '저를 뽑으면 붕어빵 쏩니다'];
  const DEBATE_TOPICS = ['라면은 부숴 먹는 게 정답이다', '양말은 신고 자는 게 좋다', '고양이가 인간보다 우월하다', '탕수육은 부먹이 정답이다',
    '민트초코는 치약 맛이다', '여름보다 겨울이 낫다', '아침밥은 꼭 먹어야 한다', '카톡은 바로바로 답해야 한다', '붕어빵은 꼬리부터 먹어야 한다',
    '피자에 파인애플은 맛있다', '애인이 내 친구 깻잎을 떼어 줘도 된다', '치킨은 뼈 있는 게 진리다',
    // 룡 요청(12-24): 논쟁 주제 더
    '애인이 내 친구 패딩 지퍼를 올려 줘도 된다', '연락 안 되는 애인, 잠들었다는 핑계는 믿어 준다', '깻잎 논쟁보다 새우 껍질 까 주기가 더 심각하다',
    '짜장면이 짬뽕보다 낫다', '찍먹 말고 부먹도 존중받아야 한다', '여행 가면 계획 세우는 J가 낫다', '단톡방 공지는 꼭 읽고 답해야 한다',
    '친구 생일 선물은 3만 원이 적당하다', '고백은 직접 만나서 해야 한다', '첫 데이트 비용은 반반이 맞다', '휴대폰 알림은 무음이 예의다',
    '냉면은 가위로 잘라 먹어야 한다', '슈붕이 팥붕보다 맛있다', '집에서 쉬는 게 밖에서 노는 것보다 낫다', '영화관에서 팝콘은 영화 시작 전에 다 먹어야 한다',
    '전 애인과 친구로 지낼 수 있다', '100억 받고 평생 라면만 먹기 가능하다', '좀비 세상에서는 대형 마트가 제일 안전하다', '샤워는 아침에 해야 한다',
    '에어컨은 26도가 정답이다', '밥은 국에 말아 먹는 게 맛있다', '우리 반에 외계인이 한 명 있다면 바로 신고한다'];
  const DEBATE_BOT = { A: ['이건 진짜 상식이에요', '반대하는 사람은 안 해 봐서 그래요', '역사적으로도 그래 왔어요', '제 할머니도 그러셨어요'],
    B: ['그건 말도 안 돼요', '찬성 쪽 근거가 너무 약해요', '다들 속지 마세요', '저는 절대 동의 못 해요'] };
  const WHO_LIST = ['산타', '유튜버', '외계인', '경찰', '요리사', '대통령', '고양이', '아이돌', '해적', '좀비', '선생님', '배달 기사', '마법사',
    '로봇', '공룡', '의사', '편의점 알바', '축구 선수', '닌자', '펭귄', '농부', '소방관', '왕', '스파이', '헬스 트레이너', '택시 기사', '화가',
    '판사', '프로게이머', '해녀'];
  const WHO_BOT_Q = ['나 사람이야?', '나 먹을 수 있는 거야?', '나 유명해?', '나 하늘 날 수 있어?', '나 직업이야?', '나 무서워?', '나 옷 입고 있어?'];
  const WHO_BOT_A = ['응', '아니', '애매한데', 'ㅋㅋㅋ 비슷해', '완전 아님'];
  const BID_ITEMS = ['황금 붕어빵', '방구 냄새가 담긴 병', '사장님 사인 받은 냅킨', '반쯤 먹은 치킨 다리', '고장 난 타임머신', '투명 우산',
    '우주 먼지 한 숟갈', '전설의 슬리퍼', '말하는 감자', '유니콘 털 한 가닥', '어제 날짜 신문', '공룡 알처럼 생긴 돌', '유효기간 지난 무한리필 쿠폰',
    '왕의 양말 한 짝', '행운의 지우개'];
  const BID_VALUES = [0, 10, 30, 50, 80, 100, 120, 150, 200, 300];

  // 방장이 모드마다 고르는 시간(초). 투표·공개 시간은 그대로예요
  // 라운드 수를 고를 수 있는 모드. unit: 라운드 / 바퀴(모두 한 번씩) / 판(게임 전체를 이어서 다시)
  // 0 = 기본(사람 수에 맞춰 자동)
  const ROUND_OPTS = {
    tele: { opts: [3, 5, 7], unit: '라운드', def: '5' }, bid: { opts: [3, 5, 7], unit: '라운드', def: '5' }, worst: { opts: [3, 5, 7], unit: '라운드', def: '3' },
    court: { opts: [1, 2, 3, 5], unit: '라운드', def: '최대 3' }, fake: { opts: [1, 2, 3, 5], unit: '라운드', def: '최대 3' },
    liar: { opts: [1, 2, 3, 5], unit: '라운드', def: '1~2' }, draw: { opts: [1, 2, 3, 5], unit: '라운드', def: '1~2' }, debate: { opts: [1, 2, 3, 5], unit: '라운드', def: '최대 3' },
    taboo: { opts: [1, 2], unit: '바퀴', def: '1' }, novel: { opts: [2, 3, 4], unit: '바퀴', def: '2~3' },
    ban: { opts: [1, 2, 3], unit: '판', def: '1' }, chain: { opts: [1, 2, 3], unit: '판', def: '1' }, doodle: { opts: [1, 2, 3], unit: '라운드', def: '2' }, blind: { opts: [1, 2, 3], unit: '라운드', def: '1' }, mission: { opts: [1, 2, 3], unit: '판', def: '1' }, who: { opts: [1, 2, 3], unit: '판', def: '1' }, plead: { opts: [1, 2, 3], unit: '판', def: '1' }
  };
  function roundsFor(room, mode, def) { const o = ROUND_OPTS[mode], v = room.rounds && room.rounds[mode]; return o && o.opts.includes(v) ? v : def; }
  const TIME_OPTS = {
    ban: { label: '게임 시간', opts: [60, 120, 180, 240, 300], def: 180 },
    tele: { label: '답 쓰는 시간', opts: [15, 20, 30, 45, 60], def: 30 },
    court: { label: '변론 시간', opts: [60, 80, 100, 120, 150], def: 100 },
    mission: { label: '게임 시간', opts: [60, 120, 180, 240, 300], def: 180 },
    novel: { label: '한 차례 시간', opts: [30, 40, 60, 90, 120, 180], def: 60 },
    worst: { label: '답 쓰는 시간', opts: [30, 45, 60, 90, 120], def: 60 },
    taboo: { label: '설명 시간', opts: [30, 45, 60, 90, 120], def: 60 },
    fake: { label: '쓰는 시간', opts: [45, 60, 90, 120], def: 90 },
    draw: { label: '한 사람 그리는 시간', opts: [20, 30, 45, 60, 90], def: 30 },
    liar: { label: '한 사람 말하는 시간', opts: [15, 20, 30, 45], def: 20 },
    plead: { label: '한 사람 변론 시간', opts: [20, 30, 45, 60], def: 30 },
    debate: { label: '한 사람 발언 시간', opts: [30, 45, 60, 90], def: 60 },
    who: { label: '게임 시간', opts: [60, 120, 180, 240, 300], def: 180 },
    bid: { label: '입찰 시간', opts: [10, 15, 20, 30], def: 20 },
    chain: { label: '한 사람 시간', opts: [5, 7, 10, 15, 20], def: 10 },
    mafia: { label: '낮 토론 시간', opts: [60, 90, 120, 180, 240], def: 120 },
    doodle: { label: '그리는 시간', opts: [45, 60, 90, 120], def: 90 },
    blind: { label: '그리는 시간', opts: [20, 30, 45, 60], def: 30 },
    relay: { label: '그리는 시간', opts: [30, 45, 60, 90], def: 60 }
  };
  const secsOk = v => Number.isInteger(v) && v >= 5 && v <= 600;
  function secsFor(room, mode) {
    const o = TIME_OPTS[mode || room.mode]; if (!o) return 60;
    let v = room.secs && room.secs[mode || room.mode];
    if ((mode || room.mode) === 'novel' && v == null) v = room.turnSecs;   // 예전 설정
    return secsOk(v) ? v : o.def;   // 룡 요청(12-24): 버튼에 없는 시간도 직접 입력 가능 (10~600초)
  }
  const T = (room, base) => TIME_OPTS[room.mode] ? secsFor(room) : base;
  const turnSecs = room => secsFor(room, 'novel');
  const fmtS = n => (n >= 60 ? Math.floor(n / 60) + '분' + (n % 60 ? ' ' : '') : '') + (n % 60 ? (n % 60) + '초' : '');

  const MODES = [
    { id: 'ban', name: '금칙어 사냥', desc: '남의 금칙어는 보이고 내 건 안 보여요. 말하면 벌금, 말하게 만든 사람이 포인트', min: 3, secs: 180 },
    { id: 'tele', name: '텔레파시', desc: '같은 질문에 몰래 답을 내요. 남들과 같은 답일수록 점수', min: 3, secs: 0 },
    { id: 'court', name: '친구 재판소', desc: '피고인, 검사, 변호사, 판사가 랜덤. 황당한 죄목으로 변론하고 판결해요', min: 3, secs: 0 },
    { id: 'mission', name: '비밀 미션 채팅', desc: "각자 몰래 받은 미션을 수다 속에서 달성해요. 판정은 자동", min: 3, secs: 180 },
    { id: 'novel', name: '소설 이어쓰기', desc: '바로 앞 문장 하나만 보고 다음 문장을 써요. 끝나면 완성된 막장 소설 공개', min: 3, secs: 0 },
    { id: 'worst', name: '최악의 답변', desc: '질문에 일부러 제일 황당한 답을 써요. 최악의 답에 뽑히면 +50', min: 3, secs: 0 },
    { id: 'taboo', name: '설명 금지', desc: '제시어를 금지어 없이 설명해요. 맞힌 사람과 설명한 사람 +30', min: 3, secs: 0 },
    { id: 'fake', name: '진짜 썰 찾기', desc: '주제에 맞는 내 이야기를 써요. 한 명만 진짜, 나머지는 지어낸 가짜! 진짜 썰을 찾아요', min: 3, secs: 0 },
    { id: 'liar', name: '라이어', desc: '라이어만 단어를 몰라요. 주제만 보고 아는 척, 나머지는 라이어를 찾아요', min: 3, secs: 0 },
    { id: 'draw', name: '그림 라이어', desc: '라이어만 단어를 모른 채 한 붓씩 같이 그려요. 그림으로 라이어를 찾아요', min: 3, secs: 0 },
    { id: 'plead', name: '최후의 변론', desc: '황당한 상황에서 한 명씩 나를 살려야 하는 이유를 말하고 생존자를 뽑아요', min: 3, secs: 0 },
    { id: 'debate', name: '입 털기 대회', desc: '두 명이 찬성과 반대로 설득하고, 나머지가 이긴 쪽을 뽑아요', min: 3, secs: 0 },
    { id: 'who', name: '나는 누구일까', desc: '남의 정체는 보이고 내 것만 안 보여요. 질문으로 내 정체를 맞혀요', min: 3, secs: 0 },
    { id: 'chain', name: '끝말잇기 서바이벌', desc: '차례대로 끝말을 이어요. 시간 안에 못 이으면 탈락, 마지막까지 살아남으면 승리', min: 2, secs: 0 },
    { id: 'mafia', name: '마피아', desc: '밤에는 마피아가 몰래 움직이고, 낮에는 토론과 투표로 마피아를 찾아요. 사회자는 게임이 맡아요', min: 5, secs: 0 },
    { id: 'doodle', name: '낙서 완성 대회', desc: '모두에게 같은 낙서가 주어져요. 이어 그려서 뭔가로 완성하고, 제일 웃긴 그림에 투표해요', min: 3, secs: 0 },
    { id: 'relay', name: '그림 전달 게임', desc: '제시어를 그리면 다음 사람은 그림만 보고 글로, 그다음은 글만 보고 그림으로! 끝에 어떻게 변했는지 공개해요', min: 3, secs: 0 },
    { id: 'blind', name: '안 보고 그리기', desc: '내 그림이 안 보이는 채로 제시어를 그려요. 망한 그림을 보고 뭘 그린 건지 맞혀요', min: 3, secs: 0 },
    { id: 'bid', name: '비밀 입찰', desc: '가치를 모르는 황당한 물건에 몰래 값을 써요. 끝에 코인과 물건 가치로 승부', min: 3, secs: 0 },
    // 룡 요청(12-24): 게임 없이 이야기만 나누는 방
    { id: 'chat', name: '수다방', desc: '게임 없이 친구들이랑 편하게 수다만 떨어요. 뿡과 반응 버튼은 그대로 써요', min: 1, secs: 0, noGame: true }
  ];

  const EVENTS_ON = false;
  const EVENTS = {
    // 지연 전송은 룡 요청으로 뺐어요 (메시지는 늘 바로 가요)
  };

  const BOT_TALK = {
    liar: ['이거 다들 좋아하지 않아?', '나는 자주는 아닌데 가끔', '누가 좀 이상한데', '그거 겨울에 더 생각나', '나 이거 어제도 봤음', '설명 너무 애매한 사람 있다'],
    who: ['나 사람이야?', '응', '아니', '나 유명해?', 'ㅋㅋㅋ 애매해', '힌트 좀'],
    court: ['피고인은 유죄입니다!', '이의 있습니다!', '증거 있어?', '억울합니다 판사님', '그건 오해야', '변호인 측 할 말 있나요',
      '나 그날 거기 없었는데', '판사님 얘 원래 이래요'],
  };

  /* ================= 공통 ================= */
  function newGame(room, mode, now) {
    const conf = MODES.find(m => m.id === mode);
    return { mode, startedAt: now, round: 1, rounds: 1, phase: 'talk', ends: conf.secs ? now + T(room, conf.secs) * S : 0,
      pts: {}, sec: {}, votes: {}, vote: null, event: null, nextEvent: now + (25 + rnd(15)) * S, log: [], d: {} };
  }

  /* ================= 팀전 (레드 vs 블루) ================= */
  const TEAM_NAME = { R: '레드', B: '블루' };
  // 팀 나누기: reshuffle이면 새로 섞고, 아니면 팀 없는 사람만 적은 팀에 넣고 차이가 2명 넘으면 맞춰요
  function balanceTeams(room, reshuffle) {
    const ps = players(room);
    if (reshuffle) { shuffle(ps).forEach((p, i) => { p.team = i % 2 ? 'B' : 'R'; }); return; }
    const n = t => ps.filter(p => p.team === t).length;
    ps.filter(p => p.team !== 'R' && p.team !== 'B').forEach(p => { p.team = n('R') <= n('B') ? 'R' : 'B'; });
    while (Math.abs(n('R') - n('B')) > 1) { const big = n('R') > n('B') ? 'R' : 'B'; const mv = ps.filter(p => p.team === big).pop(); mv.team = big === 'R' ? 'B' : 'R'; }
  }
  const teamOf = (g, id) => g && g.teams ? g.teams[id] : '';
  const sameTeam = (g, a, b) => !!(g && g.teams && g.teams[a] && g.teams[a] === g.teams[b]);

  function start(room, now) {
    now = now || Date.now();
    if (room.mode === 'chat') { room.status = 'wait'; room.game = null; return; }   // 수다방은 게임을 시작하지 않아요
    const ps = players(room);
    const g = room.game = newGame(room, room.mode, now);
    if (room.teams && ps.length >= 4) { balanceTeams(room, false); g.teams = {}; ps.forEach(p => { g.teams[p.id] = p.team; }); }
    ps.forEach(p => { g.pts[p.id] = 0; });
    const of = ROUND_OPTS[room.mode] && ROUND_OPTS[room.mode].unit === '판' ? roundsFor(room, room.mode, 1) : 1;
    if (of > 1) g.set = { no: Math.min(room.setNo || 1, of), of };
    room.setNo = 0;
    sys(room, '게임 시작! ' + MODES.find(m => m.id === room.mode).name + (g.set ? ` (${g.set.no}/${g.set.of}판)` : ''), 'start');
    SETUP[room.mode](room, g, ps, now);
  }

  function openVote(room, g, title, opts, voters, secs, now) {
    g.phase = 'vote'; g.ends = now + secs * S; g.votes = {};
    g.vote = { title, opts, voters };
    sys(room, '투표 시작: ' + title + (room.voteAnon !== false ? ' (익명)' : ' (공개)'), 'vote');
  }
  function tally(g) {
    const c = {};
    Object.values(g.votes).forEach(v => { c[v] = (c[v] || 0) + 1; });
    let best = null, n = -1, tie = false;
    Object.entries(c).forEach(([k, v]) => { if (v > n) { best = k; n = v; tie = false; } else if (v === n) tie = true; });
    return { count: c, best, tie };
  }
  // 투표 순위: 표 많은 순서대로 1등, 2등... (같은 표면 같은 등수)
  function voteRank(g) {
    if (!g.vote || !g.votes) return '';
    const c = tally(g).count, opts = g.vote.opts.filter(o => c[o.id]).sort((a, b) => c[b.id] - c[a.id]);
    if (!opts.length) return '';
    let rank = 0, last = -1;
    return ' / 투표 순위: ' + opts.map((o, i) => { if (c[o.id] !== last) { rank = i + 1; last = c[o.id]; } return `${rank}등 ${o.label.replace(/^\d+\.\s*/, '')} ${c[o.id]}표`; }).join(', ');
  }
  function voteLine(room, g) {
    const rk = voteRank(g);
    if (room.voteAnon !== false) return rk;
    return rk + ' / ' + Object.entries(g.votes).map(([v, o]) => nick(room, v) + '→' + ((g.vote.opts.find(x => x.id === o) || {}).label || o)).join(', ');
  }

  function finish(room, g, now) {
    // 변론·토론: 말한 문장에 받은 반응 1등을 알려요
    if (g.d && g.d.mr && g.phase !== 'done') {
      const tops = MSG_REACTS.map(k => {
        let best = null, bn = 0; Object.entries(g.d.mr).forEach(([id, o]) => { const n = (o.k[k] || []).length; if (n > bn) { bn = n; best = o; } });
        return best ? `${k} ${bn}개: "${best.text}" (${best.nick})` : '';
      }).filter(Boolean);
      if (tops.length) sys(room, '반응 1등 · ' + tops.join(' / '), 'reveal');
    }
    g.phase = 'done'; g.ends = 0; g.event = null;
    if (g.set && g.set.no < g.set.of) { g.nextAt = (now || Date.now()) + 12 * S; }
    room.total = room.total || {};
    Object.entries(g.pts).forEach(([id, n]) => { room.total[id] = (room.total[id] || 0) + n; });
    const rows = Object.keys(g.pts).filter(id => room.players[id])
      .map(id => ({ id, nick: nick(room, id), pts: g.pts[id], total: room.total[id] || 0 }))
      .sort((a, b) => b.pts - a.pts);
    const titles = [];
    if (rows.length) titles.push({ id: rows[0].id, t: '오늘의 MVP' });
    if (rows.length > 2) titles.push({ id: rows[rows.length - 1].id, t: '오늘의 뿡' });
    g.result = { rows, titles };
    if (g.teams) {
      const ts = { R: 0, B: 0 }; Object.entries(g.pts).forEach(([id, n]) => { if (g.teams[id]) ts[g.teams[id]] += n; });
      g.result.teams = ts;
      sys(room, `팀 점수: 레드 ${ts.R} vs 블루 ${ts.B} → ${ts.R === ts.B ? '무승부!' : (ts.R > ts.B ? '레드' : '블루') + ' 팀 승리!'}`, 'verdict');
    }
    try { g.record = makeRecord(room, g, rows, titles, now); } catch (e) { g.record = null; }
    sys(room, '게임 끝! MVP는 ' + (rows[0] ? rows[0].nick : '없음') + ' 님', 'end');
    if (g.nextAt) sys(room, `${g.set.no}/${g.set.of}판 끝! 12초 뒤 ${g.set.no + 1}판을 시작해요. 점수는 이어서 합쳐요`, 'start');
  }

  /* ================= 게임 기록 (결과 화면, 복사, 이미지, 보관함) ================= */
  // record = { title, mode, date, sections: [{ h, rows: [{ t, s, hl }] }] }
  function makeRecord(room, g, rows, titles, now) {
    const N = id => nick(room, id), modeName = (MODES.find(m => m.id === g.mode) || {}).name || '';
    const secs = [];
    const d = g.d || {};
    let title = '뿡망진창 · ' + modeName;
    if (g.mode === 'ban') {
      secs.push({ h: '각자의 금칙어', rows: Object.keys(g.sec).filter(id => room.players[id]).map(id => {
        const all = (d.words && d.words[id]) || [g.sec[id].word];
        const by = d.pickFor && d.by ? (d.by[id] ? ' · ' + N(d.by[id]) + ' 님이 정함' : ' · 랜덤') : '';
        return { t: N(id), s: all.join(' → ') + by };
      }) });
      secs.push({ h: '걸린 순간', rows: (d.hist || []).length ? d.hist.map(h => ({ t: `${h.who}: "${h.text}"`, s: `금칙어 '${h.word}'` + (h.lure ? ` · ${h.lure} 님이 말하게 만듦 +30` : ''), hl: true }))
        : [{ t: '아무도 안 걸렸어요', s: '' }] });
    } else if (g.mode === 'tele') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `질문 ${i + 1}. ${h.q}`, rows: h.list.length ? h.list.map(x => ({ t: x.label, s: x.nicks.join(', ') + (x.nicks.length > 1 ? ` · 통했다! +${(x.nicks.length - 1) * 10}씩` : ''), hl: x.nicks.length > 1 })) : [{ t: '아무도 답을 안 냈어요', s: '' }] }));
    } else if (g.mode === 'court') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `재판 ${i + 1}. 피고인 ${h.def}`, rows: [
        { t: '죄목: ' + h.charge, s: '' }, { t: '역할', s: h.roles }, { t: h.guilty ? '판결: 유죄' : '판결: 무죄', s: h.guilty ? '형벌: ' + h.sentence : '풀려났어요', hl: true }] }));
    } else if (g.mode === 'mission') {
      secs.push({ h: '각자의 비밀 미션', rows: Object.entries(g.sec).filter(([id]) => room.players[id]).map(([id, x]) => ({ t: N(id) + ': ' + missionText(x.mission), s: x.done ? '성공 +100' : `실패 (${x.n || 0}회)`, hl: x.done })) });
    } else if (g.mode === 'novel') {
      title = '뿡망진창 소설.';   // 룡 요청(12-24): 첫 문장을 제목에 붙이지 않아요
      if (d.kind && d.kind !== 'free') secs.push({ h: '소설 방식', rows: [{ t: NOVEL_KINDS[d.kind] + (d.key ? ` · 키워드 "${d.key}"` : ''), s: d.kind === 'word' ? '차례마다 받은 단어를 넣어 썼어요' : d.kind === 'friend' ? '차례마다 받은 친구 닉네임을 넣어 썼어요' : '' }] });
      secs.push({ h: '완성된 소설', chat: true, rows: (d.lines || []).map((l, i) => ({ t: l.text, b: l.need || '', s: (l.by ? l.nick : '첫 문장') + (l.need && l.by ? ` · 넣을 말 '${l.need}'` : '') + (i === d.best ? ' · 베스트 문장' : ''), hl: i === d.best, dim: l.skipped })) });
    } else if (g.mode === 'worst') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `질문 ${i + 1}. ${h.q}`, rows: h.items.length ? h.items.map((x, j) => ({ t: (x.votes != null ? (j + 1) + '등 · ' : '') + x.text, s: x.nick + (x.votes != null ? ' · ' + x.votes + '표' : '') + (x.win ? ' · 최악의 답변 +50' : ''), hl: x.win })) : [{ t: '아무도 답을 안 냈어요', s: '' }] }));
    } else if (g.mode === 'taboo') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `${i + 1}. ${h.desc} 님 설명`, rows: [
        { t: '제시어: ' + h.word, s: '금지어: ' + h.ban.join(', ') }, { t: h.result, s: h.sub || '', hl: !!h.win }] }));
    } else if (g.mode === 'liar' || g.mode === 'draw') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `${i + 1}판. 주제 '${h.cat}' · 단어 '${h.word}'`, rows: [
        { t: '라이어: ' + h.liar, s: h.caught ? '잡혔어요' : '안 잡혔어요 +80', hl: true },
        { t: '투표', s: h.votes || '투표 없음' },
        ...(h.caught ? [{ t: '라이어의 정답 시도: ' + (h.guess || '(안 씀)'), s: h.guessOk ? '맞힘 +50' : '틀림' }] : [])] }));
    } else if (g.mode === 'plead' || g.mode === 'debate') {
      (d.hist || []).forEach((h, i) => secs.push({ h: g.mode === 'plead' ? `주제: ${h.topic}` : `${i + 1}. ${h.topic}`, rows: h.items.map(x => ({ t: x.who + (x.side ? ' (' + x.side + ')' : '') + ': ' + (x.lines.join(' / ') || '(말 없음)'), s: (x.votes ? x.votes + '표' : '0표') + (x.win ? ' · 승리 +50' : ''), hl: x.win })) }));
    } else if (g.mode === 'who') {
      secs.push({ h: '각자의 정체', rows: Object.entries(g.sec).filter(([id]) => room.players[id]).map(([id, x]) => ({ t: N(id) + ': ' + x.who, s: x.done ? (x.last ? '마지막 찍기로 맞힘' : `맞힘 (${x.rank}등)`) + (x.wrong ? ` · 틀린 시도 ${x.wrong}번` : '') : '못 맞힘' + (x.wrong ? ` · 틀린 시도 ${x.wrong}번` : ''), hl: x.done })) });
    } else if (g.mode === 'doodle') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `${i + 1}라운드 낙서 완성`, rows: h.items.slice().sort((a, b) => b.votes - a.votes).map(x => ({ t: `${x.nick}${x.title ? ': ' + x.title : ''}`, s: x.votes + '표' + (x.win ? ' · 1등 +50' : ''), hl: x.win })) }));
    } else if (g.mode === 'blind') {
      secs.push({ h: '안 보고 그린 그림', rows: (d.hist || []).map(x => ({ t: `${x.nick}: ${x.word}`, s: x.by ? x.by + ' 님이 맞힘' : '아무도 못 맞힘', hl: !!x.by })) });
    } else if (g.mode === 'relay') {
      (d.chains || []).forEach((c, i) => secs.push({ h: `${i + 1}. 처음 제시어 '${c.start}'`, rows: c.items.map(x => ({ t: x.kind === 'text' ? `${x.nick}: "${x.text}"` : `${x.nick}: (그림)`, s: '' })) }));
    } else if (g.mode === 'mafia') {
      secs.push({ h: (d.winner || '') + ' 승리 · 역할', rows: Object.keys(g.sec).filter(id => room.players[id]).map(id => ({ t: `${N(id)}: ${g.sec[id].role}`, s: g.sec[id].alive ? '살아남음' : '죽음', hl: g.sec[id].role === '마피아' })) });
      if ((d.log || []).length) secs.push({ h: '있었던 일', rows: d.log.map(t => ({ t, s: '' })) });
    } else if (g.mode === 'chain') {
      const words = (d.chain || []).map(c => c.word);
      secs.push({ h: `이어진 말 ${words.length}개`, rows: [{ t: words.join(' → ') || '(없음)', s: '' }] });
      const rank = (d.alive || []).concat((d.out || []).slice().reverse());
      secs.push({ h: '생존 순위', rows: rank.filter(id => room.players[id]).map((id, i) => ({ t: `${i + 1}등 · ${N(id)}`, s: i === 0 ? '최후의 생존자' : '탈락', hl: i === 0 })) });
    } else if (g.mode === 'bid') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `${i + 1}. ${h.item} (진짜 가치 ${h.value}코인)`, rows: h.bids.length ? h.bids.map(b => ({ t: `${b.nick} ${b.bid}코인`, s: b.win ? `낙찰 · ${h.value - b.bid >= 0 ? '+' : ''}${h.value - b.bid}` : '', hl: b.win })) : [{ t: '아무도 입찰 안 함', s: '유찰' }] }));
      secs.push({ h: '최종 자산', rows: Object.keys(d.coins || {}).filter(id => room.players[id]).map(id => ({ t: N(id), s: `코인 ${d.coins[id]} + 물건 ${d.goods[id] || 0} = ${d.coins[id] + (d.goods[id] || 0)}` })) });
    } else if (g.mode === 'fake') {
      (d.hist || []).forEach((h, i) => secs.push({ h: `${i + 1}. 주제: ${h.topic}`, rows: h.items.length ? h.items.map(x => ({ t: x.text, s: (x.real ? '진짜 썰 · ' : '가짜 · ') + x.nick + ` · ${x.votes || 0}표`, hl: x.real })) : [{ t: '진짜 이야기가 안 나와서 넘어갔어요', s: '' }] }));
    }
    if (g.log && g.log.length) secs.push({ h: '흑역사', rows: g.log.slice(-10).map(l => ({ t: `${l.who}: "${l.text}"`, s: l.why })) });
    if (g.teams && g.result && g.result.teams) {
      const ts = g.result.teams, win = ts.R === ts.B ? '' : ts.R > ts.B ? 'R' : 'B';
      secs.push({ h: '팀 점수', rows: ['R', 'B'].map(t => ({ t: `${TEAM_NAME[t]} ${ts[t] > 0 ? '+' : ''}${ts[t]}`, s: Object.keys(g.teams).filter(id => g.teams[id] === t && room.players[id]).map(N).join(', ') + (win === t ? ' · 승리' : ''), hl: win === t })) });
    }
    const tt = id => titles.filter(t => t.id === id).map(t => t.t).join(', ');
    secs.push({ h: '점수', rows: rows.map((x, i) => ({ t: `${i + 1}위 ${x.nick} ${x.pts > 0 ? '+' : ''}${x.pts}`, s: (tt(x.id) ? tt(x.id) + ' · ' : '') + '누적 ' + x.total, hl: i === 0 })) });
    return { title, mode: g.mode, date: now || Date.now(), sections: secs };
  }

  /* ================= 금칙어 사냥: 정하기와 시작 ================= */
  const BAN_PICK_SECS = 45;
  const banOk = w => { const t = String(w || '').trim().slice(0, 10); return norm(t) ? t : ''; };
  function banGo(room, g, now) {
    const ids = Object.keys(g.sec);
    ids.forEach(id => {
      if (g.sec[id].word) return;
      const used = ids.map(x => g.sec[x].word);
      g.sec[id].word = pick(BAN_WORDS.filter(w => !used.includes(w)));
      if (g.d.pickFor) g.d.by[id] = '';   // 시간 안에 못 써서 랜덤
    });
    g.d.words = {}; ids.forEach(id => { g.d.words[id] = [g.sec[id].word]; });
    g.phase = 'talk'; g.ends = now + T(room, 180) * S; g.nextEvent = now + (25 + rnd(15)) * S;
    sys(room, '남의 금칙어는 오른쪽 카드에 보여요. 내 건 나만 몰라요. 대화로 말하게 만들어 보세요!');
  }
  function banPicked(room, g) { return Object.keys(g.sec).filter(id => room.players[id] && g.sec[id].word).length; }

  /* ================= 모드별 시작 ================= */
  const SETUP = {
    ban(room, g, ps, now) {
      g.d.hist = []; g.d.by = {};
      if (room.banPick) {
        // 우리가 정하기: 섞은 순서에서 각자 다음 사람의 금칙어를 써 줘요. 자기 건 못 봐요
        const order = shuffle(ps.map(p => p.id));
        g.d.pickFor = {};
        order.forEach((id, i) => { g.d.pickFor[id] = order[(i + 1) % order.length]; g.sec[id] = { word: '', reroll: 1, fake: 1, caught: 0 }; });
        g.phase = 'pick'; g.ends = now + BAN_PICK_SECS * S; g.nextEvent = now + 3600 * S;
        sys(room, `금칙어 정하기! 내 카드에 적힌 사람의 금칙어를 ${BAN_PICK_SECS}초 안에 써 주세요. 내 금칙어는 다른 사람이 정해요`, 'case');
        return;
      }
      const words = shuffle(BAN_WORDS);
      ps.forEach((p, i) => { g.sec[p.id] = { word: words[i], reroll: 1, fake: 1, caught: 0 }; });
      banGo(room, g, now || Date.now());
    },
    tele(room, g, ps, now) {
      g.rounds = roundsFor(room, 'tele', 5); g.d.qs = shuffle(TELE_Q).slice(0, g.rounds);
      teleAsk(room, g, now);
    },
    court(room, g, ps, now) {
      g.rounds = roundsFor(room, 'court', Math.min(3, ps.length));
      g.d.order = shuffle(ps.map(p => p.id));
      courtOpen(room, g, now);
    },
    mission(room, g, ps) {
      const ms = shuffle(MISSIONS);
      ps.forEach((p, i) => { g.sec[p.id] = { mission: ms[i % ms.length].id, n: 0, done: false }; });
      sys(room, '각자 비밀 미션을 받았어요. 들키지 않게 수다로 달성하세요! 성공하면 +100');
    },
  };

  /* 소설 이어쓰기 */
  SETUP.novel = (room, g, ps, now) => {
    const order = shuffle(ps.map(p => p.id)), laps = roundsFor(room, 'novel', order.length <= 4 ? 3 : 2);
    const kind = NOVEL_KINDS[room.novelKind] ? room.novelKind : 'free';
    const star = kind === 'friend' ? nick(room, pick(order)) : '';
    const opener = kind === 'friend' ? pick(NOVEL_FRIEND_START)(star) : pick(NOVEL_START);
    g.rounds = order.length * laps;
    g.d = { order, turn: 0, opener, kind, lines: [{ by: '', nick: '첫 문장', text: opener, need: star }], shown: 0, used: [] };
    if (kind === 'key') g.d.key = String(room.novelKey || '').trim().slice(0, 15) || pick(NOVEL_KEYS);
    sys(room, '소설 방식: ' + NOVEL_KINDS[kind] + (g.d.key ? ` · 키워드 "${g.d.key}"` : ''), 'case');
    sys(room, '첫 문장: ' + opener, 'case');
    const rule = kind === 'word' ? ' 차례마다 받은 단어를 꼭 넣어야 해요.' : kind === 'friend' ? ' 차례마다 받은 친구 닉네임을 꼭 넣어야 해요.' : kind === 'key' ? ' 키워드에 맞춰 써요.' : '';
    sys(room, `차례대로 한 문장씩 이어 써요. 쓰는 사람은 바로 앞 문장 하나만 봐요.${rule} 한 차례 ${fmtS(turnSecs(room))}, 모두 ${g.rounds}문장`);
    novelTurn(room, g, now);
  };
  // 이번 차례에 꼭 넣을 말 (정해진 단어 / 친구 닉네임)
  function novelNeed(room, g) {
    if (g.d.kind === 'word') {
      const left = NOVEL_WORDS.filter(w => !g.d.used.includes(w));
      const w = pick(left.length ? left : NOVEL_WORDS); g.d.used.push(w); return w;
    }
    if (g.d.kind === 'friend') {
      const me = novelWriter(g), last = g.d.need;
      let ids = players(room).map(p => p.id).filter(id => id !== me);
      if (ids.length > 1) ids = ids.filter(id => nick(room, id) !== last);
      return nick(room, pick(ids.length ? ids : players(room).map(p => p.id)));
    }
    return '';
  }
  const NOVEL_REACTS = ['웃김', '반전', '노잼'];
  const MSG_REACTS = ['웃김', '반전', '노잼'];          // 변론·토론: 말하는 사람 말에
  const DRAW_REACTS = ['웃김', '잘 그림', '수상함'];   // 그림 라이어: 지금 그리는 그림에
  const novelHas = (text, need) => !need || norm(text).includes(norm(need));
  const novelWriter = g => g.d.order[g.d.turn % g.d.order.length];
  function novelTurn(room, g, now) {
    while (g.d.turn < g.rounds && !room.players[novelWriter(g)]) g.d.turn++;   // 나간 사람 차례는 건너뛰기
    if (g.d.turn >= g.rounds) { g.phase = 'story'; g.ends = now + 2 * S; g.d.shown = 0; sys(room, '소설 완성! 한 문장씩 공개할게요', 'start'); return; }
    g.round = g.d.turn + 1; g.phase = 'write'; g.ends = now + turnSecs(room) * S;
    g.d.need = novelNeed(room, g); g.d.typing = 0; g.d.guess = {};
    sys(room, `${g.round}/${g.rounds} · ${nick(room, novelWriter(g))} 님이 쓰는 중...` + (g.d.need ? ` (꼭 넣을 말: ${g.d.need})` : ''), 'q');
  }
  function novelAdd(room, g, pid, text, now, skipped) {
    g.d.lines.push({ by: pid, nick: nick(room, pid), text, skipped: !!skipped, need: skipped ? '' : (g.d.need || '') });
    // 단어 찍기: 기다리는 사람이 찍은 단어가 이번 문장에 들어 있으면 +10 (문장은 아직 비밀이라 단어만 알려요)
    if (!skipped && g.d.guess) {
      const hit = Object.entries(g.d.guess).filter(([id, w]) => id !== pid && w && norm(text).includes(norm(w)));
      hit.forEach(([id]) => addPts(g, id, 10));
      if (hit.length) sys(room, '단어 찍기 성공! ' + hit.map(([id, w]) => `${nick(room, id)} 님 '${w}'`).join(', ') + ' (+10)', 'verdict');
    }
    g.d.turn++;
    novelTurn(room, g, now);
  }
  function novelVote(room, g, now) {
    const opts = g.d.lines.map((l, i) => ({ id: 'L' + i, by: l.by, skip: l.skipped, label: i + '. ' + l.text }))
      .filter(o => o.by && !o.skip).map(({ skip, ...o }) => o);
    const voters = players(room).map(p => p.id).filter(id => opts.some(o => o.by !== id));
    if (!opts.length || !voters.length) { finish(room, g, now); return; }
    openVote(room, g, '제일 웃긴 문장은?', opts, voters, 30, now);
  }
  function novelVerdict(room, g, now) {
    const t = tally(g);
    const best = t.best && g.d.lines[+t.best.slice(1)];
    if (best) {
      addPts(g, best.by, 50); g.d.best = +t.best.slice(1);
      sys(room, `베스트 문장: "${best.text}" (${best.nick} 님 +50)` + voteLine(room, g), 'verdict');
      g.log.push({ who: best.nick, text: best.text, why: '소설 베스트 문장' });
    } else sys(room, '아무도 투표하지 않았어요', 'verdict');
    // 반응 1등: 반응마다 제일 많이 받은 문장
    const rx = g.d.reacts || {}, tops = NOVEL_REACTS.map(k => {
      let bi = -1, bn = 0; Object.entries(rx).forEach(([i, o]) => { const n = (o[k] || []).length; if (n > bn) { bn = n; bi = +i; } });
      return bi >= 0 ? `${k} ${bn}개: "${g.d.lines[bi].text}" (${g.d.lines[bi].nick})` : '';
    }).filter(Boolean);
    if (tops.length) sys(room, '반응 1등 · ' + tops.join(' / '), 'reveal');
    g.vote = null; finish(room, g, now);
  }

  /* 최악의 답변 */
  SETUP.worst = (room, g, ps, now) => {
    g.rounds = roundsFor(room, 'worst', 3);
    g.d = { qs: shuffle(WORST_Q).slice(0, g.rounds), hist: [] };
    worstAsk(room, g, now);
  };
  function worstAsk(room, g, now) {
    g.phase = 'answer'; g.ends = now + T(room, 60) * S; g.d.ans = {};
    sys(room, `최악의 답변 ${g.round}/${g.rounds}: ${g.d.qs[g.round - 1]}`, 'q');
    sys(room, '내 카드에 일부러 제일 황당한 답을 써요. 누가 썼는지는 투표 끝나고 공개!');
  }
  function worstVote(room, g, now) {
    const ids = shuffle(Object.keys(g.d.ans).filter(id => room.players[id]));
    if (!ids.length) { g.d.hist.push({ q: g.d.qs[g.round - 1], items: [] }); sys(room, '아무도 답을 안 냈어요'); return worstNext(room, g, now); }
    g.d.items = ids.map((id, i) => ({ id: 'A' + i, by: id, text: g.d.ans[id] }));
    sys(room, '답 공개: ' + g.d.items.map((x, i) => `${i + 1}. ${x.text}`).join(' / '), 'reveal');
    const voters = players(room).map(p => p.id).filter(id => g.d.items.some(x => x.by !== id));
    if (!voters.length) return worstNext(room, g, now);
    openVote(room, g, '최악의 답변은?', g.d.items.map((x, i) => ({ id: x.id, by: x.by, label: `${i + 1}. ${x.text}` })), voters, 25, now);
  }
  function worstVerdict(room, g, now) {
    const t = tally(g), win = g.d.items.find(x => x.id === t.best && !t.tie) || (t.tie ? g.d.items.find(x => x.id === t.best) : null);
    if (win) { addPts(g, win.by, 50); g.log.push({ who: nick(room, win.by), text: win.text, why: '최악의 답변' }); }
    sys(room, (win ? `최악의 답변: "${win.text}" (${nick(room, win.by)} 님 +50)` : '아무도 투표하지 않았어요') + ' / 쓴 사람: ' +
      g.d.items.map(x => `${x.text} → ${nick(room, x.by)}`).join(', ') + voteLine(room, g), 'verdict');
    g.d.hist.push({ q: g.d.qs[g.round - 1], items: g.d.items.map(x => ({ text: x.text, nick: nick(room, x.by), win: win === x, votes: (t.count || {})[x.id] || 0 })).sort((a, b) => b.votes - a.votes) });
    g.vote = null; worstNext(room, g, now);
  }
  function worstNext(room, g, now) { g.phase = 'reveal'; g.ends = now + 5 * S; }


  /* 설명 금지 */
  SETUP.taboo = (room, g, ps, now) => {
    const laps = roundsFor(room, 'taboo', 1);
    const base = shuffle(ps.map(p => p.id)).slice(0, laps === 1 ? 5 : 8);
    const order = []; for (let k = 0; k < laps; k++) order.push(...base);   // 두 바퀴면 모두 두 번씩
    g.rounds = order.length; g.d = { order, words: shuffle(TABOO).slice(0, order.length).map(w => TABOO.indexOf(w)), hist: [] };
    sys(room, '한 명씩 돌아가며 제시어를 설명해요. 금지어를 말하면 뿡! 나머지는 채팅으로 맞혀요');
    tabooTurn(room, g, now);
  };
  const tabooDesc = g => g.d.order[g.round - 1];
  function tabooTurn(room, g, now) {
    while (g.round <= g.rounds && !room.players[tabooDesc(g)]) g.round++;
    if (g.round > g.rounds) return finish(room, g, now);
    const w = TABOO[g.d.words[g.round - 1]];
    Object.keys(g.sec).forEach(id => delete g.sec[id]);
    g.sec[tabooDesc(g)] = { word: w[0], ban: w[1] };
    g.phase = 'talk'; g.ends = now + T(room, 60) * S; g.d.hint = 0; g.d.len = w[0].length;
    sys(room, `설명 금지 ${g.round}/${g.rounds}: ${nick(room, tabooDesc(g))} 님이 설명해요. 제시어는 ${w[0].length}글자`, 'case');
  }
  function tabooEnd(room, g, now, result, sub, win) {
    const w = TABOO[g.d.words[g.round - 1]];
    g.d.hist.push({ desc: nick(room, tabooDesc(g)), word: w[0], ban: w[1], result, sub, win });
    Object.keys(g.sec).forEach(id => delete g.sec[id]);
    g.phase = 'reveal'; g.ends = now + 4 * S;
  }
  function tabooCheck(room, g, msg, now) {
    if (g.phase !== 'talk') return;
    const w = TABOO[g.d.words[g.round - 1]], desc = tabooDesc(g), t = norm(msg.text);
    if (msg.from === desc) {
      const bad = [w[0]].concat(w[1]).find(b => t.includes(norm(b)));
      if (!bad) return;
      addPts(g, desc, -20);
      room.chat.push(msg); msg.pushed = true; msg.caught = true;
      g.log.push({ who: msg.nick, text: msg.text, why: `설명 금지 '${bad}'` });
      sys(room, `뿡! ${msg.nick} 님이 금지어 '${bad}'를 말했어요 (-20). 제시어는 '${w[0]}'였어요`, 'fart', msg.from);
      tabooEnd(room, g, now, '금지어를 말해서 실패', `'${bad}' 말함 · -20`, false);
    } else if (t.includes(norm(w[0])) && (!g.teams || sameTeam(g, msg.from, desc))) {
      addPts(g, msg.from, 30); addPts(g, desc, 30);
      room.chat.push(msg); msg.pushed = true;
      sys(room, `정답! ${msg.nick} 님이 '${w[0]}'를 맞혔어요 (${msg.nick} +30, ${nick(room, desc)} +30)`, 'verdict');
      tabooEnd(room, g, now, `${msg.nick} 님이 맞힘`, '둘 다 +30', true);
    }
  }

  /* 진짜 썰 찾기 (예전 가짜 뉴스 공장) */
  SETUP.fake = (room, g, ps, now) => {
    g.rounds = roundsFor(room, 'fake', Math.min(3, ps.length));
    g.d = { order: shuffle(ps.map(p => p.id)), topics: shuffle(STORY_TOPICS).slice(0, g.rounds), hist: [] };
    fakeAsk(room, g, now);
  };
  // 진짜 썰 찾기: 모두 같은 주제로 '내 이야기'를 써요. 몰래 정해진 한 명만 진짜를, 나머지는 지어낸 가짜를 써요
  function fakeAsk(room, g, now) {
    const topic = g.d.topics[(g.round - 1) % g.d.topics.length];
    const ids = g.d.order.filter(id => room.players[id]);
    const rep = ids[(g.round - 1) % ids.length];
    Object.keys(g.sec).forEach(id => delete g.sec[id]);
    ids.forEach(id => { g.sec[id] = { real: id === rep }; });
    g.d.topic = topic; g.d.rep = rep; g.d.ans = {};
    g.phase = 'answer'; g.ends = now + T(room, 90) * S;
    sys(room, `진짜 썰 찾기 ${g.round}/${g.rounds}: 주제는 '${topic}'! 몰래 한 명만 진짜 내 이야기를, 나머지는 지어낸 가짜를 써요. 내가 진짜 담당인지는 내 카드에서 확인해요`, 'q');
  }
  function fakeVote(room, g, now) {
    const realText = g.d.ans[g.d.rep];
    if (!realText || !room.players[g.d.rep]) {
      sys(room, '진짜를 쓸 사람이 이야기를 안 내서 이번 라운드는 넘어가요');
      g.d.hist.push({ topic: g.d.topic, items: [] });
      g.phase = 'reveal'; g.ends = now + 3 * S; return;
    }
    const ent = Object.keys(g.d.ans).filter(id => room.players[id]).map(id => ({ by: id, text: g.d.ans[id], real: id === g.d.rep }));
    g.d.items = shuffle(ent).map((x, i) => Object.assign({ id: 'F' + i }, x));
    sys(room, `'${g.d.topic}' 썰: ` + g.d.items.map((x, i) => `${i + 1}. ${x.text}`).join(' / '), 'reveal');
    const voters = players(room).map(p => p.id).filter(id => id !== g.d.rep);
    openVote(room, g, '진짜 있었던 이야기는 몇 번일까요?', g.d.items.map((x, i) => ({ id: x.id, by: x.by, label: `${i + 1}. ${x.text}` })), voters, 40, now);
  }
  function fakeVerdict(room, g, now) {
    const real = g.d.items.find(x => x.real), cnt = {};
    Object.entries(g.votes).forEach(([v, o]) => { cnt[o] = (cnt[o] || 0) + 1; if (o === real.id) addPts(g, v, 30); });
    g.d.items.forEach(x => { if (!x.real && cnt[x.id]) addPts(g, x.by, 20 * cnt[x.id]); });
    const fooled = Object.values(g.votes).filter(o => o !== real.id).length;
    if (fooled) addPts(g, real.by, 10 * fooled);
    sys(room, `진짜 썰은 "${real.text}" (${nick(room, real.by)} 님 이야기). 맞힌 사람 +30, 가짜에 속인 표마다 +20, 진짜 주인은 속은 표마다 +10` + voteLine(room, g), 'verdict');
    g.d.hist.push({ topic: g.d.topic, items: g.d.items.map(x => ({ text: x.text, nick: nick(room, x.by), real: x.real, votes: cnt[x.id] || 0 })).sort((a, b) => b.votes - a.votes) });
    g.vote = null; g.phase = 'reveal'; g.ends = now + 5 * S;
  }

  /* 라이어, 그림 라이어: 라이어만 단어를 몰라요 (주제는 알아요) */
  function liarSetup(room, g, ps, now) {
    g.rounds = roundsFor(room, room.mode, ps.length >= 4 ? 2 : 1);
    const keys = shuffle(Object.keys(LIAR_WORDS)), used = new Set(), topics = [];
    for (let i = 0; i < g.rounds; i++) {   // 라운드마다 주제를 돌려 쓰고, 단어는 겹치지 않게
      const c = keys[i % keys.length], left = LIAR_WORDS[c].filter(w => !used.has(w)), w = pick(left.length ? left : LIAR_WORDS[c]);
      used.add(w); topics.push([c, w]);
    }
    g.d = { topics, hist: [] };
    liarOpen(room, g, now);
  }
  SETUP.liar = liarSetup;
  SETUP.draw = liarSetup;
  function liarOpen(room, g, now) {
    const ids = players(room).map(p => p.id), [cat, word] = g.d.topics[g.round - 1], liar = pick(ids);
    Object.keys(g.sec).forEach(id => delete g.sec[id]);
    ids.forEach(id => { g.sec[id] = id === liar ? { liar: true, cat } : { cat, word }; });
    g.d.liar = liar; g.d.guess = ''; g.d.cat = cat;
    const name = room.mode === 'draw' ? '그림 라이어' : '라이어';
    sys(room, `${name} ${g.round}/${g.rounds}: 주제는 '${cat}'! 한 명만 단어를 몰라요. 내 카드를 확인하세요`, 'case');
    if (room.mode === 'draw') {
      g.d.order = shuffle(ids); g.d.turn = 0; g.d.strokes = []; g.d.laps = ids.length <= 4 ? 2 : 1;
      sys(room, `차례대로 한 사람씩 ${fmtS(T(room, 20))} 동안 그림판에 그려요. 단어는 쓰지 말고 그림으로만! ${g.d.laps}바퀴 돈 뒤 라이어 투표`);
      drawTurn(room, g, now);
    } else {
      // 룡 요청(12-24): 라이어도 정해진 순서대로 한 사람씩 말해요. 내 차례에 한 마디 치면 바로 다음 사람
      g.d.order = shuffle(ids); g.d.turn = 0; g.d.laps = ids.length <= 4 ? 2 : 1; g.d.talkDone = false; g.d.said = [];
      sys(room, `순서대로 한 사람씩 ${fmtS(T(room, 20))} 안에 단어를 한 마디로 설명해요. 단어를 직접 말하면 -10. ${g.d.laps}바퀴 돈 뒤 ${LIAR_FREE}초 자유 토론, 그다음 라이어 투표`);
      talkTurn(room, g, now);
    }
  }
  const LIAR_FREE = 30;
  // 다음 차례 사람 (나간 사람은 건너뛰어요). 룡 요청(12-24): 갑자기 차례가 와서 놀라지 않게 미리 알려요
  function nextUp(room, g, total) {
    for (let t = g.d.turn + 1; t < total; t++) { const id = g.d.order[t % g.d.order.length]; if (room.players[id]) return id; }
    return '';
  }
  function talkTurn(room, g, now) {
    const total = g.d.order.length * g.d.laps;
    while (g.d.turn < total && !room.players[drawer(g)]) g.d.turn++;
    g.phase = 'talk';
    if (g.d.turn >= total) {
      g.d.talkDone = true; g.ends = now + LIAR_FREE * S;
      // 룡 요청(12-24): 채팅이 빨리 지나가니까, 다 말한 뒤 누가 뭐라고 했는지 한 번에 정리해서 보여 줘요
      const said = g.d.said || [], ids = g.d.order.filter(id => room.players[id]);
      const sum = ids.map(id => `${nick(room, id)}: ` + (said.filter(x => x.by === id).map(x => x.text).join(' / ') || '(말 안 함)')).join('\n');
      sys(room, '모두의 설명 정리\n' + sum, 'sum');
      sys(room, `모두 말했어요! ${LIAR_FREE}초 자유 토론 뒤 라이어 투표`, 'start'); return;
    }
    g.ends = now + T(room, 20) * S;
    g.d.next = nextUp(room, g, total);
    sys(room, `말하기 ${g.d.turn + 1}/${total} · ${nick(room, drawer(g))} 님 차례` + (g.d.next ? ` (다음: ${nick(room, g.d.next)} 님)` : ''), 'q');
  }
  // 그림 라이어: 한 사람씩 그리기
  const drawer = g => g.d.order[g.d.turn % g.d.order.length];
  function drawTurn(room, g, now) {
    const total = g.d.order.length * g.d.laps;
    while (g.d.turn < total && !room.players[drawer(g)]) g.d.turn++;
    if (g.d.turn >= total) { g.phase = 'talk'; g.ends = now + 3 * S; g.d.drawDone = true; sys(room, '그림 완성! 곧 라이어 투표예요', 'start'); return; }
    g.phase = 'draw'; g.ends = now + T(room, 20) * S;
    g.d.next = nextUp(room, g, total);
    sys(room, `그리기 ${g.d.turn + 1}/${total} · ${nick(room, drawer(g))} 님이 그릴 차례` + (g.d.next ? ` (다음: ${nick(room, g.d.next)} 님)` : ''), 'q');
  }
  function liarVote(room, g, now) {
    const ids = players(room).map(p => p.id);
    if (room.mode === 'draw' && g.d.dr) {
      const sus = {}; Object.values(g.d.dr).forEach(o => { sus[o.by] = (sus[o.by] || 0) + (o.k['수상함'] || []).length; });
      const list = Object.entries(sus).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${nick(room, id)} ${n}`);
      if (list.length) sys(room, '그림 "수상함" 받은 수: ' + list.join(' · '), 'reveal');
    }
    openVote(room, g, '라이어는 누구일까요?', ids.map(i => ({ id: i, by: i, label: nick(room, i) })), ids, 30, now);
  }
  function liarCheck(room, g, msg) {
    if (g.phase !== 'talk' && g.phase !== 'draw') return;
    const s = g.sec[msg.from]; if (!s || !s.word || !norm(msg.text).includes(norm(s.word))) return;
    addPts(g, msg.from, -10);
    room.chat.push(msg); msg.pushed = true; msg.caught = true;
    sys(room, `뿡! ${msg.nick} 님이 단어를 직접 말했어요 (-10)`, 'fart', msg.from);
    g.log.push({ who: msg.nick, text: msg.text, why: '단어를 직접 말함' });
  }
  function liarVerdict(room, g, now) {
    const t = tally(g), liar = g.d.liar, caught = t.best === liar && !t.tie;
    Object.entries(g.votes).forEach(([v, o]) => { if (o === liar) addPts(g, v, 30); });
    const vc = {}; Object.values(g.votes).forEach(o => { vc[o] = (vc[o] || 0) + 1; });
    g.d.voteText = Object.entries(vc).map(([i, n]) => nick(room, i) + ' ' + n + '표').join(', ');
    g.vote = null;
    const word = g.d.topics[g.round - 1][1];
    if (!caught) {
      addPts(g, liar, 80);
      sys(room, `라이어는 ${nick(room, liar)} 님! 안 잡혔어요 (+80). 단어는 '${word}'였어요` + voteLine(room, g), 'verdict');
      return liarDone(room, g, now, false);
    }
    g.sec[liar].caught = true;
    g.phase = 'guess'; g.ends = now + 20 * S;
    sys(room, `잡았다! 라이어는 ${nick(room, liar)} 님이에요. 20초 안에 단어를 맞히면 +50!` + voteLine(room, g), 'verdict');
  }
  function liarDone(room, g, now, caught) {
    const [cat, word] = g.d.topics[g.round - 1];
    const ok = caught && norm(g.d.guess) === norm(word);
    if (caught) {
      if (ok) addPts(g, g.d.liar, 50);
      sys(room, `라이어의 답: '${g.d.guess || '(안 씀)'}' → ${ok ? '정답! +50' : '땡!'} 단어는 '${word}'였어요`, 'reveal');
    }
    // 그림 라이어: 끝나고 누가 뭘 그렸는지 볼 수 있게 그림을 줄여서 남겨요 (선마다 그린 사람과 색)
    const pic = room.mode === 'draw' && g.d.strokes ? g.d.strokes.slice(-150).map(x => {
      const step = Math.max(1, Math.ceil(x.pts.length / 30));
      return { c: x.color, w: x.w, by: nick(room, x.by), p: x.pts.filter((q, i) => i % step === 0 || i === x.pts.length - 1) };
    }) : null;
    g.d.hist.push({ cat, word, liar: nick(room, g.d.liar), caught, guess: g.d.guess, guessOk: ok, votes: g.d.voteText, pic });
    Object.values(g.sec).forEach(x => { delete x.caught; });
    g.phase = 'reveal'; g.ends = now + 5 * S;
  }

  /* 최후의 변론, 입 털기 대회: 한 명씩 말하기 */
  SETUP.plead = (room, g, ps, now) => {
    g.d = { topic: pick(PLEAD_TOPICS), order: shuffle(ps.map(p => p.id)), turn: 0, lines: {}, hist: [] };
    g.rounds = g.d.order.length;
    sys(room, '최후의 변론! 주제: ' + g.d.topic, 'case');
    sys(room, `한 명씩 ${fmtS(T(room, 30))} 동안 채팅으로 나를 변호해요. 다 끝나면 살릴 사람에게 투표!`);
    speakTurn(room, g, now);
  };
  SETUP.debate = (room, g, ps, now) => {
    const ids = shuffle(ps.map(p => p.id));
    const pairs = [];
    const want = roundsFor(room, 'debate', 0);
    for (let i = 0; i < Math.max(3, want); i++) { const a = ids[(i * 2) % ids.length], b = ids[(i * 2 + 1) % ids.length]; if (a !== b) pairs.push([a, b]); }
    g.rounds = want ? Math.min(want, pairs.length) : Math.min(3, pairs.length, Math.max(1, ps.length - 2));
    g.d = { topics: shuffle(DEBATE_TOPICS).slice(0, Math.max(3, g.rounds)), pairs, hist: [] };
    debateOpen(room, g, now);
  };
  // 라운드 시작: 두 사람이 내 카드에서 찬성·반대를 직접 골라요(15초). 겹치거나 안 고르면 랜덤
  const SIDE_SECS = 15;
  function debateOpen(room, g, now) {
    const [a, b] = g.d.pairs[g.round - 1];
    g.d.order = [a, b]; g.d.turn = 0; g.d.lines = {}; g.d.topic = g.d.topics[g.round - 1]; g.d.sides = {};
    g.phase = 'side'; g.ends = now + SIDE_SECS * S;
    sys(room, `입 털기 대회 ${g.round}/${g.rounds}: "${g.d.topic}"`, 'case');
    sys(room, `${nick(room, a)} 님과 ${nick(room, b)} 님, 내 카드에서 찬성·반대를 골라요 (${SIDE_SECS}초). 같은 쪽을 고르면 랜덤으로 나눠요`);
  }
  function debateSides(room, g, now) {
    const [a, b] = g.d.order, pa = g.d.sides[a], pb = g.d.sides[b];
    let pro, note = '';
    if (pa && pb && pa !== pb) pro = pa === 'pro' ? a : b;
    else if (pa && !pb) pro = pa === 'pro' ? a : b;
    else if (pb && !pa) pro = pb === 'pro' ? b : a;
    else { pro = Math.random() < 0.5 ? a : b; note = pa && pb ? ` (둘 다 ${pa === 'pro' ? '찬성' : '반대'}을 골라서 랜덤으로 나눴어요)` : ' (아무도 안 골라서 랜덤으로 나눴어요)'; }
    g.d.order = [pro, pro === a ? b : a]; g.d.turn = 0;
    sys(room, `찬성 ${nick(room, g.d.order[0])} 님, 반대 ${nick(room, g.d.order[1])} 님${note}. 한 사람씩 ${fmtS(T(room, 60))} 설득하고 나머지가 투표해요`);
    speakTurn(room, g, now);
  }
  const speaker = g => g.d.order[g.d.turn];
  function speakTurn(room, g, now) {
    while (g.d.turn < g.d.order.length && !room.players[speaker(g)]) g.d.turn++;
    if (g.d.turn >= g.d.order.length) return speakVote(room, g, now);
    const base = room.mode === 'plead' ? 30 : 60;
    g.phase = 'talk'; g.ends = now + T(room, base) * S; g.d.botSaid = 0;
    if (room.mode === 'plead') g.round = g.d.turn + 1;
    const side = room.mode === 'debate' ? (g.d.turn === 0 ? ' (찬성)' : ' (반대)') : '';
    sys(room, `${nick(room, speaker(g))} 님${side} 차례! ${fmtS(T(room, base))}`, 'q');
  }
  function speakVote(room, g, now) {
    const ids = g.d.order.filter(id => room.players[id]);
    const voters = room.mode === 'debate' ? players(room).map(p => p.id).filter(id => !g.d.order.includes(id)) : players(room).map(p => p.id);
    if (!ids.length || !voters.length) { speakResult(room, g, now); return; }
    const opts = ids.map((id, i) => ({ id, by: id, label: room.mode === 'debate' ? (i === 0 ? '찬성 ' : '반대 ') + nick(room, id) : nick(room, id) }));
    openVote(room, g, room.mode === 'plead' ? '누구를 살릴까요?' : '누가 더 설득력 있었나요?', opts, voters, 30, now);
  }
  function speakResult(room, g, now) {
    const t = tally(g), win = t.best && !t.tie ? t.best : null;
    if (win) {
      addPts(g, win, 50);
      if (room.mode === 'plead') Object.entries(g.votes).forEach(([v, o]) => { if (o === win) addPts(g, v, 10); });
    } else if (t.best && room.mode === 'debate') g.d.order.forEach(id => addPts(g, id, 20));
    const vc = t.count || {};
    sys(room, (win ? (room.mode === 'plead' ? `생존자는 ${nick(room, win)} 님! (+50, 투표한 사람 +10)` : `승리: ${nick(room, win)} 님 (+50)`)
      : t.best ? '동점이에요' + (room.mode === 'debate' ? '. 둘 다 +20' : '') : '아무도 투표하지 않았어요') + voteLine(room, g), 'verdict');
    g.d.hist.push({ topic: g.d.topic, items: g.d.order.map((id, i) => ({ who: nick(room, id), side: room.mode === 'debate' ? (i === 0 ? '찬성' : '반대') : '',
      lines: (g.d.lines[id] || []).slice(0, 6), votes: vc[id] || 0, win: id === win })) });
    if (win) { const ln = (g.d.lines[win] || [])[0]; if (ln) g.log.push({ who: nick(room, win), text: ln, why: room.mode === 'plead' ? '최후의 변론 생존' : '입 털기 승리' }); }
    g.vote = null; g.phase = 'reveal'; g.ends = now + 5 * S;
  }

  /* 나는 누구일까 */
  SETUP.who = (room, g, ps, now) => {
    const list = shuffle(WHO_LIST);
    ps.forEach((p, i) => { g.sec[p.id] = { who: list[i], hint: chosung(list[i]), done: false, wrong: 0, rank: 0 }; });   // 룡 요청(12-24): 초성 힌트
    g.d = { rank: 0 };
    g.ends = now + T(room, 180) * S;
    sys(room, '나는 누구일까! 남의 정체는 내 카드에 보이고 내 것만 안 보여요. 채팅으로 예/아니오 질문을 하고, 내 카드에서 정답을 맞혀요', 'case');
    sys(room, '처음 맞히면 +50, 그다음부터 +30, 틀리면 -10');
    if (room.whoFree !== true) {   // 기본: 차례대로. 질문하는 사람과 대답하는 사람을 정해 줘요
      g.d.order = shuffle(ps.map(p => p.id)); g.d.qi = -1;
      whoTurn(room, g, now);
    }
  };
  const WHO_TURN_SECS = 30;
  // 다음 질문 차례: 아직 못 맞힌 사람이 질문하고, 순서상 그다음 사람이 대답해요
  function whoTurn(room, g, now) {
    const ids = g.d.order.filter(id => room.players[id]);
    if (ids.length < 2) { g.d.q = null; return; }
    for (let k = 0; k < ids.length; k++) {
      g.d.qi = (g.d.qi + 1) % ids.length;
      const asker = ids[g.d.qi];
      if (g.sec[asker] && !g.sec[asker].done) {
        const target = ids[(g.d.qi + 1) % ids.length];
        g.d.q = { asker, target, ends: now + WHO_TURN_SECS * S };
        sys(room, `질문 차례: ${nick(room, asker)} 님이 ${nick(room, target)} 님에게 질문해요 (${WHO_TURN_SECS}초)`, 'q');
        return;
      }
    }
    g.d.q = null;
  }
  function whoInfo(g) { return g && g.mode === 'who' && g.d ? { q: g.d.q || null, turns: !!g.d.order, fin: g.d.fin || null, ANS: WHO_ANS } : null; }
  // 룡 요청(12-24): 질문받은 사람의 대답 버튼, 질문한 사람의 '다 들었어' 버튼, 끝날 때 한 번씩 마지막 찍기
  const WHO_ANS = ['예', '아니오', '애매해', '몰라'];
  const WHO_FINAL_SECS = 30;
  function whoFinalStart(room, g, now) {
    g.phase = 'final'; g.d.q = null; g.d.fin = {}; g.ends = now + WHO_FINAL_SECS * S;
    sys(room, `마지막 찍기! 아직 못 맞힌 사람은 ${WHO_FINAL_SECS}초 안에 내 카드에서 정체를 딱 한 번 적어요 (맞히면 +20)`, 'q');
  }
  function whoFinal(room, g, now) {
    Object.keys(g.sec).filter(id => room.players[id] && !g.sec[id].done).forEach(id => {
      const s = g.sec[id], t = (g.d.fin || {})[id];
      const a = norm(t || ''), b = norm(s.who);
      if (a && (a === b || (a.length >= 2 && a.includes(b)))) { s.done = true; s.rank = ++g.d.rank; s.last = true; addPts(g, id, 20); sys(room, `마지막 찍기 성공! ${nick(room, id)} 님은 '${s.who}' (+20)`, 'verdict'); }
      else if (t) { s.wrong++; sys(room, `${nick(room, id)} 님 마지막 찍기 '${String(t).slice(0, 20)}' → 땡! 정답은 '${s.who}'`, 'fart', id); }
    });
    sys(room, '정체 공개: ' + Object.entries(g.sec).filter(([id]) => room.players[id]).map(([id, x]) => nick(room, id) + ' = ' + x.who).join(', '), 'reveal');
    finish(room, g, now);
  }
  function whoGuess(room, g, pid, text) {
    const s = g.sec[pid]; if (!s || s.done) return;
    const a = norm(text), b = norm(s.who);
    if (a && (a === b || (a.length >= 2 && a.includes(b)))) {
      s.done = true; s.rank = ++g.d.rank;
      addPts(g, pid, s.rank === 1 ? 50 : 30);
      sys(room, `정답! ${nick(room, pid)} 님의 정체는 '${s.who}' (${s.rank}등, +${s.rank === 1 ? 50 : 30})`, 'verdict');
    } else {
      s.wrong++; addPts(g, pid, -10);
      sys(room, `${nick(room, pid)} 님이 '${String(text).slice(0, 20)}'라고 했지만 땡! (-10)`, 'fart', pid);
      g.log.push({ who: nick(room, pid), text: String(text).slice(0, 20), why: '나는 누구일까 오답' });
    }
  }

  /* 끝말잇기 서바이벌 (룡 요청 12-24) */
  const CHAIN_START = ['사과', '기차', '나무', '바다', '고양이', '라면', '토끼', '하늘', '시계', '자동차', '우산', '연필', '가방', '노래', '모자', '바나나', '수박',
    '치킨', '피자', '학교', '친구', '여름', '겨울', '눈사람', '고구마', '감자', '호랑이', '강아지', '편의점', '지하철', '도서관', '운동화', '컴퓨터', '햄버거', '휴대폰', '아이스크림'];
  // 봇이 쓰는 작은 사전 (사람은 아무 말이나 되고, 이상하면 다른 사람이 "그런 말 없어"를 눌러요)
  const CHAIN_WORDS = ('가구 가방 가수 가위 가을 가족 감기 감자 강물 강아지 거미 거울 게임 겨울 계단 계란 고기 고래 고무 고양이 고추 공원 공주 과자 구름 국수 귀신 그림 기린 기차 김밥 김치 '
    + '나라 나무 나비 낙타 날씨 남자 냄비 냉면 노래 노트 놀이 누나 눈물 다리 달력 달걀 당근 대학 도시 도장 돈가스 동생 동화 돼지 두부 라면 라디오 레몬 로봇 리본 마늘 마술 마음 '
    + '만두 맛집 매미 머리 메뉴 모기 모래 모자 목도리 무대 문어 물개 미소 바다 바람 바지 박수 반지 발톱 밤하늘 방귀 배구 버스 별빛 병원 보리 볶음밥 부채 분수 비누 비행기 사과 사자 '
    + '사진 산책 상자 새우 생선 서랍 선물 설탕 소금 소설 손님 송아지 수박 수영 숙제 순대 숫자 시계 시장 신발 아기 아빠 악어 안경 야구 양말 어깨 언니 얼음 엄마 여우 연필 오리 오이 '
    + '우유 우주 웃음 의자 이불 이빨 인형 자동차 자석 잠자리 장갑 장미 전화 접시 젤리 조개 종이 주사 지갑 지구 지도 지우개 짜장면 차표 참외 창문 책상 천사 초밥 치약 치즈 친구 침대 '
    + '카드 커피 케이크 코끼리 콩나물 크림 키위 타조 탁구 토끼 토마토 튤립 파도 파리 팔찌 포도 피아노 피자 하늘 하마 학교 한복 할머니 햄스터 허리 호떡 호박 호수 화분 회사 휴지 흰색 '
    + '기자 자전거 거북이 이야기 기름 름기 사슴 슴새 새벽 벽돌 돌고래 래미 미술 술래 래퍼 퍼즐 즐거움 움직임 임금 금붕어 어부 부엉이 이마 마차 차량 양파 파랑 랑데부 부모 모니터 터널 널빤지').split(' ');
  const isWord = t => /^[가-힣]{2,12}$/.test(t);   // 룡 요청(12-24): 12글자까지
  // 끄투처럼 차례마다 '미션 글자'가 나와요. 그 글자가 들어가면 보너스, 길게 쓰면 보너스
  const CHAIN_BONUS = '가나다라마바사아자차카타파하고도로리기지이시수스자구무부주치키트프리미비디니'.split('');
  function chainPts(t, bonus) {
    const len = Math.max(0, t.length - 2) * 2, hit = bonus ? [...t].filter(c => c === bonus).length : 0, mb = hit ? Math.min(20, 10 + (hit - 1) * 5) : 0;
    return { base: 5, len, mb, all: 5 + len + mb };
  }
  const roOf = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'); };
  const needRo = need => { const l = need[need.length - 1]; return need.map(x => `'${x}'`).join(' 또는 ') + roOf(l).slice(l.length); };
  // 두음 법칙: '력' 다음에 '역'으로, '름' 다음에 '늠'으로도 시작할 수 있어요
  function chainStarts(ch) {
    const c = ch.charCodeAt(0) - 0xAC00; if (c < 0 || c >= 11172) return [ch];
    const ini = Math.floor(c / 588), med = Math.floor((c % 588) / 28), fin = c % 28, mk = i => String.fromCharCode(0xAC00 + i * 588 + med * 28 + fin);
    const yv = [2, 6, 7, 12, 17, 20];
    if (ini === 5) return [ch, mk(yv.includes(med) ? 11 : 2)];
    if (ini === 2 && [6, 12, 17, 20].includes(med)) return [ch, mk(11)];
    return [ch];
  }
  const chainNeed = g => chainStarts(g.d.word.slice(-1));
  const chainCur = g => g.d.alive[g.d.ti % g.d.alive.length];
  function chainNewWord(g) { const left = CHAIN_START.filter(w => !g.d.used.includes(w)); const w = pick(left.length ? left : CHAIN_START); g.d.word = w; g.d.used.push(w); g.d.chain.push({ by: '', nick: '시작', word: w }); return w; }
  SETUP.chain = (room, g, ps, now) => {
    g.d = { alive: shuffle(ps.map(p => p.id)), out: [], ti: 0, lap: 0, used: [], chain: [], base: T(room, 10) };
    g.d.secs = g.d.base;
    const w = chainNewWord(g);
    sys(room, `끝말잇기 서바이벌! 차례대로 채팅으로 끝말을 이어요. 시간 안에 못 이으면 탈락이에요. 첫 단어는 '${w}'`, 'case');
    sys(room, '차례: ' + g.d.alive.map(id => nick(room, id)).join(' → ') + ' · 한 바퀴 돌 때마다 시간이 1초씩 줄어요');
    chainTurn(room, g, now);
  };
  function chainTurn(room, g, now) {
    g.d.ti %= g.d.alive.length;
    g.ends = now + g.d.secs * S;
    const need = chainNeed(g);
    g.d.bonus = pick(CHAIN_BONUS.filter(c => !need.includes(c)));
    sys(room, `${nick(room, chainCur(g))} 님 차례! ${needRo(need)} 시작하는 말 (${g.d.secs}초) · 미션 글자 '${g.d.bonus}'`, 'q');
  }
  function chainNext(room, g, now) {
    g.d.ti++;
    if (g.d.ti >= g.d.alive.length) { g.d.ti = 0; g.d.lap++; const min = Math.max(3, Math.ceil(g.d.base / 2)); if (g.d.secs > min) { g.d.secs--; sys(room, `한 바퀴! 이제 ${g.d.secs}초예요`); } }
    chainTurn(room, g, now);
  }
  function chainOut(room, g, id, why, now) {
    if (g.phase === 'done') return;
    const i = g.d.alive.indexOf(id); if (i < 0) return;
    g.d.alive.splice(i, 1); g.d.out.push(id);
    if (i < g.d.ti) g.d.ti--;
    sys(room, `땡! ${nick(room, id)} 님 탈락 (${why})`, 'fart', id);
    g.log.push({ who: nick(room, id), text: why, why: '끝말잇기 탈락' });
    if (g.d.alive.length <= 1) {
      const win = g.d.alive[0], second = g.d.out[g.d.out.length - 1];
      if (win) { addPts(g, win, 50); }
      if (second) addPts(g, second, 20);
      sys(room, win ? `최후의 생존자는 ${nick(room, win)} 님! (+50)` : '모두 탈락했어요', 'verdict');
      finish(room, g, now); return;
    }
    const w = chainNewWord(g); sys(room, `새 단어로 다시 시작: '${w}'`);
    chainTurn(room, g, now);
  }
  function chainCheck(room, g, msg, now) {
    if (g.phase !== 'talk' || msg.from !== chainCur(g)) return;
    const t = String(msg.text).trim().replace(/[.!?~]+$/, '');
    if (!isWord(t)) return;   // 단어가 아닌 말은 그냥 채팅
    const need = chainNeed(g);
    if (!need.includes(t[0])) { sys(room, `${needRo(need)} 시작해야 해요`); return; }
    if (g.d.used.includes(t)) { sys(room, `'${t}'${josa(t, '은', '는').slice(t.length)} 이미 나온 말이에요`); return; }
    const pt = chainPts(t, g.d.bonus);
    g.d.used.push(t); g.d.word = t; g.d.chain.push({ by: msg.from, nick: msg.nick, word: t, cno: [], pts: pt.all });
    addPts(g, msg.from, pt.all);
    if (pt.len || pt.mb) sys(room, `'${t}' +${pt.all}` + [pt.len ? ` · 긴 말 +${pt.len}` : '', pt.mb ? ` · 미션 글자 '${g.d.bonus}' +${pt.mb}` : ''].join(''));
    chainNext(room, g, now);
  }
  function chainInfo(g) {
    if (!g || g.mode !== 'chain' || !g.d.alive) return null;
    const last = g.d.chain[g.d.chain.length - 1];
    return { bonus: g.d.bonus || '', word: g.d.word, need: chainNeed(g), cur: g.phase === 'talk' ? chainCur(g) : '', alive: g.d.alive, out: g.d.out, secs: g.d.secs, chain: g.d.chain.slice(-10), last: last && last.by ? last : null, n: g.d.chain.length };
  }

  /* 마피아 (룡 요청 12-24): 사회자는 게임이 자동으로, 밤은 순서대로 */
  const MAFIA_DEF = 20;
  const MAFIA_SPECIALS = ['암살자', '스파이', '군인', '방귀쟁이', '기자', '정치인', '영매'];
  const ROLE_TEAM = { 마피아: 'm', 암살자: 'm', 스파이: 'm', 경찰: 'c', 의사: 'c', 시민: 'c', 군인: 'c', 방귀쟁이: 'c', 기자: 'c', 정치인: 'c', 영매: 'c' };
  const NIGHT_ORDER = [['마피아', '마피아가 죽일 사람을 고르는 중이에요', 20], ['경찰', '경찰이 조사할 사람을 고르는 중이에요', 12], ['의사', '의사가 살릴 사람을 고르는 중이에요', 12],
    ['기자', '기자가 취재할 사람을 고르는 중이에요', 10], ['방귀쟁이', '방귀쟁이가 방귀 뀔 사람을 고르는 중이에요', 10]];
  const mAlive = (room, g) => Object.keys(g.sec).filter(id => room.players[id] && g.sec[id].alive);
  const isMafia = (g, id) => !!g.sec[id] && ROLE_TEAM[g.sec[id].role] === 'm';
  const looksMafia = (g, id) => !!g.sec[id] && (g.sec[id].role === '마피아' || g.sec[id].role === '암살자');   // 스파이는 경찰에게 시민으로 보여요
  function mafiaRoles(room, n) {
    const on = r => !Array.isArray(room.mafRoles) || room.mafRoles.includes(r);
    const team = n >= 10 ? 3 : n >= 7 ? 2 : 1, out = [];
    // 룡 요청(12-24): 마피아가 2명 이상이면 그중 한 명이 암살 능력을 가진 마피아(암살자), 나머지는 그냥 마피아. 1명이면 그냥 마피아
    for (let i = 0; i < team; i++) out.push(i === 1 && on('암살자') ? '암살자' : i === 2 && on('스파이') ? '스파이' : '마피아');
    const cits = n - team, sp = ['경찰', '의사'].concat(['군인', '방귀쟁이', '기자', '정치인', '영매'].filter(on));
    const nSp = Math.min(sp.length, cits >= 4 ? cits - 1 : cits);
    for (let i = 0; i < cits; i++) out.push(i < nSp ? sp[i] : '시민');
    return out;
  }
  SETUP.mafia = (room, g, ps, now) => {
    const ids = shuffle(ps.map(p => p.id)), roles = mafiaRoles(room, ids.length);
    ids.forEach((id, i) => { g.sec[id] = { role: roles[i], alive: true, armor: roles[i] === '군인' ? 1 : 0 }; });
    const team = ids.filter(id => isMafia(g, id));
    team.forEach(id => { g.sec[id].mates = team.filter(x => x !== id).map(x => ({ id: x, role: g.sec[x].role })); });
    g.d = { day: 0, dead: [], picks: {}, save: '', check: '', news: '', fart: '', muted: '', log: [], newsUsed: false };
    const cnt = {}; roles.forEach(r => { cnt[r] = (cnt[r] || 0) + 1; });
    sys(room, `마피아 시작! 이번 판 역할: ${Object.entries(cnt).map(([r, n]) => r + (n > 1 ? ' ' + n : '')).join(', ')}. 내 역할은 내 카드에서 확인해요`, 'case');
    mafiaNight(room, g, now);
  };
  const nightActors = (room, g, role) => mAlive(room, g).filter(id => role === '마피아' ? looksMafia(g, id) : g.sec[id].role === role && !(role === '기자' && g.d.newsUsed));
  function mafiaNight(room, g, now) {
    g.phase = 'night'; g.d.day++; g.vote = null; g.votes = {}; g.d.step = '';
    g.d.picks = {}; g.d.save = ''; g.d.check = ''; g.d.news = ''; g.d.fart = ''; g.d.muted = ''; g.d.nominee = ''; g.d.assn = '';
    sys(room, `${g.d.day}번째 밤이 됐어요. 모두 눈을 감아요. 지금부터 순서대로 움직여요`, 'q');
    g.d.ns = -1; mafiaNightStep(room, g, now);
  }
  function mafiaNightStep(room, g, now) {
    g.d.ns++;
    while (g.d.ns < NIGHT_ORDER.length) {
      const [role, text, secs] = NIGHT_ORDER[g.d.ns];
      const used = Object.keys(g.sec).some(id => g.sec[id].role === role);   // 이번 판에 없는 역할은 건너뛰어요
      if (used) {
        const has = nightActors(room, g, role).length > 0;
        g.ends = now + (has ? secs : 4 + rnd(4)) * S;   // 죽은 역할도 바로 넘기지 않아 들키지 않게
        sys(room, `${text} (${role === '마피아' ? '마피아만' : role + '만'} 카드에서 골라요)`, 'night');
        return;
      }
      g.d.ns++;
    }
    mafiaDawn(room, g, now);
  }
  const nightRole = g => g.phase === 'night' && g.d.ns >= 0 && g.d.ns < NIGHT_ORDER.length ? NIGHT_ORDER[g.d.ns][0] : '';
  function mafiaStepDone(room, g) {
    const role = nightRole(g), ac = nightActors(room, g, role);
    if (!ac.length) return false;
    if (role === '마피아') return ac.every(id => g.d.picks[id]);
    return !!{ 경찰: g.d.check, 의사: g.d.save, 기자: g.d.news, 방귀쟁이: g.d.fart }[role];
  }
  function mafiaWin(room, g, now) {
    const al = mAlive(room, g), m = al.filter(id => isMafia(g, id)).length, c = al.length - m;
    if (m && m < c) return false;
    const mafiaWon = m > 0;
    Object.keys(g.sec).forEach(id => { if (isMafia(g, id) === mafiaWon) addPts(g, id, 50); if (g.sec[id].alive) addPts(g, id, 10); });
    sys(room, (mafiaWon ? '마피아 승리! ' : '시민 승리! 마피아를 모두 잡았어요. ') + '역할 공개: ' + Object.keys(g.sec).filter(id => room.players[id]).map(id => `${nick(room, id)} ${g.sec[id].role}`).join(', '), 'verdict');
    g.d.winner = mafiaWon ? '마피아' : '시민';
    finish(room, g, now); return true;
  }
  function mafiaKill(room, g, id, why) {
    if (!g.sec[id] || !g.sec[id].alive) return;
    g.sec[id].alive = false; g.d.dead.push(id);
    g.d.log.push(`${g.d.day}일째: ${nick(room, id)} (${g.sec[id].role}) ${why}`);
  }
  function mafiaDawn(room, g, now) {
    const c = {}; Object.values(g.d.picks).forEach(t => { c[t] = (c[t] || 0) + 1; });
    const target = Object.keys(c).sort((a, b) => c[b] - c[a])[0] || '';
    const pol = Object.keys(g.sec).find(id => g.sec[id].role === '경찰' && g.sec[id].alive);
    if (pol && g.d.check && g.sec[g.d.check]) (g.sec[pol].res = g.sec[pol].res || []).push({ day: g.d.day, id: g.d.check, nick: nick(room, g.d.check), mafia: looksMafia(g, g.d.check) });
    g.phase = 'dawn';
    if (target && target === g.d.save) sys(room, '아침이 밝았어요. 마피아가 누군가를 노렸지만 의사가 살려 냈어요!', 'verdict');
    else if (target && g.sec[target] && g.sec[target].armor) { g.sec[target].armor = 0; sys(room, '아침이 밝았어요. 마피아의 공격을 군인이 버텨 냈어요!', 'verdict'); }
    else if (target && room.players[target]) { mafiaKill(room, g, target, '밤에 마피아에게 당함'); sys(room, `아침이 밝았어요. 지난밤 ${nick(room, target)} 님이 마피아에게 당했어요`, 'fart', target); }
    else sys(room, '아침이 밝았어요. 조용한 밤이었어요. 아무도 죽지 않았어요', 'start');
    if (g.d.news && g.sec[g.d.news]) { g.d.newsUsed = true; sys(room, `기자의 특종! ${nick(room, g.d.news)} 님의 직업은 '${g.sec[g.d.news].role}'예요`, 'verdict'); }
    if (g.d.fart && g.sec[g.d.fart] && g.sec[g.d.fart].alive) { g.d.muted = g.d.fart; sys(room, `뿡! 방귀를 맞은 ${nick(room, g.d.fart)} 님은 오늘 낮에 말을 못 해요`, 'fart', g.d.fart); }
    if (mafiaWin(room, g, now)) return;
    g.phase = 'talk'; g.ends = now + T(room, 120) * S;
    sys(room, `낮 토론 시간이에요 (${fmtS(T(room, 120))}). 누가 마피아인지 이야기하고, 끝나면 투표해요`, 'q');
  }
  function mafiaVote(room, g, now) {
    const al = mAlive(room, g);
    g.d.step = 'pick';
    openVote(room, g, '마피아로 의심되는 사람은?', al.map(id => ({ id, label: nick(room, id), by: id })), al, 30, now);
  }
  const voteW = (g, id) => g.sec[id] && g.sec[id].role === '정치인' ? 2 : 1;   // 정치인은 2표
  function mafiaVoteEnd(room, g, now) {
    const c = {}; Object.entries(g.votes).forEach(([v, o]) => { c[o] = (c[o] || 0) + voteW(g, v); });
    if (g.d.step === 'pick') {
      const ks = Object.keys(c).sort((a, b) => c[b] - c[a]), best = ks[0], tie = ks.length > 1 && c[ks[0]] === c[ks[1]];
      if (!best || tie) { sys(room, best ? '표가 같아서 아무도 처형하지 않아요' : '아무도 투표하지 않았어요', 'verdict'); mafiaNight(room, g, now); return; }
      g.d.nominee = best; g.vote = null; g.phase = 'defense'; g.ends = now + MAFIA_DEF * S;
      sys(room, `${nick(room, best)} 님이 가장 많이 뽑혔어요. 최후 변론 (${MAFIA_DEF}초)`, 'q');
      return;
    }
    const yes = c.y || 0, no = c.n || 0, nom = g.d.nominee;
    if (yes > no) { mafiaKill(room, g, nom, '투표로 처형됨'); sys(room, `찬성 ${yes} · 반대 ${no}. ${nick(room, nom)} 님이 처형됐어요`, 'fart', nom); if (mafiaWin(room, g, now)) return; }
    else sys(room, `찬성 ${yes} · 반대 ${no}. ${nick(room, nom)} 님은 살아남았어요`, 'verdict');
    mafiaNight(room, g, now);
  }
  function mafiaInfo(g, my) {
    if (!g || g.mode !== 'mafia' || !g.d) return null;
    return { day: g.d.day, dead: g.d.dead, nominee: g.d.nominee || '', step: g.d.step || '', picks: g.d.picks || {}, nightRole: nightRole(g), muted: g.d.muted || '', assnUsed: g.d.assn === my,
      mine: { kill: (g.d.picks || {})[my] || '', save: g.d.save, check: g.d.check, news: g.d.news, fart: g.d.fart }, newsUsed: g.d.newsUsed, winner: g.d.winner || '', ROLES: Object.keys(ROLE_TEAM), SPECIALS: MAFIA_SPECIALS };
  }

  /* ===== 그림 게임 3개 (룡 요청 12-24): 각자 자기 그림판에 그리고 한 번에 내요 ===== */
  const PEN_COLORS = ['#0a1633', '#e5484d', '#3a8bff', '#22a55a', '#f5b400', '#a855f7', '#ff7aa8', '#8b5a2b'];
  const DRAW_POOL = Object.values(LIAR_WORDS).reduce((a, b) => a.concat(b), []);
  function sanePic(data) {
    if (!Array.isArray(data)) return [];
    // t: 펜·마커·지우개, 점마다 세 번째 값은 필압(1~9, 타블렛 펜일 때만)
    return data.slice(0, 80).map(st => st && Array.isArray(st.pts) ? {
      c: PEN_COLORS.includes(st.c) || st.c === '#ffffff' ? st.c : '#0a1633', w: Math.max(1, Math.min(40, Math.round(+st.w || 8))), t: ['pen', 'marker', 'eraser'].includes(st.t) ? st.t : 'pen',
      pts: st.pts.slice(0, 150).map(q => { const a = [Math.max(0, Math.min(1000, Math.round(+q[0] || 0))), Math.max(0, Math.min(1000, Math.round(+q[1] || 0)))]; const p = Math.round(+q[2] || 0); if (p >= 1 && p <= 9) a.push(p); return a; })
    } : null).filter(st => st && st.pts.length);
  }
  // 낙서: 부드럽게 꼬불거리는 선 하나
  function makeSquig() {
    const pts = []; let x = 250 + rnd(500), y = 250 + rnd(500), a = Math.random() * 6.28;
    for (let i = 0; i < 60; i++) { a += (Math.random() - 0.5) * 1.1; x = Math.max(120, Math.min(880, x + Math.cos(a) * 18)); y = Math.max(120, Math.min(880, y + Math.sin(a) * 18)); pts.push([Math.round(x), Math.round(y)]); }
    return [{ c: '#0a1633', w: 14, pts }];
  }
  const allSent = (room, g, box) => players(room).every(p => box[p.id]);

  // 낙서 완성 대회
  SETUP.doodle = (room, g, ps, now) => {
    g.rounds = roundsFor(room, 'doodle', 2); g.d = { hist: [] };
    sys(room, '낙서 완성 대회! 모두에게 같은 낙서가 주어져요. 내 카드 그림판에서 이어 그려 뭔가로 완성하고 "다 그렸어"를 눌러요', 'case');
    doodleRound(room, g, now);
  };
  function doodleRound(room, g, now) {
    g.phase = 'draw'; g.ends = now + T(room, 90) * S; g.vote = null; g.votes = {};
    g.d.squig = makeSquig(); g.d.pics = {}; g.d.titles = {}; g.d.gal = null; g.d.owner = null;
    sys(room, `${g.round}/${g.rounds}라운드: 새 낙서가 나왔어요. ${fmtS(T(room, 90))} 안에 완성해요`, 'q');
  }
  function doodleVote(room, g, now) {
    const ids = shuffle(Object.keys(g.d.pics).filter(id => room.players[id]));
    if (ids.length < 2) { sys(room, '그림이 모자라서 이번 라운드는 넘어가요'); return doodleNext(room, g, now); }
    g.d.owner = {}; g.d.gal = ids.map((id, i) => { const oid = 'd' + (i + 1); g.d.owner[oid] = id; return { oid, n: i + 1, title: g.d.titles[id] || '', pic: g.d.pics[id] }; });
    openVote(room, g, '제일 웃긴 그림은?', g.d.gal.map(x => ({ id: x.oid, label: `그림 ${x.n}${x.title ? ' · ' + x.title : ''}`, by: g.d.owner[x.oid] })), players(room).map(p => p.id), 30, now);
  }
  function doodleReveal(room, g, now) {
    const t = tally(g), win = t.best && !t.tie ? g.d.owner[t.best] : '';
    if (win) { addPts(g, win, 50); Object.entries(g.votes).forEach(([v, o]) => { if (o === t.best && v !== win) addPts(g, v, 10); }); }
    sys(room, win ? `1등 그림은 ${nick(room, win)} 님 작품! (+50, 뽑은 사람 +10)` : '1등이 없어요 (동점)', 'verdict');
    g.d.hist.push({ squig: g.d.squig, items: g.d.gal.map(x => ({ nick: nick(room, g.d.owner[x.oid]), title: x.title, pic: x.pic, votes: t.count[x.oid] || 0, win: g.d.owner[x.oid] === win })) });
    g.vote = null; g.phase = 'reveal'; g.ends = now + 8 * S;
  }
  function doodleNext(room, g, now) { if (g.round < g.rounds) { g.round++; doodleRound(room, g, now); } else finish(room, g, now); }

  // 안 보고 그리기
  SETUP.blind = (room, g, ps, now) => {
    g.rounds = roundsFor(room, 'blind', 1); g.d = { hist: [] };
    sys(room, '안 보고 그리기! 각자 받은 제시어를 그리는데, 그리는 동안 내 그림이 안 보여요. 다 그리면 한 장씩 보면서 채팅으로 맞혀요', 'case');
    blindRound(room, g, now);
  };
  function blindRound(room, g, now) {
    const ws = shuffle(DRAW_POOL);
    players(room).forEach((p, i) => { g.sec[p.id] = { word: ws[i % ws.length] }; });
    g.phase = 'draw'; g.ends = now + T(room, 30) * S; g.d.pics = {}; g.d.queue = null; g.d.cur = -1;
    sys(room, `${g.round}/${g.rounds}라운드: 내 카드에서 제시어를 확인하고 그려요 (${fmtS(T(room, 30))}). 선은 안 보여요!`, 'q');
  }
  function blindShow(room, g, now) {
    if (!g.d.queue) { g.d.queue = shuffle(Object.keys(g.d.pics).filter(id => room.players[id] && g.d.pics[id].length)); g.d.cur = -1; }
    g.d.cur++;
    if (g.d.cur >= g.d.queue.length) { if (g.round < g.rounds) { g.round++; blindRound(room, g, now); } else finish(room, g, now); return; }
    const id = g.d.queue[g.d.cur];
    g.phase = 'guess'; g.ends = now + 25 * S; g.d.solved = '';
    g.d.show = { id, nick: nick(room, id), pic: g.d.pics[id] };
    sys(room, `${g.d.cur + 1}/${g.d.queue.length}번째 그림: ${nick(room, id)} 님 그림이에요. 뭘 그린 걸까요? 채팅으로 맞혀요 (25초)`, 'q');
  }
  function blindCheck(room, g, msg, now) {
    if (g.phase !== 'guess' || !g.d.show || g.d.solved || msg.from === g.d.show.id) return;
    const w = (g.sec[g.d.show.id] || {}).word || '';
    if (!w || !norm(msg.text).includes(norm(w))) return;
    g.d.solved = msg.from; addPts(g, msg.from, 30); addPts(g, g.d.show.id, 20);
    sys(room, `정답! ${msg.nick} 님이 '${w}'를 맞혔어요 (맞힌 사람 +30, 그린 사람 +20)`, 'verdict');
    (g.d.hist = g.d.hist || []).push({ nick: g.d.show.nick, word: w, pic: g.d.show.pic, by: msg.nick });
    g.ends = now + 3 * S;
  }
  function blindTimeout(room, g, now) {
    if (g.phase === 'draw') { blindShow(room, g, now); return; }
    if (!g.d.solved && g.d.show) { const w = (g.sec[g.d.show.id] || {}).word || ''; sys(room, `아무도 못 맞혔어요. 정답은 '${w}'였어요`, 'verdict'); g.d.hist.push({ nick: g.d.show.nick, word: w, pic: g.d.show.pic, by: '' }); }
    blindShow(room, g, now);
  }

  // 그림 전달 게임 (그림 → 글 → 그림 → ...)
  SETUP.relay = (room, g, ps, now) => {
    const ids = shuffle(ps.map(p => p.id)), ws = shuffle(DRAW_POOL);
    g.d = { ids, steps: Math.min(ids.length, 6), step: -1, chains: ids.map((id, i) => ({ start: ws[i], items: [] })), sub: {}, task: {} };
    sys(room, `그림 전달 게임! 처음엔 제시어를 그리고, 다음 사람은 그 그림만 보고 글로, 그다음 사람은 글만 보고 다시 그려요. ${g.d.steps}단계 뒤에 어떻게 변했는지 공개해요`, 'case');
    relayStep(room, g, now);
  };
  const relayDraw = k => k % 2 === 0;
  function relayStep(room, g, now) {
    const d = g.d;
    if (d.step >= 0) {   // 지난 단계 모으기
      d.ids.forEach((id, i) => {
        const ch = d.chains[(i + d.step) % d.ids.length], v = d.sub[id];
        ch.items.push(relayDraw(d.step) ? { kind: 'pic', by: id, nick: nick(room, id), pic: Array.isArray(v) ? v : [] } : { kind: 'text', by: id, nick: nick(room, id), text: typeof v === 'string' && v.trim() ? v.trim() : '(아무것도 못 씀)' });
        if (v) addPts(g, id, 5);
        if (!relayDraw(d.step) && typeof v === 'string' && norm(v) === norm(ch.start)) { addPts(g, id, 20); const prev = ch.items[ch.items.length - 2]; if (prev) addPts(g, prev.by, 20); }
      });
    }
    d.step++; d.sub = {};
    if (d.step >= d.steps) { d.task = {}; d.showi = -1; relayShow(room, g, now); return; }
    d.task = {};
    d.ids.forEach((id, i) => {
      const ch = d.chains[(i + d.step) % d.ids.length], last = ch.items[ch.items.length - 1];
      d.task[id] = relayDraw(d.step) ? { kind: 'draw', text: last ? last.text : ch.start, first: !last } : { kind: 'write', pic: last ? last.pic : [] };
    });
    g.phase = 'relay'; g.ends = now + (relayDraw(d.step) ? T(room, 60) : 30) * S;
    sys(room, `${d.step + 1}/${d.steps}단계: ${relayDraw(d.step) ? (d.step === 0 ? '내 카드의 제시어를 그려요' : '받은 글을 보고 그려요') : '받은 그림을 보고 무엇인지 글로 써요'} (${relayDraw(d.step) ? fmtS(T(room, 60)) : '30초'})`, 'q');
  }
  function relayShow(room, g, now) {
    g.d.showi++;
    if (g.d.showi >= g.d.chains.length) { finish(room, g, now); return; }
    g.phase = 'show'; g.ends = now + 15 * S;
    const ch = g.d.chains[g.d.showi], last = ch.items[ch.items.length - 1];
    sys(room, `${g.d.showi + 1}번째 이야기: 처음 제시어는 '${ch.start}'${last && last.kind === 'text' ? ` → 마지막은 '${last.text}'` : ''}`, 'reveal');
  }

  /* 비밀 입찰 */
  SETUP.bid = (room, g, ps, now) => {
    g.rounds = roundsFor(room, 'bid', 5);
    g.d = { items: shuffle(BID_ITEMS).slice(0, g.rounds).map(name => { const v = pick(BID_VALUES); const lo = Math.max(0, v - rnd(4) * 30); return { name, value: v, lo, hi: lo + 120 }; }),
      coins: {}, goods: {}, hist: [] };
    ps.forEach(p => { g.d.coins[p.id] = 300; g.d.goods[p.id] = 0; });
    sys(room, '비밀 입찰! 모두 300코인으로 시작해요. 가치를 모르는 물건에 몰래 값을 써요. 끝에 코인과 산 물건 가치를 합쳐요', 'case');
    bidAsk(room, g, now);
  };
  function bidAsk(room, g, now) {
    const it = g.d.items[g.round - 1];
    g.phase = 'answer'; g.ends = now + T(room, 20) * S; g.d.ans = {}; g.d.at = {};
    sys(room, `비밀 입찰 ${g.round}/${g.rounds}: '${it.name}' · 힌트: 가치는 ${it.lo}~${it.hi}코인 사이`, 'q');
  }
  function bidReveal(room, g, now) {
    const it = g.d.items[g.round - 1];
    const bids = Object.entries(g.d.ans).filter(([id]) => room.players[id]).map(([id, b]) => ({ id, bid: b, at: g.d.at[id] || 0 }))
      .sort((a, b) => b.bid - a.bid || a.at - b.at);
    const win = bids.length && bids[0].bid > 0 ? bids[0] : null;
    if (win) { g.d.coins[win.id] -= win.bid; g.d.goods[win.id] = (g.d.goods[win.id] || 0) + it.value; }
    sys(room, (win ? `낙찰: ${nick(room, win.id)} 님 ${win.bid}코인! '${it.name}'의 진짜 가치는 ${it.value}코인 (${it.value - win.bid >= 0 ? '+' : ''}${it.value - win.bid})`
      : `유찰! '${it.name}'의 진짜 가치는 ${it.value}코인이었어요`) + ' / 입찰: ' + (bids.map(b => nick(room, b.id) + ' ' + b.bid).join(', ') || '없음'), 'reveal');
    if (win && it.value - win.bid <= -100) g.log.push({ who: nick(room, win.id), text: `'${it.name}'을 ${win.bid}코인에 샀는데 가치 ${it.value}`, why: '비밀 입찰 대참사' });
    g.d.hist.push({ item: it.name, value: it.value, bids: bids.map(b => ({ nick: nick(room, b.id), bid: b.bid, win: win === b })) });
    g.phase = 'reveal'; g.ends = now + 5 * S;
  }
  function bidFinish(room, g, now) {
    Object.keys(g.d.coins).forEach(id => addPts(g, id, g.d.coins[id] + (g.d.goods[id] || 0) - 300));
    finish(room, g, now);
  }

  function teleAsk(room, g, now) {
    g.phase = 'answer'; g.ends = now + T(room, 30) * S; g.d.ans = {};
    sys(room, `텔레파시 ${g.round}/${g.rounds}: ${g.d.qs[g.round - 1][0]}`, 'q');
  }
  function teleReveal(room, g, now) {
    const groups = {};
    Object.entries(g.d.ans).forEach(([id, a]) => { const k = norm(a); (groups[k] = groups[k] || { label: a, ids: [] }).ids.push(id); });
    const list = Object.values(groups).sort((a, b) => b.ids.length - a.ids.length);
    list.forEach(gr => gr.ids.forEach(id => addPts(g, id, (gr.ids.filter(o => o !== id && (!g.teams || sameTeam(g, o, id))).length) * 10)));
    (g.d.hist = g.d.hist || []).push({ q: g.d.qs[g.round - 1][0], list: list.map(gr => ({ label: gr.label, nicks: gr.ids.map(i => nick(room, i)) })) });
    sys(room, list.length ? '답 공개: ' + list.map(gr => `${gr.label} (${gr.ids.map(i => nick(room, i)).join(', ')})`).join(' / ')
      : '아무도 답을 안 냈어요', 'reveal');
    g.phase = 'reveal'; g.ends = now + 6 * S;
  }

  function courtOpen(room, g, now) {
    const ids = g.d.order.filter(id => room.players[id]);
    const def = ids[(g.round - 1) % ids.length];
    const rest = shuffle(ids.filter(i => i !== def));
    const roles = { [def]: '피고인' };
    roles[rest[0]] = '검사';
    if (rest.length >= 3) { roles[rest[1]] = '변호사'; roles[rest[2]] = '판사'; rest.slice(3).forEach(i => { roles[i] = '배심원'; }); }
    else if (rest[1]) roles[rest[1]] = '판사';
    g.d.roles = roles; g.d.def = def; g.d.charge = pick(CHARGES);
    const t = T(room, 100); g.phase = 'talk'; g.ends = now + t * S;
    sys(room, `재판 ${g.round}/${g.rounds}: 피고인 ${nick(room, def)} / 죄목: ${g.d.charge}`, 'case');
    sys(room, '역할: ' + Object.entries(roles).map(([i, r]) => nick(room, i) + ' ' + r).join(', ') + ` / ${fmtS(t)} 변론 뒤 판결 투표`);
    // 룡 요청(12-24): 재판이 어떻게 진행되는지 단계로 보여 줘요
    const has = r => Object.values(roles).includes(r);
    g.d.stages = [['검사', '죄를 주장해요'], ['피고인', '변명해요'], has('변호사') && ['변호사', '피고인을 변호해요'],
      has('판사') && ['판사', '궁금한 걸 물어봐요 (모두 대답 가능)'], ['피고인', '최후 진술을 해요']].filter(Boolean);
    g.d.stageLen = Math.max(10, Math.floor(t / g.d.stages.length));
    courtStage(room, g, now, 0);
  }
  function courtStage(room, g, now, i) {
    g.d.stage = i; g.d.stageEnds = i >= g.d.stages.length - 1 ? g.ends : now + g.d.stageLen * S;
    const [who, what] = g.d.stages[i];
    const id = Object.keys(g.d.roles).find(x => g.d.roles[x] === who);
    sys(room, `${i + 1}단계: ${who}${id ? ' ' + nick(room, id) + ' 님' : ''}이 ${what}`, 'q');
  }
  function courtInfo(g) {
    if (!g || g.mode !== 'court' || !g.d.stages) return null;
    const i = g.d.stage | 0, st = g.d.stages[i] || [];
    return { stages: g.d.stages, stage: i, role: st[0], speaker: g.phase === 'talk' ? Object.keys(g.d.roles).find(x => g.d.roles[x] === st[0]) || '' : '', ends: g.d.stageEnds };
  }
  function courtVote(room, g, now) {
    const voters = Object.keys(g.d.roles).filter(i => ['판사', '배심원'].includes(g.d.roles[i]) && room.players[i]);
    const vs = voters.length ? voters : Object.keys(g.d.roles).filter(i => i !== g.d.def && room.players[i]);
    openVote(room, g, nick(room, g.d.def) + ' 님은 유죄일까요?', [{ id: 'g', label: '유죄' }, { id: 'n', label: '무죄' }], vs, 25, now);
  }
  function courtVerdict(room, g, now) {
    const t = tally(g);
    let guilty = t.best === 'g' && !t.tie;
    if (t.tie) { const judge = Object.keys(g.d.roles).find(i => g.d.roles[i] === '판사'); guilty = g.votes[judge] === 'g'; }
    const roleOf = r => Object.keys(g.d.roles).filter(i => g.d.roles[i] === r);
    const histRoles = Object.entries(g.d.roles).map(([i, r]) => nick(room, i) + ' ' + r).join(', ');
    if (guilty) {
      roleOf('검사').forEach(i => addPts(g, i, 50));
      const s = pick(SENTENCES);
      (g.d.hist = g.d.hist || []).push({ def: nick(room, g.d.def), charge: g.d.charge, roles: histRoles, guilty: true, sentence: s });
      sys(room, `판결: 유죄! ${nick(room, g.d.def)} 님 형벌은 "${s}"` + voteLine(room, g), 'verdict');
      g.log.push({ who: nick(room, g.d.def), text: `${g.d.charge} → 유죄, ${s}`, why: '재판 기록' });
    } else {
      addPts(g, g.d.def, 50); roleOf('변호사').forEach(i => addPts(g, i, 50));
      (g.d.hist = g.d.hist || []).push({ def: nick(room, g.d.def), charge: g.d.charge, roles: histRoles, guilty: false, sentence: '' });
      sys(room, `판결: 무죄! ${nick(room, g.d.def)} 님 풀려났어요` + voteLine(room, g), 'verdict');
      g.log.push({ who: nick(room, g.d.def), text: `${g.d.charge} → 무죄`, why: '재판 기록' });
    }
    Object.entries(g.votes).forEach(([v, o]) => { if ((o === 'g') === guilty) addPts(g, v, 10); });
    g.vote = null; g.phase = 'reveal'; g.ends = now + 6 * S;
  }


  /* ================= 채팅 판정 ================= */
  function onChat(room, msg, now) {
    const g = room.game;
    if (room.status !== 'play' || !g || g.phase === 'done') return msg;
    if (EVENTS_ON && g.event && now < g.event.ends) {
      if (g.event.type === 'mask') msg.mask = true;
      if (g.event.type === 'anon') msg.anon = true;
    }
    // 이모티콘·사진은 미션 판정만 하고, 금칙어·차례·변론에는 안 들어가요
    if (/^\[\[[ei]:[\w-]+\]\]$/.test(String(msg.text))) { if (room.mode === 'mission') missionCheck(room, g, msg); return msg; }
    if (room.mode === 'ban') banCheck(room, g, msg, now);
    if (room.mode === 'mission') missionCheck(room, g, msg);
    if (room.mode === 'taboo') tabooCheck(room, g, msg, now);
    if (room.mode === 'chain') chainCheck(room, g, msg, now);
    if (room.mode === 'blind') blindCheck(room, g, msg, now);
    if (room.mode === 'liar' || room.mode === 'draw') liarCheck(room, g, msg);
    // 라이어: 내 차례에 한 마디 하면 바로 다음 사람 차례
    if (room.mode === 'liar' && g.phase === 'talk' && g.d.order && !g.d.talkDone && msg.from === drawer(g)) {
      if (!msg.pushed) { room.chat.push(msg); msg.pushed = true; }
      (g.d.said = g.d.said || []).push({ by: msg.from, nick: msg.nick, text: String(msg.text).slice(0, 150) });
      g.d.turn++; talkTurn(room, g, now);
    }
    if ((room.mode === 'plead' || room.mode === 'debate') && g.phase === 'talk' && g.d.order && msg.from === g.d.order[g.d.turn]) {
      msg.spk = true;   // 말하는 사람의 말: 다른 사람이 웃김·반전·노잼을 누를 수 있어요
      (g.d.lines[msg.from] = g.d.lines[msg.from] || []).push(String(msg.text).slice(0, 150));
    }
    return msg;
  }

  function banCheck(room, g, msg, now) {
    const s = g.sec[msg.from]; if (!s || !s.word || g.phase !== 'talk') return;
    if (!norm(msg.text).includes(norm(s.word))) return;
    const said = s.word;
    addPts(g, msg.from, -30); s.caught++;
    // 유도한 사람: 바로 앞에 말한 다른 사람(30초 안)
    let lure = null;
    for (let i = room.chat.length - 1; i >= 0; i--) {
      const m = room.chat[i];
      if (now - m.t > 30 * S) break;
      if (!m.sys && m.ch !== 'free' && m.from !== msg.from && room.players[m.from]) { lure = sameTeam(g, m.from, msg.from) ? null : m.from; break; }
    }
    if (lure) addPts(g, lure, 30);
    const used = Object.values(g.sec).map(x => x.word);
    s.word = pick(BAN_WORDS.filter(w => !used.includes(w)));
    if (g.d.words) (g.d.words[msg.from] = g.d.words[msg.from] || []).push(s.word);
    (g.d.hist = g.d.hist || []).push({ who: msg.nick, text: msg.text, word: said, lure: lure ? nick(room, lure) : '' });
    msg.caught = true;
    g.log.push({ who: msg.nick, text: msg.text, why: `금칙어 '${said}'` });
    room.chat.push(msg); msg.pushed = true;
    sys(room, `뿡! ${msg.nick} 님 금칙어는 '${said}'였어요 (벌금 -30${lure ? `, ${nick(room, lure)} 님 +30` : ''}). 새 금칙어가 배정됐어요`, 'fart', msg.from);
  }

  function missionCheck(room, g, msg) {
    Object.entries(g.sec).forEach(([id, s]) => {
      if (s.done || id === msg.from) return;
      const m = MISSIONS.find(x => x.id === s.mission);
      if (!m.test(msg.text, nick(room, id))) return;
      s.n++;
      if (s.n >= m.need) { s.done = true; g.d.doneN = (g.d.doneN || 0) + 1; sys(room, '누군가 비밀 미션을 성공했어요!', 'mission'); }
    });
  }

  /* ================= 버튼 행동 ================= */
  function act(room, pid, type, data, now) {
    if (typeof data === 'string' && badWord(data)) return;
    const g = room.game; if (!g || room.status !== 'play') return;
    const s = g.sec[pid];
    if (type === 'pin') {
      const m = room.chat.find(x => x.id === data);
      if (!m || m.sys || m.pinned) return;
      m.pinned = true;
      g.log.push({ who: m.nick, text: m.text, why: nick(room, pid) + ' 님이 박제' });
      sys(room, `${nick(room, pid)} 님이 ${m.anon ? '누군가' : m.nick} 님의 말을 흑역사로 박제했어요`);
      return;
    }
    if (g.phase === 'done') return;
    if (type === 'stop' && pid === room.host) {
      if (room.mode === 'mission') Object.entries(g.sec).forEach(([id, x]) => { if (x.done) addPts(g, id, 100); });
      sys(room, '방장이 게임을 끝냈어요'); finish(room, g, now); return;
    }
    if (type === 'banword' && room.mode === 'ban' && g.phase === 'pick' && g.d.pickFor && g.d.pickFor[pid]) {
      const w = banOk(data), tg = g.d.pickFor[pid]; if (!w || !g.sec[tg]) return;
      const first = !g.sec[tg].word;
      g.sec[tg].word = w; g.d.by[tg] = pid;
      const n = Object.keys(g.sec).filter(id => room.players[id]).length;
      if (first) sys(room, `${nick(room, pid)} 님 금칙어 제출 (${banPicked(room, g)}/${n})`);
      if (banPicked(room, g) >= n) { sys(room, '모두 정했어요! 시작!', 'start'); banGo(room, g, now); }
      return;
    }
    if (type === 'side' && room.mode === 'debate' && g.phase === 'side' && (data === 'pro' || data === 'con') && g.d.order && g.d.order.includes(pid)) {
      const first = !g.d.sides[pid]; g.d.sides[pid] = data;
      if (first) sys(room, `${nick(room, pid)} 님 선택 완료 (${Object.keys(g.d.sides).length}/2)`);
      if (g.d.order.every(id => g.d.sides[id] || !room.players[id])) debateSides(room, g, now);
      return;
    }
    if (type === 'reroll' && s && s.reroll > 0 && room.mode === 'ban' && g.phase === 'talk') {
      const used = Object.values(g.sec).map(x => x.word);
      s.word = pick(BAN_WORDS.filter(w => !used.includes(w))); s.reroll--;
      if (g.d.words) (g.d.words[pid] = g.d.words[pid] || []).push(s.word);
      sys(room, nick(room, pid) + ' 님이 금칙어 변경권을 썼어요');
    }
    if (type === 'fake' && s && s.fake > 0 && room.mode === 'ban' && g.phase === 'talk' && room.players[data] && data !== pid) {
      s.fake--;
      g.log.push({ who: nick(room, pid), text: nick(room, data) + ' 님에게 가짜 뿡', why: '페이크' });
      sys(room, `뿡! ${nick(room, data)} 님이 금칙어를 말했어요!`, 'fart', data);
    }
    if (type === 'answer' && room.mode === 'tele' && g.phase === 'answer') {
      const a = String(data || '').trim().slice(0, 30); if (!a) return;
      const first = !(pid in g.d.ans);
      g.d.ans[pid] = a;
      if (first) sys(room, `${nick(room, pid)} 님 답 제출 (${Object.keys(g.d.ans).length}/${players(room).length})`);
    }
    if (type === 'text' && (room.mode === 'worst' || room.mode === 'fake') && g.phase === 'answer' && room.players[pid]) {
      const t = String(data || '').trim().slice(0, room.mode === 'fake' ? 150 : 100); if (!t) return;
      const first = !(pid in g.d.ans); g.d.ans[pid] = t;
      const need = players(room).length;
      if (first) sys(room, `${nick(room, pid)} 님 제출 (${Object.keys(g.d.ans).length}/${need})`);
    }
    if (type === 'text' && (room.mode === 'liar' || room.mode === 'draw') && g.phase === 'guess' && pid === g.d.liar) {
      g.d.guess = String(data || '').trim().slice(0, 20); if (g.d.guess) liarDone(room, g, now, true);
    }
    // 그림 라이어: 지금 그리는 사람의 한 획. 점은 0~1000 정수, 한 획 200점, 한 차례 20획까지
    if (type === 'stroke' && room.mode === 'draw' && g.phase === 'draw' && drawer(g) === pid && data && Array.isArray(data.pts)) {
      const mine = g.d.strokes.filter(x => x.by === pid && x.turn === g.d.turn).length;
      if (mine >= 20 || g.d.strokes.length >= 400) return;
      const pts = data.pts.slice(0, 200).map(q => [Math.max(0, Math.min(1000, Math.round(+q[0] || 0))), Math.max(0, Math.min(1000, Math.round(+q[1] || 0)))]);
      if (pts.length) g.d.strokes.push({ by: pid, turn: g.d.turn, color: (room.players[pid] || {}).color || '#0a1633', w: [4, 8, 14].includes(data.w) ? data.w : 8, pts });
    }
    if (type === 'undo' && room.mode === 'draw' && g.phase === 'draw' && drawer(g) === pid) {
      for (let i = g.d.strokes.length - 1; i >= 0; i--) if (g.d.strokes[i].by === pid && g.d.strokes[i].turn === g.d.turn) { g.d.strokes.splice(i, 1); break; }
    }
    if (type === 'drawn' && room.mode === 'draw' && g.phase === 'draw' && drawer(g) === pid) { g.d.turn++; drawTurn(room, g, now); }
    if (type === 'guess' && room.mode === 'who' && g.phase === 'final' && g.sec[pid] && !g.sec[pid].done && !(g.d.fin || {})[pid]) {
      const t = String(data || '').trim().slice(0, 20); if (!t) return;
      g.d.fin = Object.assign({}, g.d.fin, { [pid]: t });
      sys(room, `${nick(room, pid)} 님 마지막 찍기 완료`);
      if (Object.keys(g.sec).filter(id => room.players[id] && !g.sec[id].done).every(id => g.d.fin[id])) whoFinal(room, g, now);
      return;
    }
    if (type === 'wans' && room.mode === 'who' && g.phase === 'talk' && WHO_ANS.includes(data) && room.players[pid]) {
      const q = g.d.q;
      if (q && q.target !== pid) return;   // 차례대로일 때는 질문받은 사람만
      if (q && q.answered === data) return;
      if (q) q.answered = data;
      sys(room, q ? `${nick(room, pid)} 님의 대답 → ${nick(room, q.asker)}: ${data}` : `${nick(room, pid)} 님의 대답: ${data}`, 'q');
      return;
    }
    if (room.mode === 'mafia' && g.phase === 'night' && ['mkill', 'msave', 'mcheck', 'mnews', 'mfart'].includes(type) && g.sec[pid] && g.sec[pid].alive) {
      const t = String(data || ''), role = g.sec[pid].role, step = nightRole(g);
      if (!g.sec[t] || !g.sec[t].alive || !room.players[t]) return;
      if (type === 'mkill' && step === '마피아' && looksMafia(g, pid) && !isMafia(g, t)) g.d.picks = Object.assign({}, g.d.picks, { [pid]: t });
      else if (type === 'mcheck' && step === '경찰' && role === '경찰' && t !== pid) g.d.check = t;
      else if (type === 'msave' && step === '의사' && role === '의사') g.d.save = t;
      else if (type === 'mnews' && step === '기자' && role === '기자' && !g.d.newsUsed && t !== pid) g.d.news = t;
      else if (type === 'mfart' && step === '방귀쟁이' && role === '방귀쟁이' && t !== pid) g.d.fart = t;
      else return;
      if (mafiaStepDone(room, g)) g.ends = Math.min(g.ends, now + 2 * S);   // 다 고르면 곧 다음 순서
      return;
    }
    // 암살자: 낮에 하루 한 번, 한 사람의 직업을 맞히면 바로 처형. 틀리면 암살자가 죽어요 (룡 요청 12-24)
    if (type === 'massn' && room.mode === 'mafia' && g.phase === 'talk' && g.sec[pid] && g.sec[pid].alive && g.sec[pid].role === '암살자' && g.d.assn !== pid && data) {
      const t = String(data.id || ''), guess = String(data.role || '');
      if (!g.sec[t] || !g.sec[t].alive || t === pid || !ROLE_TEAM[guess]) return;
      g.d.assn = pid;
      if (g.sec[t].role === guess) { mafiaKill(room, g, t, `암살자에게 직업(${guess})을 들켜 처형됨`); sys(room, `암살! 누군가 ${nick(room, t)} 님의 직업 '${guess}'을(를) 맞혀서 처형했어요`, 'fart', t); }
      else { mafiaKill(room, g, pid, '암살에 실패해서 죽음'); sys(room, `암살 실패! ${nick(room, pid)} 님이 ${nick(room, t)} 님의 직업을 틀려서 대신 죽었어요. ${nick(room, pid)} 님은 암살자였어요`, 'fart', pid); }
      mafiaWin(room, g, now);
      return;
    }
    if (type === 'pic' && room.players[pid]) {
      if (room.mode === 'doodle' && g.phase === 'draw') { g.d.pics[pid] = sanePic(data); if (allSent(room, g, g.d.pics)) g.ends = Math.min(g.ends, now + 2 * S); return; }
      if (room.mode === 'blind' && g.phase === 'draw') { g.d.pics[pid] = sanePic(data); if (allSent(room, g, g.d.pics)) g.ends = Math.min(g.ends, now + 2 * S); return; }
      if (room.mode === 'relay' && g.phase === 'relay' && (g.d.task[pid] || {}).kind === 'draw') { g.d.sub[pid] = sanePic(data); if (allSent(room, g, g.d.sub)) g.ends = Math.min(g.ends, now + 2 * S); return; }
      return;
    }
    if (type === 'ptext' && room.players[pid]) {
      const t = String(data || '').trim().slice(0, 40);
      if (room.mode === 'doodle' && g.phase === 'draw') { g.d.titles[pid] = t.slice(0, 20); return; }
      if (room.mode === 'relay' && g.phase === 'relay' && (g.d.task[pid] || {}).kind === 'write' && t) { g.d.sub[pid] = t; if (allSent(room, g, g.d.sub)) g.ends = Math.min(g.ends, now + 2 * S); return; }
      return;
    }
    if (type === 'cno' && room.mode === 'chain' && g.phase === 'talk' && room.players[pid]) {
      const last = g.d.chain[g.d.chain.length - 1];
      if (!last || !last.by || last.by === pid || (data | 0) !== g.d.chain.length || last.cno.includes(pid)) return;
      last.cno.push(pid);
      const others = players(room).filter(p => p.id !== last.by).length, need = Math.max(2, Math.ceil(others / 2));
      sys(room, `${nick(room, pid)} 님: '${last.word}' 그런 말 없어! (${last.cno.length}/${need})`);
      if (last.cno.length >= need && g.d.alive.includes(last.by)) { g.d.used = g.d.used.filter(w => w !== last.word); if (last.pts) addPts(g, last.by, -last.pts); chainOut(room, g, last.by, `'${last.word}'${josa(last.word, '은', '는').slice(last.word.length)} 없는 말`, now); }
      return;
    }
    if (type === 'cnext' && room.mode === 'court' && g.phase === 'talk' && g.d.stages) {
      const ci = courtInfo(g), role = g.d.roles[pid];
      if (!(ci.speaker === pid || role === '판사')) return;
      sys(room, `${nick(room, pid)} 님: 다 말했어요`);
      if (g.d.stage < g.d.stages.length - 1) courtStage(room, g, now, g.d.stage + 1);
      else g.ends = now;
      return;
    }
    if (type === 'wdone' && room.mode === 'who' && g.phase === 'talk' && g.d.q && g.d.q.asker === pid) {
      sys(room, `${nick(room, pid)} 님: 다 들었어요! 다음 차례로`);
      whoTurn(room, g, now); return;
    }
    if (type === 'guess' && room.mode === 'who' && g.phase === 'talk') {
      const t = String(data || '').trim().slice(0, 20); if (t) whoGuess(room, g, pid, t);
      if (Object.values(g.sec).filter((x, i) => room.players[Object.keys(g.sec)[i]]).every(x => x.done)) finish(room, g, now);
    }
    if (type === 'bid' && room.mode === 'bid' && g.phase === 'answer' && room.players[pid]) {
      const n = Math.floor(+data); if (!(n >= 0) || n > (g.d.coins[pid] || 0)) return;
      const first = !(pid in g.d.ans); g.d.ans[pid] = n; g.d.at[pid] = now;
      if (first) sys(room, `${nick(room, pid)} 님 입찰 완료 (${Object.keys(g.d.ans).length}/${players(room).length})`);
    }
    // 소설: 쓰는 사람이 지금 몇 글자째인지 / 기다리는 사람의 단어 찍기 / 공개된 문장에 반응
    if (type === 'ntype' && room.mode === 'novel' && g.phase === 'write' && novelWriter(g) === pid) { g.d.typing = Math.max(0, Math.min(150, data | 0)); }
    if (type === 'nguess' && room.mode === 'novel' && g.phase === 'write' && novelWriter(g) !== pid && room.players[pid]) {
      const w = String(data || '').trim().slice(0, 10); if (!norm(w)) return;
      const first = !(g.d.guess || {})[pid]; g.d.guess = Object.assign({}, g.d.guess, { [pid]: w });
      if (first) sys(room, `${nick(room, pid)} 님이 다음 문장에 나올 단어를 찍었어요`);
    }
    if (type === 'nreact' && room.mode === 'novel' && (g.phase === 'story' || g.phase === 'vote') && data && NOVEL_REACTS.includes(data.k)) {
      const i = data.i | 0, l = g.d.lines[i];
      if (l && l.by && l.by !== pid && i < g.d.shown) {
        g.d.reacts = g.d.reacts || {}; const cur = g.d.reacts[i] = g.d.reacts[i] || {};
        NOVEL_REACTS.forEach(k => { cur[k] = (cur[k] || []).filter(x => x !== pid); });
        cur[data.k].push(pid);
      }
    }
    if (type === 'mreact' && (room.mode === 'plead' || room.mode === 'debate') && g.phase !== 'done' && data && MSG_REACTS.includes(data.k)) {
      const m = room.chat.find(x => x.id === data.id && !x.sys);
      if (m && m.spk && m.from !== pid && room.players[pid]) {
        g.d.mr = g.d.mr || {};
        const o = g.d.mr[m.id] = g.d.mr[m.id] || { text: String(m.text).slice(0, 60), nick: m.nick, k: {} };
        MSG_REACTS.forEach(k => { o.k[k] = (o.k[k] || []).filter(x => x !== pid); });
        o.k[data.k].push(pid);
      }
    }
    if (type === 'dreact' && room.mode === 'draw' && g.phase === 'draw' && DRAW_REACTS.includes(data) && drawer(g) !== pid && room.players[pid]) {
      g.d.dr = g.d.dr || {};
      const o = g.d.dr[g.d.turn] = g.d.dr[g.d.turn] || { by: drawer(g), k: {} };
      DRAW_REACTS.forEach(k => { o.k[k] = (o.k[k] || []).filter(x => x !== pid); });
      o.k[data].push(pid);
    }
    if (type === 'line' && room.mode === 'novel' && g.phase === 'write' && novelWriter(g) === pid) {
      const t = String(data || '').trim().slice(0, 150); if (!t || !novelHas(t, g.d.need)) return;   // 룡 요청(12-24): 한 문장 150자까지
      novelAdd(room, g, pid, t, now);
    }
    if (type === 'vote' && g.phase === 'vote' && g.vote && g.vote.voters.includes(pid) && g.vote.opts.some(o => o.id === data && o.by !== pid)) {
      const first = !(pid in g.votes);
      g.votes[pid] = data;
      if (first) sys(room, `${room.voteAnon !== false ? '누군가' : nick(room, pid) + ' 님이'} 투표했어요 (${Object.keys(g.votes).length}/${g.vote.voters.length})`);
    }
  }

  /* ================= 시간 흐름 (방장 기기에서 1초마다) ================= */
  function tick(room, now) {
    const g = room.game;
    // 여러 판: 한 판이 끝나고 12초 뒤 다음 판 (점수는 합쳐져요)
    if (room.status === 'play' && g && g.phase === 'done' && g.nextAt && now >= g.nextAt) {
      room.setNo = g.set.no + 1; room.lastGame = g; start(room, now); return true;
    }
    if (room.status !== 'play' || !g || g.phase === 'done') return false;
    let changed = false;
    // 봇 행동
    players(room).filter(p => p.bot).forEach(b => { if (botAct(room, g, b, now)) changed = true; });

    // 방해 이벤트
    if (g.event && now >= g.event.ends) { g.event = null; sys(room, '이벤트 끝'); changed = true; }
    // 룡 요청(12-24): 글자 가림·이름 숨김 같은 방해 이벤트는 모두 뺐어요. 메시지는 늘 그대로 보여요
    if (EVENTS_ON && !g.event && now >= g.nextEvent && g.phase !== 'pick' && g.phase !== 'side' && g.phase !== 'vote' && g.phase !== 'reveal' && g.phase !== 'story' && g.phase !== 'guess') {
      const type = pick(Object.keys(EVENTS));
      g.event = { type, ends: now + 20 * S }; g.nextEvent = now + (45 + rnd(20)) * S;
      sys(room, `이벤트! ${EVENTS[type].name}: ${EVENTS[type].text}`, 'event'); changed = true;
    }

    if (room.mode === 'novel' && g.phase === 'write' && !room.players[novelWriter(g)]) { novelTurn(room, g, now); changed = true; }
    const all = players(room).length;
    const needAns = all;
    if (room.mode === 'who' && g.phase === 'talk' && Object.keys(g.sec).filter(id => room.players[id]).every(id => g.sec[id].done)) { finish(room, g, now); return true; }
    if (room.mode === 'chain' && g.phase === 'talk' && g.d.alive) { const gone = g.d.alive.filter(id => !room.players[id]); if (gone.length) { gone.forEach(id => chainOut(room, g, id, '나감', now)); return true; } }
    if (room.mode === 'court' && g.phase === 'talk' && g.d.stages && g.d.stage < g.d.stages.length - 1 && now >= g.d.stageEnds) { courtStage(room, g, now, g.d.stage + 1); changed = true; }
    if (room.mode === 'who' && g.phase === 'talk' && g.d.order) {
      const q = g.d.q;
      if (!q || now >= q.ends || !room.players[q.asker] || !room.players[q.target] || (g.sec[q.asker] || {}).done) { whoTurn(room, g, now); changed = true; }
    }
    const early = (g.phase === 'answer' && Object.keys(g.d.ans || {}).length >= needAns) ||
      (g.phase === 'vote' && g.vote && Object.keys(g.votes).length >= g.vote.voters.length);
    if (!(g.ends && now >= g.ends) && !early) return changed;

    const m = room.mode;
    if (m === 'ban' && g.phase === 'pick') { sys(room, '시간 끝! 못 정한 금칙어는 랜덤으로 넣었어요', 'start'); banGo(room, g, now); }
    else if (m === 'ban') finish(room, g, now);
    else if (m === 'mission') {
      Object.entries(g.sec).forEach(([id, s]) => { if (s.done) addPts(g, id, 100); });
      sys(room, '미션 공개: ' + Object.entries(g.sec).map(([id, s]) =>
        `${nick(room, id)} "${MISSIONS.find(x => x.id === s.mission).text}" ${s.done ? '성공' : '실패'}`).join(' / '), 'reveal');
      finish(room, g, now);
    } else if (m === 'tele') {
      if (g.phase === 'answer') teleReveal(room, g, now);
      else if (g.round < g.rounds) { g.round++; teleAsk(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'court') {
      if (g.phase === 'talk') courtVote(room, g, now);
      else if (g.phase === 'vote') courtVerdict(room, g, now);
      else if (g.round < g.rounds) { g.round++; courtOpen(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'liar' || m === 'draw') {
      if (g.phase === 'draw') { g.d.turn++; drawTurn(room, g, now); }
      else if (g.phase === 'talk' && m === 'liar' && g.d.order && !g.d.talkDone) { g.d.turn++; talkTurn(room, g, now); }
      else if (g.phase === 'talk') liarVote(room, g, now);
      else if (g.phase === 'vote') liarVerdict(room, g, now);
      else if (g.phase === 'guess') liarDone(room, g, now, true);
      else if (g.round < g.rounds) { g.round++; liarOpen(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'debate' && g.phase === 'side') { debateSides(room, g, now);
    } else if (m === 'plead' || m === 'debate') {
      if (g.phase === 'talk') { g.d.turn++; speakTurn(room, g, now); }
      else if (g.phase === 'vote') speakResult(room, g, now);
      else if (m === 'debate' && g.round < g.rounds) { g.round++; debateOpen(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'doodle') {
      if (g.phase === 'draw') doodleVote(room, g, now);
      else if (g.phase === 'vote') doodleReveal(room, g, now);
      else doodleNext(room, g, now);
    } else if (m === 'blind') blindTimeout(room, g, now);
    else if (m === 'relay') { if (g.phase === 'relay') relayStep(room, g, now); else relayShow(room, g, now); }
    else if (m === 'mafia') {
      if (g.phase === 'night') mafiaNightStep(room, g, now);
      else if (g.phase === 'talk') mafiaVote(room, g, now);
      else if (g.phase === 'defense') { const al = mAlive(room, g).filter(id => id !== g.d.nominee); g.d.step = 'final'; openVote(room, g, `${nick(room, g.d.nominee)} 님을 처형할까요?`, [{ id: 'y', label: '처형' }, { id: 'n', label: '살려 주기' }], al, 15, now); }
      else if (g.phase === 'vote') mafiaVoteEnd(room, g, now);
    } else if (m === 'chain') { if (g.phase === 'talk') chainOut(room, g, chainCur(g), '시간 초과', now); }
    else if (m === 'who' && g.phase === 'final') whoFinal(room, g, now);
    else if (m === 'who' && Object.keys(g.sec).some(id => room.players[id] && !g.sec[id].done)) { sys(room, '질문 시간 끝!', 'start'); whoFinalStart(room, g, now); }
    else if (m === 'who') {
      sys(room, '시간 끝! 정체 공개: ' + Object.entries(g.sec).filter(([id]) => room.players[id]).map(([id, x]) => nick(room, id) + ' = ' + x.who).join(', '), 'reveal');
      finish(room, g, now);
    } else if (m === 'bid') {
      if (g.phase === 'answer') bidReveal(room, g, now);
      else if (g.round < g.rounds) { g.round++; bidAsk(room, g, now); }
      else bidFinish(room, g, now);
    } else if (m === 'worst') {
      if (g.phase === 'answer') worstVote(room, g, now);
      else if (g.phase === 'vote') worstVerdict(room, g, now);
      else if (g.round < g.rounds) { g.round++; worstAsk(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'taboo') {
      if (g.phase === 'talk') {
        const w = TABOO[g.d.words[g.round - 1]];
        sys(room, `시간 끝! 제시어는 '${w[0]}'였어요`, 'reveal');
        tabooEnd(room, g, now, '아무도 못 맞힘', '', false);
      } else if (g.round < g.rounds) { g.round++; tabooTurn(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'fake') {
      if (g.phase === 'answer') fakeVote(room, g, now);
      else if (g.phase === 'vote') fakeVerdict(room, g, now);
      else if (g.round < g.rounds) { g.round++; fakeAsk(room, g, now); }
      else finish(room, g, now);
    } else if (m === 'novel') {
      if (g.phase === 'write') {
        const w = novelWriter(g);
        // 룡 요청(12-24): 쓰다가 꼭 넣을 말을 못 넣었으면 한 번 15초 더 줘요
        if (g.d.need && (g.d.typing | 0) > 0 && g.d.extTurn !== g.d.turn) {
          g.d.extTurn = g.d.turn; g.ends = now + 15 * S;
          sys(room, `${nick(room, w)} 님, '${g.d.need}'을(를) 넣어야 넘어가요! 15초 더 줄게요`, 'q');
          return true;
        }
        novelAdd(room, g, w, '(' + nick(room, w) + ' 님은 아무 말도 못 하고 방구만 뀌었다.)', now, true);
      } else if (g.phase === 'story') {
        const l = g.d.lines[g.d.shown];
        if (l) { sys(room, (g.d.shown ? `${g.d.shown}. ` : '') + l.text + (l.by ? ` (${l.nick})` : ''), 'story'); g.d.shown++; g.ends = now + 3.5 * S; }
        else novelVote(room, g, now);
      } else if (g.phase === 'vote') novelVerdict(room, g, now);
    }
    return true;
  }

  function botAct(room, g, b, now) {
    const botPic = () => { const pts = []; let x = 200 + rnd(600), y = 200 + rnd(600); for (let i = 0; i < 12; i++) { x = Math.max(50, Math.min(950, x + rnd(120) - 60)); y = Math.max(50, Math.min(950, y + rnd(120) - 60)); pts.push([x, y]); } return [{ c: pick(PEN_COLORS), w: 8, pts }]; };
    if ((room.mode === 'doodle' || room.mode === 'blind') && g.phase === 'draw' && !g.d.pics[b.id] && Math.random() < 0.08) { if (room.mode === 'doodle') act(room, b.id, 'ptext', pick(['외계인 고양이', '화난 감자', '우주 라면', '내 얼굴']), now); act(room, b.id, 'pic', botPic(), now); return true; }
    if (room.mode === 'blind' && g.phase === 'guess' && g.d.show && g.d.show.id !== b.id && !g.d.solved && Math.random() < 0.05) { chatAs(room, b, Math.random() < 0.3 ? (g.sec[g.d.show.id] || {}).word || '몰라' : pick(DRAW_POOL), now, 'game'); return true; }
    if (room.mode === 'relay' && g.phase === 'relay' && g.d.task[b.id] && !g.d.sub[b.id] && Math.random() < 0.1) { if (g.d.task[b.id].kind === 'draw') act(room, b.id, 'pic', botPic(), now); else act(room, b.id, 'ptext', pick(DRAW_POOL.concat(['모르겠다', '이상한 감자', '날아가는 무언가'])), now); return true; }
    if (room.mode === 'mafia' && g.sec[b.id] && g.sec[b.id].alive) {
      const al = mAlive(room, g).filter(id => id !== b.id), role = g.sec[b.id].role;
      const step = nightRole(g);
      if (g.phase === 'night' && Math.random() < 0.3 && al.length) {
        if (step === '마피아' && looksMafia(g, b.id) && !g.d.picks[b.id]) { const ts = al.filter(id => !isMafia(g, id)); if (ts.length) { act(room, b.id, 'mkill', pick(ts), now); return true; } }
        if (step === '의사' && role === '의사' && !g.d.save) { act(room, b.id, 'msave', pick(al.concat(b.id)), now); return true; }
        if (step === '경찰' && role === '경찰' && !g.d.check) { act(room, b.id, 'mcheck', pick(al), now); return true; }
        if (step === '기자' && role === '기자' && !g.d.news && !g.d.newsUsed) { act(room, b.id, 'mnews', pick(al), now); return true; }
        if (step === '방귀쟁이' && role === '방귀쟁이' && !g.d.fart) { act(room, b.id, 'mfart', pick(al), now); return true; }
      }
      if (g.phase === 'vote' && g.vote && g.vote.voters.includes(b.id) && !(b.id in g.votes) && Math.random() < 0.15) { const os = g.vote.opts.filter(o => o.by !== b.id); if (os.length) { act(room, b.id, 'vote', pick(os).id, now); return true; } }
      if (g.phase === 'talk' && Math.random() < 0.03) { chatAs(room, b, pick(['나 진짜 시민이야', '어제 조용하던 사람이 수상해', '난 의사 아님 ㅋㅋ', '누가 마피아야 솔직히 말해', '투표 누구 할 거야?']), now); return true; }
    }
    if (room.mode === 'chain' && g.phase === 'talk' && g.d.alive && chainCur(g) === b.id && Math.random() < 0.3) {
      const need = chainNeed(g), ws = CHAIN_WORDS.filter(w => need.includes(w[0]) && !g.d.used.includes(w));
      if (ws.length && Math.random() < 0.85) { chatAs(room, b, pick(ws), now, 'game'); return true; }
      return false;
    }
    if (room.mode === 'debate' && g.phase === 'side') {
      if (g.d.order.includes(b.id) && !g.d.sides[b.id] && Math.random() < 0.25) { act(room, b.id, 'side', Math.random() < 0.5 ? 'pro' : 'con', now); return true; }
      return false;
    }
    if (room.mode === 'ban' && g.phase === 'pick') {
      const tg = g.d.pickFor && g.d.pickFor[b.id];
      if (tg && g.sec[tg] && !g.sec[tg].word && Math.random() < 0.2) { act(room, b.id, 'banword', pick(BAN_WORDS), now); return true; }
      return false;
    }
    if (room.mode === 'novel' && g.phase === 'write' && novelWriter(g) === b.id && Math.random() < 0.25) {
      const need = g.d.need, line = pick(NOVEL_BOT);
      act(room, b.id, 'line', need ? `그때 ${josa(need, '이', '가')} 나타났다. ${line}`.slice(0, 60) : line, now); return true;
    }
    if (room.mode === 'taboo' && g.phase === 'talk') {
      const w = TABOO[g.d.words[g.round - 1]];
      if (tabooDesc(g) === b.id && g.d.hint < 2 && Math.random() < 0.15) { chatAs(room, b, w[2][g.d.hint++], now); return true; }
      if (tabooDesc(g) !== b.id && g.d.hint > 0 && Math.random() < 0.04) { chatAs(room, b, Math.random() < 0.5 ? w[0] + '?' : '음... 모르겠다', now); return true; }
      return false;
    }
    if ((room.mode === 'plead' || room.mode === 'debate') && g.phase === 'talk' && g.d.order[g.d.turn] === b.id && g.d.botSaid < 2 && Math.random() < 0.2) {
      g.d.botSaid++;
      const pool = (room.mode === 'plead' ? PLEAD_BOT : DEBATE_BOT[g.d.turn === 0 ? 'A' : 'B']).filter(x => !(g.d.lines[b.id] || []).includes(x));
      chatAs(room, b, pick(pool.length ? pool : PLEAD_BOT), now); return true;
    }
    if ((room.mode === 'liar' || room.mode === 'draw') && g.phase === 'guess' && b.id === g.d.liar && Math.random() < 0.3) {
      act(room, b.id, 'text', Math.random() < 0.4 ? g.d.topics[g.round - 1][1] : pick(LIAR_WORDS[g.d.cat]), now); return true;
    }
    // 그림 라이어 봇: 구불구불한 선 몇 개 긋고 끝내기
    if (room.mode === 'draw' && g.phase === 'draw' && drawer(g) === b.id && Math.random() < 0.35) {
      const n = g.d.strokes.filter(x => x.by === b.id && x.turn === g.d.turn).length;
      if (n >= 2 + rnd(2)) { act(room, b.id, 'drawn', null, now); return true; }
      let x = 200 + rnd(600), y = 200 + rnd(600); const pts = [];
      for (let i = 0; i < 25; i++) { x = Math.max(20, Math.min(980, x + rnd(81) - 40)); y = Math.max(20, Math.min(980, y + rnd(81) - 40)); pts.push([x, y]); }
      act(room, b.id, 'stroke', { pts, w: 8 }, now); return true;
    }
    if (room.mode === 'liar' && g.phase === 'talk' && !g.d.talkDone && g.d.order && drawer(g) === b.id && Math.random() < 0.3) {
      const s0 = g.sec[b.id];
      chatAs(room, b, s0.liar ? pick(['음 그거 다들 알지?', '나도 좋아해 그거', '자주 보는 거 아님?']) : pick(['나 어제 그거 봤어', '이거 생각보다 크지 않아?', '난 이거 별로', '어릴 때 많이 봤던 거']), now); return true;
    }
    if (room.mode === 'who' && g.phase === 'talk' && g.sec[b.id] && !g.sec[b.id].done) {
      if (Math.random() < 0.05) { chatAs(room, b, pick(WHO_BOT_Q), now); return true; }
      if (Math.random() < 0.03) { act(room, b.id, 'guess', Math.random() < 0.4 ? g.sec[b.id].who : pick(WHO_LIST), now); return true; }
    }
    if (room.mode === 'who' && g.phase === 'talk' && g.d.q && g.d.q.target === b.id && !g.d.q.answered && Math.random() < 0.2) { act(room, b.id, 'wans', pick(WHO_ANS), now); return true; }
    if (room.mode === 'who' && g.phase === 'final' && g.sec[b.id] && !g.sec[b.id].done && !(g.d.fin || {})[b.id] && Math.random() < 0.2) { act(room, b.id, 'guess', Math.random() < 0.3 ? g.sec[b.id].who : pick(WHO_LIST), now); return true; }
    if (Math.random() > 0.12) return false;
    if (g.phase === 'answer' && room.mode === 'bid' && !(b.id in g.d.ans)) {
      const it = g.d.items[g.round - 1]; act(room, b.id, 'bid', Math.min(g.d.coins[b.id] || 0, rnd(Math.floor(it.hi * 0.8) + 1)), now); return true;
    }
    if (g.phase === 'vote' && (room.mode === 'liar' || room.mode === 'draw') && g.vote && g.vote.voters.includes(b.id) && !(b.id in g.votes)) {
      const others = g.vote.opts.filter(x => x.by !== b.id);
      const o = Math.random() < 0.4 && g.d.liar !== b.id ? g.d.liar : pick(others).id; act(room, b.id, 'vote', o, now); return true;
    }
    if (g.phase === 'answer' && room.mode === 'worst' && !(b.id in g.d.ans)) { act(room, b.id, 'text', pick(WORST_BOT), now); return true; }
    if (g.phase === 'answer' && room.mode === 'fake' && !(b.id in g.d.ans)) { act(room, b.id, 'text', pick(STORY_BOT), now); return true; }
    if (g.phase === 'answer' && room.mode === 'tele' && !(b.id in g.d.ans)) {
      act(room, b.id, 'answer', pick(g.d.qs[g.round - 1][1]), now); return true;
    }
    if (g.phase === 'vote' && g.vote && g.vote.voters.includes(b.id) && !(b.id in g.votes)) {
      const ok = g.vote.opts.filter(x => x.by !== b.id); let o = pick(ok.length ? ok : g.vote.opts).id;
      act(room, b.id, 'vote', o, now); return true;
    }
    return false;
  }
  // 채팅은 두 개예요. game: 게임 채팅(판정·금칙어 검사, 이번 판 참가자만), free: 기본 채팅(판정 없음, 누구나)
  function gameChatOk(room, pid) {
    const g = room.game;
    return room.status === 'play' && !!g && !!room.players[pid] && (pid in g.pts);
  }
  // 이 사람이 이 메시지를 봐도 되나 (마피아 비밀 채팅·죽은 사람 채팅)
  function chatSeen(room, viewer, m) {
    if (!m.only) return true;
    const g = room.game;
    if (!g || g.mode !== 'mafia' || g.phase === 'done' || room.status !== 'play') return true;   // 끝나면 다 공개
    const s = g.sec[viewer]; if (!s) return false;
    return m.only === 'mafia' ? ROLE_TEAM[s.role] === 'm' : m.only === 'dead' ? !s.alive || s.role === '영매' : true;
  }
  function chatAs(room, p, text, now, ch) {
    if (badWord(text)) return false;   // 패드립·일베 용어는 방장 기기에서 한 번 더 걸러요
    if (ch !== 'free' && ch !== 'game') ch = room.status === 'play' && room.game ? 'game' : 'free';
    if (ch === 'game' && !gameChatOk(room, p.id)) ch = 'free';
    const msg = { id: uid(), from: p.id, nick: p.nick, color: p.color, text, t: now, ch };
    // 마피아: 죽은 사람은 죽은 사람끼리, 밤에는 마피아끼리만. 다른 사람은 밤에 말할 수 없어요
    const mg = room.game;
    if (room.mode === 'mafia' && room.status === 'play' && mg && mg.mode === 'mafia' && mg.phase !== 'done' && mg.sec[p.id]) {
      if (!mg.sec[p.id].alive) msg.only = 'dead';
      else if (mg.phase === 'night') { if (isMafia(mg, p.id)) msg.only = 'mafia'; else return false; }
      else if (mg.d.muted === p.id) return false;   // 방귀 맞은 사람은 오늘 말을 못 해요
    }
    if (ch === 'game' && !msg.only) onChat(room, msg, now);
    if (!msg.pushed) room.chat.push(msg);
  }
  function botLine(room, def) {
    const g = room.game;
    if (room.status === 'play' && g && BOT_TALK[room.mode] && Math.random() < 0.6) return pick(BOT_TALK[room.mode]);
    return def;
  }

  /* ================= 화면용 ================= */
  function missionText(id) { return (MISSIONS.find(m => m.id === id) || {}).text || ''; }
  function teleQ(g) { return g && g.d.qs ? g.d.qs[g.round - 1][0] : ''; }
  // 그림 라이어: 지금 그리는 사람, 몇 번째인지, 그림
  function drawInfo(g) { return g && g.d.order && g.d.strokes ? { reacts: (g.d.dr || {})[g.d.turn] || null, REACTS: DRAW_REACTS, drawer: g.phase === 'draw' ? drawer(g) : '', turn: g.d.turn, total: g.d.order.length * g.d.laps, order: g.d.order, strokes: g.d.strokes, cat: g.d.cat } : null; }
  function speakInfo(g) { return g && g.d.order ? { next: g.phase === 'talk' && !g.d.talkDone ? g.d.next || '' : '', speaker: g.phase === 'talk' && !g.d.talkDone ? g.d.order[g.d.turn % g.d.order.length] : '', order: g.d.order, topic: g.d.topic, turn: g.d.turn } : null; }
  function bidInfo(g, my) { if (!g || !g.d.items) return null; const it = g.d.items[g.round - 1]; return { name: it.name, lo: it.lo, hi: it.hi, coins: (g.d.coins || {})[my] || 0, goods: (g.d.goods || {})[my] || 0, mine: g.d.ans ? g.d.ans[my] : undefined }; }
  function worstQ(g) { return g && g.d.qs ? g.d.qs[g.round - 1] : ''; }
  function tabooInfo(g) { return g && g.d.order ? { desc: g.d.order[g.round - 1], len: g.d.len || 0 } : null; }
  // 소설: 지금 쓰는 사람과, 쓰는 사람에게만 보이는 바로 앞 문장
  function novelInfo(g, my) {
    if (!g || !g.d.order) return null;
    const writer = g.phase === 'write' ? novelWriter(g) : '';
    return { writer, prev: writer === my ? g.d.lines[g.d.lines.length - 1].text : '', need: g.phase === 'write' ? g.d.need || '' : '', kind: g.d.kind || 'free', key: g.d.key || '', lines: g.d.lines, best: g.d.best,
      mine: g.d.lines.filter(l => l.by === my).length, typing: g.d.typing || 0, myGuess: (g.d.guess || {})[my] || '', shown: g.d.shown || 0, reacts: g.d.reacts || {}, REACTS: NOVEL_REACTS };
  }

  return { nickErr, PEN_COLORS, chatSeen, mafiaInfo, chainInfo, courtInfo, secsOk, MSG_REACTS, badWord, kick, KICK_ERR, BAD_ERR, TEAM_NAME, balanceTeams, teamOf, MODES, EVENTS, TIME_OPTS, ROUND_OPTS, BAN_PICK_SECS, NOVEL_KINDS, novelHas, gameChatOk, secsFor, turnSecs, novelInfo, speakInfo, whoInfo, bidInfo, worstQ, drawInfo, tabooInfo, start, onChat, act, tick, chatAs, botLine, missionText, teleQ, finish };
})();
