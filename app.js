(() => {
  const { SITE, CHARACTERS: CHARS } = window.DATA;
  const $ = (id) => document.getElementById(id);
  const app = $("app");
  const toast = $("toast");
  const stage = $("stage");
  const fx = $("fx");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.title = SITE.title || "";
  $("siteSub").textContent = SITE.subtitle || "";

  /* ───────── 작은 도우미 ───────── */
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // 이미지 박스: 파일이 없으면 이니셜이 있는 금빛 자리표시가 보여요
  function photo(src, label) {
    const box = el("div", "ph");
    box.dataset.label = (label || "").trim().charAt(0).toUpperCase();
    if (src) {
      const img = new Image();
      img.alt = label || "";
      img.onerror = () => img.remove();
      img.src = src;
      box.appendChild(img);
    }
    return box;
  }

  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1600);
  }

  async function copy(text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    showToast(msg);
  }

  /* ───────── 캐릭터 선택창 ───────── */
  function renderSelect() {
    app.replaceChildren();
    CHARS.forEach((c, i) => {
      const a = el("a", "card");
      a.style.setProperty("--i", i);
      a.href = `#/${encodeURIComponent(c.id)}`;
      a.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        impact(() => {
          history.pushState({ v: 1 }, "", a.getAttribute("href"));
          showScreen(c);
        });
      });

      const label = el("div", "label");
      label.appendChild(el("span", "nm", c.name));
      a.append(
        photo(c.image, c.name),
        el("div", "shade"),
        el("span", "no", String(i + 1).padStart(2, "0")),
        label
      );
      app.appendChild(a);
    });
    if (!CHARS.length) app.appendChild(el("div", "empty", "아직 등록된 캐릭터가 없어요."));
  }

  function replaySelect() {              // 돌아왔을 때 판들이 다시 착착착착
    app.classList.remove("play");
    void app.offsetWidth;
    app.classList.add("play");
  }

  /* ───────── 캐릭터 화면 ───────── */
  const figure = stage.querySelector(".figure");
  const nameEl = stage.querySelector(".sheet .nm");
  const boxes = {
    appearance: stage.querySelector('.field[data-k="appearance"] .box'),
    outfit: stage.querySelector('.field[data-k="outfit"] .box')
  };
  const LABEL = { appearance: "외형", outfit: "의상", all: "통합" };
  let cur = null;

  function textOf(c, k) {
    if (k === "all") return [c.appearance, c.outfit].filter(Boolean).join("\n\n");
    return c[k] || "";
  }

  function fillStage(c) {
    cur = c;
    nameEl.textContent = c.name;
    figure.replaceChildren();            // 전신 이미지 (투명 PNG, 프레임 없음)
    if (c.figure) {
      const img = new Image();
      img.alt = c.name;
      img.onerror = () => img.remove();
      img.src = c.figure;
      figure.appendChild(img);
    }
    ["appearance", "outfit"].forEach((k) => {
      const t = c[k] || "";
      boxes[k].textContent = t || "—";
      boxes[k].classList.toggle("empty", !t);
      boxes[k].scrollTop = 0;
    });
  }

  stage.querySelectorAll(".btns button").forEach((btn) => {
    const original = btn.textContent;
    let t;
    btn.addEventListener("click", async () => {
      if (!cur) return;
      const k = btn.dataset.k;
      const text = textOf(cur, k);
      if (!text) return showToast(`${LABEL[k]} 프롬프트가 비어 있어요`);
      await copy(text, `${cur.name} ${LABEL[k]} 프롬프트를 복사했어요`);
      btn.textContent = "복사됨 ✓";
      btn.classList.add("done");
      clearTimeout(t);
      t = setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove("done");
      }, 1500);
    });
  });

  function showScreen(c) {
    if (c) {
      fillStage(c);
      stage.scrollTop = 0;
      stage.classList.add("open");
    } else {
      cur = null;
      stage.classList.remove("open");
      replaySelect();
    }
    app.inert = !!c;
  }

  /* ───────── 화면 전환 임팩트 ─────────
     흔들림 → 금빛 사선 띠가 쓸고 지나가며 덮음 → 번쩍 → 걷히면서 새 화면 등장 */
  const gold = fx.querySelector(".gold");
  const blk = fx.querySelector(".blk");
  const flash = fx.querySelector(".flash");
  let busy = false;

  async function impact(swap) {
    if (busy) return;
    if (REDUCE) return swap();
    busy = true;
    fx.classList.add("on");
    try {
      const E = "cubic-bezier(.65,0,.25,1)";
      const cover = [{ transform: "translateX(-100%)" }, { transform: "translateX(0)" }];
      const out = [{ transform: "translateX(0)" }, { transform: "translateX(100%)" }];

      app.animate(
        [
          { transform: "translate(0,0)" }, { transform: "translate(-8px,3px)" },
          { transform: "translate(7px,-4px)" }, { transform: "translate(-4px,2px)" },
          { transform: "translate(2px,-1px)" }, { transform: "translate(0,0)" }
        ],
        { duration: 260, easing: "ease-out" }
      );
      gold.animate(cover, { duration: 340, easing: E, fill: "forwards" });
      await blk.animate(cover, { duration: 340, delay: 60, easing: E, fill: "forwards" }).finished;

      swap();                            // 완전히 덮인 순간에 화면을 바꿔요
      flash.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 420, easing: "ease-out" });
      await sleep(120);

      blk.animate(out, { duration: 420, easing: E, fill: "forwards" });
      await gold.animate(out, { duration: 420, delay: 80, easing: E, fill: "forwards" }).finished;
    } finally {
      [gold, blk].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
      fx.classList.remove("on");
      busy = false;
    }
  }

  /* ───────── 주소/뒤로가기 ───────── */
  function currentFromHash() {
    const m = location.hash.match(/^#\/(.+)$/);
    return m ? CHARS.find((x) => x.id === decodeURIComponent(m[1])) || null : null;
  }

  function goBack() {
    if (history.state && history.state.v) {
      history.back();                    // popstate에서 임팩트와 함께 처리돼요
    } else {                             // 주소로 바로 들어온 경우
      impact(() => {
        history.replaceState(null, "", location.pathname + location.search);
        showScreen(null);
      });
    }
  }

  window.addEventListener("popstate", () => {
    const c = currentFromHash();
    busy ? showScreen(c) : impact(() => showScreen(c));
  });
  stage.querySelector(".back").addEventListener("click", goBack);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && stage.classList.contains("open") && !busy) goBack();
  });

  renderSelect();
  // 판 이름 글자 크기를 가장 긴 이름에 맞춰요 (긴 이름도 안 잘리게)
  app.style.setProperty("--n", Math.max(4, ...CHARS.map((c) => (c.name || "").length)));
  const first = currentFromHash();
  if (first) showScreen(first);          // 캐릭터 주소로 바로 들어온 경우

  /* ───────── 로딩 화면 ─────────
     로딩 바가 주우욱 차오르고, 100%가 되면 판들이 착착착착 서요. */
  const loader = $("loader");
  const fill = loader.querySelector(".fill");
  const runner = loader.querySelector(".runner");
  const pct = loader.querySelector(".pct");
  const label = loader.querySelector(".label");

  runner.textContent = SITE.loadingIcon || "✦";

  function preload(srcs) {
    return Promise.all(
      srcs.filter(Boolean).map(
        (s) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => r(); i.src = s; })
      )
    );
  }

  async function runLoader() {
    const DURATION = 2800;               // 로딩 바가 차오르는 시간(ms)
    let assetsReady = false;
    let skip = false;

    const assets = Promise.all([
      preload(CHARS.map((c) => c.image)),
      document.fonts && document.fonts.ready
    ]);
    Promise.race([assets, sleep(6000)]).then(() => { assetsReady = true; });
    loader.addEventListener("click", () => { skip = true; });   // 클릭하면 바로 넘어가요

    const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
    const t0 = performance.now();
    let p = 0;

    await new Promise((resolve) => {
      function tick(now) {
        const t = Math.min(1, (now - t0) / DURATION);
        const target = skip ? 1 : Math.min(ease(t), assetsReady ? 1 : 0.9);
        p += (target - p) * (skip ? 0.3 : 0.18);
        const done = target === 1 && p > 0.995;
        if (done) p = 1;
        fill.style.width = p * 100 + "%";
        runner.style.left = p * 100 + "%";
        pct.textContent = Math.round(p * 100) + "%";
        done ? resolve() : requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });

    label.textContent = "READY";
    await sleep(450);
    document.body.classList.add("ready");
    app.classList.add("play");           // 판들이 착착착착
    loader.classList.add("done");
    await sleep(800);
    loader.remove();
  }

  runLoader();
})();
