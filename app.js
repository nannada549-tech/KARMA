(() => {
  const { SITE, CHARACTERS: CHARS } = window.DATA;
  const app = document.getElementById("app");
  const toast = document.getElementById("toast");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  document.title = SITE.title;
  document.getElementById("siteTitle").textContent = SITE.title;
  document.getElementById("siteSub").textContent = SITE.subtitle || "";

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

  async function copy(text, name) {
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
    showToast(`${name} 프롬프트를 복사했어요`);
  }

  /* ───────── 캐릭터 선택창 ───────── */
  let viaClick = false; // 카드를 눌러서 연 상태인지 (닫을 때 뒤로가기로 처리)

  function renderSelect() {
    app.replaceChildren();
    CHARS.forEach((c, i) => {
      const a = el("a", "card");
      a.style.setProperty("--i", i);
      a.href = `#/${encodeURIComponent(c.id)}`;
      a.addEventListener("click", () => { viaClick = true; });

      const label = el("div", "label");
      label.append(el("span", "nm", c.name));
      if (c.subtitle) label.appendChild(el("span", "sb", c.subtitle));
      label.appendChild(el("span", "go", "STATUS →"));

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

  /* ───────── 상태창 ───────── */
  const panel = el("div", "panel");
  const dialog = el("div", "dialog");
  const closeBtn = el("button", "close", "×");
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "닫기");
  const content = el("div", "content");
  dialog.append(closeBtn, content);
  panel.appendChild(dialog);
  document.body.appendChild(panel);

  function closeFromUI() {
    if (viaClick) {
      viaClick = false;
      history.back();                    // 열 때 쌓인 기록을 되돌려요
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      route();
    }
  }
  closeBtn.addEventListener("click", closeFromUI);
  panel.addEventListener("click", (e) => { if (e.target === panel) closeFromUI(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("open")) closeFromUI();
  });

  function fillPanel(c) {
    const pic = photo(c.image, c.name);
    pic.classList.add("pic");

    const side = el("div", "side");
    side.append(el("div", "tag", "STATUS"), el("h2", "nm", c.name));
    if (c.subtitle) side.appendChild(el("p", "sb", c.subtitle));

    if (c.info && c.info.length) {
      const dl = el("dl", "stats");
      c.info.forEach(([k, v]) => {
        const row = el("div", "row");
        row.append(el("dt", null, k), el("dd", null, v));
        dl.appendChild(row);
      });
      side.appendChild(dl);
    }
    if (c.intro) side.appendChild(el("p", "intro", c.intro));

    const btn = el("button", "copybtn", "프롬프트 복사");
    btn.type = "button";
    let t;
    btn.addEventListener("click", async () => {
      await copy(c.prompt, c.name);
      btn.textContent = "복사됨 ✓";
      btn.classList.add("done");
      clearTimeout(t);
      t = setTimeout(() => {
        btn.textContent = "프롬프트 복사";
        btn.classList.remove("done");
      }, 1600);
    });
    side.appendChild(btn);

    content.replaceChildren(pic, side);
  }

  function openPanel(c) {
    fillPanel(c);
    dialog.scrollTop = 0;
    panel.classList.add("open");
  }
  function hidePanel() {
    panel.classList.remove("open");
  }

  function route() {
    const m = location.hash.match(/^#\/(.+)$/);
    const c = m && CHARS.find((x) => x.id === decodeURIComponent(m[1]));
    c ? openPanel(c) : hidePanel();
  }

  window.addEventListener("hashchange", route);
  renderSelect();
  route();

  /* ───────── 로딩 화면 ─────────
     로딩 바가 주우욱 차오르고, 100%가 되면 판들이 착착착착 서요. */
  const loader = document.getElementById("loader");
  const fill = loader.querySelector(".fill");
  const runner = loader.querySelector(".runner");
  const pct = loader.querySelector(".pct");
  const label = loader.querySelector(".label");

  runner.textContent = SITE.loadingIcon || "✦";
  loader.querySelector(".quote").textContent = (SITE.introLines || []).join("\n");
  if (SITE.introImage) loader.querySelector(".bg").style.backgroundImage = `url("${SITE.introImage}")`;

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
      preload([SITE.introImage, ...CHARS.map((c) => c.image)]),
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
