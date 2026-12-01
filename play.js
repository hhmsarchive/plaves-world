// "놀이터" page: tabs, quiz, card draw, chemistry lines, dictionary

(function () {
  const data = window.PlayData;
  const logic = window.PlayLogic;
  const MEMBERS = data.MEMBERS;
  const memberByKey = {};
  MEMBERS.forEach(function (m) { memberByKey[m.key] = m; });
  const ORDER = MEMBERS.map(function (m) { return m.key; });

  // ---------- helper ----------
  function el(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html !== undefined) node.innerHTML = html;
    return node;
  }
  function memberPhoto(key) {
    const img = document.createElement("img");
    img.src = "images/members/" + key + ".jpg";
    img.alt = "";
    img.addEventListener("error", function () { img.remove(); });
    return img;
  }

  // =====================================================================
  // Tabs
  // =====================================================================
  const tabs = Array.from(document.querySelectorAll(".play-tab"));
  const panels = {};
  tabs.forEach(function (t) { panels[t.dataset.tab] = document.getElementById("panel-" + t.dataset.tab); });

  function showTab(name) {
    if (!panels[name]) name = "quiz";
    tabs.forEach(function (t) { t.setAttribute("aria-selected", t.dataset.tab === name ? "true" : "false"); });
    Object.keys(panels).forEach(function (k) { panels[k].hidden = k !== name; });
    try { history.replaceState(null, "", "#" + name); } catch (e) {}
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () { showTab(t.dataset.tab); });
  });
  showTab(window.location.hash.replace("#", "") || "quiz");

  // =====================================================================
  // 1) Quiz
  // =====================================================================
  (function () {
    const box = document.getElementById("quizBox");
    let index = 0;
    let answers = [];

    function showIntro() {
      box.innerHTML = "";
      box.appendChild(el("p", "quiz-intro", "8가지 질문에 답하면 닮은 멤버를 알려 줘요."));
      const start = el("button", "play-btn", "시작하기");
      start.type = "button";
      start.addEventListener("click", function () { index = 0; answers = []; showQuestion(); });
      box.appendChild(start);
    }

    function showQuestion() {
      const q = data.QUESTIONS[index];
      box.innerHTML = "";
      box.appendChild(el("p", "quiz-progress", "질문 " + (index + 1) + " / " + data.QUESTIONS.length));
      const bar = el("div", "meter");
      const fill = el("div", "meter-fill");
      fill.style.width = (index / data.QUESTIONS.length) * 100 + "%";
      bar.appendChild(fill);
      box.appendChild(bar);
      box.appendChild(el("h3", "quiz-q", q.text));

      const wrap = el("div", "quiz-answers");
      [["A", q.a], ["B", q.b]].forEach(function (pair) {
        const btn = el("button", "quiz-answer", pair[0] + ". " + pair[1].label);
        btn.type = "button";
        btn.addEventListener("click", function () {
          answers.push(pair[1].letter);
          index += 1;
          if (index < data.QUESTIONS.length) showQuestion();
          else showResult();
        });
        wrap.appendChild(btn);
      });
      box.appendChild(wrap);
    }

    function showResult() {
      const ranking = logic.scoreQuiz(MEMBERS, answers);
      const top = ranking[0].member;
      const second = ranking[1].member;

      box.innerHTML = "";
      const result = el("div", "quiz-result");
      const photo = el("div", "quiz-photo");
      photo.appendChild(memberPhoto(top.key));
      result.appendChild(photo);

      const info = el("div", "quiz-info");
      info.appendChild(el("p", "quiz-label", "나와 닮은 멤버는"));
      info.appendChild(el("h3", "quiz-name", top.name + " (" + top.mbti + ")"));
      info.appendChild(el("p", "", top.line));
      info.appendChild(el("p", "quiz-second", "두 번째로 닮은 멤버: " + second.name));
      const stats = el("p", "quiz-stats", "");
      info.appendChild(stats);
      const again = el("button", "play-btn small", "다시 하기");
      again.type = "button";
      again.addEventListener("click", showIntro);
      info.appendChild(again);
      result.appendChild(info);
      box.appendChild(result);

      saveResult(top, stats);
    }

    // The server counts how many visitors got each member
    async function saveResult(top, statsEl) {
      try {
        await fetch("/api/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ member: top.key })
        });
        const res = await fetch("/api/quiz", { cache: "no-store" });
        if (!res.ok) return;
        const d = await res.json();
        if (d.total > 0) {
          const percent = Math.round((d.votes[top.key] / d.total) * 100);
          statsEl.textContent = "이 퀴즈를 한 방문자 " + d.total + "명 중 " + percent + "%가 " + top.name + "이(가) 나왔어요.";
        }
      } catch (e) {
        // no server (for example on a static host): just do not show the numbers
      }
    }

    showIntro();
  })();

  // =====================================================================
  // 2) Card draw
  // =====================================================================
  (function () {
    const KEY = "plaveCards";
    const cards = data.CARDS;
    const drawCard = document.getElementById("drawCard");
    const drawWho = document.getElementById("drawWho");
    const drawText = document.getElementById("drawText");
    const msg = document.getElementById("cardMsg");
    const progress = document.getElementById("cardProgress");
    const fill = document.getElementById("cardFill");
    const grid = document.getElementById("cardGrid");
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function getOwned() {
      try {
        const list = JSON.parse(localStorage.getItem(KEY) || "[]");
        return list.filter(function (id) { return cards.some(function (c) { return c.id === id; }); });
      } catch (e) { return []; }
    }
    function saveOwned(list) {
      try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
    }

    let owned = getOwned();

    function showCard(card, animate) {
      drawWho.textContent = card.who;
      drawText.innerHTML = card.text;
      if (animate && !reduceMotion) {
        drawCard.classList.remove("show");
        void drawCard.offsetWidth; // restart the animation
      }
      drawCard.classList.add("show");
    }

    function renderCollection() {
      progress.textContent = "수집 " + owned.length + " / " + cards.length;
      fill.style.width = (owned.length / cards.length) * 100 + "%";
      grid.innerHTML = "";
      cards.forEach(function (card) {
        const has = owned.includes(card.id);
        const tile = el("button", "card-tile" + (has ? " has" : ""), has ? card.who : "?");
        tile.type = "button";
        tile.disabled = !has;
        tile.setAttribute("aria-label", has ? card.who + " 카드 보기" : "아직 없는 카드");
        if (has) tile.addEventListener("click", function () { showCard(card, true); msg.textContent = ""; });
        grid.appendChild(tile);
      });
    }

    document.getElementById("drawBtn").addEventListener("click", function () {
      const card = logic.pickCard(cards, owned, Math.random);
      const isNew = !owned.includes(card.id);
      if (isNew) {
        owned.push(card.id);
        saveOwned(owned);
      }
      showCard(card, true);
      if (owned.length === cards.length && isNew) msg.textContent = "새 카드! 모든 카드를 모았어요!";
      else msg.textContent = isNew ? "새 카드를 얻었어요!" : "이미 가진 카드예요.";
      renderCollection();
    });

    document.getElementById("cardReset").addEventListener("click", function () {
      if (!window.confirm("모은 카드를 모두 지울까요?")) return;
      owned = [];
      saveOwned(owned);
      drawCard.classList.remove("show");
      msg.textContent = "";
      renderCollection();
    });

    renderCollection();
  })();

  // =====================================================================
  // 3) Chemistry lines
  // =====================================================================
  (function () {
    const web = document.getElementById("web");
    const svg = document.getElementById("webLines");
    const info = document.getElementById("webInfo");
    const pairChips = document.getElementById("pairChips");
    const trioChips = document.getElementById("trioChips");
    const SVG_NS = "http://www.w3.org/2000/svg";

    // positions of the five members (percent of the square)
    const POS = {
      yejun: { x: 50, y: 14 },
      noah:  { x: 86, y: 40 },
      bamby: { x: 72, y: 82 },
      eunho: { x: 28, y: 82 },
      hamin: { x: 14, y: 40 }
    };

    const nodes = {};
    const edges = {};

    // lines
    for (let i = 0; i < ORDER.length; i++) {
      for (let j = i + 1; j < ORDER.length; j++) {
        const a = ORDER[i], b = ORDER[j];
        const key = a + "-" + b;
        const pair = data.PAIRS[key];
        const hit = document.createElementNS(SVG_NS, "line");
        const line = document.createElementNS(SVG_NS, "line");
        [hit, line].forEach(function (l) {
          l.setAttribute("x1", POS[a].x); l.setAttribute("y1", POS[a].y);
          l.setAttribute("x2", POS[b].x); l.setAttribute("y2", POS[b].y);
        });
        line.setAttribute("class", "edge" + (pair.official ? " official" : ""));
        hit.setAttribute("class", "edge-hit");
        hit.addEventListener("click", function () { showPair(key); });
        svg.appendChild(line);
        svg.appendChild(hit);
        edges[key] = line;
      }
    }

    // member photos
    MEMBERS.forEach(function (m) {
      const node = el("button", "web-node");
      node.type = "button";
      node.style.left = POS[m.key].x + "%";
      node.style.top = POS[m.key].y + "%";
      node.setAttribute("aria-label", m.name);
      node.appendChild(memberPhoto(m.key));
      node.appendChild(el("span", "web-name", m.name));
      node.addEventListener("click", function () { showMember(m.key); });
      web.appendChild(node);
      nodes[m.key] = node;
    });

    function clearMarks() {
      Object.keys(edges).forEach(function (k) { edges[k].classList.remove("active"); });
      Object.keys(nodes).forEach(function (k) { nodes[k].classList.remove("lit"); });
    }
    function star(official) { return official ? ' <span class="star">★</span>' : ""; }

    function showPair(key) {
      const pair = data.PAIRS[key];
      const parts = key.split("-");
      clearMarks();
      edges[key].classList.add("active");
      parts.forEach(function (k) { nodes[k].classList.add("lit"); });
      info.innerHTML = "";
      info.appendChild(el("h3", "", pair.name + star(pair.official)));
      info.appendChild(el("p", "web-who", memberByKey[parts[0]].name + " + " + memberByKey[parts[1]].name));
      if (pair.fact) info.appendChild(el("p", "", pair.fact));
    }

    function showMember(key) {
      clearMarks();
      nodes[key].classList.add("lit");
      info.innerHTML = "";
      info.appendChild(el("h3", "", memberByKey[key].name + "의 조합 이름"));
      const list = el("ul", "web-list");
      ORDER.forEach(function (other) {
        if (other === key) return;
        const pk = logic.pairKey(ORDER, key, other);
        edges[pk].classList.add("active");
        nodes[other].classList.add("lit");
        list.appendChild(el("li", "", memberByKey[other].name + ": " + data.PAIRS[pk].name + star(data.PAIRS[pk].official)));
      });
      info.appendChild(list);
      if (key === "bamby") info.appendChild(el("p", "", "밤비 혼자 있는 라인은 &quot;밤라인&quot;이에요."));
    }

    function showTrio(trio) {
      clearMarks();
      trio.members.forEach(function (k) { nodes[k].classList.add("lit"); });
      for (let i = 0; i < trio.members.length; i++) {
        for (let j = i + 1; j < trio.members.length; j++) {
          edges[logic.pairKey(ORDER, trio.members[i], trio.members[j])].classList.add("active");
        }
      }
      info.innerHTML = "";
      info.appendChild(el("h3", "", trio.name + star(trio.official)));
      info.appendChild(el("p", "web-who", trio.members.map(function (k) { return memberByKey[k].name; }).join(" + ")));
      info.appendChild(el("p", "", trio.fact));
    }

    function showBamLine() {
      clearMarks();
      nodes.bamby.classList.add("lit");
      info.innerHTML = "";
      info.appendChild(el("h3", "", data.BAM_LINE.name + star(data.BAM_LINE.official)));
      info.appendChild(el("p", "web-who", memberByKey.bamby.name));
      info.appendChild(el("p", "", data.BAM_LINE.fact));
    }

    // chips (they also work with a keyboard and on a phone)
    function addChip(box, label, onClick) {
      const chip = el("button", "chip", label);
      chip.type = "button";
      chip.addEventListener("click", onClick);
      box.appendChild(chip);
    }
    Object.keys(data.PAIRS).forEach(function (key) {
      const parts = key.split("-");
      const pair = data.PAIRS[key];
      addChip(pairChips, pair.name + (pair.official ? " ★" : "") + " (" + memberByKey[parts[0]].name + "·" + memberByKey[parts[1]].name + ")", function () { showPair(key); });
    });
    data.TRIOS.forEach(function (trio) {
      addChip(trioChips, trio.name + (trio.official ? " ★" : ""), function () { showTrio(trio); });
    });
    addChip(trioChips, data.BAM_LINE.name + " ★ (밤비)", showBamLine);
  })();

  // =====================================================================
  // 4) Dictionary
  // =====================================================================
  (function () {
    const search = document.getElementById("wordSearch");
    const catsBox = document.getElementById("wordCats");
    const list = document.getElementById("wordList");
    const count = document.getElementById("wordCount");
    let category = "";

    const cats = [""].concat(data.WORDS.map(function (w) { return w.cat; }).filter(function (c, i, all) { return all.indexOf(c) === i; }));
    const chipEls = {};
    cats.forEach(function (c) {
      const chip = el("button", "chip", c || "전체");
      chip.type = "button";
      chip.addEventListener("click", function () { category = c; render(); });
      catsBox.appendChild(chip);
      chipEls[c] = chip;
    });

    function render() {
      Object.keys(chipEls).forEach(function (c) { chipEls[c].classList.toggle("on", c === category); });
      const found = logic.filterWords(data.WORDS, search.value, category);
      count.textContent = found.length + "개의 단어";
      list.innerHTML = "";
      found.forEach(function (w) {
        const item = el("article", "word");
        item.appendChild(el("h3", "", w.term + ' <span class="word-cat">' + w.cat + "</span>"));
        item.appendChild(el("p", "", w.text));
        list.appendChild(item);
      });
      if (found.length === 0) list.appendChild(el("p", "play-note", "찾는 단어가 없어요."));
    }
    search.addEventListener("input", render);
    render();
  })();
})();
