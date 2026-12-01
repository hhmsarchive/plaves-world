// Member vote: sends the vote to the Express server and shows the results

(function () {
  const members = [
    { key: "yejun", name: "예준" },
    { key: "noah", name: "노아" },
    { key: "bamby", name: "밤비" },
    { key: "eunho", name: "은호" },
    { key: "hamin", name: "하민" }
  ];
  const STORAGE_KEY = "plaveVotedFor"; // this browser votes only once

  const buttonsBox = document.getElementById("voteButtons");
  const resultsBox = document.getElementById("voteResults");
  const statusEl = document.getElementById("voteStatus");
  if (!buttonsBox || !resultsBox || !statusEl) return;

  // ----- read and write the "already voted" mark (storage can be blocked) -----
  function getVoted() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function setVoted(key) {
    try { localStorage.setItem(STORAGE_KEY, key); } catch (e) {}
  }

  // ----- build the buttons and the result rows -----
  const buttons = {};
  const fills = {};
  const counts = {};

  members.forEach(function (m) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "vote-btn";
    btn.textContent = m.name;
    btn.addEventListener("click", function () { sendVote(m.key); });
    buttonsBox.appendChild(btn);
    buttons[m.key] = btn;

    const row = document.createElement("li");
    row.className = "vote-row";
    row.innerHTML =
      '<span class="vote-name"></span>' +
      '<span class="vote-bar"><span class="vote-fill"></span></span>' +
      '<span class="vote-count">0표</span>';
    row.querySelector(".vote-name").textContent = m.name;
    resultsBox.appendChild(row);
    fills[m.key] = row.querySelector(".vote-fill");
    counts[m.key] = row.querySelector(".vote-count");
  });

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function setButtonsEnabled(enabled) {
    members.forEach(function (m) { buttons[m.key].disabled = !enabled; });
  }

  // ----- show the results -----
  function render(data) {
    members.forEach(function (m) {
      const n = data.votes[m.key] || 0;
      const percent = data.total > 0 ? Math.round((n / data.total) * 100) : 0;
      fills[m.key].style.width = percent + "%";
      counts[m.key].textContent = n + "표 (" + percent + "%)";
    });
  }

  function markChoice(key) {
    members.forEach(function (m) {
      buttons[m.key].classList.toggle("picked", m.key === key);
    });
    setButtonsEnabled(false);
  }

  // ----- ask the server for the results -----
  async function loadResults() {
    try {
      const res = await fetch("/api/votes", { cache: "no-store" });
      if (!res.ok) throw new Error("bad answer");
      render(await res.json());
      return true;
    } catch (e) {
      return false;
    }
  }

  // ----- send a vote -----
  async function sendVote(key) {
    setButtonsEnabled(false);
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member: key })
      });
      if (res.status === 429) {
        setStatus("잠시 후 다시 시도해 주세요.");
        setButtonsEnabled(true);
        return;
      }
      if (!res.ok) throw new Error("bad answer");
      render(await res.json());
      setVoted(key);
      markChoice(key);
      setStatus("투표해 주셔서 감사해요! (이 브라우저에서는 한 번만 투표할 수 있어요)");
    } catch (e) {
      setStatus("투표를 보내지 못했어요. 서버에 연결할 수 없어요.");
      setButtonsEnabled(true);
    }
  }

  // ----- start -----
  (async function start() {
    const ok = await loadResults();
    if (!ok) {
      setButtonsEnabled(false);
      setStatus("서버에 연결할 수 없어요. (투표는 Express 서버에서 실행할 때만 사용할 수 있어요)");
      return;
    }
    const voted = getVoted();
    if (voted && buttons[voted]) {
      markChoice(voted);
      setStatus("이미 투표했어요. 결과는 자동으로 바뀌어요.");
    }
    // update the results every 15 seconds while the page is open
    setInterval(function () {
      if (!document.hidden) loadResults();
    }, 15000);
  })();
})();
