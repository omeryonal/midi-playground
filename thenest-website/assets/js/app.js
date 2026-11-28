/* =========================================================
   The Nest Bakery & Coffee — interactions
   Vanilla JS. Optional: Lenis (smooth scroll) when loaded.
   ========================================================= */
(function () {
  "use strict";

  const MENU = window.NEST_MENU;
  const CONFIG = window.NEST_CONFIG || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const IMG = (id, size = "s") => `assets/img/menu/${id}-${size}.webp`;

  const DIETS = {
    vegan: { label: "Vegan", icon: "i-leaf" },
    vegetarian: { label: "Vejetaryen", icon: "i-sprout" },
    "gluten-free": { label: "Glutensiz", icon: "i-wheat" },
    pescatarian: { label: "Pesketaryen", icon: "i-fish" },
  };
  const ALLERGENS = {
    gluten: "Gluten", milk: "Süt", eggs: "Yumurta", nuts: "Sert kabuklu yemiş",
    peanuts: "Yer fıstığı", sesame: "Susam", fish: "Balık", mustard: "Hardal",
    soy: "Soya", crustaceans: "Kabuklular", sulphites: "Sülfit",
  };

  const fmt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
  const price = (p) => `₺${fmt.format(p)}`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) =>
    String(s || "")
      .toLocaleLowerCase("tr")
      .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
      .normalize("NFD").replace(/[̀-ͯ]/g, "");
  const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

  // Flatten data
  const ITEMS = [];
  const BY_ID = new Map();
  MENU.categories.forEach((cat) => {
    cat.items.forEach((it) => {
      it.cat = cat;
      it.f = it.f || [];
      it.a = it.a || [];
      it._s = norm([it.n, it.d, cat.n].join(" "));
      ITEMS.push(it);
      BY_ID.set(it.id, it);
    });
  });

  /* ---------------- Smooth scroll ---------------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
    const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  const navOffset = () => (window.innerWidth <= 980 ? 60 : 66);
  function scrollToEl(el, extra = 0) {
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - extra;
    if (lenis) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (a.dataset.gotoGroup) setGroup(a.dataset.gotoGroup, false);
    const target = id === "top" ? document.body : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    closeDrawer();
    scrollToEl(target, id === "top" ? 0 : navOffset() - 2);
  });

  /* ---------------- Nav ---------------- */
  const nav = $("[data-nav]");
  const hero = $(".hero");
  let lastY = window.scrollY;
  function onScrollNav() {
    const y = window.scrollY;
    const heroH = hero ? hero.offsetHeight - 80 : 400;
    nav.classList.toggle("is-scrolled", y > 40);
    const goingDown = y > lastY + 4;
    const goingUp = y < lastY - 4;
    if (y > heroH && goingDown && !document.body.classList.contains("drawer-open")) nav.classList.add("is-hidden");
    else if (goingUp || y <= heroH) nav.classList.remove("is-hidden");
    if (y < window.innerHeight * 0.5) navLinks.forEach((l) => l.classList.remove("is-active"));
    document.body.classList.toggle("nav-visible", y > 40 && !nav.classList.contains("is-hidden"));
    lastY = y;
  }

  // Active section highlight
  const navLinks = $$(".nav__links a");
  const sectionIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  ["menu", "hikaye", "kahve", "galeri", "ziyaret"].forEach((id) => { const el = document.getElementById(id); if (el) sectionIO.observe(el); });

  /* ---------------- Drawer ---------------- */
  const burger = $("[data-burger]");
  const drawer = $("[data-drawer]");
  function closeDrawer() {
    if (!document.body.classList.contains("drawer-open")) return;
    document.body.classList.remove("drawer-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Menüyü aç");
    drawer.setAttribute("aria-hidden", "true");
    lenis && lenis.start();
  }
  burger.addEventListener("click", () => {
    const open = !document.body.classList.contains("drawer-open");
    if (!open) return closeDrawer();
    document.body.classList.add("drawer-open");
    burger.setAttribute("aria-expanded", "true");
    burger.setAttribute("aria-label", "Menüyü kapat");
    drawer.setAttribute("aria-hidden", "false");
    nav.classList.remove("is-hidden");
    lenis && lenis.stop();
  });

  /* ---------------- Reveal on scroll ---------------- */
  const revealIO = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); revealIO.unobserve(en.target); } }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  function observeReveals(scope = document) {
    $$(".reveal-up:not(.is-in)", scope).forEach((el, i) => {
      el.style.transitionDelay = (el.closest(".pillars, .hero__copy") ? (i % 4) * 0.08 : 0) + "s";
      revealIO.observe(el);
    });
  }

  /* ---------------- Story: word-by-word reading reveal ---------------- */
  const lede = $("[data-split]");
  let ledeWords = [];
  if (lede && !reduceMotion) {
    lede.innerHTML = lede.textContent.trim().split(/\s+/).map((w) => `<span class="w">${esc(w)}</span>`).join(" ");
    ledeWords = $$(".w", lede);
  }
  function onScrollLede() {
    if (!ledeWords.length) return;
    const r = lede.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * ledeWords.length);
    ledeWords.forEach((w, i) => { w.style.opacity = i < n ? 1 : 0.18; });
  }

  /* ---------------- Parallax ---------------- */
  const parallaxEls = reduceMotion ? [] : $$("[data-parallax]");
  function onScrollParallax() {
    const y = window.scrollY;
    if (y > window.innerHeight * 1.2) return;
    parallaxEls.forEach((el) => { el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`; });
  }

  /* ---------------- Scroll loop ---------------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav();
      onScrollLede();
      onScrollParallax();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- Media helper ---------------- */
  function media(it, size = "s", eager = false) {
    if (!it.i) return `<span class="ph"><span>${icon("i-bean")}<span>${esc(it.n)}</span></span></span>`;
    return `<img src="${IMG(it.i, size)}" data-i="${it.i}" alt="${esc(it.n)}" loading="${eager ? "eager" : "lazy"}" decoding="async" class="is-loading" onload="this.classList.remove('is-loading')" />`;
  }

  /* ---------------- Signatures ---------------- */
  const rail = $("[data-sig-rail]");
  const sigItems = (CONFIG.signatures || []).map((id) => BY_ID.get(id)).filter(Boolean);
  rail.innerHTML = sigItems
    .map(
      (it) => `
    <button class="sig-card" data-open="${it.id}" data-list="sig">
      <span class="sig-card__media">${media(it, "l")}<span class="sig-card__price">${price(it.p)}</span></span>
      <span class="sig-card__cat">${esc(it.cat.n)}</span>
      <span class="sig-card__name">${esc(it.n)}</span>
      ${it.d ? `<span class="sig-card__desc">${esc(it.d)}</span>` : ""}
    </button>`
    )
    .join("");
  const sigProgress = $("[data-sig-progress]");
  const sigPrev = $("[data-sig-prev]");
  const sigNext = $("[data-sig-next]");
  function updateSig() {
    const max = rail.scrollWidth - rail.clientWidth;
    const p = max > 0 ? rail.scrollLeft / max : 0;
    const w = rail.clientWidth / rail.scrollWidth;
    sigProgress.style.width = w * 100 + "%";
    sigProgress.style.transform = `translateX(${(p * (1 - w)) / w * 100}%)`;
    sigPrev.disabled = rail.scrollLeft < 8;
    sigNext.disabled = rail.scrollLeft > max - 8;
  }
  const cardStep = () => { const c = $(".sig-card", rail); return c ? c.offsetWidth + 24 : 300; };
  sigPrev.addEventListener("click", () => rail.scrollBy({ left: -cardStep() * 2, behavior: "smooth" }));
  sigNext.addEventListener("click", () => rail.scrollBy({ left: cardStep() * 2, behavior: "smooth" }));
  rail.addEventListener("scroll", updateSig, { passive: true });
  window.addEventListener("resize", updateSig);
  updateSig();

  // Mouse drag to scroll (desktop)
  (function dragScroll(el) {
    let down = false, startX = 0, startL = 0, moved = false;
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; moved = false; startX = e.clientX; startL = el.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { moved = true; el.classList.add("is-dragging"); }
      el.scrollLeft = startL - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      el.classList.remove("is-dragging");
    });
    el.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  })(rail);

  /* ---------------- Rhythm ---------------- */
  const rhRows = $$("[data-rh]");
  const rhImgs = $$("[data-rh-img]");
  const rhIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const k = en.target.dataset.rh;
        rhRows.forEach((r) => r.classList.toggle("is-active", r.dataset.rh === k));
        rhImgs.forEach((im) => im.classList.toggle("is-active", im.dataset.rhImg === k));
      });
    },
    { rootMargin: "-40% 0px -45% 0px" }
  );
  rhRows.forEach((r) => {
    rhIO.observe(r);
    r.addEventListener("mouseenter", () => {
      const k = r.dataset.rh;
      rhRows.forEach((x) => x.classList.toggle("is-active", x === r));
      rhImgs.forEach((im) => im.classList.toggle("is-active", im.dataset.rhImg === k));
    });
  });

  /* ---------------- Coffee brews ---------------- */
  const brewList = $("[data-brew-list]");
  brewList.innerHTML = (CONFIG.brews || [])
    .map((b, i) => {
      const it = BY_ID.get(b.id);
      if (!it) return "";
      return `<li><button data-open="${it.id}" data-list="brew">
        <span class="brew__n">0${i + 1}</span>
        <span class="brew__name">${esc(it.n)}<span class="brew__note">${esc(b.note || "")}</span></span>
        <span class="brew__price">${price(it.p)}</span>
      </button></li>`;
    })
    .join("");

  /* ---------------- Hours ---------------- */
  if (Array.isArray(CONFIG.hours) && CONFIG.hours.length) {
    $("[data-hours]").innerHTML = CONFIG.hours.map(esc).join("<br />");
    $("[data-hours-row]").hidden = false;
  }
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* =========================================================
     MENU
     ========================================================= */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const state = {
    group: "all",
    q: "",
    diets: new Set(),
    excl: new Set(),
    view: store.get("nest:view") === "list" ? "list" : "grid",
  };

  const tabsEl = $("[data-group-tabs]");
  const dietEl = $("[data-diet-chips]");
  const allergenEl = $("[data-allergen-chips]");
  const bodyEl = $("[data-menu-body]");
  const catnavInner = $("[data-catnav-inner]");
  const searchEl = $("[data-search]");
  const allergenToggle = $("[data-allergen-toggle]");
  const allergenPanel = $("[data-allergen-panel]");
  const allergenCount = $("[data-allergen-count]");

  // Tabs
  const groupCount = (g) => ITEMS.filter((it) => g === "all" || it.cat.g === g).length;
  tabsEl.innerHTML = [{ id: "all", n: "Tümü" }, ...MENU.groups]
    .map((g) => `<button class="tab" role="tab" data-group="${g.id}" aria-selected="${g.id === state.group}">${esc(g.n)}<small>${groupCount(g.id)}</small></button>`)
    .join("");
  tabsEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-group]");
    if (b) setGroup(b.dataset.group, true);
  });
  function setGroup(g, scroll) {
    state.group = g;
    $$(".tab", tabsEl).forEach((t) => t.setAttribute("aria-selected", String(t.dataset.group === g)));
    const active = $(`.tab[data-group="${g}"]`, tabsEl);
    if (active) tabsEl.scrollTo({ left: active.offsetLeft - 24, behavior: "smooth" });
    render();
    if (scroll) scrollToEl($("[data-catnav]"), navOffset() + 8);
  }

  // Diet chips
  dietEl.innerHTML = Object.entries(DIETS)
    .map(([k, d]) => `<button class="chip" data-diet="${k}" aria-pressed="false">${icon(d.icon)}${d.label}</button>`)
    .join("");
  dietEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-diet]");
    if (!b) return;
    const k = b.dataset.diet;
    state.diets.has(k) ? state.diets.delete(k) : state.diets.add(k);
    b.setAttribute("aria-pressed", String(state.diets.has(k)));
    render();
  });

  // Allergen chips
  const presentAllergens = Object.keys(ALLERGENS).filter((a) => ITEMS.some((it) => it.a.includes(a)));
  allergenEl.innerHTML = presentAllergens
    .map((a) => `<button class="chip chip--allergen" data-allergen="${a}" aria-pressed="false">${ALLERGENS[a]}</button>`)
    .join("");
  allergenPanel.insertAdjacentHTML("beforeend", `<p style="margin:12px 0 0;font-size:12.5px">Not: Alerjen bilgisi girilmemiş ürünler listede kalır. Emin olmak için lütfen ekibimize danışın.</p>`);
  allergenEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-allergen]");
    if (!b) return;
    const k = b.dataset.allergen;
    state.excl.has(k) ? state.excl.delete(k) : state.excl.add(k);
    b.setAttribute("aria-pressed", String(state.excl.has(k)));
    allergenCount.hidden = !state.excl.size;
    allergenCount.textContent = state.excl.size;
    render();
  });
  allergenToggle.addEventListener("click", () => {
    const open = allergenPanel.hidden;
    allergenPanel.hidden = !open;
    allergenToggle.setAttribute("aria-expanded", String(open));
  });

  // View toggle
  $$("[data-view]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.view === state.view));
    b.addEventListener("click", () => {
      state.view = b.dataset.view;
      store.set("nest:view", state.view);
      $$("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      render();
    });
  });

  // Search
  let searchT;
  searchEl.addEventListener("input", () => {
    clearTimeout(searchT);
    searchT = setTimeout(() => { state.q = searchEl.value.trim(); render(); }, 120);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName) && !dialog.open) {
      e.preventDefault();
      scrollToEl($("#menu"), navOffset());
      setTimeout(() => searchEl.focus({ preventScroll: true }), 400);
    }
  });

  const dietOK = (it) => {
    for (const d of state.diets) {
      const f = it.f;
      if (d === "vegetarian" && !(f.includes("vegetarian") || f.includes("vegan"))) return false;
      if (d === "pescatarian" && !(f.includes("pescatarian") || f.includes("vegetarian") || f.includes("vegan"))) return false;
      if ((d === "vegan" || d === "gluten-free") && !f.includes(d)) return false;
    }
    return true;
  };
  function filtered() {
    const q = norm(state.q);
    const terms = q.split(/\s+/).filter(Boolean);
    return ITEMS.filter(
      (it) =>
        (state.group === "all" || it.cat.g === state.group) &&
        terms.every((t) => it._s.includes(t)) &&
        dietOK(it) &&
        !it.a.some((a) => state.excl.has(a))
    );
  }

  function hl(text) {
    if (!state.q) return esc(text);
    const terms = norm(state.q).split(/\s+/).filter((t) => t.length > 1);
    if (!terms.length) return esc(text);
    const n = norm(text);
    const marks = new Array(text.length).fill(false);
    terms.forEach((t) => { let i = n.indexOf(t); while (i !== -1) { for (let k = i; k < i + t.length; k++) marks[k] = true; i = n.indexOf(t, i + 1); } });
    let out = "", open = false;
    for (let i = 0; i < text.length; i++) {
      if (marks[i] && !open) { out += "<mark>"; open = true; }
      if (!marks[i] && open) { out += "</mark>"; open = false; }
      out += esc(text[i]);
    }
    return out + (open ? "</mark>" : "");
  }

  const flagsHTML = (it) =>
    it.f
      .filter((f) => DIETS[f])
      .slice(0, 2)
      .map((f) => `<span class="flag" title="${DIETS[f].label}">${icon(DIETS[f].icon)}<span>${DIETS[f].label}</span></span>`)
      .join("");

  const cardHTML = (it) => `
    <button class="card" data-open="${it.id}" data-list="menu">
      <span class="card__media">${media(it)}<span class="card__flags">${flagsHTML(it)}</span></span>
      <span class="card__row"><span class="card__name">${hl(it.n)}</span><span class="card__price">${price(it.p)}</span></span>
      ${it.d ? `<span class="card__desc">${hl(it.d)}</span>` : ""}
    </button>`;

  const rowHTML = (it) => `
    <button class="row" data-open="${it.id}" data-list="menu">
      <span class="row__thumb">${media(it)}</span>
      <span class="row__main">
        <span class="row__top"><span class="row__name">${hl(it.n)}</span><span class="row__dots"></span><span class="row__price">${price(it.p)}</span></span>
        ${it.d ? `<span class="row__desc">${hl(it.d)}</span>` : ""}
      </span>
    </button>`;

  let currentList = [];
  function render() {
    const list = filtered();
    currentList = list;
    const groupsById = Object.fromEntries(MENU.groups.map((g) => [g.id, g.n]));
    const cats = MENU.categories
      .map((c) => ({ c, items: list.filter((it) => it.cat === c) }))
      .filter((x) => x.items.length);

    if (!cats.length) {
      bodyEl.innerHTML = `<div class="empty"><h3>Bir şey bulamadık.</h3><p>Aramanı ya da filtrelerini değiştirmeyi dene.</p><button class="btn btn--dark" data-reset>Filtreleri temizle</button></div>`;
      catnavInner.innerHTML = "";
      return;
    }
    bodyEl.innerHTML = cats
      .map(
        ({ c, items }) => `
      <section class="cat" id="k-${c.id}" data-cat="${c.id}" aria-labelledby="h-${c.id}">
        <header class="cat__head">
          <h3 id="h-${c.id}">${esc(c.n)}</h3><span class="cat__count">${items.length} ürün</span>
          <span class="cat__group">${esc(groupsById[c.g] || "")}</span>
        </header>
        <div class="${state.view === "grid" ? "grid" : "list"}">${items.map(state.view === "grid" ? cardHTML : rowHTML).join("")}</div>
      </section>`
      )
      .join("");
    catnavInner.innerHTML = cats.map(({ c }) => `<a href="#k-${c.id}" data-catlink="${c.id}">${esc(c.n)}</a>`).join("");
    spy();
  }

  bodyEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-reset]")) {
      state.q = ""; searchEl.value = "";
      state.diets.clear(); state.excl.clear();
      $$("[data-diet],[data-allergen]").forEach((b) => b.setAttribute("aria-pressed", "false"));
      allergenCount.hidden = true;
      setGroup("all", false);
    }
  });

  // Category nav: click + scrollspy
  catnavInner.addEventListener("click", (e) => {
    const a = e.target.closest("[data-catlink]");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    const el = document.getElementById("k-" + a.dataset.catlink);
    const catnavH = $("[data-catnav]").offsetHeight;
    scrollToEl(el, catnavH + navOffset() - 30);
  });
  let spyIO;
  function spy() {
    spyIO && spyIO.disconnect();
    spyIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = en.target.dataset.cat;
          $$("[data-catlink]", catnavInner).forEach((a) => {
            const on = a.dataset.catlink === id;
            a.classList.toggle("is-active", on);
            if (on) catnavInner.scrollTo({ left: a.offsetLeft - catnavInner.clientWidth / 2 + a.offsetWidth / 2, behavior: "smooth" });
          });
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    $$("[data-cat]", bodyEl).forEach((s) => spyIO.observe(s));
  }

  /* ---------------- Product dialog ---------------- */
  const dialog = $("[data-dialog]");
  dialog.setAttribute("data-lenis-prevent", "");
  let dlgList = [];
  let dlgIndex = 0;
  let lastFocus = null;

  function fillDialog(it) {
    $("[data-pd-media]", dialog).innerHTML = it.i ? `<img src="${IMG(it.i, "l")}" alt="${esc(it.n)}" />` : media(it);
    $("[data-pd-cat]", dialog).textContent = it.cat.n;
    $("[data-pd-title]", dialog).textContent = it.n;
    $("[data-pd-price]", dialog).textContent = price(it.p);
    $("[data-pd-desc]", dialog).textContent = it.d || "";
    $("[data-pd-tags]", dialog).innerHTML = it.f.filter((f) => DIETS[f]).map((f) => `<span class="flag">${icon(DIETS[f].icon)}<span>${DIETS[f].label}</span></span>`).join("");
    $("[data-pd-allergens]", dialog).innerHTML = it.a.length
      ? `<strong>Alerjenler</strong>${it.a.map((a) => ALLERGENS[a] || a).join(" · ")}`
      : "";
    $("[data-pd-prev]", dialog).disabled = dlgIndex <= 0;
    $("[data-pd-next]", dialog).disabled = dlgIndex >= dlgList.length - 1;
    const body = $(".pd__inner", dialog);
    body.scrollTop = 0;
    $(".pd__body", dialog).scrollTop = 0;
  }

  function openItem(id, listName) {
    const it = BY_ID.get(id);
    if (!it) return;
    dlgList = listName === "menu" ? currentList : listName === "sig" ? sigItems : listName === "brew" ? (CONFIG.brews || []).map((b) => BY_ID.get(b.id)).filter(Boolean) : it.cat.items;
    dlgIndex = Math.max(0, dlgList.indexOf(it));
    if (dlgIndex === 0 && dlgList[0] !== it) { dlgList = it.cat.items; dlgIndex = dlgList.indexOf(it); }
    fillDialog(it);
    if (!dialog.open) {
      lastFocus = document.activeElement;
      dialog.showModal();
      document.body.classList.add("dialog-open");
      lenis && lenis.stop();
    }
    history.replaceState(null, "", "#urun-" + it.id);
  }
  function step(d) {
    const n = dlgIndex + d;
    if (n < 0 || n >= dlgList.length) return;
    dlgIndex = n;
    fillDialog(dlgList[n]);
    history.replaceState(null, "", "#urun-" + dlgList[n].id);
  }
  function closeDialog() { if (dialog.open) dialog.close(); }
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    lenis && lenis.start();
    history.replaceState(null, "", location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
  });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) closeDialog(); });
  $("[data-dialog-close]", dialog).addEventListener("click", closeDialog);
  $("[data-pd-prev]", dialog).addEventListener("click", () => step(-1));
  $("[data-pd-next]", dialog).addEventListener("click", () => step(1));
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  // swipe on mobile
  (function () {
    let x0 = null;
    dialog.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener("touchend", (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
      x0 = null;
    });
  })();

  const toastEl = $("[data-toast]");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
  }
  $("[data-pd-share]", dialog).addEventListener("click", async () => {
    const it = dlgList[dlgIndex];
    const url = location.href.split("#")[0] + "#urun-" + it.id;
    const data = { title: `${it.n} — The Nest`, text: `${it.n} · ${price(it.p)}`, url };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(url); toast("Bağlantı kopyalandı"); }
    } catch (e) { /* user cancelled */ }
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open]");
    if (b) openItem(b.dataset.open, b.dataset.list);
  });

  /* ---------------- Init ---------------- */
  render();
  observeReveals();
  onScrollNav();
  onScrollLede();

  // Deep link: #urun-<id>
  const m = location.hash.match(/^#urun-(.+)$/);
  if (m && BY_ID.has(m[1])) setTimeout(() => openItem(m[1], "cat"), 300);

  const markLoaded = () => requestAnimationFrame(() => root.classList.add("is-loaded"));
  const heroImg = $(".hero__img--main img");
  if (heroImg && !heroImg.complete) {
    heroImg.addEventListener("load", markLoaded, { once: true });
    setTimeout(markLoaded, 1200);
  } else markLoaded();
  window.__nestReady = true;
})();
