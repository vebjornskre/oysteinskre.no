/* =====================================================================
   ØYSTEIN SKRE – interaktivitet og animasjoner
   (Innhold redigeres i js/data.js – ikke her.)

   Oppbygning
   1. Verktøy og ikoner
   2. Rammen som står fast: meny, bunn, teppe, lysboks, skjemaer
   3. mount(): alt som settes opp på nytt for hver side
   4. Navigasjon: siden byttes under teppet, uten full omlasting
   ===================================================================== */
(function () {
  "use strict";

  const S = window.SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  // ?noanim i adressen = vis alt med en gang (nyttig for skjermbilder/testing)
  const noAnim = /[?&]noanim/.test(location.search);
  const still = noAnim || matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frames = (n = 2) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); });

  /* ---------------- Språk ----------------
     De engelske sidene ligger i mappen en/ og har <html lang="en">.
     tr("norsk") gir engelsk tekst der. L(obj, "title") bruker titleEn hvis den finnes. */
  const EN = /^en/i.test(root.lang), BASE = EN ? "../" : "";
  const HOME = new URL(BASE || "./", location.href).pathname; // mappen nettsiden ligger i
  const isEn = (url) => url.pathname.startsWith(HOME + "en/");
  const ENGLISH = {
    "Hjem": "Home", "Lyd/Bilde": "Media", "Lyd": "Audio", "Bilder": "Photos", "Presse": "Press", "Bryllup": "Weddings", "Begravelse & minnestund": "Funerals & memorials",
    "Jubileum & selskap": "Anniversaries & parties", "Konsert & oratorium": "Concerts & oratorios", "Julekonsert": "Christmas concerts", "Send forespørsel": "Send an enquiry", "Kontakt": "Contact",
    "til forsiden": "to the home page", "Hovedmeny": "Main menu", "Bunnmeny": "Footer menu", "Meny": "Menu", "Språk": "Language", "E-post": "Email", "Tlf": "Phone", "Til toppen": "Back to top",
    "Bildevisning": "Image viewer", "Forrige": "Previous", "Neste": "Next", "Lukk": "Close", "av": "of", "Vis stort": "Enlarge", "bilde": "image", "som": "as",
    "Kopiert": "Copied", "Kort bio kopiert": "Short bio copied", "Kunne ikke kopiere": "Could not copy", "YouTube-video": "YouTube video", "Spill av": "Play",
    "Flere opptak på YouTube": "More recordings on YouTube", "Gå til kanalen": "Visit the channel", "Forrige sitat": "Previous quote", "Neste sitat": "Next quote", "Terningkast": "Dice rating",
    "Henvendelse": "Enquiry", "Sender …": "Sending …", "Takk! Meldingen er sendt – du hører fra meg snart.": "Thank you! Your message has been sent – I will be in touch soon.", "Melding sendt": "Message sent",
    "Noe gikk galt. Send gjerne e-post direkte til ": "Something went wrong. Please email me directly at ", "E-postprogrammet ditt åpnes med meldingen ferdig utfylt.": "Your email program will open with the message filled in.",
    "Navn": "Name", "Telefon": "Phone", "Anledning": "Occasion", "Dato": "Date", "Sted": "Place", "Emne": "Subject", "Melding": "Message"
  };
  const tr = (s) => (EN && ENGLISH[s]) || s;
  const L = (o, k) => (EN ? String(o[k + "En"] ?? o[k] ?? "").replace(/«/g, "“").replace(/»/g, "”") : o[k] || "");
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const day = (s) => (EN ? String(s).replace(/^(\d+)\.(\d+)\.(\d{4})$/, (_, d, m, y) => `${+d} ${MONTHS[m - 1]} ${y}`) : s); // 15.09.2012 → 15 September 2012

  /* ---------------- Ikoner ---------------- */
  const I = {
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5a10.5 10.5 0 1 0 0 21 10.5 10.5 0 0 0 0-21zm4.8 15.2a.7.7 0 0 1-1 .2c-2.7-1.6-6-2-10-1.1a.7.7 0 1 1-.3-1.4c4.3-1 8-.6 11 1.3.3.2.4.6.3 1zm1.3-3a.9.9 0 0 1-1.2.3c-3-1.9-7.7-2.4-11.3-1.3a.9.9 0 0 1-.5-1.7c4.1-1.2 9.2-.6 12.7 1.5.4.3.5.8.3 1.2zm.1-3.1C14.6 8.4 8.6 8.2 5.2 9.2a1 1 0 1 1-.6-2c4-1.2 10.6-1 14.7 1.5a1 1 0 0 1-1.1 1.8z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.1-2.5a11 11 0 0 0 1.4-2.9 4.5 4.5 0 0 1-2.6-4.1zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>',
    tidal: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6l3 3-3 3-3-3zM12 6l3 3-3 3-3-3zM18 6l3 3-3 3-3-3zM12 12l3 3-3 3-3-3z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6 8.5 7 8.5-7"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 3h3.5l1.8 4.6-2.3 1.5a12 12 0 0 0 6.9 6.9l1.5-2.3L21 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5z"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    note: '<svg viewBox="0 0 24 24"><path d="M9 18.5V5l12-2v13.5a3 3 0 1 1-2-2.8V7.3l-8 1.4v9.8a3 3 0 1 1-2-2.8z"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5l14 14M19 5 5 19"/></svg>',
    left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M15 4 7 12l8 8"/></svg>',
    right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m9 4 8 8-8 8"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20V5M5 11l7-7 7 7"/></svg>'
  };

  /* Ø-en: ring med tykk og tynn strek, og en skråstrek */
  const RING = "M200 20A196 240 0 1 1 200 500A196 240 0 1 1 200 20ZM200 28A152 232 0 1 0 200 492A152 232 0 1 0 200 28Z";
  const MARK = `<svg class="oe-mark" viewBox="0 0 400 520" aria-hidden="true"><path class="ring" fill-rule="evenodd" d="${RING}"/><path class="slash" pathLength="1" d="M52 548Q200 260 348 -28"/></svg>`;
  let penId = 0;
  function ringSVG() { // ringen «skrives» med en penn (maske) når den dukker opp
    const id = "pen" + ++penId;
    return `<svg viewBox="0 0 400 520" aria-hidden="true"><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="440" height="560"><path class="pen" pathLength="1" fill="none" stroke="#fff" stroke-width="60" d="M200 24A174 236 0 1 0 200 496A174 236 0 1 0 200 24A174 236 0 0 0 170 27"/></mask>
      <path class="slash" pathLength="1" d="M40 572L360 -52"/><path class="ring" fill-rule="evenodd" mask="url(#${id})" d="${RING}"/></svg>`;
  }

  /* En strek som slås an: svinger rundt midten og faller til ro */
  function pluckPath(path, make, amp, hz = 5, decay = 3.2) {
    if (still || !path) return;
    const t0 = performance.now(), me = (path._pluck = {});
    const f = (t) => {
      if (path._pluck !== me || !path.isConnected) return;
      const s = (t - t0) / 1000, a = amp * Math.exp(-decay * s);
      path.setAttribute("d", make(a * Math.sin(s * hz * 6.283)));
      if (a > 0.15) requestAnimationFrame(f); else path.setAttribute("d", make(0));
    };
    requestAnimationFrame(f);
  }
  const underline = `<svg class="string-u" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10Q50 10 100 10"/></svg>`;
  const makeLine = (a) => `M0 10Q50 ${(10 + a).toFixed(2)} 100 10`;
  const makeSlash = (a) => `M52 548Q${(200 + a).toFixed(1)} ${(260 + a * 0.5).toFixed(1)} 348 -28`;

  /* =====================================================================
     2. RAMMEN
     ===================================================================== */
  const hasAudio = (S.audio || []).length > 0; // uten opptak skjules LYD-delen
  const NAV = [
    { label: tr("Hjem"), href: "index.html", id: "hjem" },
    { label: "Bio", href: "bio.html", id: "bio" },
    { label: tr("Lyd/Bilde"), href: "media.html", id: "media", children: [
      { label: "Video", href: "media.html#video" },
      hasAudio ? { label: tr("Lyd"), href: "media.html#lyd" } : null,
      { label: tr("Bilder"), href: "media.html#bilder" } ].filter(Boolean) },
    { label: tr("Presse"), href: "presse.html", id: "presse" },
    { label: "Booking", href: "booking.html", id: "booking", children: [
      { label: tr("Bryllup"), href: "booking.html#bryllup" },
      { label: tr("Begravelse & minnestund"), href: "booking.html#begravelse" },
      { label: tr("Jubileum & selskap"), href: "booking.html#selskap" },
      { label: tr("Konsert & oratorium"), href: "booking.html#konsert" },
      { label: tr("Julekonsert"), href: "booking.html#jul" },
      { label: tr("Send forespørsel"), href: "booking.html#foresporsel" } ] },
    S.showSangtimer && !EN ? { label: "Sangtimer", href: "sangtimer.html", id: "sangtimer" } : null,
    { label: tr("Kontakt"), href: "kontakt.html", id: "kontakt" }
  ].filter(Boolean);

  function socialsHTML() {
    return `<div class="socials">${(S.socials || []).filter((s) => s.url).map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.name)}">${I[s.icon] || ""}</a>`).join("")}</div>`;
  }

  /* Språkvelger: lenker til samme side på det andre språket */
  function langHTML() {
    const one = (code, name, on) => `<a data-lang="${code}" lang="${code}" hreflang="${code}" aria-label="${name}"${on ? ' aria-current="true"' : ""}>${code === "nb" ? "NO" : "EN"}</a>`;
    return `<div class="lang" role="group" aria-label="${tr("Språk")}">${one("nb", "Norsk", !EN)}${one("en", "English", EN)}</div>`;
  }
  function updateLang() {
    const file = location.pathname.split("/").pop() || (location.protocol === "file:" ? "index.html" : "");
    $$("[data-lang]").forEach((a) => { const other = (a.dataset.lang === "en") !== EN; a.href = (other ? (EN ? "../" : "en/") : "") + file || "./"; });
  }

  let header, bar, toTop, meter, curtain, peek;
  function closeMenu() {
    root.classList.remove("menu-open");
    document.body.classList.remove("is-locked");
    $(".burger").setAttribute("aria-expanded", "false");
  }
  function renderFrame() {
    const link = (c) => `<li><a href="${c.href}">${esc(c.label)}</a></li>`;
    header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `<div class="bar"><a class="brand" href="index.html" aria-label="${esc(S.name)}, ${tr("til forsiden")}">${MARK}<span>${esc(S.name)}</span></a>
      <nav class="nav" aria-label="${tr("Hovedmeny")}"><ul>${NAV.map((n) => `<li data-nav="${n.id}"><a href="${n.href}"${n.children ? ' aria-haspopup="true"' : ""}>${esc(n.label)}${n.children ? I.chev : ""}${underline}</a>
        ${n.children ? `<ul class="dropdown">${n.children.map(link).join("")}</ul>` : ""}</li>`).join("")}</ul></nav>
      ${langHTML()}<button class="burger" aria-label="${tr("Meny")}" aria-expanded="false"><span></span><span></span></button></div>`;
    const mm = document.createElement("div");
    mm.className = "mobile-menu";
    mm.innerHTML = `<ul>${NAV.map((n, i) => `<li data-nav="${n.id}" style="--i:${i}"><a href="${n.href}">${esc(n.label)}</a>
      ${n.children ? `<div class="sub">${n.children.map((c) => `<a href="${c.href}">${esc(c.label)}</a>`).join("")}</div>` : ""}</li>`).join("")}</ul>${socialsHTML()}`;
    bar = document.createElement("div");
    bar.className = "progress";
    document.body.prepend(bar, header, mm);

    $(".burger", header).addEventListener("click", (e) => {
      const open = root.classList.toggle("menu-open");
      document.body.classList.toggle("is-locked", open);
      e.currentTarget.setAttribute("aria-expanded", open);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && root.classList.contains("menu-open")) closeMenu(); });

    const f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML = `<div class="wrap footer-top">
        <nav class="footer-nav" aria-label="${tr("Bunnmeny")}">${NAV.map((n) => `<a href="${n.href}">${esc(n.label)}</a>`).join("")}</nav>
        <div class="footer-meta">${tr("E-post")}: <a href="mailto:${esc(S.email)}">${esc(S.email)}</a><br>${tr("Tlf")}: <a href="tel:${esc(S.phoneRaw)}">${esc(S.phone)}</a><br>© ${new Date().getFullYear()} ${esc(S.name)} – ${esc(S.voice.toLowerCase())}</div>
        ${socialsHTML()}</div>
      <div class="footer-sign" aria-hidden="true">${[...S.name].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : esc(c)}</span>`).join("")}</div>`;
    document.body.append(f);
    if (still || !window.IntersectionObserver) $(".footer-sign").classList.add("is-in");
    else new IntersectionObserver((en) => en.forEach((x) => x.target.classList.toggle("is-in", x.isIntersecting)), { threshold: 0.15 }).observe($(".footer-sign"));

    toTop = document.createElement("button");
    toTop.className = "to-top";
    toTop.setAttribute("aria-label", tr("Til toppen"));
    toTop.innerHTML = `<svg class="meter" viewBox="0 0 54 68" aria-hidden="true"><ellipse cx="27" cy="34" rx="25.5" ry="32.5" pathLength="1"/></svg>${I.up}`;
    toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }));
    meter = $("ellipse", toTop);

    curtain = document.createElement("div");
    curtain.className = "curtain";
    curtain.setAttribute("aria-hidden", "true");
    curtain.innerHTML = `<div class="curtain__panel"><div class="curtain__in">${MARK}<b></b></div></div>`;

    peek = document.createElement("div");
    peek.className = "peek";
    peek.setAttribute("aria-hidden", "true");
    peek.innerHTML = "<div></div>";
    document.body.append(toTop, curtain, peek);

    // Streken under lenkene slås an som en streng
    let quietLi = null;
    document.addEventListener("pointerover", (e) => {
      const li = e.target.closest && e.target.closest(".nav > ul > li");
      if (root.classList.contains("nav-quiet") && !busy && li !== quietLi) { if (quietLi || !li) root.classList.remove("nav-quiet"); else quietLi = li; }
      if (!root.classList.contains("nav-quiet")) quietLi = null;
      const a = e.target.closest && e.target.closest(".nav > ul > li > a, .tlink, .brand");
      if (!a || a.contains(e.relatedTarget)) return;
      if (a.classList.contains("brand")) pluckPath($(".slash", a), makeSlash, 60, 5, 2.6);
      else pluckPath($(".string-u path", a), makeLine, 9, 6, 3);
    });
  }
  function markCurrent(id) { $$("[data-nav]").forEach((li) => li.classList.toggle("is-current", li.dataset.nav === id)); }

  /* ---------------- Beskjed nederst ---------------- */
  let toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.append(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => toastEl.classList.remove("is-on"), 2400);
  }

  /* ---------------- Lysboks (åpner seg fra punktet du klikker på) ---------------- */
  function initLightbox() {
    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", tr("Bildevisning"));
    lb.innerHTML = `<span class="lightbox__count"></span><div class="lightbox__stage"><img class="lightbox__img" alt=""><div class="lightbox__cap"></div></div>
      <button class="lightbox__prev" aria-label="${tr("Forrige")}">${I.left}</button><button class="lightbox__next" aria-label="${tr("Neste")}">${I.right}</button><button class="lightbox__close" aria-label="${tr("Lukk")}">${I.close}</button>`;
    document.body.append(lb);
    const img = $(".lightbox__img", lb), cap = $(".lightbox__cap", lb), cnt = $(".lightbox__count", lb);
    let list = [], idx = 0, from = null;
    img.onload = () => img.classList.add("is-loaded");
    const show = (n) => {
      idx = (n + list.length) % list.length;
      const el = list[idx];
      img.classList.remove("is-loaded");
      const src = el.dataset.src || $("img", el).src;
      setTimeout(() => { if (img.src === new URL(src, location.href).href) img.classList.add("is-loaded"); else img.src = src; }, 140);
      img.alt = el.dataset.caption || "";
      cap.innerHTML = `${esc(el.dataset.caption || "")}${el.dataset.credit ? `<small>${esc(el.dataset.credit)}</small>` : ""}`;
      cnt.textContent = list.length > 1 ? `${idx + 1} ${tr("av")} ${list.length}` : "";
      $$(".lightbox__prev, .lightbox__next", lb).forEach((b) => (b.style.display = list.length > 1 ? "" : "none"));
    };
    const open = (el, x, y) => {
      from = el;
      lb.style.setProperty("--x", x + "px"); lb.style.setProperty("--y", y + "px");
      list = $$("[data-lightbox]:not(.is-hidden)").filter((o) => o.dataset.lightbox === el.dataset.lightbox);
      show(list.indexOf(el));
      lb.classList.add("is-open");
      document.body.classList.add("is-locked");
      setTimeout(() => $(".lightbox__close", lb).focus({ preventScroll: true }), 60);
    };
    const close = () => { lb.classList.remove("is-open"); document.body.classList.remove("is-locked"); from && from.focus({ preventScroll: true }); };
    document.addEventListener("click", (e) => { const el = e.target.closest("[data-lightbox]"); if (el && !e.target.closest("button, a")) { e.preventDefault(); open(el, e.clientX, e.clientY); } });
    document.addEventListener("keydown", (e) => {
      if (lb.classList.contains("is-open")) {
        if (e.key === "Escape") close();
        if (e.key === "ArrowLeft") show(idx - 1);
        if (e.key === "ArrowRight") show(idx + 1);
        if (e.key === "Tab") { // hold fokus i lysboksen
          const b = $$("button", lb).filter((x) => x.style.display !== "none"), i = b.indexOf(document.activeElement);
          e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
        }
      } else if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-lightbox]")) {
        e.preventDefault();
        const r = e.target.getBoundingClientRect();
        open(e.target, r.left + r.width / 2, r.top + r.height / 2);
      }
    });
    $(".lightbox__close", lb).onclick = close;
    $(".lightbox__prev", lb).onclick = () => show(idx - 1);
    $(".lightbox__next", lb).onclick = () => show(idx + 1);
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox__stage")) close(); });
    let sx = 0;
    lb.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50 && list.length > 1) show(idx + (dx < 0 ? 1 : -1)); });
  }

  /* ---------------- Oval som følger pekeren over lenkerader ---------------- */
  function initPeek() {
    if (!finePointer || still) return;
    const box = peek.firstElementChild, imgs = {};
    let on = false, x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const tick = () => {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
    };
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest && e.target.closest("[data-peek]");
      tx = e.clientX + 36; ty = e.clientY - 150;
      if (!el) { if (on) { on = false; peek.classList.remove("is-on"); } return; }
      const src = el.dataset.peek;
      if (!imgs[src]) { const im = new Image(); im.alt = ""; im.src = src; im.style.objectPosition = el.dataset.pos || "50% 50%"; box.append(im); imgs[src] = im; }
      Object.values(imgs).forEach((im) => im.classList.toggle("is-on", im === imgs[src]));
      if (!on) { on = true; peek.classList.add("is-on"); x = tx; y = ty; }
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    document.addEventListener("scroll", () => { if (on) { on = false; peek.classList.remove("is-on"); } }, { passive: true });
  }

  /* ---------------- Klikk som virker på alle sider ---------------- */
  function initDelegates() {
    // Videoer: miniatyr først, spilleren lastes ved klikk
    const play = (el) => {
      const id = el.dataset.yt;
      // YouTube nekter å spille av i sider åpnet direkte fra disk (file://).
      if (location.protocol === "file:") { window.open(`https://www.youtube.com/watch?v=${id}`, "_blank", "noopener"); return; }
      el.classList.add("is-playing");
      el.removeAttribute("role"); el.removeAttribute("tabindex");
      $(".video__frame", el).innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(id)}?autoplay=1&rel=0" title="${tr("YouTube-video")}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    };
    document.addEventListener("click", (e) => {
      const v = e.target.closest(".video[data-yt]:not(.is-playing)");
      if (v) play(v);
      const acc = e.target.closest(".acc-head");
      if (acc) acc.setAttribute("aria-expanded", acc.closest(".acc-item").classList.toggle("is-open"));
      const cp = e.target.closest("[data-copy]");
      if (cp) navigator.clipboard ? navigator.clipboard.writeText(S[cp.dataset.copy] || "").then(() => toast(tr("Kopiert")), () => toast(S.email)) : toast(S.email);
      const bio = e.target.closest("[data-copy-bio]");
      if (bio) {
        const txt = $$("p", bio.parentElement).map((p) => p.textContent.trim()).join("\n\n");
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast(tr("Kort bio kopiert")), () => toast(tr("Kunne ikke kopiere")));
      }
      const occ = e.target.closest("[data-occasion]"), sel = $("select[name=anledning]");
      if (occ && sel) { sel.value = occ.dataset.occasion; setTimeout(() => { const n = $("input[name=navn]"); n && n.focus({ preventScroll: true }); }, 900); }
    });
    document.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.matches(".video[data-yt]:not(.is-playing)")) { e.preventDefault(); play(e.target); }
    });
    // Skjemaer
    document.addEventListener("submit", async (e) => {
      const form = e.target.closest("form[data-form]");
      if (!form) return;
      e.preventDefault();
      if (!form.reportValidity()) return;
      const status = $(".form__status", form), data = new FormData(form);
      const subject = `${form.dataset.form}: ${data.get("anledning") || data.get("emne") || tr("Henvendelse")} – ${data.get("navn") || ""}`;
      if (S.formEndpoint) {
        status.textContent = tr("Sender …");
        try {
          data.append("_subject", subject);
          const r = await fetch(S.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
          if (!r.ok) throw new Error();
          form.reset();
          status.textContent = tr("Takk! Meldingen er sendt – du hører fra meg snart.");
          toast(tr("Melding sendt"));
        } catch { status.textContent = tr("Noe gikk galt. Send gjerne e-post direkte til ") + S.email; }
        return;
      }
      const labels = { navn: "Navn", epost: "E-post", telefon: "Telefon", anledning: "Anledning", dato: "Dato", sted: "Sted", emne: "Emne", melding: "Melding" };
      const body = [...data.entries()].filter(([, v]) => v).map(([k, v]) => `${tr(labels[k] || k)}: ${v}`).join("\n");
      location.href = `mailto:${S.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = tr("E-postprogrammet ditt åpnes med meldingen ferdig utfylt.");
    });
  }

  /* =====================================================================
     3. DET SOM SETTES OPP FOR HVER SIDE
     ===================================================================== */
  let life = null;        // AbortController: rydder bort lyttere når siden byttes
  let onScroll = [];      // funksjoner som kjøres én gang per bilde ved rulling
  let strings = [];       // levende strenger på siden
  let observers = [];
  const on = (t, ev, fn, o = {}) => t.addEventListener(ev, fn, { ...o, signal: life.signal });

  /* ---------------- Strenger ----------------
     Hver streng har fem svingemoduser med demping, som en ekte streng.
     Pekeren slår dem an når den krysser dem. Lave toner = store, langsomme utslag. */
  class Strings {
    constructor(cv) {
      this.cv = cv; this.ctx = cv.getContext("2d");
      this.n = +cv.dataset.strings || 5;
      this.top = +(cv.dataset.top || 0.2); this.bot = +(cv.dataset.bottom || 0.8);
      this.idle = +(cv.dataset.idle || 0); this.alpha = +(cv.dataset.alpha || 0.55);
      this.s = Array.from({ length: this.n }, () => ({ x: [0, 0, 0, 0, 0], v: [0, 0, 0, 0, 0] }));
      this.seen = false; this.grow = still ? 1 : 0; this.t = Math.random() * 20;
      this.size();
    }
    size() {
      const r = this.cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      this.w = r.width; this.h = r.height;
      this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d);
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
      // data-on: legg strengene rett bak en tittel, så de aldri går gjennom liten tekst
      const on = this.cv.dataset.on && $(this.cv.dataset.on, this.cv.parentElement);
      if (on && r.height) { const q = on.getBoundingClientRect(); this.top = (q.top - r.top + q.height * 0.1) / r.height; this.bot = (q.bottom - r.top - q.height * 0.06) / r.height; }
      this.col = getComputedStyle(this.cv).color;
      this.draw();
    }
    y(i) { return this.h * (this.n === 1 ? (this.top + this.bot) / 2 : this.top + ((this.bot - this.top) * i) / (this.n - 1)); }
    pluck(i, p, amp) {
      const st = this.s[i];
      for (let k = 0; k < 5; k++) st.x[k] = clamp(st.x[k] + (amp * 1.7 * Math.sin((k + 1) * Math.PI * p)) / ((k + 1) * (k + 1)), -90, 90);
    }
    step(dt) {
      this.t += dt;
      if (this.seen) this.grow = Math.min(1, this.grow + dt / 1.5);
      let e = 0;
      this.s.forEach((st, i) => {
        const base = 6.283 * (1.15 + (this.n - 1 - i) * 0.14); // nederste streng er den dypeste
        for (let k = 0; k < 5; k++) {
          const w = base * (k + 1);
          st.v[k] += (-w * w * st.x[k] - (1.1 + k * 0.9) * st.v[k]) * dt;
          st.x[k] += st.v[k] * dt;
          e += Math.abs(st.x[k]) + Math.abs(st.v[k]) * 0.05;
        }
      });
      return e > 0.4 || this.idle > 0 || this.grow < 1;
    }
    draw() {
      const c = this.ctx, w = this.w;
      if (!w) return;
      c.clearRect(0, 0, w, this.h);
      c.strokeStyle = this.col; c.globalAlpha = this.alpha;
      const g = 1 - Math.pow(1 - this.grow, 3), seg = 56;
      this.s.forEach((st, i) => {
        const y0 = this.y(i), amb = this.idle * (still ? 0 : 1);
        const a1 = amb * Math.sin(this.t * (0.7 + i * 0.11) + i), a2 = amb * 0.6 * Math.sin(this.t * (0.9 + i * 0.07) + i * 2.1);
        c.lineWidth = 0.9 + (i / Math.max(1, this.n - 1)) * 1.5;
        c.beginPath();
        for (let j = 0; j <= seg * g; j++) {
          const u = j / seg, p = Math.PI * u;
          let y = y0 + a1 * Math.sin(p) + a2 * Math.sin(2 * p);
          for (let k = 0; k < 5; k++) y += st.x[k] * Math.sin((k + 1) * p);
          j ? c.lineTo(u * w, y) : c.moveTo(0, y);
        }
        c.stroke();
      });
    }
  }
  let loopOn = false, last = 0;
  function wake() { if (!loopOn && !still) { loopOn = true; last = performance.now(); requestAnimationFrame(loop); } }
  function loop(t) {
    const dt = clamp((t - last) / 1000, 0.001, 0.032); last = t;
    let alive = false;
    for (const s of strings) if (s.seen) { const a = s.step(dt); s.draw(); alive = alive || a; }
    if (alive && !document.hidden) requestAnimationFrame(loop); else loopOn = false;
  }
  function initStrings(main) {
    strings = $$("canvas[data-strings]", main).map((c) => new Strings(c));
    if (!strings.length || still) return;
    const io = new IntersectionObserver((en) => en.forEach((x) => { const s = strings.find((q) => q.cv === x.target); if (s) { s.seen = x.isIntersecting; if (s.seen) wake(); } }));
    strings.forEach((s) => io.observe(s.cv));
    observers.push(io);
    let py = null, px = 0;
    on(window, "pointermove", (e) => {
      const y = e.clientY, y0 = py; py = y; px = e.clientX;
      if (y0 === null || y0 === y) return;
      for (const s of strings) {
        if (!s.seen) continue;
        const r = s.cv.getBoundingClientRect();
        if (y < r.top - 40 || y > r.bottom + 40) continue;
        for (let i = 0; i < s.n; i++) {
          const ly = r.top + s.y(i);
          if ((y0 - ly) * (y - ly) <= 0) { s.pluck(i, clamp((px - r.left) / r.width, 0.06, 0.94), clamp((y - y0) * 1.1, -30, 30)); wake(); }
        }
      }
    }, { passive: true });
    on(document, "visibilitychange", () => { if (!document.hidden) wake(); });
    const all = () => strings.forEach((s) => s.size());
    on(window, "resize", all);
    document.fonts && document.fonts.ready.then(() => { if (main.isConnected) all(); });
  }
  const strum = (el, amp = 16) => { // slå an alle strenger i en seksjon, én etter én
    const s = strings.find((q) => el && el.contains(q.cv));
    if (s && !still) s.s.forEach((_, i) => setTimeout(() => { s.pluck(i, 0.28 + i * 0.05, i % 2 ? -amp : amp); wake(); }, i * 85));
  };

  /* ---------------- Tekst deles i ord/bokstaver ---------------- */
  function splitWords(el, wrap) {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((w) => { if (w) frag.append(/^\s+$/.test(w) ? " " : wrap(w, i++)); });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
    });
    walk(el);
  }
  const span = (cls, html) => { const s = document.createElement("span"); s.className = cls; s.innerHTML = html; return s; };
  function initText(main) {
    $$(".split", main).forEach((el) => {
      if (el.dataset.by === "char") {
        let i = 0;
        el.style.setProperty("--step", "42ms");
        const label = el.textContent.trim().replace(/\s+/g, " ");
        splitWords(el, (w) => span("w", [...w].map((c) => `<span style="--i:${i++}">${esc(c)}</span>`).join("")));
        el.innerHTML = `<span class="visually-hidden">${esc(label)}</span><span aria-hidden="true">${el.innerHTML}</span>`;
      } else splitWords(el, (w, i) => span("w", `<span style="--i:${i}">${esc(w)}</span>`));
    });
    const lights = $$(".light", main);
    lights.forEach((el) => splitWords(el, (w) => span("lw", esc(w))));
    if (still) $$(".lw", main).forEach((w) => w.classList.add("on"));
    else if (lights.length) {
      const words = $$(".light .lw", main), box = lights[0].parentElement;
      onScroll.push(() => {
        const r = box.getBoundingClientRect(), vh = innerHeight;
        const p = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.3), 0, 1), n = Math.ceil(p * words.length);
        words.forEach((w, i) => w.classList.toggle("on", i < n));
      });
    }
  }

  /* ---------------- Avsløring når noe kommer til syne ---------------- */
  function initReveal(main) {
    $$("[data-stagger]", main).forEach((wrap) => {
      const step = parseFloat(wrap.dataset.stagger) || 0.1;
      [...wrap.children].forEach((c, i) => { if (!c.classList.contains("iris")) c.classList.add("reveal"); c.style.setProperty("--d", (i * step).toFixed(2) + "s"); });
    });
    const els = $$(".reveal, .iris, .split, .oval, .note, .stage .oe, [data-strum]", main);
    const enter = (el) => {
      el.classList.add("is-in", "is-drawn");
      if (el.classList.contains("note")) { const n = $("[data-count]", el); countUp(n, still); }
      if (el.dataset.strum !== undefined) strum(el);
    };
    if (still || !window.IntersectionObserver) { els.forEach(enter); return; }
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { io.unobserve(x.target); enter(x.target); } }), { threshold: 0.12, rootMargin: "0px 0px -7% 0px" });
    els.forEach((e) => io.observe(e));
    observers.push(io);
  }
  function countUp(el, instant) {
    const target = parseFloat(el.dataset.count), suffix = el.dataset.suffix || "";
    if (instant) { el.textContent = target + suffix; return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 1900);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------------- Rulling ---------------- */
  let lastY = 0, ticking = false;
  function scrollTick() {
    ticking = false;
    const y = window.scrollY, h = root.scrollHeight - innerHeight, p = h > 0 ? clamp(y / h, 0, 1) : 0;
    header.classList.toggle("is-scrolled", y > 40);
    // Menyen viker når man ruller ned, og kommer tilbake når man ruller opp
    if (Math.abs(y - lastY) > 6) { header.classList.toggle("is-hidden", y > lastY && y > 300 && !header.contains(document.activeElement)); lastY = y; }
    bar.style.transform = `scaleX(${p.toFixed(4)})`;
    toTop.classList.toggle("is-visible", y > 700);
    meter.style.strokeDashoffset = (1 - p).toFixed(4);
    for (const f of onScroll) f(y);
  }
  const requestTick = () => { if (!ticking) { ticking = true; requestAnimationFrame(scrollTick); } };

  function initParallax(main) {
    if (still) return;
    const els = $$("[data-parallax]", main);
    if (els.length) onScroll.push(() => els.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - innerHeight / 2) * -parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
    }));
  }

  /* Rulletekst: farten følger rullingen */
  function initMarquee(main) {
    const box = $(".marquee", main), track = box && $(".marquee__track", box);
    if (!track) return;
    [...track.children].forEach((c) => { const k = c.cloneNode(true); k.setAttribute("aria-hidden", "true"); track.append(k); });
    if (still) return;
    let x = 0, v = 0, dir = -1, sy = scrollY, seen = false, prev = 0, half = track.scrollWidth / 2, hover = false;
    on(window, "resize", () => (half = track.scrollWidth / 2));
    document.fonts && document.fonts.ready.then(() => (half = track.scrollWidth / 2));
    on(box, "pointerenter", () => (hover = true)); on(box, "pointerleave", () => (hover = false));
    const run = (t) => {
      if (!seen || !box.isConnected) { prev = 0; return; }
      const dt = prev ? Math.min(0.05, (t - prev) / 1000) : 0.016; prev = t;
      const dy = scrollY - sy; sy = scrollY;
      if (dy) dir = dy > 0 ? -1 : 1;
      v += (clamp(Math.abs(dy) * 22, 0, 900) - v) * 0.08;
      x += dir * ((hover ? 12 : 62) + v) * dt;
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      requestAnimationFrame(run);
    };
    const io = new IntersectionObserver((en) => { const was = seen; seen = en[en.length - 1].isIntersecting; if (seen && !was) { sy = scrollY; requestAnimationFrame(run); } });
    io.observe(box); observers.push(io);
  }

  /* «Fra scenen»: siden står stille mens bildene går sidelengs */
  function initHScroll(main) {
    const sec = $(".hscroll", main);
    if (!sec) return;
    const pin = $(".hscroll__pin", sec), track = $(".hscroll__track", sec);
    let dist = 0;
    const measure = () => {
      const ok = !still && finePointer && innerWidth > 960 && innerHeight > 560;
      sec.classList.toggle("is-pinned", ok);
      track.style.transform = "";
      dist = ok ? Math.max(0, track.scrollWidth - innerWidth) : 0;
      sec.style.height = ok ? innerHeight + dist + "px" : "";
      pin.scrollLeft = 0;
    };
    measure();
    on(window, "resize", measure);
    document.fonts && document.fonts.ready.then(() => { if (sec.isConnected) { measure(); requestTick(); } });
    onScroll.push(() => { if (dist) track.style.transform = `translate3d(${(-clamp(-sec.getBoundingClientRect().top, 0, dist)).toFixed(1)}px, 0, 0)`; });
    // Tastatur: rull siden slik at det som får fokus, blir synlig
    on(track, "focusin", (e) => { if (dist && e.target.matches(":focus-visible")) { const r = e.target.getBoundingClientRect(); pin.scrollLeft = 0; if (r.right > innerWidth || r.left < 0) window.scrollBy({ top: r.left - innerWidth / 3, behavior: "auto" }); } });
  }

  /* ---------------- Videoer ---------------- */
  function videoHTML(v, big) {
    const jpg = (n) => `https://i.ytimg.com/vi/${esc(v.id)}/${n}.jpg`;
    const hq = jpg(v.vertical ? "oardefault" : "hqdefault"), src = v.thumb || (big && !v.vertical ? jpg("maxresdefault") : hq);
    return `<div class="video${big ? " video--big" : ""}${v.vertical ? " video--vertical" : ""} iris" data-yt="${esc(v.id)}" role="button" tabindex="0" aria-label="${tr("Spill av")}: ${esc(L(v, "title"))}">
      <div class="video__frame iris__in"><img loading="lazy" src="${esc(src)}" data-fallback="${esc(hq)}" alt=""><span class="video__play">${I.play}</span></div>
      <div class="video__meta"><strong>${esc(L(v, "title"))}</strong><span>${esc(L(v, "work"))}</span></div></div>`;
  }
  function initVideos(main) {
    const vids = S.videos || [];
    $$("[data-videos]", main).forEach((box) => {
      const sel = box.dataset.videos, all = sel === "all";
      const except = (box.dataset.except || "").split(",").map((t) => t.trim());
      const list = all ? vids.filter((v) => !v.vertical && !except.includes(v.id)) : sel.split(",").map((t) => vids.find((v) => v.id === t.trim())).filter(Boolean);
      const yt = (S.socials || []).find((x) => x.icon === "youtube" && x.url);
      box.innerHTML = list.map((v, i) => videoHTML(v, box.dataset.big !== undefined || (all && i === 0))).join("") + (box.dataset.more !== undefined && yt
        ? `<a class="video-more reveal"${(list.length - 1) % 2 ? "" : ' style="grid-column:1/-1"'} href="${esc(yt.url)}" target="_blank" rel="noopener">${I.youtube}<strong>${tr("Flere opptak på YouTube")}</strong><span>${tr("Gå til kanalen")}</span></a>` : "");
    });
    // YouTube svarer med et bittelite bilde når stor miniatyr mangler
    $$("img[data-fallback]", main).forEach((im) => {
      const fix = () => { if (im.src !== im.dataset.fallback) im.src = im.dataset.fallback; };
      im.addEventListener("error", fix, { once: true });
      im.addEventListener("load", () => { if (im.naturalWidth <= 120) fix(); });
    });
  }

  /* ---------------- Presse ---------------- */
  function initQuotes(main) {
    const box = $("#quotes", main), list = S.press || [];
    if (box) {
      box.innerHTML = list.map((q) => `<figure class="quote${q.quote.length > 150 ? " quote--long" : ""}"><blockquote>${esc("«" + q.quote + "»").split(" ").map((w, i) => `<span class="qw" style="--i:${i}">${w}</span>`).join(" ")}</blockquote>
        <cite>${esc(q.source)}, ${esc(day(q.date))}<small>${esc(L(q, "context"))}</small></cite></figure>`).join("");
      const nav = $("#quote-nav", main);
      nav.innerHTML = `<button aria-label="${tr("Forrige sitat")}">${I.left}</button><button aria-label="${tr("Neste sitat")}">${I.right}</button><span></span>`;
      const [prev, next] = $$("button", nav), out = $("span", nav);
      let cur = 0, timer;
      const show = (n) => {
        cur = (n + list.length) % list.length;
        $$(".quote", box).forEach((q, i) => { q.classList.toggle("is-active", i === cur); q.setAttribute("aria-hidden", i !== cur); });
        out.textContent = `${cur + 1} ${tr("av")} ${list.length}`;
        strum(box.closest("section"), 9);
      };
      const auto = () => { clearInterval(timer); if (!still) timer = setInterval(() => { if (!document.hidden) show(cur + 1); }, 8000); };
      on(prev, "click", () => { show(cur - 1); auto(); }); on(next, "click", () => { show(cur + 1); auto(); });
      on(box, "pointerenter", () => clearInterval(timer)); on(box, "pointerleave", auto);
      life.signal.addEventListener("abort", () => clearInterval(timer));
      show(0); auto();
    }
    const rows = $("#press-list", main);
    if (rows) rows.innerHTML = list.map((q) => `<li class="press-row reveal"><div><cite>${esc(q.source)}</cite><small>${esc(day(q.date))}<br>${esc(L(q, "context"))}</small>
      ${q.dice ? `<span class="dice" role="img" aria-label="${tr("Terningkast")} ${q.dice}">${"<i></i>".repeat(q.dice)}</span>` : ""}</div><blockquote>«${esc(q.quote)}»</blockquote></li>`).join("");
  }

  /* ---------------- Lyd og strømming ---------------- */
  function initAudio(main) {
    const st = $("#streaming", main), links = (S.streaming || []).filter((s) => s.url);
    if (st) {
      st.closest("section").hidden = links.length < 2; // bare YouTube: kanalen er lenket under videoene
      st.innerHTML = links.map((s) => `<a class="stream" href="${esc(s.url)}" target="_blank" rel="noopener">${I[s.icon] || ""}${esc(s.name)}</a>`).join("");
    }
    const box = $("#audio", main);
    if (!box) return;
    if (!hasAudio) { box.closest("section").hidden = true; $$('a[href="#lyd"]', main).forEach((a) => { a.hidden = true; }); return; }
    box.innerHTML = (S.audio || []).map((a) => {
      if (a.type === "spotify" || a.type === "soundcloud") return `<div class="audio-card audio-card--embed reveal"><iframe src="${esc(a.src)}" height="${a.type === "spotify" ? 352 : 166}" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="${esc(a.title)}"></iframe></div>`;
      const real = a.type === "audio";
      return `<div class="audio-card reveal ${real ? "" : "is-placeholder"}"><div class="audio-card__cover">${a.cover ? `<img src="${esc(a.cover)}" alt="">` : I.note}</div>
        <div style="flex:1;min-width:0"><h4>${esc(a.title)}</h4><p>${esc(a.subtitle || "")}</p>
        <div class="player"><button class="player__btn" aria-label="${tr("Spill av")}"${real ? "" : " disabled"}>${I.play}</button><div class="player__bar"><i></i></div><span class="player__time">0:00</span></div>
        ${real ? `<audio preload="none" src="${esc(a.src)}"></audio>` : ""}</div></div>`;
    }).join("");
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    $$(".audio-card", box).forEach((card) => {
      const au = $("audio", card), btn = $(".player__btn", card), line = $(".player__bar", card), time = $(".player__time", card);
      if (!au) return;
      btn.addEventListener("click", () => { $$("audio", box).forEach((o) => o !== au && o.pause()); au.paused ? au.play() : au.pause(); });
      au.addEventListener("play", () => { btn.innerHTML = I.pause; btn.setAttribute("aria-label", "Pause"); });
      au.addEventListener("pause", () => { btn.innerHTML = I.play; btn.setAttribute("aria-label", tr("Spill av")); });
      au.addEventListener("timeupdate", () => { $("i", line).style.width = (au.currentTime / au.duration) * 100 + "%"; time.textContent = fmt(au.currentTime); });
      line.addEventListener("click", (e) => { const r = line.getBoundingClientRect(); if (au.duration) au.currentTime = ((e.clientX - r.left) / r.width) * au.duration; });
    });
  }

  /* ---------------- Galleri ---------------- */
  function initGallery(main) {
    $$("[data-lightbox]", main).forEach((el) => { el.tabIndex = 0; el.setAttribute("role", "button"); el.setAttribute("aria-label", tr("Vis stort") + ": " + (el.dataset.caption || tr("bilde"))); });
    $$("[data-filter-bar]", main).forEach((fb) => {
      const items = $$("[data-tags]", $(fb.dataset.filterBar, main));
      const chips = $$("[data-filter]", fb);
      chips.forEach((c) => c.setAttribute("aria-pressed", c.classList.contains("is-active")));
      on(fb, "click", (e) => {
        const b = e.target.closest("[data-filter]");
        if (!b) return;
        chips.forEach((x) => { x.classList.toggle("is-active", x === b); x.setAttribute("aria-pressed", x === b); });
        // FLIP: bildene glir fra gammel til ny plass
        const old = new Map(items.map((it) => [it, it.getBoundingClientRect()]));
        const f = b.dataset.filter;
        items.forEach((it) => it.classList.toggle("is-hidden", !(f === "alle" || it.dataset.tags.split(" ").includes(f))));
        if (still) return;
        items.forEach((it) => {
          const a = old.get(it), n = it.getBoundingClientRect();
          if (!n.width) return;
          it.classList.add("is-in");
          it.animate(a.width ? [{ transform: `translate(${a.left - n.left}px, ${a.top - n.top}px)` }, { transform: "none" }] : [{ opacity: 0, transform: "scale(.85)" }, { opacity: 1, transform: "none" }], { duration: 800, easing: "cubic-bezier(.2,.8,.2,1)" });
        });
      });
    });
  }

  /* ---------------- Rollene på bio-siden ---------------- */
  function initStage(main) {
    const list = $(".roles", main), stage = $(".stage", main);
    if (!list) return;
    const photo = $(".oe__photo", stage), cap = $(".stage__cap", stage), oe = $(".oe", stage);
    let now = null;
    const set = (btn) => {
      if (btn === now) return;
      const first = !now;
      now = btn;
      $$("button", list).forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", b === btn); });
      const name = $("b", btn).textContent, work = $("span", btn).textContent, img = btn.dataset.img;
      const pic = document.createElement("div");
      pic.className = "stage__pic" + (first ? " is-first" : "") + (img ? "" : " stage__pic--letter");
      if (img) pic.innerHTML = `<img src="${esc(img)}" alt="Øystein Skre ${tr("som")} ${esc(name)}" style="--pos:${esc(btn.dataset.pos || "50% 50%")}">`;
      else pic.textContent = name[0];
      photo.append(pic);
      void pic.offsetWidth;
      pic.classList.add("is-on");
      const old = $$(".stage__pic", photo).slice(0, -1);
      setTimeout(() => old.forEach((o) => o.remove()), still ? 0 : 950);
      cap.innerHTML = `<b>${esc(name)}</b><span>${esc(work)}</span>`;
      if (!first) pluckPath($(".slash", oe), (a) => `M40 572Q${(200 + a).toFixed(1)} ${(260 + a * 0.5).toFixed(1)} 360 -52`, 34, 5, 2.8);
      if (img) { oe.dataset.lightbox = "rolle"; oe.dataset.src = img; oe.dataset.caption = `${name} – ${work}`; oe.dataset.credit = btn.dataset.credit || ""; oe.tabIndex = 0; }
      else { delete oe.dataset.lightbox; oe.removeAttribute("tabindex"); }
    };
    on(list, "click", (e) => { const b = e.target.closest("button"); if (b) set(b); });
    on(list, "focusin", (e) => { if (e.target.matches("button:focus-visible")) set(e.target); });
    if (finePointer) { let t; on(list, "pointerover", (e) => { const b = e.target.closest("button"); clearTimeout(t); if (b) t = setTimeout(() => set(b), 90); }); }
    set($("button", list));
  }

  /* ---------------- CV-data (js/cv.js) ---------------- */
  function initCV(main) {
    const C = window.CV;
    if (!C || !$("#cv-edu", main)) return;
    const tl = (rows) => rows.map((r) => `<li><div class="year">${esc(r.year || r.years)}</div>${(r.items || [r.text]).map((t) => `<div class="item">${t}</div>`).join("")}</li>`).join("");
    const tags = (a) => a.map((t) => `<span>${esc(t)}</span>`).join("");
    const set = (id, html) => { const el = $("#" + id, main); if (el) el.innerHTML = html; };
    set("cv-edu", tl(C.education)); set("cv-opera", tl(C.opera)); set("cv-oratorio", tl(C.oratorio)); set("cv-earlier", tl(C.earlier || []));
    set("cv-conductors", tags(C.conductors)); set("cv-ensembles", tags(C.ensembles));
    set("cv-orarep", tags(C.oratorioRepertoire)); set("cv-songrep", tags(C.songRepertoire));
  }

  function fillContent(main) {
    $$("[data-email]", main).forEach((el) => { el.href = "mailto:" + S.email; if (!el.textContent.trim()) el.textContent = S.email; });
    $$("[data-phone]", main).forEach((el) => { el.href = "tel:" + S.phoneRaw; if (!el.textContent.trim()) el.textContent = S.phone; });
    $$("[data-socials]", main).forEach((el) => (el.outerHTML = socialsHTML()));
    $$(".oe", main).forEach((el) => el.insertAdjacentHTML("afterbegin", ringSVG()));
    $$(".tlink", main).forEach((el) => el.insertAdjacentHTML("beforeend", underline));
    let i = 0;
    $$(".hero__name .line", main).forEach((l) => {
      const cap = $(".initial", l), text = l.lastChild.textContent;
      l.innerHTML = (cap ? `<span class="initial ch" style="--i:0">${esc(cap.textContent)}</span>` : "") + [...text].map((c) => `<span class="ch" style="--i:${++i}">${esc(c)}</span>`).join("");
    });
  }

  /* Alt som må gjøres før siden vises */
  function mount(main) {
    life = new AbortController(); onScroll = []; observers = [];
    fillContent(main); initCV(main); initVideos(main); initQuotes(main); initAudio(main);
    initGallery(main); initText(main); initStrings(main); initStage(main);
    initParallax(main); initMarquee(main); initHScroll(main);
    markCurrent(document.body.dataset.page); updateLang();
    lastY = scrollY; header.classList.remove("is-hidden");
    scrollTick();
  }
  /* Animasjonene som starter når teppet åpner seg */
  function start(main) {
    $$(".hero, .page-hero, .contact", main).forEach((h) => { h.classList.add("is-in", "is-drawn"); if (h.matches(".hero")) setTimeout(() => strum(h, 22), 500); });
    initReveal(main);
  }
  function unmount() {
    life && life.abort();
    observers.forEach((o) => o.disconnect());
    strings = []; onScroll = [];
    peek.classList.remove("is-on");
  }

  /* =====================================================================
     4. NAVIGASJON
     Sidene hentes på forhånd og byttes ut mens teppet dekker skjermen.
     Nettleseren laster aldri hele siden på nytt, så ingenting hakker.
     ===================================================================== */
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch { /* privat modus */ } } };
  const canSwap = location.protocol !== "file:" && !!window.fetch;
  const pages = new Map();
  const norm = (p) => p.replace(/index(\.html)?$/, "").replace(/\.html$/, "") || "/";
  function getPage(url) {
    const key = norm(url.pathname);
    if (!pages.has(key)) {
      const job = fetch(url.pathname + url.search).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        if (!$("main", doc) || !doc.body.dataset.page) throw new Error("ukjent side");
        return doc;
      });
      job.catch(() => pages.delete(key));
      pages.set(key, job);
    }
    return pages.get(key);
  }
  function internal(a) {
    const href = a && a.getAttribute("href");
    if (!href || a.target === "_blank" || a.hasAttribute("download") || /^(mailto|tel|javascript):/i.test(href)) return null;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin && location.protocol !== "file:") return null;
    if (/^https?:/i.test(href) && url.host !== location.host) return null;
    return /\/[^/.]*$|\.html$/.test(url.pathname) ? url : null; // also "/media": Netlify drops ".html" from links
  }
  function toHash(hash, smooth) {
    const el = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) el.scrollIntoView({ behavior: smooth && !still ? "smooth" : "instant" });
    return !!el;
  }

  const panel = () => $(".curtain__panel", curtain);
  const IN = "cubic-bezier(.65, 0, .2, 1)", OUT = "cubic-bezier(.75, 0, .2, 1)";
  let covering = null;
  async function cover(label) {
    $("b", curtain).textContent = label;
    curtain.classList.add("is-on");
    if (still) { panel().style.transform = "none"; return; }
    const m = $("main");
    m.animate([{ transform: "none" }, { transform: "translateY(-9vh)" }], { duration: 560, easing: IN });
    $(".curtain__in", curtain).animate([{ transform: "translateY(26vh)" }, { transform: "none" }], { duration: 760, easing: "cubic-bezier(.2,.8,.2,1)" });
    pluckPath($(".slash", curtain), makeSlash, 95, 3.4, 2.3);
    covering = panel().animate([{ transform: "translateY(calc(100% + 15vh))" }, { transform: "none" }], { duration: 560, easing: IN, fill: "forwards" });
    await covering.finished;
  }
  async function uncover() {
    if (still) { curtain.classList.remove("is-on"); panel().style.transform = ""; return; }
    const m = $("main");
    m.animate([{ transform: "translateY(14vh)" }, { transform: "none" }], { duration: 820, easing: "cubic-bezier(.2,.75,.2,1)" });
    $(".curtain__in", curtain).animate([{ transform: "none" }, { transform: "translateY(16vh)" }], { duration: 640, easing: OUT });
    const a = panel().animate([{ transform: "none" }, { transform: "translateY(calc(-100% - 15vh))" }], { duration: 680, easing: OUT, fill: "forwards" });
    covering && covering.cancel(); covering = null;
    await a.finished;
    curtain.classList.remove("is-on");
    a.cancel();
  }
  // Vent til det som vises først, er klart – men aldri lenge
  const ready = (main) => Promise.race([wait(700), Promise.all([document.fonts ? document.fonts.ready : 0, ...$$("img:not([loading=lazy])", main).slice(0, 1).map((i) => i.decode().catch(() => 0))])]);

  function loadCV() {
    return window.CV ? 0 : new Promise((r) => { const s = document.createElement("script"); s.src = BASE + (EN ? "js/cv.en.js" : "js/cv.js"); s.onload = s.onerror = r; document.body.append(s); });
  }

  let busy = false, queued = null, here = norm(location.pathname);
  async function go(url, opt = {}) {
    if (busy) { queued = [url, opt]; return; }
    busy = true;
    const item = NAV.find((n) => norm(new URL(n.href, location.href).pathname) === norm(url.pathname));
    if (root.classList.contains("menu-open")) closeMenu();
    document.activeElement && document.activeElement.blur(); // lukker nedtrekksmenyen
    root.classList.add("nav-quiet");
    const swapLang = isEn(url) !== EN; // meny, bunn og tekster er på det andre språket: last siden på nytt under teppet
    const label = swapLang ? (EN ? "Norsk" : "English") : item ? item.label : S.name;
    const job = canSwap && !swapLang ? getPage(url) : Promise.reject();
    job.catch(() => 0);
    await cover(label);
    let doc;
    try { doc = await job; } catch { // reserve: vanlig sidelasting
      store.set("os-curtain", label);
      location.href = url.href;
      return;
    }
    if (doc.body.dataset.page === "bio") await loadCV();
    unmount();
    if (!opt.pop) history.pushState({ y: 0 }, "", url.href);
    here = norm(url.pathname);
    document.title = doc.title;
    const d = $('meta[name="description"]'), nd = $('meta[name="description"]', doc);
    if (d && nd) d.content = nd.content;
    document.body.dataset.page = doc.body.dataset.page;
    document.body.classList.toggle("has-hero", doc.body.classList.contains("has-hero"));
    const main = document.importNode($("main", doc), true);
    $("main").replaceWith(main);
    window.scrollTo({ top: 0, behavior: "instant" });
    mount(main);
    if (opt.y) window.scrollTo({ top: opt.y, behavior: "instant" });
    else if (url.hash) toHash(url.hash);
    lastY = scrollY; scrollTick();
    await ready(main);
    await frames(2); // la nettleseren tegne ferdig mens skjermen fortsatt er dekket
    const done = uncover();
    setTimeout(() => start(main), still ? 0 : 260);
    main.tabIndex = -1; main.focus({ preventScroll: true });
    await done;
    busy = false;
    if (queued) { const q = queued; queued = null; if (norm(q[0].pathname) !== here) go(...q); }
  }

  function initRouter() {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const url = internal(a);
      if (!url) return;
      e.preventDefault();
      if (norm(url.pathname) === norm(location.pathname) && !busy) {
        if (root.classList.contains("menu-open")) closeMenu();
        if (e.detail) a.blur();
        if (url.hash) { if (toHash(url.hash, true)) history.replaceState(history.state, "", url.hash); }
        else window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
        return;
      }
      go(url);
    });
    // Tilbake-knappen kan hente fram siden slik den var: dekket av teppet
    addEventListener("pageshow", (e) => { if (e.persisted && (!canSwap || busy)) location.reload(); });
    if (!canSwap) return;
    // Hent siden allerede når pekeren nærmer seg, og resten når nettleseren har ledig tid
    const pre = (e) => { const a = e.target.closest && e.target.closest("a"), u = a && internal(a); if (u && norm(u.pathname) !== here) getPage(u).catch(() => 0); };
    ["pointerover", "touchstart", "focusin"].forEach((ev) => document.addEventListener(ev, pre, { passive: true }));
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
    const all = () => idle(() => NAV.forEach((n) => { const u = new URL(n.href, location.href); if (norm(u.pathname) !== here) getPage(u).catch(() => 0); }));
    document.readyState === "complete" ? all() : addEventListener("load", all, { once: true });

    history.scrollRestoration = "manual";
    let t;
    addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(() => { if (!busy) history.replaceState({ ...history.state, y: Math.round(scrollY) }, ""); }, 160); }, { passive: true });
    addEventListener("popstate", (e) => {
      clearTimeout(t);
      const url = new URL(location.href);
      if (norm(url.pathname) === here && !busy) { if (url.hash) toHash(url.hash); return; }
      go(url, { pop: true, y: e.state && e.state.y });
    });
  }

  /* ---------------- Første besøk: Ø-en tegnes midt på skjermen,
     glir på plass, og portrettet åpner seg inni den ---------------- */
  async function firstVisit(main) {
    const hero = $(".hero", main);
    if (!hero || scrollY > 10) {
      $("b", curtain).textContent = S.name;
      curtain.classList.add("is-on");
      panel().style.transform = "none";
      root.classList.remove("is-arriving");
      pluckPath($(".slash", curtain), makeSlash, 95, 3.4, 2);
      await Promise.all([wait(900), ready(main)]);
      panel().style.transform = "";
      const u = uncover();
      setTimeout(() => start(main), 260);
      return u;
    }
    const oe = $(".oe", hero), r = oe.getBoundingClientRect();
    const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
    document.body.classList.add("is-locked");
    header.style.opacity = 0;
    const from = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(.62)`;
    oe.style.transform = from;
    await frames(2);
    hero.classList.add("is-drawn");
    await Promise.all([wait(1350), ready(main)]);
    oe.style.transform = "";
    const glide = oe.animate([{ transform: from }, { transform: "none" }], { duration: 1150, easing: "cubic-bezier(.76, 0, .2, 1)" });
    await wait(520);
    header.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900 }); header.style.opacity = "";
    start(main);
    await glide.finished;
    document.body.classList.remove("is-locked");
  }

  /* ---------------- Oppstart ---------------- */
  if (noAnim) root.classList.add("noanim");
  renderFrame(); initLightbox(); initPeek(); initDelegates();
  addEventListener("scroll", requestTick, { passive: true });
  addEventListener("resize", requestTick);
  (async () => {
    const main = $("main"), first = !store.get("os-visited"), arrived = store.get("os-curtain"), y = history.state && history.state.y;
    store.set("os-visited", "1"); store.set("os-curtain", null);
    mount(main);
    initRouter();
    if (y) window.scrollTo({ top: y, behavior: "instant" }); else if (location.hash) toHash(location.hash);
    if (still) { root.classList.remove("is-arriving"); start(main); return; }
    if (first) { busy = true; await firstVisit(main); busy = false; if (queued) { const q = queued; queued = null; go(...q); } return; }
    if (arrived) {
      $("b", curtain).textContent = arrived;
      curtain.classList.add("is-on"); panel().style.transform = "none"; root.classList.remove("is-arriving");
      await ready(main); await frames(2);
      panel().style.transform = "";
      uncover();
      setTimeout(() => start(main), 260);
      return;
    }
    start(main);
  })();
})();
