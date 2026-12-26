(() => {
  const CFG = window.SITE_CONFIG || {};
  const API_URL = CFG.apiUrl || "";
  const TG_USERNAME = CFG.tgUsername || "ranopostarel";
  const STORAGE_KEY = "danang_spots_v8_pick";
  const CURATE_KEY = "danang_spots_v8_curate";
  const LANG_KEY = "danang_spots_v8_lang";

  const params = new URLSearchParams(window.location.search);
  const IS_CURATE = params.get("curate") === "1" || params.get("edit") === "1";

  const I18N = {
    en: {
      docTitle: "Da Nang · Dec 26–27",
      curateDocTitle: "Curate spots · Da Nang",
      heroTitle: "Da Nang · Dec 26–27",
      heroSub: "Places I like. Pick where to go for dinner tonight and tomorrow.",
      curateTitle: "Curate · Da Nang",
      curateSub: "10 dinner spots and 6 for tomorrow. Swipe sideways, toggle off extras, and grab a clean link.",
      tabSat: "Saturday",
      tabSatSub: "26.12 · dinner",
      tabSun: "Sunday",
      tabSunSub: "27.12 · tomorrow",
      tabMap: "Map",
      mapSpots: (n) => `${n} ${n === 1 ? "spot" : "spots"}`,
      mfDinner: "Dinner tonight",
      mfBreakfast: "Tomorrow",
      daySat: "Sat 26.12",
      daySun: "Sun 27.12",
      fallbackDinner: "Dinner",
      fallbackTomorrow: "Tomorrow",
      pick: "Want to go",
      picked: "✓ Picked",
      curateAdd: "+ Include",
      curateAdded: "✓ Included",
      mapBtn: "Map",
      tryPrefix: "Try: ",
      prevPhoto: "Previous photo",
      openPhoto: "Open photo",
      nextPhoto: "Next photo",
      close: "Close",
      railALetter: "A",
      railATitle: "Views, wood fire & wine bistros",
      railASub: "45th-floor omakase → wood fire → natural wine → rooftop & river",
      railBLetter: "B",
      railBTitle: "Quiet villas, tasting menus & intimate spots",
      railBSub: "French villa → tasting menus → sommelier → tempura & wine",
      railSingleTitle: "Tonight's dinner",
      railSingleSub: "swipe cards right and pick what you feel like",
      railSunTitle: "Late brunch, coffee & the ocean",
      railSunSub: "all-day brunch → micro-roastery → vinyl → northern beach",
      railHint: (n) => `${n} ${n === 1 ? "spot" : "spots"}, swipe right · tap text to read more`,
      dockEmptyT: "Nothing picked yet",
      dockEmptyS: "Swipe cards sideways and tap to pick",
      dockSend: "Send",
      dockSending: "Sending...",
      dockCurateBtn: "Get link",
      dockCurateNone: "Nothing selected",
      dockCurateCount: (n) => `In list: ${n}`,
      dockCurateSub: (d, ad, b, ab) => `Dinner: ${d}/${ad} · Tomorrow: ${b}/${ab}`,
      dockOneDinner: "Saturday · dinner",
      dockOneSun: "Sunday · tomorrow",
      dockDinnerCount: (n) => `Dinner: ${n}`,
      dockSunCount: (n) => `Tomorrow: ${n}`,
      summarySat: "Saturday 26.12 · dinner",
      summarySun: "Sunday 27.12 · tomorrow",
      sheetSentTitle: "Picks sent",
      sheetSentLead: "Got your list. Add a note below if you already know what time works.",
      sheetFallbackTitle: "Picks ready",
      sheetFallbackLead: "Tap below to open Telegram with your message ready to send.",
      noteLabel: "Preferred time or a quick note",
      notePlaceholder: "e.g. around 8 pm works",
      noteBtn: "Send note",
      noteOkSent: "Got it, thanks.",
      noteOkFallback: "Added to the Telegram button below.",
      tgWrite: "Message on Telegram",
      tgSend: "Send picks via Telegram",
      copyChoice: "Copy picks",
      copied: "Copied",
      closeSheet: "Back to list",
      curateSheetTitle: "Link for Veronika is ready",
      curateSheetLead: "Only your selected spots — no prices, internal tags, or curate controls.",
      curateCopy: "Copy link",
      curateCopied: "Link copied",
      curatePreview: "Open as Veronika",
      closeCurate: "Keep editing",
      lbPrev: "Prev",
      lbNext: "Next",
      shareIntro: "Hey! Here's what I picked in Da Nang:",
      shareDinner: "Dinner tonight:",
      shareSun: "Tomorrow:",
      loadError: "Couldn't load the list. Please refresh.",
    },
    ru: {
      docTitle: "Дананг · 26–27 декабря",
      curateDocTitle: "Отбор мест · Дананг",
      heroTitle: "Дананг · 26–27 дек",
      heroSub: "Места, которые мне нравятся. Выбирай, куда сегодня на ужин и куда завтра.",
      curateTitle: "Отбор · Дананг",
      curateSub: "10 ужинов и 6 мест на завтра. Листай вбок, выключи лишнее и получи чистую ссылку.",
      tabSat: "Суббота",
      tabSatSub: "26.12 · ужин",
      tabSun: "Воскресенье",
      tabSunSub: "27.12 · завтра",
      tabMap: "Карта",
      mapSpots: (n) => `${n} ${n === 1 ? "точка" : n < 5 ? "точки" : "точек"}`,
      mfDinner: "Ужин сегодня",
      mfBreakfast: "Завтра",
      daySat: "Сб 26.12",
      daySun: "Вс 27.12",
      fallbackDinner: "Ужин",
      fallbackTomorrow: "Завтра",
      pick: "Хочу сюда",
      picked: "✓ Выбрано",
      curateAdd: "+ Добавить",
      curateAdded: "✓ В подборке",
      mapBtn: "Карта",
      tryPrefix: "Попробовать: ",
      prevPhoto: "Предыдущее фото",
      openPhoto: "Открыть фото",
      nextPhoto: "Следующее фото",
      close: "Закрыть",
      railALetter: "А",
      railATitle: "Вид, живой огонь и винные бистро",
      railASub: "омакасе на 45 этаже → дровяной огонь → вино → руфтоп и река",
      railBLetter: "Б",
      railBTitle: "Тихие виллы, сеты и камерный ужин",
      railBSub: "французская вилла → авторские сеты → сомелье → темпура и вино",
      railSingleTitle: "Ужин сегодня",
      railSingleSub: "листай карточки вправо и отмечай, куда хочется",
      railSunTitle: "Поздний завтрак, кофе и океан",
      railSunSub: "бранчи весь день → микро-обжарня → винил → северный пляж",
      railHint: (n) => {
        const w = n === 1 ? "место" : n < 5 ? "места" : "мест";
        return `${n} ${w}, листай вбок · тап по тексту раскроет описание`;
      },
      dockEmptyT: "Пока ничего не выбрано",
      dockEmptyS: "Листай карточки вбок и отмечай",
      dockSend: "Отправить",
      dockSending: "Отправляю...",
      dockCurateBtn: "Получить ссылку",
      dockCurateNone: "Ничего не отмечено",
      dockCurateCount: (n) => `В подборке: ${n}`,
      dockCurateSub: (d, ad, b, ab) => `Ужин: ${d}/${ad} · Завтра: ${b}/${ab}`,
      dockOneDinner: "Суббота · ужин",
      dockOneSun: "Воскресенье · завтра",
      dockDinnerCount: (n) => `Ужин: ${n}`,
      dockSunCount: (n) => `Завтра: ${n}`,
      summarySat: "Суббота 26.12 · ужин",
      summarySun: "Воскресенье 27.12 · завтра",
      sheetSentTitle: "Выбор отправлен",
      sheetSentLead: "Список уже у меня. Если хочешь, допиши ниже, во сколько удобно.",
      sheetFallbackTitle: "Выбор готов",
      sheetFallbackLead: "Нажми кнопку ниже — откроется Telegram с уже готовым сообщением.",
      noteLabel: "Во сколько удобно или комментарий",
      notePlaceholder: "Например: давай часов в 8",
      noteBtn: "Дописать",
      noteOkSent: "Получил, спасибо.",
      noteOkFallback: "Добавлено в кнопку Telegram ниже.",
      tgWrite: "Написать в Telegram",
      tgSend: "Отправить выбор в Telegram",
      copyChoice: "Скопировать выбор",
      copied: "Скопировано",
      closeSheet: "Вернуться к списку",
      curateSheetTitle: "Ссылка для Вероники готова",
      curateSheetLead: "В подборке только отмеченные места — без цен, тегов и режима отбора.",
      curateCopy: "Скопировать ссылку",
      curateCopied: "Ссылка скопирована",
      curatePreview: "Открыть глазами Вероники",
      closeCurate: "Продолжить отбор",
      lbPrev: "Назад",
      lbNext: "Дальше",
      shareIntro: "Привет! Вот что выбрала в Дананге:",
      shareDinner: "Ужин сегодня:",
      shareSun: "Завтра:",
      loadError: "Не удалось загрузить список. Обнови страницу.",
    },
  };

  function resolveInitialLang() {
    const q = (params.get("lang") || "").toLowerCase();
    if (q === "en" || q === "ru") return q;
    try {
      const saved = (localStorage.getItem(LANG_KEY) || "").toLowerCase();
      if (saved === "en" || saved === "ru") return saved;
    } catch (_) {}
    return "en";
  }

  // Curated rail groupings matching weekend-bkk-1912 A / B horizontal rails
  const DINNER_GROUP_A = new Set([
    "m45-omakase",
    "westwood-kitchen",
    "gu-wine-bistro",
    "the-gypsy-rooftop",
    "la-cabana-bbq",
    "olivias-prime",
  ]);

  const state = {
    lang: resolveInitialLang(),
    tab: "sat",
    mapFilter: "dinner",
    all: { dinner: [], breakfast: [] },
    visible: { dinner: [], breakfast: [] },
    selected: { dinner: new Set(), breakfast: new Set() },
    photoIdx: {},
    map: null,
    markers: [],
    inspPlace: null,
    inspSlot: null,
    lastSendOk: true,
    lb: { place: null, idx: 0 },
  };

  const els = {
    heroTitle: document.getElementById("hero-title"),
    heroSub: document.getElementById("hero-sub"),
    langBtns: Array.from(document.querySelectorAll(".lang-btn")),
    tabsBar: document.querySelector(".tabs"),
    tabs: Array.from(document.querySelectorAll(".tabs a")),
    tabSatL: document.getElementById("tab-sat-l"),
    tabSatS: document.getElementById("tab-sat-s"),
    tabSunL: document.getElementById("tab-sun-l"),
    tabSunS: document.getElementById("tab-sun-s"),
    tabMapL: document.getElementById("tab-map-l"),
    cntSat: document.getElementById("cnt-sat"),
    cntSun: document.getElementById("cnt-sun"),
    mapSub: document.getElementById("map-sub"),
    sat: document.getElementById("sat"),
    sun: document.getElementById("sun"),
    mapSec: document.getElementById("map-sec"),
    mapFilters: Array.from(document.querySelectorAll(".mf")),
    mfDinner: document.getElementById("mf-dinner"),
    mfBreakfast: document.getElementById("mf-breakfast"),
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
    noteLabel: document.getElementById("note-label"),
    noteIn: document.getElementById("note-in"),
    noteBtn: document.getElementById("note-btn"),
    noteOk: document.getElementById("note-ok"),
    tgLink: document.getElementById("tg-link"),
    copyChoice: document.getElementById("copy-choice"),
    closeSheet: document.getElementById("close-sheet"),
    curateTitle: document.getElementById("curate-title"),
    curateLead: document.getElementById("curate-lead"),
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

  function t() {
    return I18N[state.lang] || I18N.en;
  }

  function loc(place) {
    if (state.lang === "en" && place.en) {
      return {
        area: place.en.area || place.area,
        cuisine: place.en.cuisine || place.cuisine,
        why: place.en.why || place.why,
        order: place.en.order || place.order,
      };
    }
    return {
      area: place.area,
      cuisine: place.cuisine,
      why: place.why,
      order: place.order,
    };
  }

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
    return String(h || "").replace(/^(Сегодня|Завтра|Today|Tomorrow)\s*/i, "").trim();
  }

  function applyStaticCopy() {
    const tr = t();
    document.documentElement.lang = state.lang;
    document.title = IS_CURATE ? tr.curateDocTitle : tr.docTitle;
    els.heroTitle.textContent = IS_CURATE ? tr.curateTitle : tr.heroTitle;
    els.heroSub.textContent = IS_CURATE ? tr.curateSub : tr.heroSub;

    els.langBtns.forEach((b) => {
      const on = b.dataset.lang === state.lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });

    els.tabSatL.textContent = tr.tabSat;
    els.tabSatS.textContent = tr.tabSatSub;
    els.tabSunL.textContent = tr.tabSun;
    els.tabSunS.textContent = tr.tabSunSub;
    els.tabMapL.textContent = tr.tabMap;
    els.mfDinner.textContent = tr.mfDinner;
    els.mfBreakfast.textContent = tr.mfBreakfast;

    els.dockBtn.textContent = IS_CURATE ? tr.dockCurateBtn : tr.dockSend;
    els.noteLabel.textContent = tr.noteLabel;
    els.noteIn.placeholder = tr.notePlaceholder;
    els.noteBtn.textContent = tr.noteBtn;
    els.copyChoice.textContent = tr.copyChoice;
    els.closeSheet.textContent = tr.closeSheet;

    els.curateTitle.textContent = tr.curateSheetTitle;
    els.curateLead.textContent = tr.curateSheetLead;
    els.curateCopy.textContent = tr.curateCopy;
    els.curatePreview.textContent = tr.curatePreview;
    els.closeCurate.textContent = tr.closeCurate;

    els.lbPrev.textContent = tr.lbPrev;
    els.lbNext.textContent = tr.lbNext;
    els.lbX.setAttribute("aria-label", tr.close);
  }

  function setLang(nextLang) {
    if (nextLang !== "en" && nextLang !== "ru") return;
    if (state.lang === nextLang) return;
    state.lang = nextLang;
    try {
      localStorage.setItem(LANG_KEY, nextLang);
    } catch (_) {}

    applyStaticCopy();
    renderDays();
    updateDock();

    if (!els.mapInsp.hidden && state.inspPlace && state.inspSlot) {
      openInspector(state.inspPlace, state.inspSlot);
    }
    if (!els.sheetBg.hidden) {
      const { dinner, breakfast } = getChosen();
      if (!els.sheetClient.hidden) {
        const tr = t();
        renderSummary(els.sheetList, dinner, breakfast);
        els.sheetTitle.textContent = state.lastSendOk ? tr.sheetSentTitle : tr.sheetFallbackTitle;
        els.sheetLead.textContent = state.lastSendOk ? tr.sheetSentLead : tr.sheetFallbackLead;
        els.tgLink.textContent = state.lastSendOk ? tr.tgWrite : tr.tgSend;
        els.tgLink.href = buildTgUrl(els.noteIn.value.trim());
      } else if (!els.sheetCurate.hidden) {
        renderSummary(els.curateList, dinner, breakfast);
      }
    }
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
    const tr = t();
    const lp = loc(place);
    const picked = state.selected[slot].has(place.id);
    const photos = place.photos || [];
    const pIdx = state.photoIdx[place.id] || 0;
    const photo = photos[pIdx] || photos[0] || "";
    const photoUrl = photo ? `${photo}?v=18` : "";
    const dayLbl = slot === "dinner" ? tr.daySat : tr.daySun;
    const timeStr = cleanTime(place.hours);
    const when = cap1(lp.cuisine || (slot === "dinner" ? tr.fallbackDinner : tr.fallbackTomorrow));
    const pickTxt = IS_CURATE ? (picked ? tr.curateAdded : tr.curateAdd) : picked ? tr.picked : tr.pick;
    const pickCls = picked ? "b pri" : "b soft";

    const barsHtml = photos.length > 1
      ? `<div class="pbars">${photos.map((_, i) => `<span class="pbar${i === pIdx ? " on" : ""}"></span>`).join("")}</div>`
      : "";

    const tapsHtml = photos.length > 1
      ? `<button type="button" class="ptap prev" data-step="-1" data-pid="${esc(place.id)}" data-slot="${slot}" aria-label="${esc(tr.prevPhoto)}"></button>
         <button type="button" class="ptap mid" data-lb="${esc(place.id)}" aria-label="${esc(tr.openPhoto)}"></button>
         <button type="button" class="ptap next" data-step="1" data-pid="${esc(place.id)}" data-slot="${slot}" aria-label="${esc(tr.nextPhoto)}"></button>`
      : `<button type="button" class="ptap mid" style="left:0;width:100%" data-lb="${esc(place.id)}" aria-label="${esc(tr.openPhoto)}"></button>`;

    const curateTags = IS_CURATE && place.curate && Array.isArray(place.curate.badges) && place.curate.badges.length
      ? `<div class="ctags">${place.curate.badges.map((b) => `<span class="ctag">${esc(b.label)}</span>`).join("")}</div>`
      : "";

    const metaDesc = lp.order ? `${lp.why} ${tr.tryPrefix}${lp.order}` : lp.why;

    return `
      <div class="card${IS_CURATE && !picked ? " is-excluded" : ""}" data-id="${esc(place.id)}" data-slot="${slot}">
        <div class="media">
          ${photoUrl ? `<img src="${esc(photoUrl)}" alt="${esc(place.name)}" loading="${pIdx === 0 ? "eager" : "lazy"}" decoding="async">` : ""}
          ${barsHtml}
          ${tapsHtml}
          ${photos.length > 1 ? `<span class="pcount">${pIdx + 1} / ${photos.length}</span>` : ""}
        </div>
        <div class="body">
          <p class="when">${esc(when)}</p>
          <h3>${esc(place.name)}</h3>
          ${curateTags}
          <p class="meta"><b>${esc(lp.area)}</b> · ${esc(metaDesc)}</p>
          <p class="hrs"><span class="d">${esc(dayLbl)}</span> <b>${esc(timeStr)}</b></p>
          <div class="acts">
            <button type="button" class="${pickCls}" data-pick="${esc(place.id)}" data-slot="${slot}" aria-pressed="${picked}">${esc(pickTxt)}</button>
            ${place.maps_url ? `<a class="b" href="${esc(place.maps_url)}" target="_blank" rel="noopener">${esc(tr.mapBtn)}</a>` : ""}
          </div>
        </div>
      </div>
    `;
  }

  function renderRailBlock(letter, title, subtitle, items, slot) {
    if (!items.length) return "";
    const tr = t();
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
          <span class="cnt">${esc(tr.railHint(items.length))}</span>
        </div>
      </article>
    `;
  }

  function renderDays() {
    const tr = t();
    const dinners = state.visible.dinner;
    const breakfasts = state.visible.breakfast;

    // Preserve rail scroll positions across re-renders (use slot index so A/А stays aligned)
    const scrollPos = {};
    document.querySelectorAll(".rail[data-rail]").forEach((r, idx) => {
      scrollPos[idx] = r.scrollLeft;
    });

    if (dinners.length > 5) {
      const grpA = dinners.filter((p) => DINNER_GROUP_A.has(p.id));
      const grpB = dinners.filter((p) => !DINNER_GROUP_A.has(p.id));
      const blocks = [];
      if (grpA.length) {
        blocks.push(renderRailBlock(tr.railALetter, tr.railATitle, tr.railASub, grpA, "dinner"));
      }
      if (grpB.length) {
        blocks.push(
          renderRailBlock(grpA.length ? tr.railBLetter : tr.railALetter, tr.railBTitle, tr.railBSub, grpB, "dinner")
        );
      }
      els.sat.innerHTML = blocks.join("");
    } else {
      els.sat.innerHTML = renderRailBlock(tr.railALetter, tr.railSingleTitle, tr.railSingleSub, dinners, "dinner");
    }

    els.sun.innerHTML = renderRailBlock(tr.railALetter, tr.railSunTitle, tr.railSunSub, breakfasts, "breakfast");

    document.querySelectorAll(".rail[data-rail]").forEach((r, idx) => {
      if (scrollPos[idx]) r.scrollLeft = scrollPos[idx];
    });

    els.mapSub.textContent = tr.mapSpots(dinners.length + breakfasts.length);
  }

  function getChosen() {
    return {
      dinner: state.visible.dinner.filter((p) => state.selected.dinner.has(p.id)),
      breakfast: state.visible.breakfast.filter((p) => state.selected.breakfast.has(p.id)),
    };
  }

  function updateDock() {
    const tr = t();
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
      els.dockT.textContent = total ? tr.dockCurateCount(total) : tr.dockCurateNone;
      els.dockS.textContent = tr.dockCurateSub(dN, state.visible.dinner.length, bN, state.visible.breakfast.length);
      return;
    }

    if (total === 0) {
      els.dockT.textContent = tr.dockEmptyT;
      els.dockS.textContent = tr.dockEmptyS;
      return;
    }

    if (total === 1) {
      const p = dinner[0] || breakfast[0];
      els.dockT.textContent = p.name;
      els.dockS.textContent = dN ? tr.dockOneDinner : tr.dockOneSun;
      return;
    }

    const parts = [];
    if (dN) parts.push(tr.dockDinnerCount(dN));
    if (bN) parts.push(tr.dockSunCount(bN));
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
      // Static anchor from non-sticky sentinel; fall back to 0 on short tabs so header is never half-clipped
      const anchorTop = els.sentinel ? els.sentinel.offsetTop : (document.querySelector(".top")?.offsetHeight || 0);
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const targetY = maxScroll >= anchorTop ? anchorTop : 0;
      if (id === "map" || window.scrollY > targetY) {
        window.scrollTo(0, targetY);
      }
    }
  }

  /* Map — reliable dark monochrome-styled Google Maps tiles */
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
      state.inspPlace = null;
      state.inspSlot = null;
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
    const tr = t();
    const lp = loc(place);
    state.inspPlace = place;
    state.inspSlot = slot;
    const picked = state.selected[slot].has(place.id);
    const pickTxt = IS_CURATE ? (picked ? tr.curateAdded : tr.curateAdd) : picked ? tr.picked : tr.pick;
    const photo = (place.photos || [])[0] || "";
    els.mapInsp.innerHTML = `
      <div class="mi-top">
        <div>
          <p class="when">${esc(cap1(lp.cuisine))}</p>
          <h3 style="margin:2px 0 0;font-size:18px;color:var(--ink)">${esc(place.name)}</h3>
          <p class="hrs" style="margin:2px 0 0"><span class="d">${esc(lp.area)} · ${esc(cleanTime(place.hours))}</span></p>
        </div>
        <button type="button" class="mi-x" id="mi-x" aria-label="${esc(tr.close)}">×</button>
      </div>
      ${photo ? `<img class="mi-img" src="${esc(photo)}" alt="${esc(place.name)}">` : ""}
      <div class="acts" style="padding-top:4px">
        <button type="button" class="${picked ? "b pri" : "b soft"}" data-pick="${esc(place.id)}" data-slot="${slot}">${esc(pickTxt)}</button>
        ${place.maps_url ? `<a class="b" href="${esc(place.maps_url)}" target="_blank" rel="noopener">${esc(tr.mapBtn)}</a>` : ""}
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
    const tr = t();
    const g = [];
    if (dinner.length) {
      g.push(`<div><p class="sg-l">${esc(tr.summarySat)}</p><ul class="sg-ul">${dinner
        .map((p) => `<li>${esc(p.name)} <span>· ${esc(loc(p).area)}</span></li>`)
        .join("")}</ul></div>`);
    }
    if (breakfast.length) {
      g.push(`<div><p class="sg-l">${esc(tr.summarySun)}</p><ul class="sg-ul">${breakfast
        .map((p) => `<li>${esc(p.name)} <span>· ${esc(loc(p).area)}</span></li>`)
        .join("")}</ul></div>`);
    }
    target.innerHTML = g.join("");
  }

  function buildShareText(note) {
    const tr = t();
    const { dinner, breakfast } = getChosen();
    const lines = [tr.shareIntro];
    if (dinner.length) {
      lines.push("", tr.shareDinner);
      dinner.forEach((p) => lines.push(`— ${p.name}`));
    }
    if (breakfast.length) {
      lines.push("", tr.shareSun);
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
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const r = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!r.ok) return false;
      const j = await r.json().catch(() => ({}));
      return Boolean(j.ok);
    } catch (_) {
      clearTimeout(timer);
      return false;
    }
  }

  async function handleDockClick() {
    const tr = t();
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
    els.dockBtn.textContent = tr.dockSending;
    const ok = await postJson("/api/pick", {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: loc(p).area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: loc(p).area, maps_url: p.maps_url })),
      note: "",
      lang: state.lang,
      is_update: false,
    });
    state.lastSendOk = ok;
    els.dockBtn.textContent = t().dockSend;
    els.dockBtn.disabled = false;

    const curT = t();
    renderSummary(els.sheetList, dinner, breakfast);
    els.noteIn.value = "";
    els.noteOk.hidden = true;
    els.tgLink.href = buildTgUrl("");

    if (ok) {
      els.sheetTitle.textContent = curT.sheetSentTitle;
      els.sheetLead.textContent = curT.sheetSentLead;
      els.tgLink.textContent = curT.tgWrite;
      els.tgLink.classList.remove("pri");
      els.noteForm.hidden = false;
      els.copyChoice.hidden = true;
    } else {
      els.sheetTitle.textContent = curT.sheetFallbackTitle;
      els.sheetLead.textContent = curT.sheetFallbackLead;
      els.tgLink.textContent = curT.tgSend;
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
    els.lbImg.src = `${place.photos[idx]}?v=18`;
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
  els.langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.dataset.lang);
    });
  });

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
      state.inspPlace = null;
      state.inspSlot = null;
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
      state.inspPlace = null;
      state.inspSlot = null;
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
      els.curateCopy.textContent = t().curateCopied;
      setTimeout(() => (els.curateCopy.textContent = t().curateCopy), 2000);
    } catch (_) {}
  });

  els.noteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const note = els.noteIn.value.trim();
    if (!note) return;
    els.noteBtn.disabled = true;
    const { dinner, breakfast } = getChosen();
    const ok = await postJson("/api/pick", {
      dinner: dinner.map((p) => ({ id: p.id, name: p.name, area: loc(p).area, maps_url: p.maps_url })),
      breakfast: breakfast.map((p) => ({ id: p.id, name: p.name, area: loc(p).area, maps_url: p.maps_url })),
      note,
      lang: state.lang,
      is_update: true,
    });
    els.noteBtn.disabled = false;
    els.tgLink.href = buildTgUrl(note);
    els.noteOk.hidden = false;
    els.noteOk.textContent = ok ? t().noteOkSent : t().noteOkFallback;
    if (ok) els.noteIn.value = "";
  });

  els.copyChoice.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildShareText(els.noteIn.value.trim()));
      els.copyChoice.textContent = t().copied;
      setTimeout(() => (els.copyChoice.textContent = t().copyChoice), 2000);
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
    applyStaticCopy();

    try {
      const r = await fetch("./data/places.json?v=19", { cache: "no-store" });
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
      els.sat.innerHTML = `<p class="cnt" style="padding:24px 18px">${esc(t().loadError)}</p>`;
    }
  }

  init();
})();
