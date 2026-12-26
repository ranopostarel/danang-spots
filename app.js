(() => {
  const CFG = window.SITE_CONFIG || {};
  const API_URL = CFG.apiUrl || "";
  const TG_USERNAME = CFG.tgUsername || "ranopostarel";
  const STORAGE_KEY = "danang_spots_selection_v1";

  const state = {
    tab: "dinner",
    data: { dinner: [], breakfast: [] },
    selected: { dinner: new Set(), breakfast: new Set() },
    lastSentOk: false,
  };

  const els = {
    tabsWrap: document.querySelector(".tabs-wrap"),
    tabButtons: Array.from(document.querySelectorAll(".seg-btn")),
    dotDinner: document.getElementById("dot-dinner"),
    dotBreakfast: document.getElementById("dot-breakfast"),
    feed: document.getElementById("feed"),
    summaryMain: document.getElementById("summary-main"),
    summarySub: document.getElementById("summary-sub"),
    sendBtn: document.getElementById("send-btn"),
    confirmBackdrop: document.getElementById("confirm-backdrop"),
    confirmMark: document.getElementById("confirm-mark"),
    confirmTitle: document.getElementById("confirm-title"),
    confirmLead: document.getElementById("confirm-lead"),
    confirmList: document.getElementById("confirm-list"),
    noteForm: document.getElementById("note-form"),
    noteInput: document.getElementById("note-input"),
    noteSendBtn: document.getElementById("note-send-btn"),
    noteStatus: document.getElementById("note-status"),
    tgLink: document.getElementById("tg-link"),
    copyBtn: document.getElementById("copy-btn"),
    closeConfirm: document.getElementById("close-confirm"),
    lightbox: document.getElementById("lightbox"),
    lightboxTrack: document.getElementById("lightbox-track"),
    lightboxCounter: document.getElementById("lightbox-counter"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxClose: document.getElementById("lightbox-close"),
  };

  function restoreSelection() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.dinner)) state.selected.dinner = new Set(parsed.dinner);
      if (Array.isArray(parsed.breakfast)) state.selected.breakfast = new Set(parsed.breakfast);
    } catch (_) {}
  }

  function persistSelection() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          dinner: Array.from(state.selected.dinner),
          breakfast: Array.from(state.selected.breakfast),
        })
      );
    } catch (_) {}
  }

  function normalizeData(raw) {
    const dinner = [];
    const breakfast = [];

    const normalizeItem = (item, idx, fallbackSlot) => {
      const photos = (item.photos || item.images || []).filter(Boolean);
      return {
        id: String(item.id || `${fallbackSlot}-${idx + 1}`),
        name: String(item.name || item.title || "").trim(),
        area: String(item.area || item.district || item.neighborhood || "").trim(),
        cuisine: String(item.cuisine || item.kind || "").trim(),
        hours: String(item.hours || item.opening_hours || "").trim(),
        why: String(item.why || item.note || item.description || "").trim(),
        maps_url: String(item.maps_url || item.google_maps_url || item.map_url || "").trim(),
        photos,
      };
    };

    if (raw && (Array.isArray(raw.dinner) || Array.isArray(raw.breakfast))) {
      (raw.dinner || []).forEach((it, i) => dinner.push(normalizeItem(it, i, "dinner")));
      (raw.breakfast || []).forEach((it, i) => breakfast.push(normalizeItem(it, i, "breakfast")));
    } else if (Array.isArray(raw?.places || raw)) {
      const arr = Array.isArray(raw) ? raw : raw.places;
      arr.forEach((it, i) => {
        const slot = String(it.slot || it.meal || it.category || "").toLowerCase();
        if (slot.includes("break") || slot.includes("завтр") || slot.includes("brunch") || slot.includes("morning")) {
          breakfast.push(normalizeItem(it, i, "breakfast"));
        } else {
          dinner.push(normalizeItem(it, i, "dinner"));
        }
      });
    }

    return { dinner, breakfast };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function iconPlus() {
    return `<span class="pick-icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M7.5 3V12M3 7.5H12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></span>`;
  }

  function iconCheck() {
    return `<span class="pick-icon" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 15 15" fill="none"><path d="M3 7.8L6.1 10.9L12.2 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  }

  function iconArrow() {
    return `<svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true"><path d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function renderFeed() {
    const items = state.data[state.tab] || [];
    if (!items.length) {
      els.feed.innerHTML = `<p class="state-msg">Список скоро появится.</p>`;
      return;
    }

    const html = items
      .map((place, idx) => {
        const picked = state.selected[state.tab].has(place.id);
        const metaParts = [place.area, place.cuisine, place.hours].filter(Boolean);
        const photos = place.photos.length ? place.photos : [];
        const num = String(idx + 1).padStart(2, "0");

        const slidesHtml = photos
          .map(
            (src, pIdx) => `
              <div class="gallery-slide" data-place-id="${escapeHtml(place.id)}" data-photo-idx="${pIdx}">
                <img
                  src="${escapeHtml(src)}"
                  alt="${escapeHtml(place.name)} — фото ${pIdx + 1}"
                  loading="${idx === 0 && pIdx === 0 ? "eager" : "lazy"}"
                  decoding="async"
                />
              </div>
            `
          )
          .join("");

        const dotsHtml =
          photos.length > 1
            ? `<div class="gallery-dots" aria-hidden="true">${photos
                .map((_, pIdx) => `<span class="gallery-dot${pIdx === 0 ? " is-active" : ""}"></span>`)
                .join("")}</div>`
            : "";

        const countHtml =
          photos.length > 1 ? `<span class="gallery-count" aria-hidden="true">1 / ${photos.length}</span>` : "";

        const navHtml =
          photos.length > 1
            ? `<button type="button" class="gallery-nav prev" data-dir="-1" aria-label="Предыдущее фото"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9.8 3.5L5.3 8L9.8 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="gallery-nav next" data-dir="1" aria-label="Следующее фото"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6.2 3.5L10.7 8L6.2 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`
            : "";

        const mapHtml = place.maps_url
          ? `<a class="map-link" href="${escapeHtml(place.maps_url)}" target="_blank" rel="noopener">Открыть на карте ${iconArrow()}</a>`
          : "";

        return `
          <article class="place" data-id="${escapeHtml(place.id)}">
            ${
              photos.length
                ? `<div class="gallery-wrap">
                    <div class="gallery-track" data-total="${photos.length}">${slidesHtml}</div>
                    ${countHtml}
                    ${navHtml}
                    ${dotsHtml}
                  </div>`
                : ""
            }
            <div class="place-head">
              <h2 class="place-name">${escapeHtml(place.name)}</h2>
              <span class="place-index">${num}</span>
            </div>
            ${metaParts.length ? `<p class="place-meta">${escapeHtml(metaParts.join(" · "))}</p>` : ""}
            ${place.why ? `<p class="place-why">${escapeHtml(place.why)}</p>` : ""}
            <div class="place-actions">
              <button
                type="button"
                class="pick-btn${picked ? " is-picked" : ""}"
                data-pick-id="${escapeHtml(place.id)}"
                aria-pressed="${picked ? "true" : "false"}"
              >
                ${picked ? iconCheck() : iconPlus()}
                <span>${picked ? "Выбрано" : "Хочу сюда"}</span>
              </button>
              ${mapHtml}
            </div>
          </article>
        `;
      })
      .join("");

    els.feed.innerHTML = html;
    bindGalleries();
  }

  function bindGalleries() {
    els.feed.querySelectorAll(".gallery-wrap").forEach((wrap) => {
      const track = wrap.querySelector(".gallery-track");
      const dots = Array.from(wrap.querySelectorAll(".gallery-dot"));
      const countEl = wrap.querySelector(".gallery-count");
      const total = Number(track?.dataset.total || "1");
      if (!track || total <= 1) return;

      wrap.querySelectorAll(".gallery-nav").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const dir = Number(btn.dataset.dir || "1");
          const w = track.clientWidth || 1;
          const curr = Math.round(track.scrollLeft / w);
          const next = (curr + dir + total) % total;
          track.scrollTo({ left: next * w, behavior: "smooth" });
        });
      });

      let raf = 0;
      track.addEventListener(
        "scroll",
        () => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            const w = track.clientWidth || 1;
            const active = Math.min(total - 1, Math.max(0, Math.round(track.scrollLeft / w)));
            dots.forEach((d, i) => d.classList.toggle("is-active", i === active));
            if (countEl) countEl.textContent = `${active + 1} / ${total}`;
          });
        },
        { passive: true }
      );
    });
  }

  function getSelectedPlaces() {
    const dinner = state.data.dinner.filter((p) => state.selected.dinner.has(p.id));
    const breakfast = state.data.breakfast.filter((p) => state.selected.breakfast.has(p.id));
    return { dinner, breakfast };
  }

  function updateSummary() {
    const { dinner, breakfast } = getSelectedPlaces();
    const dCount = dinner.length;
    const bCount = breakfast.length;
    const total = dCount + bCount;

    els.dotDinner.textContent = dCount ? String(dCount) : "";
    els.dotDinner.classList.toggle("has-count", dCount > 0);
    els.dotBreakfast.textContent = bCount ? String(bCount) : "";
    els.dotBreakfast.classList.toggle("has-count", bCount > 0);

    els.sendBtn.disabled = total === 0;

    if (total === 0) {
      els.summaryMain.textContent = "Пока ничего не выбрано";
      els.summarySub.textContent = "Отметь места, куда хочется";
      return;
    }

    if (total === 1) {
      const only = dinner[0] || breakfast[0];
      els.summaryMain.textContent = only.name;
      els.summarySub.textContent = dinner.length ? "Сегодня · Ужин" : "Завтра · Завтрак";
      return;
    }

    const parts = [];
    if (dCount) parts.push(`Ужин: ${dCount}`);
    if (bCount) parts.push(`Завтрак: ${bCount}`);
    els.summaryMain.textContent = parts.join(" · ");

    const names = [...dinner, ...breakfast].map((p) => p.name);
    els.summarySub.textContent = names.join(", ");
  }

  function buildShareText(note) {
    const { dinner, breakfast } = getSelectedPlaces();
    const lines = ["Привет! Вот что мне понравилось в Дананге:"];
    if (dinner.length) {
      lines.push("", "Сегодня на ужин:");
      dinner.forEach((p) => lines.push(`— ${p.name}`));
    }
    if (breakfast.length) {
      lines.push("", "Завтра на завтрак:");
      breakfast.forEach((p) => lines.push(`— ${p.name}`));
    }
    if (note) {
      lines.push("", note);
    }
    return lines.join("\n");
  }

  function buildTelegramUrl(note) {
    const text = buildShareText(note);
    return `https://t.me/${encodeURIComponent(TG_USERNAME)}?text=${encodeURIComponent(text)}`;
  }

  async function postPick(payload) {
    if (!API_URL) return false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const resp = await fetch(`${API_URL.replace(/\/$/, "")}/api/pick`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!resp.ok) return false;
      const json = await resp.json().catch(() => ({}));
      return Boolean(json.ok);
    } catch (_) {
      clearTimeout(timer);
      return false;
    }
  }

  function renderConfirmList() {
    const { dinner, breakfast } = getSelectedPlaces();
    const groups = [];
    if (dinner.length) {
      groups.push(`
        <div>
          <p class="confirm-group-label">Сегодня · Ужин</p>
          <ul class="confirm-items">
            ${dinner
              .map((p) => `<li>${escapeHtml(p.name)}${p.area ? ` <span>· ${escapeHtml(p.area)}</span>` : ""}</li>`)
              .join("")}
          </ul>
        </div>
      `);
    }
    if (breakfast.length) {
      groups.push(`
        <div>
          <p class="confirm-group-label">Завтра · Завтрак</p>
          <ul class="confirm-items">
            ${breakfast
              .map((p) => `<li>${escapeHtml(p.name)}${p.area ? ` <span>· ${escapeHtml(p.area)}</span>` : ""}</li>`)
              .join("")}
          </ul>
        </div>
      `);
    }
    els.confirmList.innerHTML = groups.join("");
  }

  async function handleSendSelection() {
    const { dinner, breakfast } = getSelectedPlaces();
    if (!dinner.length && !breakfast.length) return;

    els.sendBtn.disabled = true;
    const prevLabel = els.sendBtn.textContent;
    els.sendBtn.textContent = "Отправляю...";

    const payload = {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      note: "",
      is_update: false,
    };

    const ok = await postPick(payload);
    state.lastSentOk = ok;

    els.sendBtn.textContent = prevLabel;
    els.sendBtn.disabled = false;

    renderConfirmList();
    els.noteInput.value = "";
    els.noteStatus.hidden = true;
    els.tgLink.href = buildTelegramUrl("");

    if (ok) {
      els.confirmTitle.textContent = "Выбор отправлен";
      els.confirmLead.textContent = "Список уже у меня. Если хочешь, допиши ниже, во сколько тебе удобно, или напиши в Telegram.";
      els.tgLink.textContent = "Написать в Telegram";
      els.tgLink.classList.remove("is-primary");
      els.noteForm.hidden = false;
      els.copyBtn.hidden = true;
    } else {
      els.confirmTitle.textContent = "Выбор готов";
      els.confirmLead.textContent = "Нажми кнопку ниже — откроется Telegram с уже готовым сообщением.";
      els.tgLink.textContent = "Отправить выбор в Telegram";
      els.tgLink.classList.add("is-primary");
      els.noteForm.hidden = true;
      els.copyBtn.hidden = false;
    }

    els.confirmBackdrop.hidden = false;
    document.body.classList.add("no-scroll");
  }

  function closeConfirm() {
    els.confirmBackdrop.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  function openLightbox(placeId, startIdx) {
    const all = [...state.data.dinner, ...state.data.breakfast];
    const place = all.find((p) => p.id === placeId);
    if (!place || !place.photos.length) return;

    const total = place.photos.length;
    els.lightboxCaption.textContent = place.name;
    els.lightboxCounter.textContent = `${startIdx + 1} / ${total}`;
    els.lightboxTrack.innerHTML = place.photos
      .map(
        (src, i) => `
          <div class="lightbox-slide">
            <img src="${escapeHtml(src)}" alt="${escapeHtml(place.name)} — фото ${i + 1}" />
          </div>
        `
      )
      .join("");

    els.lightbox.hidden = false;
    document.body.classList.add("no-scroll");

    requestAnimationFrame(() => {
      const w = els.lightboxTrack.clientWidth || window.innerWidth;
      els.lightboxTrack.scrollTo({ left: startIdx * w, behavior: "auto" });
    });

    els.lightboxTrack.onscroll = () => {
      const w = els.lightboxTrack.clientWidth || 1;
      const idx = Math.min(total - 1, Math.max(0, Math.round(els.lightboxTrack.scrollLeft / w)));
      els.lightboxCounter.textContent = `${idx + 1} / ${total}`;
    };
  }

  function closeLightbox() {
    els.lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
  }

  // Event bindings
  els.tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.tab;
      if (!next || next === state.tab) return;
      state.tab = next;
      els.tabButtons.forEach((b) => {
        const active = b.dataset.tab === next;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderFeed();
      const tabsTop = els.tabsWrap.offsetTop;
      if (window.scrollY > tabsTop) {
        window.scrollTo({ top: Math.max(0, tabsTop - 4), behavior: "smooth" });
      }
    });
  });

  els.feed.addEventListener("click", (e) => {
    const pickBtn = e.target.closest("[data-pick-id]");
    if (pickBtn) {
      const id = pickBtn.dataset.pickId;
      const bucket = state.selected[state.tab];
      const willPick = !bucket.has(id);
      if (willPick) bucket.add(id);
      else bucket.delete(id);

      pickBtn.classList.toggle("is-picked", willPick);
      pickBtn.setAttribute("aria-pressed", willPick ? "true" : "false");
      pickBtn.innerHTML = `${willPick ? iconCheck() : iconPlus()}<span>${willPick ? "Выбрано" : "Хочу сюда"}</span>`;
      persistSelection();
      updateSummary();
      return;
    }

    const slide = e.target.closest(".gallery-slide");
    if (slide) {
      openLightbox(slide.dataset.placeId, Number(slide.dataset.photoIdx || "0"));
    }
  });

  els.sendBtn.addEventListener("click", handleSendSelection);
  els.closeConfirm.addEventListener("click", closeConfirm);
  els.confirmBackdrop.addEventListener("click", (e) => {
    if (e.target === els.confirmBackdrop) closeConfirm();
  });

  els.noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = els.noteInput.value.trim();
    if (!note) return;

    els.noteSendBtn.disabled = true;
    const { dinner, breakfast } = getSelectedPlaces();
    const ok = await postPick({
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: p.area, maps_url: p.maps_url })),
      note,
      is_update: true,
    });
    els.noteSendBtn.disabled = false;
    els.tgLink.href = buildTelegramUrl(note);

    els.noteStatus.hidden = false;
    if (ok) {
      els.noteStatus.textContent = "Получил, спасибо.";
      els.noteInput.value = "";
    } else {
      els.noteStatus.textContent = "Текст добавлен в кнопку Telegram ниже.";
    }
  });

  els.copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(els.noteInput.value.trim()));
      els.copyBtn.textContent = "Скопировано";
      setTimeout(() => {
        els.copyBtn.textContent = "Скопировать выбор";
      }, 2000);
    } catch (_) {}
  });

  els.lightboxClose.addEventListener("click", closeLightbox);
  els.lightbox.addEventListener("click", (e) => {
    if (e.target === els.lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.lightbox.hidden) closeLightbox();
      else if (!els.confirmBackdrop.hidden) closeConfirm();
    }
  });

  // Sticky border observer (no scroll listener)
  if ("IntersectionObserver" in window) {
    const sentinel = document.createElement("div");
    sentinel.style.height = "1px";
    els.tabsWrap.parentNode.insertBefore(sentinel, els.tabsWrap);
    new IntersectionObserver(
      ([entry]) => {
        els.tabsWrap.classList.toggle("is-stuck", !entry.isIntersecting);
      },
      { threshold: 0 }
    ).observe(sentinel);
  }

  async function init() {
    restoreSelection();
    try {
      const resp = await fetch("./data/places.json?v=1", { cache: "no-store" });
      const raw = await resp.json();
      state.data = normalizeData(raw);

      // Prune stale IDs
      const validDinner = new Set(state.data.dinner.map((p) => p.id));
      const validBreakfast = new Set(state.data.breakfast.map((p) => p.id));
      state.selected.dinner = new Set([...state.selected.dinner].filter((id) => validDinner.has(id)));
      state.selected.breakfast = new Set([...state.selected.breakfast].filter((id) => validBreakfast.has(id)));
      persistSelection();

      renderFeed();
      updateSummary();
    } catch (_) {
      els.feed.innerHTML = `<p class="state-msg">Не удалось загрузить список мест. Обнови страницу.</p>`;
    }
  }

  init();
})();
