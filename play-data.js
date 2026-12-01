// Data for the "놀이터" (play) page: quiz, cards, pairs, words.
// All facts come from Namu Wiki, PLAVE's official X account, and Korean Wikipedia.
// (Works in the browser, and in Node.js for tests.)

(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.PlayData = factory();
})(this, function () {

  // The members. The MBTI letters are used by the quiz (types from Namu Wiki).
  const MEMBERS = [
    { key: "yejun", name: "예준", mbti: "ISTJ", line: "리더이자 프로듀서예요. 겁이 많지만 완벽한 리더 같다는 말을 듣는 멤버예요." },
    { key: "noah", name: "노아", mbti: "ISFJ", line: "메인보컬이자 프로듀서예요. 도도해 보이지만 은근히 웃기고 귀여운 멤버예요." },
    { key: "bamby", name: "밤비", mbti: "INFP", line: "팀에서 유일하게 예명을 쓰는 멤버예요. 메인댄서이자 안무가예요." },
    { key: "eunho", name: "은호", mbti: "ENTP", line: "그룹에서 유일한 &quot;파워 E&quot;예요. 메인래퍼이자 프로듀서예요." },
    { key: "hamin", name: "하민", mbti: "INFJ", line: "태권도 4단의 메인댄서이자 막내예요. 태어난 해는 비공개예요." }
  ];

  // Quiz: each answer gives one MBTI letter (E/I, S/N, T/F, J/P)
  const QUESTIONS = [
    { text: "친구들과 모임이 끝났어요. 나는?",
      a: { label: "에너지가 넘쳐서 한 군데 더 가고 싶어요.", letter: "E" },
      b: { label: "집에 가서 조용히 쉬고 싶어요.", letter: "I" } },
    { text: "새로운 사람을 만나면?",
      a: { label: "내가 먼저 말을 거는 편이에요.", letter: "E" },
      b: { label: "상대가 말을 걸 때까지 기다려요.", letter: "I" } },
    { text: "계획을 세울 때 나는?",
      a: { label: "사실과 경험을 보고 현실적으로 정해요.", letter: "S" },
      b: { label: "새로운 아이디어와 가능성을 먼저 떠올려요.", letter: "N" } },
    { text: "노래를 들을 때 더 끌리는 것은?",
      a: { label: "가사가 들려주는 구체적인 이야기", letter: "S" },
      b: { label: "분위기와 떠오르는 장면", letter: "N" } },
    { text: "친구가 고민을 말하면?",
      a: { label: "해결할 방법을 알려 줘요.", letter: "T" },
      b: { label: "먼저 마음을 공감해 줘요.", letter: "F" } },
    { text: "친구와 의견이 다를 때 나는?",
      a: { label: "논리적으로 따져서 맞는 쪽을 찾아요.", letter: "T" },
      b: { label: "분위기가 상하지 않게 맞춰 줘요.", letter: "F" } },
    { text: "여행 전날 나는?",
      a: { label: "일정을 시간별로 정리해 둬요.", letter: "J" },
      b: { label: "일단 가서 그때그때 정해요.", letter: "P" } },
    { text: "해야 할 숙제가 있을 때 나는?",
      a: { label: "미리미리 끝내 둬요.", letter: "J" },
      b: { label: "마감이 가까워야 집중이 잘 돼요.", letter: "P" } }
  ];

  // Cards for the card draw. Every card is a fact from the sources above.
  const CARDS = [
    { id: "y1", who: "예준", text: "별명 &quot;남갱갱&quot;은 은호의 랩 교실에서 &quot;갱갱갱&quot; 짖어서 생겼어요." },
    { id: "y2", who: "예준", text: "멤버들의 은근한 스포에 매번 반응해서 &quot;스포 판독기&quot;라는 별명이 붙었어요." },
    { id: "y3", who: "예준", text: "능력은 물이에요. 입을 크게 벌리면 거품 방울이 생겨요." },
    { id: "y4", who: "예준", text: "나무위키에는 MBTI가 ISFJ-T에서 ISTJ-T로 바뀌어 적혀 있어요." },
    { id: "n1", who: "노아", text: "MBTI 검사를 할 때마다 결과가 달랐어요. ISTJ, ENFJ, ISFJ가 나왔어요." },
    { id: "n2", who: "노아", text: "하민이 지어 준 별명은 &quot;치즈 라면&quot;이에요. 치즈 라면처럼 느끼하다는 뜻이에요." },
    { id: "n3", who: "노아", text: "능력은 마법이에요. 웃을 때 얼굴에서 빛이 반짝이고, 윙크하면 작은 하트가 나와요." },
    { id: "b1", who: "밤비", text: "팀에서 유일하게 예명을 써요. 본명은 채봉구예요." },
    { id: "b2", who: "밤비", text: "2023년 6월 12일 연기 라이브에서 오토바이 성대모사가 화제가 되어 &quot;할리밤비&quot;라는 별명이 생겼어요." },
    { id: "b3", who: "밤비", text: "능력은 꽃이에요. 눈을 꾹 감았다 뜨면 얼굴 주변에 꽃이 펴요." },
    { id: "e1", who: "은호", text: "그룹에서 유일한 &quot;파워 E&quot;예요." },
    { id: "e2", who: "은호", text: "별명 &quot;도조개&quot;는 가장 좋아하는 음식인 바지락 칼국수에 집착해서 생겼어요." },
    { id: "e3", who: "은호", text: "능력은 불이에요. 오른손에 불을 피우고, 눈을 찌푸리면 눈동자에서 빛이 나요." },
    { id: "h1", who: "하민", text: "태권도 4단 자격증이 있어요." },
    { id: "h2", who: "하민", text: "춤을 가르쳐 주다가 &quot;못 외우면 빠따 칩니다&quot;라고 말해서 &quot;유빠따&quot;라는 별명이 생겼어요. 실제로 때린 적은 없어요." },
    { id: "h3", who: "하민", text: "입을 벌리거나 생각하면 이진법 숫자가 나와요." },
    { id: "h4", who: "하민", text: "다른 멤버의 능력을 가져올 수 있는 유일한 멤버라는 설정이 있어요." },
    { id: "g1", who: "PLAVE", text: "PLAVE는 &quot;Play&quot;와 프랑스어로 꿈을 뜻하는 &quot;Rêve&quot;를 합친 이름이에요." },
    { id: "g2", who: "PLAVE", text: "팬덤 이름 PLLI(플리)는 &quot;Play&quot;와 &quot;Reality(현실)&quot;를 합친 말이에요." },
    { id: "g3", who: "PLAVE", text: "2023년 3월 12일에 첫 싱글 앨범 《ASTERUM》으로 데뷔했어요." },
    { id: "g4", who: "PLAVE", text: "2025년 6월 16일에 일본에서 데뷔했어요. 첫 일본 싱글은 《かくれんぼ》예요." },
    { id: "g5", who: "PLAVE", text: "첫 단독 콘서트 &quot;Hello, Asterum!&quot;은 2024년 4월 13일과 14일에 열렸어요." },
    { id: "g6", who: "PLAVE", text: "2023년 만우절에 덤벨 모양의 비공식 응원봉을 발표했어요." },
    { id: "g7", who: "PLAVE", text: "다섯 번째 미니앨범 HYPERDRIVE는 2026년 10월 12일에 나왔고, 타이틀곡은 &quot;Star Trace&quot;예요." },
    { id: "g8", who: "PLAVE", text: "멤버들은 직접 작사, 작곡, 프로듀싱, 안무 창작에 참여해요." },
    { id: "l1", who: "라인", text: "하민은 첫 식사 자리에서 긴장해서 말을 못 했는데, 예준이 다가와 &quot;앞으로 잘 지내봐요&quot;라고 해서 예라인을 결심했어요." },
    { id: "l2", who: "라인", text: "노라인은 2023 플레이브 자체 어워즈에서 밝혀진 가장 오래된 최초의 라인이에요." },
    { id: "l3", who: "라인", text: "2023년 10월 19일 라이브에서 게임에 진 하민이 밤라인으로 옮겨 갔다가 다시 예라인으로 돌아왔어요." },
    { id: "l4", who: "라인", text: "예은하 조합에서는 예준이 중국어, 은호가 영어, 하민이 일본어를 맡아요." }
  ];

  // Pair names. Key = two member keys in this order: yejun, noah, bamby, eunho, hamin.
  // "official" = the members made or mentioned the name themselves (a star on Namu Wiki).
  const PAIRS = {
    "yejun-noah":  { name: "맏형즈", official: false, fact: "" },
    "yejun-bamby": { name: "베리즈", official: false, fact: "" },
    "yejun-eunho": { name: "댕댕즈", official: false, fact: "" },
    "yejun-hamin": { name: "예라인", official: true,
      fact: "리더와 막내의 조합이에요. 하민은 첫 식사 자리에서 긴장해서 말을 못 했는데, 예준이 조용히 다가와 &quot;앞으로 잘 지내봐요&quot;라고 해서 예라인을 결심했다고 해요." },
    "noah-bamby":  { name: "쁜라인", official: false, fact: "" },
    "noah-eunho":  { name: "노라인", official: true,
      fact: "2023 플레이브 자체 어워즈에서 밝혀진 최초의 라인이자 가장 오래된 라인이에요. 서로 챙겨 주는 예라인과 달리 노라인은 각자도생이라고 해요." },
    "noah-hamin":  { name: "냥냥즈", official: false, fact: "" },
    "bamby-eunho": { name: "야타즈", official: false,
      fact: "티격태격이 기본인 조합이에요." },
    "bamby-hamin": { name: "댄라즈", official: false, fact: "" },
    "eunho-hamin": { name: "댕냥즈", official: false, fact: "" }
  };

  // Special line: Bamby's own line
  const BAM_LINE = { name: "밤라인", official: true,
    fact: "밤비 혼자인 1인 회사 같은 라인이에요. 밤라인이 생기면서 멤버들의 라인 사이에 &quot;라인 전쟁&quot;이 본격적으로 시작되었어요." };

  // Groups of three
  const TRIOS = [
    { name: "노예라인", official: true, members: ["yejun", "noah", "eunho"],
      fact: "원래는 노아의 노라인과 예준의 예라인이 따로 있었어요. 은호의 라인을 밝히는 이야기를 거치며 노예라인이 되었어요." },
    { name: "노은밤", official: true, members: ["noah", "bamby", "eunho"],
      fact: "노아, 밤비, 은호가 함께한 방송에서 나온 이름이에요. 노래방 콘텐츠의 &quot;정신 놓은밤&quot;에서 따왔어요." },
    { name: "예노하", official: false, members: ["yejun", "noah", "hamin"],
      fact: "맏형 둘과 막내의 조합이에요." },
    { name: "예밤하", official: false, members: ["yejun", "bamby", "hamin"],
      fact: "처음으로 세 명이 라이브 방송을 한 조합이에요." },
    { name: "예은하", official: false, members: ["yejun", "eunho", "hamin"],
      fact: "외국어를 맡은 조합이에요. 예준은 중국어, 은호는 영어, 하민은 일본어를 맡아요." },
    { name: "노은하", official: false, members: ["noah", "eunho", "hamin"],
      fact: "이 조합의 방송에서는 노아의 PT 수업이나 은호의 타바타 수업처럼 라이브에서 운동을 해요." },
    { name: "봉준호", official: false, members: ["yejun", "bamby", "eunho"],
      fact: "티격태격이 기본인 야타즈 사이에서 리더가 오히려 싸움을 부추기는 조합이에요." }
  ];

  // Dictionary
  const WORDS = [
    { term: "PLAVE", cat: "그룹", text: "&quot;Play&quot;와 프랑스어로 꿈을 뜻하는 &quot;Rêve&quot;를 합친 이름이에요. 꿈속에서 활동한다는 뜻이에요." },
    { term: "자체 제작 아이돌", cat: "그룹", text: "멤버들이 직접 작사, 작곡, 프로듀싱, 안무 창작에 참여하는 아이돌이에요." },
    { term: "블래스트 (VLAST)", cat: "그룹", text: "플레이브의 소속사예요." },
    { term: "PLLI (플리)", cat: "팬덤", text: "공식 팬덤 이름이에요. &quot;Play&quot;와 &quot;Reality(현실)&quot;를 합친 말로, 현실에서 함께한다는 뜻이에요. 2023년 6월 19일에 공개되었어요." },
    { term: "플둥이", cat: "팬덤", text: "공식 팬덤 이름이 정해지기 전에 쓰던 임시 이름이에요." },
    { term: "팬덤 이름 후보", cat: "팬덤", text: "후보는 플로라, 플레어, 플레져, 플리, 플린 5개였어요. 2023년 6월 13일부터 16일까지 공식 카페에서 투표했어요." },
    { term: "만우절 응원봉", cat: "응원봉", text: "2023년 만우절 이벤트로 발표한 비공식 덤벨 모양 응원봉이에요. 라이브 방송에도 몇 번 나왔고, 일부 팬들은 실제로 만들기도 했어요." },
    { term: "공식 응원봉", cat: "응원봉", text: "2024년 3월 21일에 공개되었어요. 첫 단독 콘서트 전에 판매되었어요." },
    { term: "Hello, Asterum!", cat: "공연", text: "2024년 4월 13일과 14일에 열린 플레이브의 첫 단독 콘서트예요." },
    { term: "라인", cat: "라인", text: "멤버들이 만든 작은 팀 같은 말이에요. 예라인(예준·하민), 노라인(노아·은호), 밤라인(밤비 혼자)이 있어요." },
    { term: "라인 전쟁", cat: "라인", text: "1인 회사인 밤라인이 생기면서 멤버들의 라인 사이에 본격적으로 시작된 다툼 이야기예요." },
    { term: "노라인 회장님", cat: "라인", text: "은호가 아이돌 라디오에서 노아를 &quot;노라인 회장님&quot;으로 올려 불렀어요." },
    { term: "남갱갱", cat: "별명", text: "예준의 별명이에요. 은호의 랩 교실에서 &quot;갱갱갱&quot; 짖어서 생겼어요." },
    { term: "스포 판독기", cat: "별명", text: "예준의 별명이에요. 멤버들의 은근한 스포에 매번 반응해서 생겼어요." },
    { term: "치즈 라면", cat: "별명", text: "노아의 별명이에요. 하민이 지어 줬어요." },
    { term: "할리밤비", cat: "별명", text: "밤비의 별명이에요. 오토바이 성대모사가 화제가 되어 생겼어요." },
    { term: "도조개", cat: "별명", text: "은호의 별명이에요. 바지락 칼국수를 너무 좋아해서 생겼어요." },
    { term: "유빠따", cat: "별명", text: "하민의 별명이에요. 춤을 가르쳐 주다가 한 말에서 생겼어요." }
  ];

  return { MEMBERS: MEMBERS, QUESTIONS: QUESTIONS, CARDS: CARDS, PAIRS: PAIRS, BAM_LINE: BAM_LINE, TRIOS: TRIOS, WORDS: WORDS };
});
