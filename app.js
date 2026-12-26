(() => {
  const CFG = window.SITE_CONFIG || {};
  const API_URL = CFG.apiUrl || "";
  const TG_USERNAME = CFG.tgUsername || "ranopostarel";
  const STORAGE_KEY = "danang_spots_v2_pick";
  const CURATE_KEY = "danang_spots_v2_curate";

  const params = new URLSearchParams(window.location.search);
  const IS_CURATE = params.get("curate") === "1" || params.get("edit") === "1";

  const state = {
    tab: "dinner",
    view: "list",
    all: { dinner: [], breakfast: [] },
    visible: { dinner: [], breakfast: [] },
    // In client mode: chosen by Veronika. In curate mode: kept by Kostya.
    selected: { dinner: new Set(), breakfast: new Set() },
    photoIdx: {},
    map: null,
    markers: [],
    activeMapId: null,
    lightbox: { place: null, idx: 0 },
  };

  const els = {
    heroMeta: document.getElementById("hero-meta"),
    heroTitle: document.getElementById("hero-title"),
    heroSub: document.getElementById("hero-sub"),
    tabBtns: Array.from(document.querySelectorAll(".seg-btn")),
    countDinner: document.getElementById("count-dinner"),
    countBreakfast: document.getElementById("count-breakfast"),
    viewBtns: Array.from(document.querySelectorAll(".view-btn")),
    listView: document.getElementById("list-view"),
    mapView: document.getElementById("map-view"),
    mapInspector: document.getElementById("map-inspector"),
    dockTitle: document.getElementById("dock-title"),
    dockSub: document.getElementById("dock-sub"),
    dockCta: document.getElementById("dock-cta"),
    sheetBackdrop: document.getElementById("sheet-backdrop"),
    sheetClient: document.getElementById("sheet-client"),
    sheetCurate: document.getElementById("sheet-curate"),
    sheetTitle: document.getElementById("sheet-title"),
    sheetLead: document.getElementById("sheet-lead"),
    sheetList: document.getElementById("sheet-list"),
    noteForm: document.getElementById("note-form"),
    noteInput: document.getElementById("note-input"),
    noteBtn: document.getElementById("note-btn"),
    noteStatus: document.getElementById("note-status"),
    tgLink: document.getElementById("tg-link"),
    copyChoiceBtn: document.getElementById("copy-choice-btn"),
    closeSheet: document.getElementById("close-sheet"),
    curateLead: document.getElementById("curate-lead"),
    curateUrlBox: document.getElementById("curate-url-box"),
    curateSummaryList: document.getElementById("curate-summary-list"),
    curateCopyBtn: document.getElementById("curate-copy-btn"),
    curatePreviewLink: document.getElementById("curate-preview-link"),
    closeCurateSheet: document.getElementById("close-curate-sheet"),
    lightbox: document.getElementById("lightbox"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCounter: document.getElementById("lightbox-counter"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),
    lbPrev: document.getElementById("lb-prev"),
    lbNext: document.getElementById("lb-next"),
  };

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function iconCheck() {
    return `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true"><path d="M3 7.8L6.1 10.9L12.2 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function iconPlus() {
    return `<svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true"><path d="M7.5 3V12M3 7.5H12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  }

  function iconPin() {
    return `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 14.2S12.5 10 12.5 6.3a4.5 4.5 0 10-9 0C3.5 10 8 14.2 8 14.2z" stroke="currentColor" stroke-width="1.4"/><circle cx="8" cy="6.3" r="1.5" stroke="currentColor" stroke-width="1.4"/></svg>`;
  }

  function persist() {
    try {
      const key = IS_CURATE ? CURATE_KEY : STORAGE_KEY;
      localStorage.setItem(
        key,
        JSON.stringify({
          dinner: Array.from(state.selected.dinner),
          breakfast: Array.from(state.selected.breakfast),
        })
      );
    } catch (_) {}
  }

  function restore() {
    try {
      const key = IS_CURATE ? CURATE_KEY : STORAGE_KEY;
      const raw = localStorage.getItem(key);
      if (!raw) return false;
      const p = JSON.parse(raw);
      if (Array.isArray(p.dinner)) state.selected.dinner = new Set(p.dinner);
      if (Array.isArray(p.breakfast)) state.selected.breakfast = new Set(p.breakfast);
      return true;
    } catch (_) {
      return false;
    }
  }

  function parseCodeParam(val) {
    if (!val) return null;
    const nums = val
      .split(",")
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n));
    return nums.length ? new Set(nums) : null;
  }

  function applyUrlFilter() {
    if (IS_CURATE) {
      state.visible.dinner = [...state.all.dinner];
      state.visible.breakfast = [...state.all.breakfast];
      return;
    }
    const dSet = parseCodeParam(params.get("d"));
    const bSet = parseCodeParam(params.get("b"));
    state.visible.dinner = dSet ? state.all.dinner.filter((p) => dSet.has(p.code)) : [...state.all.dinner];
    state.visible.breakfast = bSet ? state.all.breakfast.filter((p) => bSet.has(p.code)) : [...state.all.breakfast];
    if (!state.visible.dinner.length) state.visible.dinner = [...state.all.dinner];
    if (!state.visible.breakfast.length) state.visible.breakfast = [...state.all.breakfast];
  }

  function setupModeCopy() {
    if (!IS_CURATE) return;
    document.title = "Отбор мест · Дананг";
    els.heroMeta.textContent = "Личный отбор · свежие места 2025–2026";
    els.heroTitle.textContent = "Отбери места для Вероники";
    els.heroSub.textContent = "Выключи лишнее и нажми «Получить ссылку» — Вероника увидит только отмеченные точки без чеков и тегов.";
    els.dockCta.textContent = "Получить ссылку";
  }

  function renderList() {
    const items = state.visible[state.tab] || [];
    if (!items.length) {
      els.listView.innerHTML = `<p class="state-msg">Пока нет мест в этом разделе.</p>`;
      return;
    }

    els.listView.innerHTML = items
      .map((place) => {
        const picked = state.selected[state.tab].has(place.id);
        const photos = place.photos || [];
        const pIdx = state.photoIdx[place.id] || 0;
        const curPhoto = photos[pIdx] || photos[0] || "";
        const metaLine = [place.area, place.cuisine, place.hours].filter(Boolean).join(" · ");

        const curateTagsHtml =
          IS_CURATE && place.curate && Array.isArray(place.curate.badges) && place.curate.badges.length
            ? `<div class="curate-tags">${place.curate.badges
                .map(
                  (b) =>
                    `<span class="tag"><span class="tag-dot" style="background:${esc(b.dot || "#8A8A90")}"></span>${esc(
                      b.label
                    )}</span>`
                )
                .join("")}</div>`
            : "";

        const mediaHtml = curPhoto
          ? `
            <div class="media" data-open-lb="${esc(place.id)}">
              <img src="${esc(curPhoto)}" alt="${esc(place.name)}" loading="lazy" decoding="async" />
              ${photos.length > 1 ? `<span class="media-counter">${pIdx + 1} / ${photos.length}</span>` : ""}
              ${
                photos.length > 1
                  ? `<button type="button" class="media-nav prev" data-photo-step="-1" data-place-id="${esc(
                      place.id
                    )}" aria-label="Предыдущее фото"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
                     <button type="button" class="media-nav next" data-photo-step="1" data-place-id="${esc(
                       place.id
                     )}" aria-label="Следующее фото"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
                  : ""
              }
            </div>
          `
          : "";

        const pickLabel = IS_CURATE ? (picked ? "В подборке" : "Добавить в подборку") : picked ? "Выбрано" : "Выбрать";

        return `
          <article class="card${IS_CURATE && !picked ? " is-excluded" : ""}" data-card-id="${esc(place.id)}">
            ${mediaHtml}
            <div class="card-head">
              <h2 class="card-name">${esc(place.name)}</h2>
            </div>
            ${metaLine ? `<p class="card-meta">${esc(metaLine)}</p>` : ""}
            ${curateTagsHtml}
            ${place.why ? `<p class="card-why">${esc(place.why)}</p>` : ""}
            ${place.order ? `<p class="card-order"><strong>Что попробовать:</strong> ${esc(place.order)}</p>` : ""}
            <div class="card-actions">
              <button type="button" class="btn-pick${picked ? " is-selected" : ""}" data-pick-id="${esc(place.id)}" aria-pressed="${picked}">
                ${picked ? iconCheck() : iconPlus()}
                <span>${pickLabel}</span>
              </button>
              ${
                place.maps_url
                  ? `<a class="btn-map" href="${esc(place.maps_url)}" target="_blank" rel="noopener">${iconPin()}<span>Google Maps</span></a>`
                  : ""
              }
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getChosen() {
    const dinner = state.visible.dinner.filter((p) => state.selected.dinner.has(p.id));
    const breakfast = state.visible.breakfast.filter((p) => state.selected.breakfast.has(p.id));
    return { dinner, breakfast };
  }

  function updateDock() {
    const { dinner, breakfast } = getChosen();
    const dCount = dinner.length;
    const bCount = breakfast.length;
    const total = dCount + bCount;

    els.countDinner.textContent = dCount ? String(dCount) : "";
    els.countDinner.classList.toggle("has-val", dCount > 0);
    els.countBreakfast.textContent = bCount ? String(bCount) : "";
    els.countBreakfast.classList.toggle("has-val", bCount > 0);

    els.dockCta.disabled = total === 0;

    if (IS_CURATE) {
      els.dockTitle.textContent = total ? `В подборке: ${total}` : "Ничего не отмечено";
      els.dockSub.textContent = `Ужин: ${dCount} из ${state.visible.dinner.length} · Завтра: ${bCount} из ${state.visible.breakfast.length}`;
      return;
    }

    if (total === 0) {
      els.dockTitle.textContent = "Пока ничего не выбрано";
      els.dockSub.textContent = "Отметь места, куда хочется";
      return;
    }

    if (total === 1) {
      const only = dinner[0] || breakfast[0];
      els.dockTitle.textContent = only.name;
      els.dockSub.textContent = dinner.length ? "Ужин сегодня" : "Завтра";
      return;
    }

    const parts = [];
    if (dCount) parts.push(`Ужин: ${dCount}`);
    if (bCount) parts.push(`Завтра: ${bCount}`);
    els.dockTitle.textContent = parts.join(" · ");
    els.dockSub.textContent = [...dinner, ...breakfast].map((p) => p.name).join(", ");
  }

  /* Map view (3up places Mode E) */
  function ensureMap() {
    if (state.map || typeof L === "undefined") return;
    state.map = L.map("map", { zoomControl: false, attributionControl: true }).setView([16.054, 108.241], 14);
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap &copy; CARTO",
    }).addTo(state.map);
    state.map.on("click", () => {
      state.activeMapId = null;
      els.mapInspector.hidden = true;
      renderMapPins();
    });
  }

  function renderMapPins() {
    if (!state.map || typeof L === "undefined") return;
    state.markers.forEach((m) => m.remove());
    state.markers = [];

    const items = state.visible[state.tab] || [];
    const bounds = [];

    items.forEach((place, idx) => {
      if (typeof place.lat !== "number" || typeof place.lng !== "number") return;
      const picked = state.selected[state.tab].has(place.id);
      const active = state.activeMapId === place.id;
      const icon = L.divIcon({
        className: "",
        html: `<div class="place-pin${picked ? " is-selected" : ""}${active ? " is-active" : ""}">${idx + 1}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      const marker = L.marker([place.lat, place.lng], { icon }).addTo(state.map);
      marker.on("click", (ev) => {
        L.DomEvent.stopPropagation(ev);
        openMapInspector(place);
      });
      state.markers.push(marker);
      bounds.push([place.lat, place.lng]);
    });

    if (bounds.length && !state.activeMapId) {
      state.map.fitBounds(bounds, { padding: [44, 44], maxZoom: 15 });
    }
  }

  function openMapInspector(place) {
    state.activeMapId = place.id;
    renderMapPins();
    const picked = state.selected[state.tab].has(place.id);
    const pickLabel = IS_CURATE ? (picked ? "В подборке" : "Добавить") : picked ? "Выбрано" : "Выбрать";
    const photo = (place.photos || [])[0] || "";
    const meta = [place.area, place.hours].filter(Boolean).join(" · ");

    els.mapInspector.innerHTML = `
      <div class="insp-top">
        <div>
          <h3 class="card-name">${esc(place.name)}</h3>
          <p class="card-meta" style="margin:3px 0 0">${esc(meta)}</p>
        </div>
        <button type="button" class="insp-close" id="insp-close" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 3L11 11M11 3L3 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </div>
      ${photo ? `<img class="insp-photo" src="${esc(photo)}" alt="${esc(place.name)}" />` : ""}
      ${place.why ? `<p class="card-why" style="margin-bottom:12px">${esc(place.why)}</p>` : ""}
      <div class="card-actions" style="padding-top:10px">
        <button type="button" class="btn-pick${picked ? " is-selected" : ""}" data-pick-id="${esc(place.id)}">
          ${picked ? iconCheck() : iconPlus()}<span>${pickLabel}</span>
        </button>
        ${
          place.maps_url
            ? `<a class="btn-map" href="${esc(place.maps_url)}" target="_blank" rel="noopener">${iconPin()}<span>Google Maps</span></a>`
            : ""
        }
      </div>
    `;
    els.mapInspector.hidden = false;
  }

  function setView(nextView) {
    state.view = nextView;
    els.viewBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.view === nextView));
    const isMap = nextView === "map";
    document.body.classList.toggle("is-map-mode", isMap);
    els.listView.hidden = isMap;
    els.mapView.hidden = !isMap;

    if (isMap) {
      ensureMap();
      setTimeout(() => {
        if (state.map) {
          state.map.invalidateSize();
          renderMapPins();
        }
      }, 60);
    } else {
      els.mapInspector.hidden = true;
      state.activeMapId = null;
      renderList();
    }
  }

  function togglePick(id) {
    const bucket = state.selected[state.tab];
    if (bucket.has(id)) bucket.delete(id);
    else bucket.add(id);
    persist();
    updateDock();
    if (state.view === "list") {
      renderList();
    } else {
      const place = state.visible[state.tab].find((p) => p.id === id);
      if (place && state.activeMapId === id) openMapInspector(place);
      else renderMapPins();
    }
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

  function renderSummaryGroups(targetEl, dinner, breakfast) {
    const groups = [];
    if (dinner.length) {
      groups.push(`
        <div>
          <p class="sheet-group-label">Ужин сегодня</p>
          <ul class="sheet-items">${dinner
            .map((p) => `<li>${esc(p.name)}${p.area ? ` <span>· ${esc(p.area)}</span>` : ""}</li>`)
            .join("")}</ul>
        </div>
      `);
    }
    if (breakfast.length) {
      groups.push(`
        <div>
          <p class="sheet-group-label">Завтра</p>
          <ul class="sheet-items">${breakfast
            .map((p) => `<li>${esc(p.name)}${p.area ? ` <span>· ${esc(p.area)}</span>` : ""}</li>`)
            .join("")}</ul>
        </div>
      `);
    }
    targetEl.innerHTML = groups.join("");
  }

  async function postJson(path, payload) {
    if (!API_URL) return false;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    try {
      const resp = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!resp.ok) return false;
      const json = await resp.json().catch(() => ({}));
      return Boolean(json.ok);
    } catch (_) {
      clearTimeout(t);
      return false;
    }
  }

  async function handleDockCta() {
    const { dinner, breakfast } = getChosen();
    if (!dinner.length && !breakfast.length) return;

    if (IS_CURATE) {
      const base = `${window.location.origin}${window.location.pathname}`;
      const q = new URLSearchParams();
      if (dinner.length && dinner.length < state.all.dinner.length) {
        q.set("d", dinner.map((p) => p.code).join(","));
      }
      if (breakfast.length && breakfast.length < state.all.breakfast.length) {
        q.set("b", breakfast.map((p) => p.code).join(","));
      }
      const shareUrl = q.toString() ? `${base}?${q.toString()}` : base;

      els.curateUrlBox.textContent = shareUrl;
      els.curatePreviewLink.href = shareUrl;
      renderSummaryGroups(els.curateSummaryList, dinner, breakfast);

      els.sheetClient.hidden = true;
      els.sheetCurate.hidden = false;
      els.sheetBackdrop.hidden = false;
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

    els.dockCta.disabled = true;
    const prev = els.dockCta.textContent;
    els.dockCta.textContent = "Отправляю...";

    const ok = await postJson("/api/pick", {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      note: "",
      is_update: false,
    });

    els.dockCta.textContent = prev;
    els.dockCta.disabled = false;

    renderSummaryGroups(els.sheetList, dinner, breakfast);
    els.noteInput.value = "";
    els.noteStatus.hidden = true;
    els.tgLink.href = buildTgUrl("");

    if (ok) {
      els.sheetTitle.textContent = "Выбор отправлен";
      els.sheetLead.textContent = "Список уже у меня. Если хочешь, допиши ниже, во сколько удобно, или напиши в Telegram.";
      els.tgLink.textContent = "Написать в Telegram";
      els.tgLink.classList.remove("is-primary");
      els.noteForm.hidden = false;
      els.copyChoiceBtn.hidden = true;
    } else {
      els.sheetTitle.textContent = "Выбор готов";
      els.sheetLead.textContent = "Нажми кнопку ниже — откроется Telegram с уже готовым сообщением.";
      els.tgLink.textContent = "Отправить выбор в Telegram";
      els.tgLink.classList.add("is-primary");
      els.noteForm.hidden = true;
      els.copyChoiceBtn.hidden = false;
    }

    els.sheetCurate.hidden = true;
    els.sheetClient.hidden = false;
    els.sheetBackdrop.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeSheet() {
    els.sheetBackdrop.hidden = true;
    if (state.view !== "map") document.body.classList.remove("no-scroll");
  }

  /* Lightbox */
  function openLightbox(placeId) {
    const place = [...state.visible.dinner, ...state.visible.breakfast].find((p) => p.id === placeId);
    if (!place || !place.photos.length) return;
    state.lightbox = { place, idx: state.photoIdx[placeId] || 0 };
    renderLightbox();
    els.lightbox.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function renderLightbox() {
    const { place, idx } = state.lightbox;
    if (!place) return;
    const total = place.photos.length;
    els.lightboxImg.src = place.photos[idx];
    els.lightboxImg.alt = place.name;
    els.lightboxCounter.textContent = `${idx + 1} / ${total}`;
    els.lightboxCaption.textContent = place.name;
    els.lbPrev.hidden = total <= 1;
    els.lbNext.hidden = total <= 1;
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    if (state.view !== "map") document.body.classList.remove("no-scroll");
  }

  /* Events */
  els.tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.tab;
      if (!next || next === state.tab) return;
      state.tab = next;
      state.activeMapId = null;
      els.mapInspector.hidden = true;
      els.tabBtns.forEach((b) => {
        const a = b.dataset.tab === next;
        b.classList.toggle("is-active", a);
        b.setAttribute("aria-selected", a ? "true" : "false");
      });
      if (state.view === "list") {
        renderList();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        renderMapPins();
      }
    });
  });

  els.viewBtns.forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });

  els.listView.addEventListener("click", (e) => {
    const stepBtn = e.target.closest("[data-photo-step]");
    if (stepBtn) {
      e.stopPropagation();
      const id = stepBtn.dataset.placeId;
      const step = Number(stepBtn.dataset.photoStep || "1");
      const place = state.visible[state.tab].find((p) => p.id === id);
      if (!place || place.photos.length <= 1) return;
      const curr = state.photoIdx[id] || 0;
      state.photoIdx[id] = (curr + step + place.photos.length) % place.photos.length;
      renderList();
      return;
    }

    const pickBtn = e.target.closest("[data-pick-id]");
    if (pickBtn) {
      togglePick(pickBtn.dataset.pickId);
      return;
    }

    const media = e.target.closest("[data-open-lb]");
    if (media) {
      openLightbox(media.dataset.openLb);
    }
  });

  els.mapInspector.addEventListener("click", (e) => {
    if (e.target.closest("#insp-close")) {
      els.mapInspector.hidden = true;
      state.activeMapId = null;
      renderMapPins();
      return;
    }
    const pickBtn = e.target.closest("[data-pick-id]");
    if (pickBtn) togglePick(pickBtn.dataset.pickId);
  });

  els.dockCta.addEventListener("click", handleDockCta);
  els.closeSheet.addEventListener("click", closeSheet);
  els.closeCurateSheet.addEventListener("click", closeSheet);
  els.sheetBackdrop.addEventListener("click", (e) => {
    if (e.target === els.sheetBackdrop) closeSheet();
  });

  els.curateCopyBtn.addEventListener("click", async () => {
    const url = els.curateUrlBox.textContent.trim();
    try {
      await navigator.clipboard.writeText(url);
      els.curateCopyBtn.textContent = "Ссылка скопирована";
      setTimeout(() => (els.curateCopyBtn.textContent = "Скопировать ссылку"), 2000);
    } catch (_) {}
  });

  els.noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = els.noteInput.value.trim();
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
    els.noteStatus.hidden = false;
    els.noteStatus.textContent = ok ? "Получил, спасибо." : "Добавлено в кнопку Telegram ниже.";
    if (ok) els.noteInput.value = "";
  });

  els.copyChoiceBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(els.noteInput.value.trim()));
      els.copyChoiceBtn.textContent = "Скопировано";
      setTimeout(() => (els.copyChoiceBtn.textContent = "Скопировать выбор"), 2000);
    } catch (_) {}
  });

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lbPrev.addEventListener("click", () => {
    const p = state.lightbox.place;
    if (!p) return;
    state.lightbox.idx = (state.lightbox.idx - 1 + p.photos.length) % p.photos.length;
    renderLightbox();
  });
  els.lbNext.addEventListener("click", () => {
    const p = state.lightbox.place;
    if (!p) return;
    state.lightbox.idx = (state.lightbox.idx + 1) % p.photos.length;
    renderLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.lightbox.hidden) closeLightbox();
      else if (!els.sheetBackdrop.hidden) closeSheet();
    }
  });

  async function init() {
    setupModeCopy();
    try {
      const resp = await fetch("./data/places.json?v=4", { cache: "no-store" });
      const raw = await resp.json();
      state.all.dinner = raw.dinner || [];
      state.all.breakfast = raw.breakfast || [];
      applyUrlFilter();

      const restored = restore();
      if (IS_CURATE && !restored) {
        // Default all 12 checked in Kostya's curation mode so he just unchecks what he doesn't want
        state.selected.dinner = new Set(state.visible.dinner.map((p) => p.id));
        state.selected.breakfast = new Set(state.visible.breakfast.map((p) => p.id));
      } else {
        const vd = new Set(state.visible.dinner.map((p) => p.id));
        const vb = new Set(state.visible.breakfast.map((p) => p.id));
        state.selected.dinner = new Set([...state.selected.dinner].filter((id) => vd.has(id)));
        state.selected.breakfast = new Set([...state.selected.breakfast].filter((id) => vb.has(id)));
      }
      persist();

      renderList();
      updateDock();
    } catch (_) {
      els.listView.innerHTML = `<p class="state-msg">Не удалось загрузить список. Обнови страницу.</p>`;
    }
  }

  init();
})();
