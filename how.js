// "How a virtual group works" page
//  1) the clickable stage (numbered buttons open popups with text and video)
//  2) the full explanation steps appear while you scroll

// ---------- 1) full explanation: steps appear while scrolling ----------
(function () {
  const items = document.querySelectorAll(".t-step");
  const more = document.getElementById("more");

  function showAll() {
    items.forEach(function (el) { el.classList.add("show"); });
  }

  // Old browsers: just show everything
  if (!("IntersectionObserver" in window)) {
    showAll();
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target); // only once
      }
    });
  }, { threshold: 0.2 });

  items.forEach(function (el) { observer.observe(el); });
  if (more) more.addEventListener("toggle", function () { if (more.open) showAll(); });
})();

// ---------- 2) clickable stage ----------
(function () {
  const hotspots = Array.from(document.querySelectorAll(".hs"));
  if (!hotspots.length) return;

  const progressEl = document.getElementById("stageProgress");
  const visited = new Set();
  const extensions = ["mp4", "webm", "gif", "jpg", "jpeg", "png", "webp"];
  const found = {};
  let current = 0;
  let lastFocus = null;

  // ----- the popup (made once) -----
  const modal = document.createElement("div");
  modal.className = "pop-modal stage-modal";
  modal.innerHTML =
    '<div class="pop-box stage-box" role="dialog" aria-modal="true">' +
    '<button class="pop-close" type="button" aria-label="닫기">X</button>' +
    '<h3 class="stage-title"></h3>' +
    '<div class="stage-media"></div>' +
    '<p class="stage-text"></p>' +
    '<p class="pop-credit"></p>' +
    '<div class="stage-nav">' +
    '<button type="button" class="stage-btn" data-dir="-1">◀ 이전</button>' +
    '<span class="stage-count"></span>' +
    '<button type="button" class="stage-btn" data-dir="1">다음 ▶</button>' +
    "</div></div>";
  document.body.appendChild(modal);

  const titleEl = modal.querySelector(".stage-title");
  const mediaEl = modal.querySelector(".stage-media");
  const textEl = modal.querySelector(".stage-text");
  const creditEl = modal.querySelector(".pop-credit");
  const countEl = modal.querySelector(".stage-count");
  const closeBtn = modal.querySelector(".pop-close");

  // ----- helpers: YouTube link, times, local files -----
  function getVideoId(text) {
    text = (text || "").trim();
    if (!text) return "";
    const m = text.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(text) ? text : "";
  }

  function toSeconds(value) {
    value = (value || "").trim();
    if (!value) return null;
    if (/^\d+$/.test(value)) return parseInt(value, 10);
    if (/^\d+(:\d{1,2}){1,2}$/.test(value)) {
      return value.split(":").reduce(function (sum, part) { return sum * 60 + parseInt(part, 10); }, 0);
    }
    return null;
  }

  function probe(src, type) {
    return new Promise(function (resolve) {
      if (type === "video") {
        const v = document.createElement("video");
        v.preload = "metadata";
        v.onloadedmetadata = function () { resolve(true); };
        v.onerror = function () { resolve(false); };
        v.src = src;
      } else {
        const img = new Image();
        img.onload = function () { resolve(true); };
        img.onerror = function () { resolve(false); };
        img.src = src;
      }
    });
  }

  // Look for images/how/how-<key>.mp4, .webm, .gif, ... (first one found)
  async function findFile(key) {
    if (found[key] !== undefined) return found[key];
    for (const ext of extensions) {
      const type = ext === "mp4" || ext === "webm" ? "video" : "image";
      const src = "images/how/how-" + key + "." + ext;
      if (await probe(src, type)) {
        found[key] = { src: src, type: type };
        return found[key];
      }
    }
    found[key] = null;
    return null;
  }

  function makeFileElement(media) {
    if (media.type === "video") {
      const v = document.createElement("video");
      v.src = media.src;
      v.autoplay = true;
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("muted", "");
      v.setAttribute("playsinline", "");
      const start = v.play();
      if (start && start.catch) start.catch(function () {});
      return v;
    }
    const img = document.createElement("img");
    img.src = media.src;
    img.alt = "";
    return img;
  }

  // ----- open a hotspot -----
  async function openSpot(index) {
    current = (index + hotspots.length) % hotspots.length;
    const spot = hotspots[current];
    const token = ++openToken;

    titleEl.textContent = spot.dataset.title || "";
    textEl.textContent = spot.dataset.text || "";
    countEl.textContent = current + 1 + " / " + hotspots.length;
    mediaEl.innerHTML = "";
    mediaEl.className = "stage-media";
    creditEl.textContent = "";

    modal.classList.add("show");
    document.body.classList.add("pop-open");

    // mark as visited
    visited.add(spot.dataset.key);
    spot.classList.add("done");
    if (progressEl) {
      progressEl.textContent = (visited.size === hotspots.length ? "모두 둘러봤어요! " : "번호를 눌러 보세요. ") +
        "(" + visited.size + " / " + hotspots.length + ")";
    }

    // video: a YouTube link first, then a file in images/how/
    const id = getVideoId(spot.dataset.youtube);
    if (id) {
      const start = toSeconds(spot.dataset.start);
      const end = toSeconds(spot.dataset.end);
      let src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1";
      if (start !== null) src += "&start=" + start;
      if (end !== null) src += "&end=" + end;
      const iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = spot.dataset.title || "YouTube video";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      mediaEl.classList.add("has-frame");
      mediaEl.appendChild(iframe);
      creditEl.textContent = spot.dataset.credit || "영상 출처: YouTube";
    } else {
      const media = await findFile(spot.dataset.key);
      if (token !== openToken) return; // another popup was opened meanwhile
      if (media) {
        mediaEl.classList.add("has-file");
        mediaEl.appendChild(makeFileElement(media));
        creditEl.textContent = spot.dataset.credit || "";
      }
    }
    closeBtn.focus();
  }
  let openToken = 0;

  function closeModal() {
    openToken++;
    modal.classList.remove("show");
    document.body.classList.remove("pop-open");
    mediaEl.innerHTML = ""; // removing the player also stops the sound
    if (lastFocus) lastFocus.focus();
  }

  // ----- connect the buttons -----
  hotspots.forEach(function (spot, index) {
    spot.addEventListener("click", function () {
      lastFocus = spot;
      openSpot(index);
    });
  });
  modal.querySelectorAll(".stage-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      openSpot(current + parseInt(btn.dataset.dir, 10));
    });
  });
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (e) {
    if (!modal.classList.contains("show")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") openSpot(current - 1);
    if (e.key === "ArrowRight") openSpot(current + 1);
  });
})();


// ---------- 3) mini motion capture demo ----------
// Drag the bright dots on the performer (left). The character (right) copies the pose.
(function () {
  const canvas = document.getElementById("demoCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const W = 192;               // the picture is small on purpose, so the pixels look big
  const H = 108;
  canvas.width = W;
  canvas.height = H;

  const PERFORMER_X = 48;      // center of the left figure
  const CHARACTER_X = 144;     // center of the right figure
  const SHOULDER_Y = 42;
  const SHOULDER_DX = 12;
  const ARM = 16;              // length of the upper arm and of the forearm
  const HEAD_Y = 26;

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // colors
  const NEON = "#00d8e8", WHITE = "#e8fcff", BG = "#04060c", DIM = "#0a5a66";
  const BODY = "#2a3a44", LIMB = "#3a4d5a", LEG = "#1b2733";
  const JACKET = "#cfe9f0", SKIN = "#e8cdb8", HAIR = "#8fe9f2", CHAR_LEG = "#5a7480";

  // the pose: the head moves a little, the hands are relative to the figure's center
  const IDLE = { head: { x: 0, y: 0 }, handL: { x: -14, y: 72 }, handR: { x: 14, y: 72 } };
  const pose = JSON.parse(JSON.stringify(IDLE));

  // ----- drawing helpers (square pixels only, no smoothing) -----
  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function line(a, b, t, color) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 0; i <= n; i++) {
      px(a.x + (dx * i) / n - t / 2, a.y + (dy * i) / n - t / 2, t, t, color);
    }
  }
  function disc(c, r, color) {
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r) px(c.x + x, c.y + y, 1, 1, color);
      }
    }
  }

  // ----- arm geometry (two bones: upper arm and forearm) -----
  function clampReach(shoulder, target) {
    const dx = target.x - shoulder.x, dy = target.y - shoulder.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    const max = ARM * 2 - 0.5;
    if (d <= max) return { x: target.x, y: target.y };
    return { x: shoulder.x + (dx / d) * max, y: shoulder.y + (dy / d) * max };
  }
  function elbowFor(shoulder, hand, side) {
    const dx = hand.x - shoulder.x, dy = hand.y - shoulder.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d < 1) return { x: shoulder.x + side * ARM, y: shoulder.y };
    const h = Math.sqrt(Math.max(ARM * ARM - (d / 2) * (d / 2), 0));
    const mx = shoulder.x + dx / 2, my = shoulder.y + dy / 2;
    const nx = -dy / d, ny = dx / d;
    const a = { x: mx + nx * h, y: my + ny * h };
    const b = { x: mx - nx * h, y: my - ny * h };
    // the elbow bends outward (away from the body)
    return side * (a.x - shoulder.x) >= side * (b.x - shoulder.x) ? a : b;
  }

  function joints(cx) {
    const s1 = { x: cx - SHOULDER_DX, y: SHOULDER_Y };
    const s2 = { x: cx + SHOULDER_DX, y: SHOULDER_Y };
    const h1 = clampReach(s1, { x: cx + pose.handL.x, y: pose.handL.y });
    const h2 = clampReach(s2, { x: cx + pose.handR.x, y: pose.handR.y });
    return {
      head: { x: cx + pose.head.x, y: HEAD_Y + pose.head.y },
      s1: s1, s2: s2,
      e1: elbowFor(s1, h1, -1), h1: h1,
      e2: elbowFor(s2, h2, 1), h2: h2,
      hipL: { x: cx - 5, y: 70 }, hipR: { x: cx + 5, y: 70 },
      footL: { x: cx - 8, y: 98 }, footR: { x: cx + 8, y: 98 }
    };
  }

  // ----- the two figures -----
  function drawPerformer(pulse) {
    const j = joints(PERFORMER_X);
    const cx = PERFORMER_X;
    line(j.hipL, j.footL, 4, LEG); line(j.hipR, j.footR, 4, LEG);
    px(j.footL.x - 4, j.footL.y, 8, 2, LEG); px(j.footR.x - 4, j.footR.y, 8, 2, LEG);
    px(cx - 10, 40, 20, 30, BODY); px(cx - 1, 40, 2, 30, DIM);
    line(j.s1, j.e1, 3, LIMB); line(j.e1, j.h1, 3, LIMB);
    line(j.s2, j.e2, 3, LIMB); line(j.e2, j.h2, 3, LIMB);
    line({ x: cx, y: 38 }, j.head, 3, LIMB);
    disc(j.head, 7, LIMB);

    // small sensors on the suit
    [j.s1, j.s2, j.e1, j.e2, j.hipL, j.hipR, j.footL, j.footR, { x: cx, y: 50 }].forEach(function (p) {
      px(p.x - 1, p.y - 1, 2, 2, NEON);
    });
    // big handles you can drag (head and both hands)
    [j.head, j.h1, j.h2].forEach(function (p) {
      const grow = pulse ? 1 : 0;
      px(p.x - 3 - grow, p.y - 3 - grow, 6 + grow * 2, 6 + grow * 2, NEON);
      px(p.x - 1, p.y - 1, 2, 2, WHITE);
    });
  }

  function drawCharacter() {
    const j = joints(CHARACTER_X);
    const cx = CHARACTER_X;
    line(j.hipL, j.footL, 4, CHAR_LEG); line(j.hipR, j.footR, 4, CHAR_LEG);
    px(j.footL.x - 4, j.footL.y, 8, 2, "#8fa3ab"); px(j.footR.x - 4, j.footR.y, 8, 2, "#8fa3ab");
    px(cx - 10, 40, 20, 30, JACKET); px(cx - 1, 40, 2, 30, NEON);
    line(j.s1, j.e1, 3, JACKET); line(j.e1, j.h1, 3, JACKET);
    line(j.s2, j.e2, 3, JACKET); line(j.e2, j.h2, 3, JACKET);
    disc(j.h1, 2, SKIN); disc(j.h2, 2, SKIN);
    line({ x: cx, y: 38 }, j.head, 3, SKIN);
    disc(j.head, 8, HAIR);
    disc({ x: j.head.x, y: j.head.y + 2 }, 6, SKIN);
    px(j.head.x - 3, j.head.y + 1, 2, 2, NEON); px(j.head.x + 2, j.head.y + 1, 2, 2, NEON);
    const cheering = j.h1.y < SHOULDER_Y - 6 || j.h2.y < SHOULDER_Y - 6;   // hands up = happy, open mouth
    if (cheering) px(j.head.x - 1, j.head.y + 5, 3, 2, "#c4584f");
    else px(j.head.x - 1, j.head.y + 5, 3, 1, "#c98f86");
  }

  function drawMiddle() {
    for (let y = 12; y < 96; y += 4) px(95, y, 2, 2, DIM);                 // dotted line
    // arrow
    px(90, 52, 2, 2, NEON); px(92, 54, 2, 2, NEON); px(94, 56, 2, 2, NEON);
    px(92, 58, 2, 2, NEON); px(90, 60, 2, 2, NEON);
    px(98, 56, 2, 2, NEON); px(100, 56, 2, 2, NEON);
  }

  function render(time) {
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, W, H);
    px(0, 98, W, 10, "#07121a");
    drawMiddle();
    drawPerformer(Math.floor(time / 400) % 2 === 0);
    drawCharacter();
  }

  // ----- dragging -----
  let dragging = null;
  let automatic = false;      // a wave animation is playing
  let waveTimer = null;

  function toPicture(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  }
  function stopAuto() {
    automatic = false;
    if (waveTimer) { clearTimeout(waveTimer); waveTimer = null; }
  }

  canvas.addEventListener("pointerdown", function (e) {
    const p = toPicture(e);
    const j = joints(PERFORMER_X);
    const candidates = [["head", j.head], ["handL", j.h1], ["handR", j.h2]];
    let best = null, bestDist = 12;                      // grab radius (in picture pixels)
    candidates.forEach(function (c) {
      const d = Math.hypot(p.x - c[1].x, p.y - c[1].y);
      if (d < bestDist) { best = c[0]; bestDist = d; }
    });
    if (!best) return;
    dragging = best;
    stopAuto();
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    const p = toPicture(e);
    if (dragging === "head") {
      pose.head.x = Math.max(-8, Math.min(8, p.x - PERFORMER_X));
      pose.head.y = Math.max(-6, Math.min(6, p.y - HEAD_Y));
    } else {
      const left = dragging === "handL";
      const shoulder = { x: PERFORMER_X + (left ? -SHOULDER_DX : SHOULDER_DX), y: SHOULDER_Y };
      const t = clampReach(shoulder, { x: p.x, y: Math.max(6, Math.min(100, p.y)) });
      pose[dragging] = { x: t.x - PERFORMER_X, y: t.y };
    }
  });
  function endDrag() { dragging = null; }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  // ----- buttons (also useful with a keyboard) -----
  function setPose(next) {
    stopAuto();
    pose.head = Object.assign({}, next.head);
    pose.handL = Object.assign({}, next.handL);
    pose.handR = Object.assign({}, next.handR);
  }
  function wave() {
    stopAuto();
    if (reduceMotion) {
      setPose({ head: { x: 0, y: 0 }, handL: IDLE.handL, handR: { x: 24, y: 30 } });
      return;
    }
    automatic = true;
    const start = performance.now();
    function step(now) {
      if (!automatic) return;
      const t = (now - start) / 1000;
      pose.handR = { x: 24 + Math.sin(t * 9) * 5, y: 30 + Math.cos(t * 9) * 3 };
      pose.handL = { x: IDLE.handL.x, y: IDLE.handL.y };
      if (t > 4) { automatic = false; return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.getElementById("demoWave").addEventListener("click", wave);
  document.getElementById("demoCheer").addEventListener("click", function () {
    setPose({ head: { x: 0, y: -3 }, handL: { x: -22, y: 22 }, handR: { x: 22, y: 22 } });
  });
  document.getElementById("demoReset").addEventListener("click", function () { setPose(IDLE); });

  // ----- redraw while the picture is on the screen -----
  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
    }).observe(canvas);
  }
  function loop(time) {
    if (visible && !document.hidden) render(time);
    requestAnimationFrame(loop);
  }
  render(0);
  requestAnimationFrame(loop);
})();
