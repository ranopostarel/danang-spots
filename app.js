(() => {
  const CFG = window.SITE_CONFIG || {};
  const API_URL = CFG.apiUrl || "";
  const TG_USERNAME = CFG.tgUsername || "ranopostarel";
  const STORAGE_KEY = "danang_spots_v7_pick";
  const CURATE_KEY = "danang_spots_v7_curate";

  const params = new URLSearchParams(window.location.search);
  const IS_CURATE = params.get("curate") === "1" || params.get("edit") === "1";

  // Curated rail groupings matching weekend-bkk-1912 A / Б horizontal rails
  const DINNER_GROUP_A = new Set([
    "m45-omakase",
    "westwood-kitchen",
    "gu-wine-bistro",
    "the-gypsy-rooftop",
    "la-cabana-bbq",
    "olivias-prime",
  ]);

  const state = {
    tab: "sat",
    mapFilter: "dinner",
    all: { dinner: [], breakfast: [] },
    visible: { dinner: [], breakfast: [] },
    selected: { dinner: new Set(), breakfast: new Set() },
    photoIdx: {},
    map: null,
    markers: [],
    lb: { place: null, idx: 0 },
  };

  const els = {
    heroTitle: document.getElementById("hero-title"),
    heroSub: document.getElementById("hero-sub"),
    tabsBar: document.querySelector(".tabs"),
    tabs: Array.from(document.querySelectorAll(".tabs a")),
    cntSat: document.getElementById("cnt-sat"),
    cntSun: document.getElementById("cnt-sun"),
    mapSub: document.getElementById("map-sub"),
    sat: document.getElementById("sat"),
    sun: document.getElementById("sun"),
    mapSec: document.getElementById("map-sec"),
    mapFilters: Array.from(document.querySelectorAll(".mf")),
    mapInsp: document.getElementById("map-insp"),
    dockWrap: document.getElementById("dock-wrap"),
    dockT: document.getElementById("dock-t"),
    dockS: document.getElementById("dock-s"),
    dockBtn: document.getElementById("dock-btn"),
    sheetBg: document.getElementById("sheet-bg"),
    sheetClient: document.getElementById("sheet-client"),
    sheetCurate: document.getElementById("sheet-curate"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetLead: document.getElementById("sheet-lead"),
    sheetList: document.getElementById("sheet-list"),
    noteForm: document.getElementById("note-form"),
    noteIn: document.getElementById("note-in"),
    noteBtn: document.getElementById("note-btn"),
    noteOk: document.getElementById("note-ok"),
    tgLink: document.getElementById("tg-link"),
    copyChoice: document.getElementById("copy-choice"),
    closeSheet: document.getElementById("close-sheet"),
    curateUrl: document.getElementById("curate-url"),
    curateList: document.getElementById("curate-list"),
    curateCopy: document.getElementById("curate-copy"),
    curatePreview: document.getElementById("curate-preview"),
    closeCurate: document.getElementById("close-curate"),
    lb: document.getElementById("lb"),
    lbImg: document.getElementById("lb-img"),
    lbCnt: document.getElementById("lb-cnt"),
    lbCap: document.getElementById("lb-cap"),
    lbX: document.getElementById("lb-x"),
    lbPrev: document.getElementById("lb-prev"),
    lbNext: document.getElementById("lb-next"),
  };

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cap1(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : "";
  }

  function cleanTime(h) {
    return String(h || "").replace(/^(Сегодня|Завтра)\s*/i, "").trim();
  }

  function persist() {
    try {
      const k = IS_CURATE ? CURATE_KEY : STORAGE_KEY;
      localStorage.setItem(k, JSON.stringify({
        dinner: Array.from(state.selected.dinner),
        breakfast: Array.from(state.selected.breakfast),
      }));
    } catch (_) {}
  }

  function restore() {
    try {
      const k = IS_CURATE ? CURATE_KEY : STORAGE_KEY;
      const raw = localStorage.getItem(k);
      if (!raw) return false;
      const p = JSON.parse(raw);
      if (Array.isArray(p.dinner)) state.selected.dinner = new Set(p.dinner);
      if (Array.isArray(p.breakfast)) state.selected.breakfast = new Set(p.breakfast);
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseCodes(val) {
    if (!val) return null;
    const nums = val.split(",").map((s) => parseInt(s.trim(), 10)).filter((n) => !Number.isNaN(n));
    return nums.length ? new Set(nums) : null;
  }

  function applyFilter() {
    if (IS_CURATE) {
      state.visible.dinner = [...state.all.dinner];
      state.visible.breakfast = [...state.all.breakfast];
      return;
    }
    const dSet = parseCodes(params.get("d"));
    const bSet = parseCodes(params.get("b"));
    state.visible.dinner = dSet ? state.all.dinner.filter((p) => dSet.has(p.code)) : [...state.all.dinner];
    state.visible.breakfast = bSet ? state.all.breakfast.filter((p) => bSet.has(p.code)) : [...state.all.breakfast];
    if (!state.visible.dinner.length) state.visible.dinner = [...state.all.dinner];
    if (!state.visible.breakfast.length) state.visible.breakfast = [...state.all.breakfast];
  }

  function renderCard(place, slot) {
    const picked = state.selected[slot].has(place.id);
    const photos = place.photos || [];
    const pIdx = state.photoIdx[place.id] || 0;
    const photo = photos[pIdx] || photos[0] || "";
    const dayLbl = slot === "dinner" ? "Сб 26.12" : "Вс 27.12";
    const timeStr = cleanTime(place.hours);
    const when = cap1(place.cuisine || (slot === "dinner" ? "Ужин" : "Завтра"));
    const pickTxt = IS_CURATE ? (picked ? "✓ В подборке" : "+ Добавить") : picked ? "✓ Выбрано" : "Хочу сюда";
    const pickCls = picked ? "b pri" : "b soft";

    const barsHtml = photos.length > 1
      ? `<div class="pbars">${photos.map((_, i) => `<span class="pbar${i === pIdx ? " on" : ""}"></span>`).join("")}</div>`
      : "";

    const tapsHtml = photos.length > 1
      ? `<button type="button" class="ptap prev" data-step="-1" data-pid="${esc(place.id)}" data-slot="${slot}" aria-label="Предыдущее фото"></button>
         <button type="button" class="ptap mid" data-lb="${esc(place.id)}" aria-label="Открыть фото"></button>
         <button type="button" class="ptap next" data-step="1" data-pid="${esc(place.id)}" data-slot="${slot}" aria-label="Следующее фото"></button>`
      : `<button type="button" class="ptap mid" style="left:0;width:100%" data-lb="${esc(place.id)}" aria-label="Открыть фото"></button>`;

    const curateTags = IS_CURATE && place.curate && Array.isArray(place.curate.badges) && place.curate.badges.length
      ? `<div class="ctags">${place.curate.badges.map((b) => `<span class="ctag">${esc(b.label)}</span>`).join("")}</div>`
      : "";

    const metaDesc = place.order ? `${place.why} Попробовать: ${place.order}` : place.why;

    return `
      <div class="card${IS_CURATE && !picked ? " is-excluded" : ""}" data-id="${esc(place.id)}" data-slot="${slot}">
        <div class="media">
          ${photo ? `<img src="${esc(photo)}" alt="${esc(place.name)}" loading="${pIdx === 0 ? "eager" : "lazy"}" decoding="async">` : ""}
          ${barsHtml}
          ${tapsHtml}
          ${photos.length > 1 ? `<span class="pcount">${pIdx + 1} / ${photos.length}</span>` : ""}
        </div>
        <div class="body">
          <p class="when">${esc(when)}</p>
          <h3>${esc(place.name)}</h3>
          ${curateTags}
          <p class="meta"><b>${esc(place.area)}</b> · ${esc(metaDesc)}</p>
          <p class="hrs"><span class="d">${dayLbl}</span> <b>${esc(timeStr)}</b></p>
          <div class="acts">
            <button type="button" class="${pickCls}" data-pick="${esc(place.id)}" data-slot="${slot}" aria-pressed="${picked}">${pickTxt}</button>
            ${place.maps_url ? `<a class="b" href="${esc(place.maps_url)}" target="_blank" rel="noopener">Карта</a>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderRailBlock(letter, title, subtitle, items, slot) {
    if (!items.length) return "";
    const word = items.length === 1 ? "место" : items.length < 5 ? "места" : "мест";
    return `
      <article class="var">
        <div class="vh">
          <span class="vl">${esc(letter)}</span>
          <div class="vt">
            <h2>${esc(title)}</h2>
            <p>${esc(subtitle)}</p>
          </div>
        </div>
        <div class="railwrap">
          <div class="rail" data-rail="${slot}-${esc(letter)}">
            ${items.map((p) => renderCard(p, slot)).join("")}
          </div>
        </div>
        <div class="vf">
          <span class="cnt">${items.length} ${word}, листай вбок · тап по тексту раскроет описание</span>
        </div>
      </article>
    `;
  }

  function renderDays() {
    const dinners = state.visible.dinner;
    const breakfasts = state.visible.breakfast;

    // Preserve rail scroll positions across re-renders
    const scrollPos = {};
    document.querySelectorAll(".rail[data-rail]").forEach((r) => {
      scrollPos[r.dataset.rail] = r.scrollLeft;
    });

    if (dinners.length > 5) {
      const grpA = dinners.filter((p) => DINNER_GROUP_A.has(p.id));
      const grpB = dinners.filter((p) => !DINNER_GROUP_A.has(p.id));
      const blocks = [];
      if (grpA.length) {
        blocks.push(
          renderRailBlock(
            "А",
            "Вид, живой огонь и винные бистро",
            "омакасе на 45 этаже → дровяной огонь → вино → руфтоп и река",
            grpA,
            "dinner"
          )
        );
      }
      if (grpB.length) {
        blocks.push(
          renderRailBlock(
            grpA.length ? "Б" : "А",
            "Тихие виллы, сеты и камерный ужин",
            "французская вилла → авторские сеты → сомелье → темпура и вино",
            grpB,
            "dinner"
          )
        );
      }
      els.sat.innerHTML = blocks.join("");
    } else {
      els.sat.innerHTML = renderRailBlock(
        "А",
        "Ужин сегодня",
        "листай карточки вправо и отмечай, куда хочется",
        dinners,
        "dinner"
      );
    }

    els.sun.innerHTML = renderRailBlock(
      "А",
      "Поздний завтрак, кофе и океан",
      "бранчи весь день → микро-обжарня → винил → северный пляж",
      breakfasts,
      "breakfast"
    );

    // Restore horizontal scroll positions
    document.querySelectorAll(".rail[data-rail]").forEach((r) => {
      if (scrollPos[r.dataset.rail]) r.scrollLeft = scrollPos[r.dataset.rail];
    });

    els.mapSub.textContent = `${dinners.length + breakfasts.length} точек`;
  }

  function getChosen() {
    return {
      dinner: state.visible.dinner.filter((p) => state.selected.dinner.has(p.id)),
      breakfast: state.visible.breakfast.filter((p) => state.selected.breakfast.has(p.id)),
    };
  }

  function updateDock() {
    const { dinner, breakfast } = getChosen();
    const dN = dinner.length;
    const bN = breakfast.length;
    const total = dN + bN;

    els.cntSat.textContent = dN ? String(dN) : "";
    els.cntSat.classList.toggle("show", dN > 0);
    els.cntSun.textContent = bN ? String(bN) : "";
    els.cntSun.classList.toggle("show", bN > 0);

    els.dockBtn.disabled = total === 0;
    els.dockWrap.classList.toggle("is-hidden", !IS_CURATE && total === 0);

    if (IS_CURATE) {
      els.dockT.textContent = total ? `В подборке: ${total}` : "Ничего не отмечено";
      els.dockS.textContent = `Ужин: ${dN}/${state.visible.dinner.length} · Завтра: ${bN}/${state.visible.breakfast.length}`;
      return;
    }

    if (total === 0) {
      els.dockT.textContent = "Пока ничего не выбрано";
      els.dockS.textContent = "Листай карточки вбок и отмечай";
      return;
    }

    if (total === 1) {
      const p = dinner[0] || breakfast[0];
      els.dockT.textContent = p.name;
      els.dockS.textContent = dN ? "Суббота · ужин" : "Воскресенье · завтра";
      return;
    }

    const parts = [];
    if (dN) parts.push(`Ужин: ${dN}`);
    if (bN) parts.push(`Завтра: ${bN}`);
    els.dockT.textContent = parts.join(" · ");
    els.dockS.textContent = [...dinner, ...breakfast].map((p) => p.name).join(", ");
  }

  function showTab(id, scroll) {
    if (!["sat", "sun", "map"].includes(id)) id = "sat";
    state.tab = id;
    els.sat.classList.toggle("on", id === "sat");
    els.sun.classList.toggle("on", id === "sun");
    els.mapSec.classList.toggle("on", id === "map");
    els.tabs.forEach((a) => {
      const on = a.dataset.t === id;
      a.classList.toggle("on", on);
      a.setAttribute("aria-selected", on ? "true" : "false");
    });

    if (id === "map") {
      ensureMap();
      setTimeout(() => {
        if (state.map) {
          state.map.invalidateSize();
          renderPins();
        }
      }, 60);
    }

    if (scroll) {
      // Always compute static anchor from non-sticky sentinel (never sticky .tabsBar.offsetTop!)
      const anchorTop = els.sentinel ? els.sentinel.offsetTop : (document.querySelector(".top")?.offsetHeight || 0);
      if (id === "map" || window.scrollY > anchorTop) {
        window.scrollTo(0, anchorTop);
      }
    }
  }

  /* Map — reliable monochrome-styled Google Maps tiles */
  function ensureMap() {
    if (state.map || typeof L === "undefined") return;
    state.map = L.map("map", { zoomControl: false, attributionControl: true }).setView([16.058, 108.238], 13);
    L.tileLayer("https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}", {
      subdomains: ["0", "1", "2", "3"],
      maxZoom: 19,
      attribution: "&copy; Google",
    }).addTo(state.map);
    state.map.on("click", () => {
      els.mapInsp.hidden = true;
    });
  }

  function renderPins() {
    if (!state.map || typeof L === "undefined") return;
    state.markers.forEach((m) => m.remove());
    state.markers = [];
    const slot = state.mapFilter;
    const items = state.visible[slot] || [];
    const bounds = [];

    items.forEach((place, idx) => {
      if (typeof place.lat !== "number" || typeof place.lng !== "number") return;
      const sel = state.selected[slot].has(place.id);
      const icon = L.divIcon({
        className: "",
        html: `<div class="pin${sel ? " sel" : ""}">${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const m = L.marker([place.lat, place.lng], { icon, zIndexOffset: sel ? 400 : 0 }).addTo(state.map);
      m.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        openInspector(place, slot);
      });
      state.markers.push(m);
      bounds.push([place.lat, place.lng]);
    });

    if (bounds.length) state.map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
  }

  function openInspector(place, slot) {
    const picked = state.selected[slot].has(place.id);
    const pickTxt = IS_CURATE ? (picked ? "✓ В подборке" : "+ Добавить") : picked ? "✓ Выбрано" : "Хочу сюда";
    const photo = (place.photos || [])[0] || "";
    els.mapInsp.innerHTML = `
      <div class="mi-top">
        <div>
          <p class="when">${esc(cap1(place.cuisine))}</p>
          <h3 style="margin:2px 0 0;font-size:18px">${esc(place.name)}</h3>
          <p class="hrs" style="margin:2px 0 0"><span class="d">${esc(place.area)} · ${esc(cleanTime(place.hours))}</span></p>
        </div>
        <button type="button" class="mi-x" id="mi-x" aria-label="Закрыть">×</button>
      </div>
      ${photo ? `<img class="mi-img" src="${esc(photo)}" alt="${esc(place.name)}">` : ""}
      <div class="acts" style="padding-top:4px">
        <button type="button" class="${picked ? "b pri" : "b soft"}" data-pick="${esc(place.id)}" data-slot="${slot}">${pickTxt}</button>
        ${place.maps_url ? `<a class="b" href="${esc(place.maps_url)}" target="_blank" rel="noopener">Карта</a>` : ""}
      </div>
    `;
    els.mapInsp.hidden = false;
  }

  /* Pick / Curate / Submit */
  function togglePick(id, slot) {
    const bucket = state.selected[slot];
    if (bucket.has(id)) bucket.delete(id);
    else bucket.add(id);
    persist();
    renderDays();
    updateDock();
    if (state.tab === "map") {
      renderPins();
      const place = state.visible[slot].find((p) => p.id === id);
      if (place && !els.mapInsp.hidden) openInspector(place, slot);
    }
  }

  function renderSummary(target, dinner, breakfast) {
    const g = [];
    if (dinner.length) {
      g.push(`<div><p class="sg-l">Суббота 26.12 · ужин</p><ul class="sg-ul">${dinner
        .map((p) => `<li>${esc(p.name)} <span>· ${esc(p.area)}</span></li>`)
        .join("")}</ul></div>`);
    }
    if (breakfast.length) {
      g.push(`<div><p class="sg-l">Воскресенье 27.12 · завтра</p><ul class="sg-ul">${breakfast
        .map((p) => `<li>${esc(p.name)} <span>· ${esc(p.area)}</span></li>`)
        .join("")}</ul></div>`);
    }
    target.innerHTML = g.join("");
  }

  function buildShareText(note) {
    const { dinner, breakfast } = getChosen();
    const lines = ["Привет! Вот что выбрала в Дананге:"];
    if (dinner.length) {
      lines.push("", "Ужин сегодня:");
      dinner.forEach((p) => lines.push(`— ${p.name}`));
    }
    if (breakfast.length) {
      lines.push("", "Завтра:");
      breakfast.forEach((p) => lines.push(`— ${p.name}`));
    }
    if (note) lines.push("", note);
    return lines.join("\n");
  }

  function buildTgUrl(note) {
    return `https://t.me/${encodeURIComponent(TG_USERNAME)}?text=${encodeURIComponent(buildShareText(note))}`;
  }

  async function postJson(path, payload) {
    if (!API_URL) return false;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    try {
      const r = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!r.ok) return false;
      const j = await r.json().catch(() => ({}));
      return Boolean(j.ok);
    } catch (_) {
      clearTimeout(t);
      return false;
    }
  }

  async function handleDockClick() {
    const { dinner, breakfast } = getChosen();
    if (!dinner.length && !breakfast.length) return;

    if (IS_CURATE) {
      const base = `${window.location.origin}${window.location.pathname}`;
      const parts = [];
      if (dinner.length && dinner.length < state.all.dinner.length) {
        parts.push(`d=${dinner.map((p) => p.code).join(",")}`);
      }
      if (breakfast.length && breakfast.length < state.all.breakfast.length) {
        parts.push(`b=${breakfast.map((p) => p.code).join(",")}`);
      }
      const shareUrl = parts.length ? `${base}?${parts.join("&")}` : base;

      els.curateUrl.textContent = shareUrl;
      els.curatePreview.href = shareUrl;
      renderSummary(els.curateList, dinner, breakfast);
      els.sheetClient.hidden = true;
      els.sheetCurate.hidden = false;
      els.sheetBg.hidden = false;
      document.body.classList.add("no-scroll");

      postJson("/api/curate", {
        dinner_ids: dinner.map((p) => p.id),
        breakfast_ids: breakfast.map((p) => p.id),
        dinner_names: dinner.map((p) => p.name),
        breakfast_names: breakfast.map((p) => p.name),
        share_url: shareUrl,
      });
      return;
    }

    els.dockBtn.disabled = true;
    const prev = els.dockBtn.textContent;
    els.dockBtn.textContent = "Отправляю...";
    const ok = await postJson("/api/pick", {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      note: "",
      is_update: false,
    });
    els.dockBtn.textContent = prev;
    els.dockBtn.disabled = false;

    renderSummary(els.sheetList, dinner, breakfast);
    els.noteIn.value = "";
    els.noteOk.hidden = true;
    els.tgLink.href = buildTgUrl("");

    if (ok) {
      els.sheetTitle.textContent = "Выбор отправлен";
      els.sheetLead.textContent = "Список уже у меня. Если хочешь, допиши ниже, во сколько удобно.";
      els.tgLink.textContent = "Написать в Telegram";
      els.tgLink.classList.remove("pri");
      els.noteForm.hidden = false;
      els.copyChoice.hidden = true;
    } else {
      els.sheetTitle.textContent = "Выбор готов";
      els.sheetLead.textContent = "Нажми кнопку ниже — откроется Telegram с уже готовым сообщением.";
      els.tgLink.textContent = "Отправить выбор в Telegram";
      els.tgLink.classList.add("pri");
      els.noteForm.hidden = true;
      els.copyChoice.hidden = false;
    }

    els.sheetCurate.hidden = true;
    els.sheetClient.hidden = false;
    els.sheetBg.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeSheet() {
    els.sheetBg.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  /* Lightbox */
  function openLb(placeId) {
    const place = [...state.visible.dinner, ...state.visible.breakfast].find((p) => p.id === placeId);
    if (!place || !place.photos.length) return;
    state.lb = { place, idx: state.photoIdx[placeId] || 0 };
    renderLb();
    els.lb.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function renderLb() {
    const { place, idx } = state.lb;
    if (!place) return;
    const total = place.photos.length;
    els.lbImg.src = place.photos[idx];
    els.lbImg.alt = place.name;
    els.lbCnt.textContent = `${idx + 1} / ${total}`;
    els.lbCap.textContent = place.name;
    els.lbPrev.hidden = total <= 1;
    els.lbNext.hidden = total <= 1;
  }

  function closeLb() {
    els.lb.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  /* Events */
  els.tabs.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      history.replaceState(null, "", `#${a.dataset.t}`);
      showTab(a.dataset.t, true);
    });
  });

  els.mapFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.mapFilter = btn.dataset.mf;
      els.mapFilters.forEach((b) => b.classList.toggle("on", b === btn));
      els.mapInsp.hidden = true;
      renderPins();
    });
  });

  document.addEventListener("click", (e) => {
    // Expand 2-line meta on tap (1:1 weekend-bkk-1912)
    const m = e.target.closest(".meta");
    if (m) {
      m.classList.toggle("open");
      return;
    }

    const stepBtn = e.target.closest("[data-step]");
    if (stepBtn) {
      e.stopPropagation();
      const id = stepBtn.dataset.pid;
      const slot = stepBtn.dataset.slot;
      const step = Number(stepBtn.dataset.step || "1");
      const place = state.visible[slot].find((p) => p.id === id);
      if (!place || place.photos.length <= 1) return;
      state.photoIdx[id] = ((state.photoIdx[id] || 0) + step + place.photos.length) % place.photos.length;
      renderDays();
      return;
    }

    const pickBtn = e.target.closest("[data-pick]");
    if (pickBtn) {
      togglePick(pickBtn.dataset.pick, pickBtn.dataset.slot);
      return;
    }

    const media = e.target.closest("[data-lb]");
    if (media) {
      openLb(media.dataset.lb);
      return;
    }

    if (e.target.closest("#mi-x")) {
      els.mapInsp.hidden = true;
    }
  });

  els.dockBtn.addEventListener("click", handleDockClick);
  els.closeSheet.addEventListener("click", closeSheet);
  els.closeCurate.addEventListener("click", closeSheet);
  els.sheetBg.addEventListener("click", (e) => {
    if (e.target === els.sheetBg) closeSheet();
  });

  els.curateCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.curateUrl.textContent.trim());
      els.curateCopy.textContent = "Ссылка скопирована";
      setTimeout(() => (els.curateCopy.textContent = "Скопировать ссылку"), 2000);
    } catch (_) {}
  });

  els.noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = els.noteIn.value.trim();
    if (!note) return;
    els.noteBtn.disabled = true;
    const { dinner, breakfast } = getChosen();
    const ok = await postJson("/api/pick", {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      note,
      is_update: true,
    });
    els.noteBtn.disabled = false;
    els.tgLink.href = buildTgUrl(note);
    els.noteOk.hidden = false;
    els.noteOk.textContent = ok ? "Получил, спасибо." : "Добавлено в кнопку Telegram ниже.";
    if (ok) els.noteIn.value = "";
  });

  els.copyChoice.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(els.noteIn.value.trim()));
      els.copyChoice.textContent = "Скопировано";
      setTimeout(() => (els.copyChoice.textContent = "Скопировать выбор"), 2000);
    } catch (_) {}
  });

  els.lbX.addEventListener("click", closeLb);
  els.lbPrev.addEventListener("click", () => {
    const p = state.lb.place;
    if (!p) return;
    state.lb.idx = (state.lb.idx - 1 + p.photos.length) % p.photos.length;
    renderLb();
  });
  els.lbNext.addEventListener("click", () => {
    const p = state.lb.place;
    if (!p) return;
    state.lb.idx = (state.lb.idx + 1) % p.photos.length;
    renderLb();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.lb.hidden) closeLb();
      else if (!els.sheetBg.hidden) closeSheet();
    }
  });

  async function init() {
    if (IS_CURATE) {
      document.title = "Отбор мест · Дананг";
      els.heroTitle.textContent = "Отбор мест · Дананг";
      els.heroSub.textContent = "10 ужинов и 6 мест на завтра. Листай вбок, выключи лишнее и получи чистую ссылку.";
      els.dockBtn.textContent = "Получить ссылку";
    }

    try {
      const r = await fetch("./data/places.json?v=16", { cache: "no-store" });
      const raw = await r.json();
      state.all.dinner = raw.dinner || [];
      state.all.breakfast = raw.breakfast || [];
      applyFilter();

      const restored = restore();
      if (IS_CURATE && !restored) {
        state.selected.dinner = new Set(state.visible.dinner.map((p) => p.id));
        state.selected.breakfast = new Set(state.visible.breakfast.map((p) => p.id));
      } else {
        const vd = new Set(state.visible.dinner.map((p) => p.id));
        const vb = new Set(state.visible.breakfast.map((p) => p.id));
        state.selected.dinner = new Set([...state.selected.dinner].filter((id) => vd.has(id)));
        state.selected.breakfast = new Set([...state.selected.breakfast].filter((id) => vb.has(id)));
      }
      persist();

      renderDays();
      updateDock();
      showTab((location.hash || "#sat").slice(1), false);

      if (els.tabsBar) {
        const sentinel = document.createElement("div");
        sentinel.style.height = "1px";
        els.tabsBar.parentNode.insertBefore(sentinel, els.tabsBar);
        els.sentinel = sentinel;
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(
            ([entry]) => {
              els.tabsBar.classList.toggle("is-stuck", !entry.isIntersecting);
            },
            { threshold: 0, rootMargin: "-1px 0px 0px 0px" }
          ).observe(sentinel);
        }
      }
    } catch (_) {
      els.sat.innerHTML = `<p class="cnt" style="padding:24px 18px">Не удалось загрузить список. Обнови страницу.</p>`;
    }
  }

  init();
})();
