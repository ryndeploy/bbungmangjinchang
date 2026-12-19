/* 뿡망진창 게임 규칙
   방(room) 객체 하나만 받아서 바꾸는 순수한 규칙 모음이에요.
   지금은 MockNet이 부르고, 2단계에서는 방장 기기가 이 함수를 돌려 결과만 나눠 줍니다. */
window.Game = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uid = () => Math.random().toString(36).slice(2);
  const norm = s => String(s).replace(/\s+/g, '').toLowerCase();
  const S = 1000;

  function sys(room, text, kind) {
    room.chat.push({ id: uid(), sys: true, text, kind: kind || 'sys', t: Date.now() });
    if (room.chat.length > 250) room.chat.splice(0, room.chat.length - 250);
  }
  const players = room => Object.values(room.players).sort((a, b) => a.joined - b.joined);
  const nick = (room, id) => (room.players[id] || {}).nick || '누군가';
  function addPts(g, id, n) { g.pts[id] = (g.pts[id] || 0) + n; }

  /* ================= 데이터 ================= */
  const BAN_WORDS = ['진짜', '아니', '근데', '대박', '그래', '뭐야', '오늘', '게임', '지금', '우리', '너무', '완전', '졸려',
    '헐', '혹시', '일단', '그냥', 'ㅋㅋㅋ', '치킨', '라면', '친구', '맞아', '좋아', '몰라', '빨리', '잠깐', '배고', '이거',
    '나도', '미안', '왜', '어떡해', '시작', '하자', '누가', '방금', '조용', '웃기', '많이', '제발'];

  const TELE_Q = [
    ['세상에서 가장 쓸모없는 초능력은?', ['투명인간(옷은 보임)', '방구 냄새 맡기', '1초 미래 보기', '손톱 빨리 자라기']],
    ['친구가 갑자기 100억을 받으면 가장 먼저 할 행동은?', ['잠수', '집 사기', '치킨 시키기', '퇴사']],
    ['무인도에 딱 하나 가져갈 수 있다면?', ['칼', '라이터', '휴대폰', '친구']],
    ['가장 먼저 좀비에게 물릴 것 같은 직업은?', ['유튜버', '택배기사', '의사', '경찰']],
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
    '게임 지고 와이파이 탓', '약속 시간 "거의 다 왔어" 거짓말', '민초 강요', '남의 라면 국물 한 입만 하고 다 마심'];
  const SENTENCES = ['일주일간 방구 금지', '단톡방 이모티콘 금지 3일', '모두에게 치킨 한 마리', '다음 판 내내 존댓말',
    '프로필 사진 1일간 감자로 변경', '노래방 첫 곡 트로트 확정', '다음 약속 30분 먼저 도착'];

  const MISSIONS = [
    { id: 'kk', text: "다른 사람이 'ㅋㅋ'를 5번 치게 만들기", need: 5, test: (t) => /ㅋㅋ/.test(t) },
    { id: 'name', text: '다른 사람이 내 닉네임을 3번 부르게 하기', need: 3, test: (t, me) => norm(t).includes(norm(me)) },
    { id: 'food', text: '다른 사람이 음식 이야기를 2번 하게 만들기', need: 2, test: t => /(치킨|피자|라면|떡볶이|밥|햄버거|마라탕|과자|김밥|고기|아이스크림|배고)/.test(t) },
    { id: 'sorry', text: '누군가에게 사과받기 (미안, 죄송, 쏘리)', need: 1, test: t => /(미안|죄송|쏘리|ㅈㅅ|sorry)/i.test(t) },
    { id: 'game', text: "다른 사람이 먼저 '게임'이라는 말을 하게 만들기", need: 1, test: t => t.includes('게임') },
    { id: 'q', text: '다른 사람이 물음표로 질문을 4번 하게 만들기', need: 4, test: t => /\?|？/.test(t) },
    { id: 'why', text: "누군가 '왜'라고 2번 묻게 만들기", need: 2, test: t => t.includes('왜') },
    { id: 'agree', text: "다른 사람이 '맞아'나 'ㅇㅇ'를 3번 말하게 하기", need: 3, test: t => /(맞아|ㅇㅇ|인정)/.test(t) },
    { id: 'sleep', text: "누군가 '졸려'나 '자고 싶다'라고 말하게 하기", need: 1, test: t => /(졸려|졸리|자고\s?싶)/.test(t) },
    { id: 'wow', text: "다른 사람이 '헐'이나 '대박'을 3번 말하게 하기", need: 3, test: t => /(헐|대박)/.test(t) }
  ];

  const ALIBI = [
    { title: '편의점 아이스크림 실종 사건', when: '오후 3시',
      facts: ['오후 2시 반부터 4시까지 비가 엄청 쏟아졌다', '학교 운동장은 하루 종일 공사 중이라 닫혀 있었다'],
      good: ['3시에 집에서 낮잠 잤다. 빗소리에 깼다', '3시에 도서관에서 숙제했다', '3시에 버스 정류장에서 비 피하고 있었다',
        '3시에 친구랑 PC방에 있었다', '3시에 엄마 심부름으로 세탁소에 있었다', '3시에 라면 끓이면서 유튜브 봤다',
        '3시에 비 피하려고 카페에 들어가 있었다', '3시에 방 청소하다 잠들었다'],
      bad: ['3시에 운동장에서 축구하고 있었다', '3시에 맑은 하늘 보면서 공원 산책했다'] },
    { title: '기숙사 치킨 도난 사건', when: '밤 11시',
      facts: ['밤 10시 반부터 기숙사 전체가 정전이었다', '기숙사 정문은 밤 10시에 잠긴다'],
      good: ['11시에 깜깜해서 그냥 누워 있었다', '11시에 휴대폰 손전등 켜고 룸메랑 수다 떨었다', '11시에 이미 자고 있었다',
        '11시에 샤워하다 불이 나가서 당황했다', '11시에 창문 열고 별 봤다', '11시에 룸메랑 무서운 얘기 했다',
        '11시에 배터리 아끼려고 아무것도 안 했다', '11시에 건전지 라디오 듣고 있었다'],
      bad: ['11시에 방에서 불 켜고 게임하고 있었다', '11시에 밖에서 놀다가 정문으로 들어왔다'] },
    { title: '회사 탕비실 원두 실종 사건', when: '오후 2시',
      facts: ['엘리베이터는 1시부터 3시까지 점검 중이었다', '2시에 대회의실에서 전체 회의가 열렸다'],
      good: ['2시에 전체 회의에 앉아서 졸았다', '2시에 계단으로 3층까지 걸어 올라갔다', '2시에 자리에서 보고서 썼다',
        '2시에 화장실에 있었다', '2시에 외근 나가 있었다', '2시에 전체 회의에서 발표했다',
        '2시에 점심 늦게 먹고 계단으로 들어왔다', '2시에 택배 받으러 로비까지 계단으로 내려갔다'],
      bad: ['2시에 엘리베이터 타고 1층에 내려갔다', '2시에 아무도 없는 대회의실에서 혼자 낮잠 잤다'] },
    { title: '놀이공원 마스코트 탈 실종 사건', when: '오후 5시',
      facts: ['롤러코스터는 4시부터 6시까지 운행 중지였다', '5시에 정문 광장에서 퍼레이드가 열렸다'],
      good: ['5시에 퍼레이드 구경했다', '5시에 츄러스 줄 서 있었다', '5시에 회전목마 탔다',
        '5시에 롤러코스터가 멈춰서 대신 범퍼카 탔다', '5시에 기념품 가게에 있었다', '5시에 화장실 줄이 너무 길었다',
        '5시에 벤치에서 쉬었다', '5시에 퍼레이드 때문에 길이 막혀서 돌아갔다'],
      bad: ['5시에 롤러코스터 타고 소리 질렀다', '5시에 텅 빈 정문 광장에서 사진 찍었다'] },
    { title: '학원 시험지 유출 사건', when: '저녁 7시',
      facts: ['7시에 학원 복사기는 고장 나 있었다', '7시에 학원 전체가 모의고사 중이라 휴대폰을 걷었다'],
      good: ['7시에 모의고사 수학 풀다가 멘붕 왔다', '7시에 시험 보다가 졸았다', '7시에 휴대폰 없이 시험 봤다',
        '7시에 복사기가 고장이라 손으로 필기했다', '7시에 시험 감독했다', '7시에 학원 앞 편의점에 있었다',
        '7시에 화장실 다녀왔다', '7시에 학원 끝나고 집에 가는 중이었다'],
      bad: ['7시에 복사기로 내 프린트 뽑고 있었다', '7시에 휴대폰으로 친구랑 통화하고 있었다'] }
  ];

  const NOVEL_START = ['편의점 알바생이 갑자기 방구를 뀌었다.', '그날 아침, 우리 집 냉장고가 말을 하기 시작했다.',
    '수학 선생님은 사실 외계인이었다.', '단톡방에 모르는 사람이 들어와 "안녕"이라고 했다.', '엘리베이터 문이 열리자 펭귄 세 마리가 서 있었다.',
    '시험 전날 밤, 교과서가 스스로 넘어가기 시작했다.', '고양이가 내 휴대폰으로 치킨을 주문했다.', '버스 기사님이 갑자기 노래를 부르기 시작했다.',
    '눈을 떠 보니 내가 붕어빵이 되어 있었다.', '헬스장 거울 속 내가 먼저 웃었다.', '회사 탕비실 커피머신이 파업을 선언했다.',
    '놀이공원 마스코트 탈 안에는 아무도 없었다.', '할머니가 갑자기 랩 배틀에 나가겠다고 하셨다.', '택배 상자를 열었더니 작은 용이 자고 있었다.',
    '우리 반 반장이 사실 로봇이라는 소문이 돌았다.'];
  const NOVEL_BOT = ['그런데 그때 누군가 방구를 뀌었다.', '모두가 동시에 소리를 질렀다.', '알고 보니 그건 꿈이 아니었다.',
    '갑자기 치킨 냄새가 나기 시작했다.', '그래서 다 같이 노래방에 갔다.', '하지만 아무도 그 사실을 믿지 않았다.',
    '그 순간 하늘에서 붕어빵이 떨어졌다.', '경찰이 와서 사인을 해 달라고 했다.', '결국 엄마한테 엄청 혼났다.',
    '그리고 그날 이후 아무도 그 얘기를 하지 않았다.', '옆집 강아지가 모든 걸 보고 있었다.', '나는 조용히 와이파이를 껐다.'];

  // 방장이 고르는 시간: 짧게 0.6배, 보통 1배, 길게 1.5배 (투표·공개 시간은 그대로)
  const TIME_SET = { short: 0.6, normal: 1, long: 1.5 };
  const TURN_SECS = [20, 30, 40, 60, 90];
  const T = (room, base) => Math.max(10, Math.round(base * (TIME_SET[room.timeSet] || 1) / 10) * 10);
  const turnSecs = room => TURN_SECS.includes(room.turnSecs) ? room.turnSecs : 40;
  const fmtS = n => (n >= 60 ? Math.floor(n / 60) + '분' + (n % 60 ? ' ' : '') : '') + (n % 60 ? (n % 60) + '초' : '');

  const MODES = [
    { id: 'ban', name: '금칙어 사냥', desc: '남의 금칙어는 보이고 내 건 안 보여요. 말하면 벌금, 말하게 만든 사람이 포인트', min: 3, secs: 180 },
    { id: 'tele', name: '텔레파시', desc: '같은 질문에 몰래 답을 내요. 남들과 같은 답일수록 점수', min: 3, secs: 0 },
    { id: 'court', name: '친구 재판소', desc: '피고인, 검사, 변호사, 판사가 랜덤. 황당한 죄목으로 변론하고 판결해요', min: 3, secs: 0 },
    { id: 'mission', name: '비밀 미션 채팅', desc: "각자 몰래 받은 미션을 수다 속에서 달성해요. 판정은 자동", min: 3, secs: 180 },
    { id: 'alibi', name: '알리바이', desc: '사건과 각자의 알리바이. 공개된 사실과 안 맞는 범인을 찾아 투표해요', min: 3, secs: 0 },
    { id: 'novel', name: '소설 이어쓰기', desc: '바로 앞 문장 하나만 보고 다음 문장을 써요. 끝나면 완성된 막장 소설 공개', min: 3, secs: 0 }
  ];

  const EVENTS = {
    mask: { name: '검열', text: '20초 동안 모든 메시지 일부가 가려져요' },
    anon: { name: '익명', text: '20초 동안 누가 보냈는지 안 보여요' },
    delay: { name: '지연 전송', text: '20초 동안 메시지가 3초 늦게 도착해요' }
  };

  const BOT_TALK = {
    court: ['피고인은 유죄입니다!', '이의 있습니다!', '증거 있어?', '억울합니다 판사님', '그건 오해야', '변호인 측 할 말 있나요',
      '나 그날 거기 없었는데', '판사님 얘 원래 이래요'],
    alibi: ['나는 진짜 아니야', '누가 이상한데', '알리바이 말해 봐', '그 시간에 그게 가능해?', '나 증인 있음', '수상한 사람 있음']
  };

  /* ================= 공통 ================= */
  function newGame(room, mode, now) {
    const conf = MODES.find(m => m.id === mode);
    return { mode, startedAt: now, round: 1, rounds: 1, phase: 'talk', ends: conf.secs ? now + T(room, conf.secs) * S : 0,
      pts: {}, sec: {}, votes: {}, vote: null, event: null, nextEvent: now + (25 + rnd(15)) * S, log: [], d: {} };
  }

  function start(room, now) {
    now = now || Date.now();
    const ps = players(room);
    const g = room.game = newGame(room, room.mode, now);
    ps.forEach(p => { g.pts[p.id] = 0; });
    sys(room, '게임 시작! ' + MODES.find(m => m.id === room.mode).name, 'start');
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
  function voteLine(room, g) {
    if (room.voteAnon !== false) return '';
    return ' / ' + Object.entries(g.votes).map(([v, o]) => nick(room, v) + '→' + ((g.vote.opts.find(x => x.id === o) || {}).label || o)).join(', ');
  }

  function finish(room, g, now) {
    g.phase = 'done'; g.ends = 0; g.event = null;
    room.total = room.total || {};
    Object.entries(g.pts).forEach(([id, n]) => { room.total[id] = (room.total[id] || 0) + n; });
    const rows = Object.keys(g.pts).filter(id => room.players[id])
      .map(id => ({ id, nick: nick(room, id), pts: g.pts[id], total: room.total[id] || 0 }))
      .sort((a, b) => b.pts - a.pts);
    const titles = [];
    if (rows.length) titles.push({ id: rows[0].id, t: '오늘의 MVP' });
    if (rows.length > 2) titles.push({ id: rows[rows.length - 1].id, t: '오늘의 뿡' });
    g.result = { rows, titles };
    sys(room, '게임 끝! MVP는 ' + (rows[0] ? rows[0].nick : '없음') + ' 님', 'end');
  }

  /* ================= 모드별 시작 ================= */
  const SETUP = {
    ban(room, g, ps) {
      const words = shuffle(BAN_WORDS);
      ps.forEach((p, i) => { g.sec[p.id] = { word: words[i], reroll: 1, fake: 1, caught: 0 }; });
      sys(room, '남의 금칙어는 오른쪽 카드에 보여요. 내 건 나만 몰라요. 대화로 말하게 만들어 보세요!');
    },
    tele(room, g, ps, now) {
      g.rounds = 5; g.d.qs = shuffle(TELE_Q).slice(0, 5);
      teleAsk(room, g, now);
    },
    court(room, g, ps, now) {
      g.rounds = Math.min(3, ps.length);
      g.d.order = shuffle(ps.map(p => p.id));
      courtOpen(room, g, now);
    },
    mission(room, g, ps) {
      const ms = shuffle(MISSIONS);
      ps.forEach((p, i) => { g.sec[p.id] = { mission: ms[i % ms.length].id, n: 0, done: false }; });
      sys(room, '각자 비밀 미션을 받았어요. 들키지 않게 수다로 달성하세요! 성공하면 +100');
    },
    alibi(room, g, ps, now) {
      const sc = pick(ALIBI);
      const ids = shuffle(ps.map(p => p.id));
      const culprit = ids[0], good = shuffle(sc.good);
      g.d = { sc: ALIBI.indexOf(sc), culprit };
      ids.forEach((id, i) => {
        g.sec[id] = id === culprit ? { alibi: pick(sc.bad), culprit: true } : { alibi: good[(i - 1) % good.length], culprit: false };
      });
      const t = T(room, 150); g.ends = now + t * S;
      sys(room, `사건: ${sc.title} (${sc.when}) / 공개된 사실: ${sc.facts.join(' · ')}`, 'case');
      sys(room, `각자 받은 알리바이를 채팅으로 말하고, 사실과 안 맞는 범인을 찾으세요. ${fmtS(t)} 뒤 투표!`);
    }
  };

  /* 소설 이어쓰기 */
  SETUP.novel = (room, g, ps, now) => {
    const order = shuffle(ps.map(p => p.id)), laps = order.length <= 4 ? 3 : 2;
    const opener = pick(NOVEL_START);
    g.rounds = order.length * laps;
    g.d = { order, turn: 0, opener, lines: [{ by: '', nick: '첫 문장', text: opener }], shown: 0 };
    sys(room, '첫 문장: ' + opener, 'case');
    sys(room, `차례대로 한 문장씩 이어 써요. 쓰는 사람은 바로 앞 문장 하나만 봐요. 한 차례 ${fmtS(turnSecs(room))}, 모두 ${g.rounds}문장`);
    novelTurn(room, g, now);
  };
  const novelWriter = g => g.d.order[g.d.turn % g.d.order.length];
  function novelTurn(room, g, now) {
    while (g.d.turn < g.rounds && !room.players[novelWriter(g)]) g.d.turn++;   // 나간 사람 차례는 건너뛰기
    if (g.d.turn >= g.rounds) { g.phase = 'story'; g.ends = now + 2 * S; g.d.shown = 0; sys(room, '소설 완성! 한 문장씩 공개할게요', 'start'); return; }
    g.round = g.d.turn + 1; g.phase = 'write'; g.ends = now + turnSecs(room) * S;
    sys(room, `${g.round}/${g.rounds} · ${nick(room, novelWriter(g))} 님이 쓰는 중...`);
  }
  function novelAdd(room, g, pid, text, now, skipped) {
    g.d.lines.push({ by: pid, nick: nick(room, pid), text, skipped: !!skipped });
    g.d.turn++;
    novelTurn(room, g, now);
  }
  function novelVote(room, g, now) {
    const opts = g.d.lines.map((l, i) => ({ id: 'L' + i, by: l.by, skip: l.skipped, label: i + '. ' + (l.text.length > 18 ? l.text.slice(0, 18) + '…' : l.text) }))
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
    g.vote = null; finish(room, g, now);
  }

  function teleAsk(room, g, now) {
    g.phase = 'answer'; g.ends = now + T(room, 30) * S; g.d.ans = {};
    sys(room, `텔레파시 ${g.round}/${g.rounds}: ${g.d.qs[g.round - 1][0]}`, 'q');
  }
  function teleReveal(room, g, now) {
    const groups = {};
    Object.entries(g.d.ans).forEach(([id, a]) => { const k = norm(a); (groups[k] = groups[k] || { label: a, ids: [] }).ids.push(id); });
    const list = Object.values(groups).sort((a, b) => b.ids.length - a.ids.length);
    list.forEach(gr => gr.ids.forEach(id => addPts(g, id, (gr.ids.length - 1) * 10)));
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
    if (guilty) {
      roleOf('검사').forEach(i => addPts(g, i, 50));
      const s = pick(SENTENCES);
      sys(room, `판결: 유죄! ${nick(room, g.d.def)} 님 형벌은 "${s}"` + voteLine(room, g), 'verdict');
      g.log.push({ who: nick(room, g.d.def), text: `${g.d.charge} → 유죄, ${s}`, why: '재판 기록' });
    } else {
      addPts(g, g.d.def, 50); roleOf('변호사').forEach(i => addPts(g, i, 50));
      sys(room, `판결: 무죄! ${nick(room, g.d.def)} 님 풀려났어요` + voteLine(room, g), 'verdict');
      g.log.push({ who: nick(room, g.d.def), text: `${g.d.charge} → 무죄`, why: '재판 기록' });
    }
    Object.entries(g.votes).forEach(([v, o]) => { if ((o === 'g') === guilty) addPts(g, v, 10); });
    g.vote = null; g.phase = 'reveal'; g.ends = now + 6 * S;
  }

  function alibiVerdict(room, g, now) {
    const t = tally(g), sc = ALIBI[g.d.sc], cul = g.d.culprit;
    const caught = t.best === cul && !t.tie;
    Object.entries(g.votes).forEach(([v, o]) => { if (o === cul) addPts(g, v, 50); });
    if (!caught) addPts(g, cul, 100);
    sys(room, `${caught ? '잡았다!' : '범인이 빠져나갔어요!'} 범인은 ${nick(room, cul)} 님. 알리바이 "${g.sec[cul].alibi}"는 사실(${sc.facts.join(' · ')})과 안 맞아요` + voteLine(room, g), 'verdict');
    g.log.push({ who: nick(room, cul), text: g.sec[cul].alibi, why: '범인의 알리바이' });
    g.vote = null; finish(room, g, now);
  }

  /* ================= 채팅 판정 ================= */
  function onChat(room, msg, now) {
    const g = room.game;
    if (room.status !== 'play' || !g || g.phase === 'done') return msg;
    if (g.event && now < g.event.ends) {
      if (g.event.type === 'mask') msg.mask = true;
      if (g.event.type === 'anon') msg.anon = true;
      if (g.event.type === 'delay') msg.showAt = now + 3 * S;
    }
    if (room.mode === 'ban') banCheck(room, g, msg, now);
    if (room.mode === 'mission') missionCheck(room, g, msg);
    return msg;
  }

  function banCheck(room, g, msg, now) {
    const s = g.sec[msg.from]; if (!s) return;
    if (!norm(msg.text).includes(norm(s.word))) return;
    const said = s.word;
    addPts(g, msg.from, -30); s.caught++;
    // 유도한 사람: 바로 앞에 말한 다른 사람(30초 안)
    let lure = null;
    for (let i = room.chat.length - 1; i >= 0; i--) {
      const m = room.chat[i];
      if (now - m.t > 30 * S) break;
      if (!m.sys && m.from !== msg.from && room.players[m.from]) { lure = m.from; break; }
    }
    if (lure) addPts(g, lure, 30);
    const used = Object.values(g.sec).map(x => x.word);
    s.word = pick(BAN_WORDS.filter(w => !used.includes(w)));
    msg.caught = true;
    g.log.push({ who: msg.nick, text: msg.text, why: `금칙어 '${said}'` });
    room.chat.push(msg); msg.pushed = true;
    sys(room, `뿡! ${msg.nick} 님 금칙어는 '${said}'였어요 (벌금 -30${lure ? `, ${nick(room, lure)} 님 +30` : ''}). 새 금칙어가 배정됐어요`, 'fart');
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
    if (type === 'reroll' && s && s.reroll > 0 && room.mode === 'ban') {
      const used = Object.values(g.sec).map(x => x.word);
      s.word = pick(BAN_WORDS.filter(w => !used.includes(w))); s.reroll--;
      sys(room, nick(room, pid) + ' 님이 금칙어 변경권을 썼어요');
    }
    if (type === 'fake' && s && s.fake > 0 && room.mode === 'ban' && room.players[data] && data !== pid) {
      s.fake--;
      g.log.push({ who: nick(room, pid), text: nick(room, data) + ' 님에게 가짜 뿡', why: '페이크' });
      sys(room, `뿡! ${nick(room, data)} 님이 금칙어를 말했어요!`, 'fart');
    }
    if (type === 'answer' && room.mode === 'tele' && g.phase === 'answer') {
      const a = String(data || '').trim().slice(0, 30); if (!a) return;
      const first = !(pid in g.d.ans);
      g.d.ans[pid] = a;
      if (first) sys(room, `${nick(room, pid)} 님 답 제출 (${Object.keys(g.d.ans).length}/${players(room).length})`);
    }
    if (type === 'line' && room.mode === 'novel' && g.phase === 'write' && novelWriter(g) === pid) {
      const t = String(data || '').trim().slice(0, 60); if (!t) return;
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
    if (room.status !== 'play' || !g || g.phase === 'done') return false;
    let changed = false;
    // 봇 행동
    players(room).filter(p => p.bot).forEach(b => { if (botAct(room, g, b, now)) changed = true; });

    // 방해 이벤트
    if (g.event && now >= g.event.ends) { g.event = null; sys(room, '이벤트 끝'); changed = true; }
    if (!g.event && now >= g.nextEvent && g.phase !== 'vote' && g.phase !== 'reveal' && g.phase !== 'story') {
      const type = pick(Object.keys(EVENTS));
      g.event = { type, ends: now + 20 * S }; g.nextEvent = now + (45 + rnd(20)) * S;
      sys(room, `이벤트! ${EVENTS[type].name}: ${EVENTS[type].text}`, 'event'); changed = true;
    }

    if (room.mode === 'novel' && g.phase === 'write' && !room.players[novelWriter(g)]) { novelTurn(room, g, now); changed = true; }
    const all = players(room).length;
    const early = (g.phase === 'answer' && Object.keys(g.d.ans || {}).length >= all) ||
      (g.phase === 'vote' && g.vote && Object.keys(g.votes).length >= g.vote.voters.length);
    if (!(g.ends && now >= g.ends) && !early) return changed;

    const m = room.mode;
    if (m === 'ban') finish(room, g, now);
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
    } else if (m === 'novel') {
      if (g.phase === 'write') {
        const w = novelWriter(g);
        novelAdd(room, g, w, '(' + nick(room, w) + ' 님은 아무 말도 못 하고 방구만 뀌었다.)', now, true);
      } else if (g.phase === 'story') {
        const l = g.d.lines[g.d.shown];
        if (l) { sys(room, (g.d.shown ? `${g.d.shown}. ` : '') + l.text + (l.by ? ` (${l.nick})` : ''), 'story'); g.d.shown++; g.ends = now + 2.5 * S; }
        else novelVote(room, g, now);
      } else if (g.phase === 'vote') novelVerdict(room, g, now);
    } else if (m === 'alibi') {
      if (g.phase === 'talk') {
        const ids = players(room).map(p => p.id);
        openVote(room, g, '범인은 누구일까요?', ids.map(i => ({ id: i, label: nick(room, i) })), ids, 30, now);
      } else if (g.phase === 'vote') alibiVerdict(room, g, now);
    }
    return true;
  }

  function botAct(room, g, b, now) {
    if (room.mode === 'novel' && g.phase === 'write' && novelWriter(g) === b.id && Math.random() < 0.25) {
      act(room, b.id, 'line', pick(NOVEL_BOT), now); return true;
    }
    if (Math.random() > 0.12) return false;
    if (g.phase === 'answer' && room.mode === 'tele' && !(b.id in g.d.ans)) {
      act(room, b.id, 'answer', pick(g.d.qs[g.round - 1][1]), now); return true;
    }
    if (g.phase === 'vote' && g.vote && g.vote.voters.includes(b.id) && !(b.id in g.votes)) {
      const ok = g.vote.opts.filter(x => x.by !== b.id); let o = pick(ok.length ? ok : g.vote.opts).id;
      if (room.mode === 'alibi') { const others = g.vote.opts.filter(x => x.id !== b.id); o = (Math.random() < 0.5 ? g.d.culprit : pick(others).id); if (o === b.id) o = pick(others).id; }
      act(room, b.id, 'vote', o, now); return true;
    }
    if (g.phase === 'talk' && room.mode === 'alibi' && !g.d['said' + b.id]) {
      g.d['said' + b.id] = 1;
      chatAs(room, b, '나는 ' + g.sec[b.id].alibi, now); return true;
    }
    return false;
  }
  function chatAs(room, p, text, now) {
    const msg = { id: uid(), from: p.id, nick: p.nick, color: p.color, text, t: now };
    onChat(room, msg, now);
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
  function alibiCase(g) { return g ? ALIBI[g.d.sc] : null; }
  // 소설: 지금 쓰는 사람과, 쓰는 사람에게만 보이는 바로 앞 문장
  function novelInfo(g, my) {
    if (!g || !g.d.order) return null;
    const writer = g.phase === 'write' ? novelWriter(g) : '';
    return { writer, prev: writer === my ? g.d.lines[g.d.lines.length - 1].text : '', lines: g.d.lines, best: g.d.best,
      mine: g.d.lines.filter(l => l.by === my).length };
  }

  return { MODES, EVENTS, TIME_SET, TURN_SECS, turnSecs, novelInfo, start, onChat, act, tick, chatAs, botLine, missionText, teleQ, alibiCase, finish };
})();
