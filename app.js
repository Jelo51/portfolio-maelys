/* =====================================================================
   PORTFOLIO — page publique + édition directe sur la page
   ---------------------------------------------------------------------
   - Les visiteurs voient le portfolio.
   - Miyu clique « Modifier » (bas de page), entre le mot de passe du
     calendrier, et tout devient modifiable : textes, photos, listes,
     couleurs, coordonnées, CV. Enregistrement automatique en ligne.
   - Les textes d'exemple sont surlignés en mode édition tant qu'elle
     ne les a pas remplacés.
   ===================================================================== */
(() => {
  "use strict";
  const root = document.getElementById("pf");

  /* ---------- petits outils ---------- */
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
    return el;
  }
  const P = {
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><path d="M2 2l20 20"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    arrow: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    sliders: '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
  };
  const ico = (n, cls) => { const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("class", "i" + (cls ? " " + cls : "")); s.setAttribute("aria-hidden", "true"); s.innerHTML = P[n] || ""; return s; };
  const uid = () => Math.random().toString(36).slice(2, 9);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const lsGet = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  /* ---------- contenu de départ (maquette) ---------- */
  const E = (id, ...keys) => keys.map((k) => id + "." + k);
  function defaults() {
    const ids = { dp: uid(), by: uid(), or: uid(), p1: uid(), p2: uid(), p3: uid(), s1: uid(), s2: uid(), s3: uid(), ed: uid(), l1: uid(), l2: uid() };
    return {
      v: 1,
      theme: "champagne",
      published: false,
      firstName: "Miyu",
      lastName: "",
      role: "Marketing & communication",
      tagline: "Je raconte des marques, de l'idée à la campagne.",
      location: "Paris",
      availability: "Disponible pour un CDI · début 2027",
      photo: "",
      contact: { email: "", linkedin: "", phone: "", cv: "", cvName: "" },
      hidden: {},
      titles: { about: "À propos", exp: "Parcours", projects: "Réalisations", skills: "Compétences", edu: "Formation & langues", contact: "Travaillons ensemble" },
      about: "Mon parcours s'est construit entre Abidjan et Paris, au fil de trois univers très différents : les télécoms chez Orange Côte d'Ivoire, la presse et l'édition chez Bayard, et le luxe chez Dom Pérignon.\n\nCe qui les relie ? L'envie de comprendre un public, de trouver le ton juste pour une marque, et de transformer une idée en actions concrètes. Je cherche aujourd'hui un CDI où mettre cette polyvalence au service d'une équipe marketing.",
      stats: [
        { id: uid(), value: "3", label: "stages en marketing" },
        { id: uid(), value: "2", label: "pays : Côte d'Ivoire et France" },
        { id: uid(), value: "3", label: "secteurs : télécoms, presse, luxe" },
      ],
      experiences: [
        { id: ids.dp, company: "Dom Pérignon", role: "Stagiaire marketing", dates: "2026", place: "Paris", sector: "Luxe · Champagne",
          text: "Une ou deux phrases sur ta mission principale et l'équipe que tu as rejointe.",
          bullets: ["Une réalisation concrète dont tu es fière", "Une deuxième mission marquante", "Un résultat, un chiffre ou un apprentissage clé"] },
        { id: ids.by, company: "Bayard", role: "Stagiaire marketing", dates: "Année", place: "Paris", sector: "Presse & édition",
          text: "Une ou deux phrases sur ta mission principale et l'équipe que tu as rejointe.",
          bullets: ["Une réalisation concrète", "Une deuxième mission marquante"] },
        { id: ids.or, company: "Orange Côte d'Ivoire", role: "Stagiaire marketing", dates: "Année", place: "Abidjan", sector: "Télécoms",
          text: "Une ou deux phrases sur ta mission principale et l'équipe que tu as rejointe.",
          bullets: ["Une réalisation concrète", "Une deuxième mission marquante"] },
      ],
      projects: [
        { id: ids.p1, title: "Nom du projet", context: "Dom Pérignon", image: "", text: "Le contexte, ce que tu as fait, et le résultat. Trois phrases suffisent.", tags: ["Événementiel", "Luxe"] },
        { id: ids.p2, title: "Nom du projet", context: "Bayard", image: "", text: "Le contexte, ce que tu as fait, et le résultat. Trois phrases suffisent.", tags: ["Contenu", "Social media"] },
        { id: ids.p3, title: "Nom du projet", context: "Orange Côte d'Ivoire", image: "", text: "Le contexte, ce que tu as fait, et le résultat. Trois phrases suffisent.", tags: ["Campagne", "Digital"] },
      ],
      skills: [
        { id: ids.s1, group: "Marketing", items: ["Stratégie de marque", "Marketing digital", "Social media", "Brand content", "Études de marché", "Événementiel"] },
        { id: ids.s2, group: "Outils", items: ["Canva", "Suite Adobe", "Meta Business Suite", "Google Analytics", "Excel", "PowerPoint"] },
        { id: ids.s3, group: "Atouts", items: ["Créativité", "Sens du détail", "Adaptabilité", "Aisance relationnelle"] },
      ],
      education: [{ id: ids.ed, degree: "Ton diplôme", school: "Ton école", dates: "Années" }],
      languages: [{ id: ids.l1, name: "Français", level: "Langue maternelle" }, { id: ids.l2, name: "Anglais", level: "Niveau" }],
      contactText: "Une opportunité, une question, un café ? Je serai ravie d'échanger.",
      _ex: [
        "tagline", "about", "availability",
        ...E(ids.dp, "text", "bullets", "role"), ...E(ids.by, "text", "bullets", "role", "dates"), ...E(ids.or, "text", "bullets", "role", "dates", "place"),
        ...[ids.p1, ids.p2, ids.p3].flatMap((i) => E(i, "title", "text", "tags")),
        ...E(ids.s1, "items"), ...E(ids.s2, "items"), ...E(ids.s3, "items"),
        ...E(ids.ed, "degree", "school", "dates"), ...E(ids.l2, "level"),
      ],
    };
  }

  /* ---------- état ---------- */
  let data = null, canEdit = false, editing = false, preview = false, apiOK = false;
  let saveTimer = null, saveState = "idle", lastSaved = null, focusAfter = null, settingsOpen = false;
  const token = () => lsGet("pf_token", null);

  async function api(method, body, tok) {
    const r = await fetch("/api/portfolio", {
      method, cache: "no-store",
      headers: { "Content-Type": "application/json", ...(tok || token() ? { "x-cal-token": tok || token() } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) { const e = new Error("http-" + r.status); e.status = r.status; throw e; }
    return r.json();
  }

  async function load() {
    try {
      const r = await api("GET");
      apiOK = true; canEdit = !!r.canEdit;
      data = r.data || defaults();
    } catch {
      data = lsGet("pf_draft", null) || defaults();
    }
    lastSaved = JSON.stringify(data);
    if (canEdit && lsGet("pf_editing", false)) editing = true;
    render();
  }

  /* ---------- enregistrement ---------- */
  function changed(rerender) {
    lsSet("pf_draft", data);
    if (rerender) render();
    clearTimeout(saveTimer);
    setSave("pending");
    saveTimer = setTimeout(save, 1200);
  }
  async function save() {
    clearTimeout(saveTimer);
    const snap = JSON.stringify(data);
    if (snap === lastSaved) { setSave("saved"); return; }
    setSave("saving");
    try { await api("POST", { data }); lastSaved = snap; setSave("saved"); }
    catch (e) { setSave(e.status === 413 ? "big" : e.status === 401 ? "auth" : "error"); }
  }
  function setSave(s) {
    saveState = s;
    const el = document.querySelector(".pf-save");
    if (!el) return;
    const map = { idle: ["", ""], pending: ["Modifications…", ""], saving: ["Enregistrement…", ""], saved: ["Enregistré", "ok"], error: ["Pas de connexion. Réessai…", "err"], big: ["Trop lourd : retire une photo", "err"], auth: ["Session expirée", "err"] };
    const [txt, cls] = map[s] || map.idle;
    el.className = "pf-save " + cls;
    el.replaceChildren(cls === "ok" ? ico("check") : "", txt);
    if (s === "error") { clearTimeout(saveTimer); saveTimer = setTimeout(save, 5000); }
  }
  window.addEventListener("beforeunload", (e) => { if (editing && JSON.stringify(data) !== lastSaved) { save(); e.preventDefault(); e.returnValue = ""; } });

  /* ---------- exemples (surlignés tant qu'ils ne sont pas remplacés) ---------- */
  const isEx = (path) => (data._ex || []).includes(path);
  const unEx = (path) => { if (isEx(path)) data._ex = data._ex.filter((p) => p !== path); };

  /* ---------- champs modifiables ---------- */
  const PT = (() => { const d = document.createElement("div"); d.contentEditable = "plaintext-only"; return d.contentEditable === "plaintext-only"; })();
  const E_ON = () => editing && !preview;

  /** Texte modifiable. obj[key] ; path = identifiant pour les exemples */
  function T(tag, obj, key, opts = {}) {
    const val = obj[key] || "";
    if (!E_ON()) {
      if (!val && !opts.keep) return null;
      return opts.render ? opts.render(val) : h(tag, { class: opts.cls }, val);
    }
    const path = opts.path || key;
    const el = h(tag, {
      class: ["ed", opts.cls, isEx(path) ? "is-ex" : "", opts.multi ? "multi" : ""].filter(Boolean).join(" "),
      "data-ph": opts.ph || "Écris ici…", "data-fid": opts.fid || path, spellcheck: "true",
    });
    el.textContent = val;
    el.contentEditable = PT ? "plaintext-only" : "true";
    el.addEventListener("input", () => {
      obj[key] = el.innerText.replace(/ /g, " ").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\n+$/g, "");
      if (isEx(path)) { unEx(path); el.classList.remove("is-ex"); }
      if (!el.innerText.trim()) el.textContent = "";
      changed(false);
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !opts.multi) { e.preventDefault(); if (opts.onEnter) opts.onEnter(el); else el.blur(); }
      if (e.key === "Backspace" && opts.onEmptyBack && !el.innerText.trim()) { e.preventDefault(); opts.onEmptyBack(el); }
    });
    if (!PT) el.addEventListener("paste", (e) => { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || window.clipboardData).getData("text")); });
    return el;
  }

  /** Liste de textes (puces, compétences…) */
  function strList(item, key, path, opts) {
    const arr = item[key] || (item[key] = []);
    const wrap = h(opts.tag || "ul", { class: opts.cls });
    if (!E_ON()) {
      arr.filter(Boolean).forEach((s) => wrap.append(h(opts.itemTag || "li", { class: opts.itemCls }, s)));
      return arr.some(Boolean) ? wrap : null;
    }
    arr.forEach((s, i) => {
      const holder = { v: s };
      const el = T(opts.editTag || "span", holder, "v", {
        cls: opts.itemCls, path, fid: path + "#" + i, ph: opts.ph,
        onEnter: () => { arr.splice(i + 1, 0, ""); unEx(path); focusAfter = path + "#" + (i + 1); changed(true); },
        onEmptyBack: () => { arr.splice(i, 1); focusAfter = path + "#" + Math.max(0, i - 1); changed(true); },
      });
      el.addEventListener("input", () => { arr[i] = holder.v; if (isEx(path)) { unEx(path); wrap.querySelectorAll(".is-ex").forEach((x) => x.classList.remove("is-ex")); } });
      const del = h("button", { class: "mini-x", type: "button", title: "Supprimer", onclick: () => { arr.splice(i, 1); changed(true); } }, ico("x"));
      wrap.append(h(opts.itemTag || "li", { class: "ed-item " + (opts.wrapCls || "") }, el, del));
    });
    wrap.append(h(opts.itemTag || "li", { class: "ed-add-inline" }, h("button", { type: "button", class: "add-inline", onclick: () => { arr.push(""); focusAfter = path + "#" + (arr.length - 1); changed(true); } }, ico("plus"), opts.addLabel || "Ajouter")));
    return wrap;
  }

  /** Outils d'un élément de liste (monter, descendre, supprimer) */
  function tools(arr, i, label) {
    if (!E_ON()) return null;
    const mv = (d) => { const j = i + d; if (j < 0 || j >= arr.length) return; [arr[i], arr[j]] = [arr[j], arr[i]]; changed(true); };
    return h("div", { class: "tools" },
      h("button", { type: "button", title: "Monter", disabled: i === 0, onclick: () => mv(-1) }, ico("up")),
      h("button", { type: "button", title: "Descendre", disabled: i === arr.length - 1, onclick: () => mv(1) }, ico("down")),
      h("button", { type: "button", title: "Supprimer " + label, class: "danger", onclick: () => { if (confirmDel(label)) { arr.splice(i, 1); changed(true); } } }, ico("trash")));
  }
  const confirmDel = (label) => window.confirm(`Supprimer ${label} ?`);
  const addBtn = (label, fn) => (E_ON() ? h("button", { type: "button", class: "add-block", onclick: fn }, ico("plus"), label) : null);

  /** Image modifiable (photo, visuel de projet) */
  function imgSlot(obj, key, opts) {
    const src = obj[key];
    const inner = src ? h("img", { src, alt: opts.alt || "" }) : opts.empty();
    const box = h("div", { class: opts.cls + (src ? " has-img" : "") }, inner);
    if (!E_ON()) return src || opts.keep ? box : null;
    const input = h("input", { type: "file", accept: "image/*", hidden: true, onchange: async () => {
      const f = input.files[0]; if (!f) return;
      try { obj[key] = await compress(f, opts.max || 1400); changed(true); } catch { alert("Impossible de lire cette image."); }
    } });
    box.append(input, h("div", { class: "img-tools" },
      h("button", { type: "button", onclick: () => input.click() }, ico("image"), src ? "Changer" : "Ajouter une image"),
      src ? h("button", { type: "button", class: "danger", title: "Retirer l'image", onclick: () => { obj[key] = ""; changed(true); } }, ico("trash")) : null));
    box.classList.add("ed-img");
    return box;
  }
  function compress(file, max) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file); const im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
      };
      im.onerror = rej; im.src = url;
    });
  }

  /** En-tête de section, avec bouton masquer en édition */
  function section(id, num, content, extraCls) {
    const hidden = !!data.hidden[id];
    if (hidden && !E_ON()) return null;
    const title = T("h2", data.titles, id, { cls: "sec-title", path: "titles." + id, ph: "Titre de la section" });
    const head = h("div", { class: "sec-head" }, h("span", { class: "sec-num" }, num), title,
      E_ON() ? h("button", { type: "button", class: "hide-btn", title: hidden ? "Afficher cette section" : "Masquer cette section", onclick: () => { data.hidden[id] = !hidden; changed(true); } }, ico(hidden ? "eyeoff" : "eye"), hidden ? "Masquée" : "Visible") : null);
    return h("section", { id, class: "sec " + (extraCls || "") + (hidden ? " is-hidden" : "") }, head, content);
  }

  /* ---------- rendu ---------- */
  function render() {
    const scroll = window.scrollY;
    document.documentElement.dataset.theme = data.theme || "champagne";
    document.body.classList.toggle("is-editing", E_ON());
    document.body.classList.toggle("is-preview", editing && preview);
    const full = [data.firstName, data.lastName].filter(Boolean).join(" ");
    document.title = (full || "Portfolio") + " · " + (data.role || "Portfolio");
    let rb = document.querySelector('meta[name="robots"]');
    if (!rb) { rb = h("meta", { name: "robots" }); document.head.append(rb); }
    rb.content = data.published ? "index, follow" : "noindex";
    const c = data.contact || (data.contact = {});

    /* barre de navigation */
    const nav = h("header", { class: "nav" },
      h("a", { class: "brand", href: "#top" }, h("span", { class: "mono" }, (data.firstName || "M")[0]), full || "Portfolio"),
      h("nav", { class: "links" },
        !data.hidden.exp ? h("a", { href: "#exp" }, data.titles.exp) : null,
        !data.hidden.projects ? h("a", { href: "#projects" }, data.titles.projects) : null,
        !data.hidden.skills ? h("a", { href: "#skills" }, data.titles.skills) : null),
      h("a", { class: "btn btn-dark btn-sm", href: "#contact" }, "Me contacter"));

    /* héros */
    const hero = h("section", { class: "hero", id: "top" },
      h("div", { class: "hero-text" },
        T("p", data, "availability", { cls: "pill", ph: "Disponibilité (ex. : Disponible pour un CDI)" }) ,
        h("h1", { class: "name" }, T("span", data, "firstName", { cls: "first", ph: "Prénom", keep: true }), " ", T("span", data, "lastName", { cls: "last", ph: "Nom" })),
        T("p", data, "role", { cls: "role", ph: "Ton métier" }),
        T("p", data, "tagline", { cls: "tagline", ph: "Une phrase qui te résume", multi: true }),
        h("div", { class: "hero-meta" },
          data.location || E_ON() ? h("span", { class: "meta" }, ico("pin"), T("span", data, "location", { ph: "Ville", keep: true })) : null),
        h("div", { class: "hero-cta" },
          h("a", { class: "btn btn-accent", href: "#contact" }, "Me contacter", ico("arrow")),
          c.cv ? h("a", { class: "btn btn-line", href: c.cv, download: c.cvName || "CV.pdf", target: "_blank", rel: "noopener" }, ico("download"), "Mon CV") : null)),
      imgSlot(data, "photo", { cls: "arch", alt: full, max: 900, keep: true, empty: () => h("div", { class: "arch-empty" }, h("span", null, (data.firstName || "M")[0])) }));

    /* chiffres */
    const stats = h("div", { class: "stats" }, data.stats.map((s, i) => h("div", { class: "stat" },
      T("strong", s, "value", { ph: "3", path: s.id + ".value" }), T("span", s, "label", { ph: "description", path: s.id + ".label", multi: false }), tools(data.stats, i, "ce chiffre"))),
      E_ON() && data.stats.length < 4 ? h("button", { type: "button", class: "add-stat", onclick: () => { data.stats.push({ id: uid(), value: "", label: "" }); changed(true); } }, ico("plus"), "Chiffre") : null);

    /* à propos */
    const about = section("about", "01", h("div", { class: "about" },
      T("div", data, "about", { cls: "about-text", multi: true, ph: "Présente-toi en quelques phrases…", render: (v) => h("div", { class: "about-text" }, v.split(/\n{2,}/).map((p) => h("p", null, p))) })));

    /* expériences */
    const exp = section("exp", "02", h("div", { class: "timeline" },
      data.experiences.map((x, i) => h("article", { class: "job" },
        h("div", { class: "job-side" },
          T("p", x, "dates", { cls: "job-dates", ph: "Dates", path: x.id + ".dates" }),
          T("p", x, "place", { cls: "job-place", ph: "Ville", path: x.id + ".place" })),
        h("div", { class: "job-main" },
          T("p", x, "sector", { cls: "job-sector", ph: "Secteur", path: x.id + ".sector" }),
          T("h3", x, "company", { cls: "job-company", ph: "Entreprise", path: x.id + ".company" }),
          T("p", x, "role", { cls: "job-role", ph: "Poste", path: x.id + ".role" }),
          T("p", x, "text", { cls: "job-text", ph: "Ta mission en une ou deux phrases", path: x.id + ".text", multi: true }),
          strList(x, "bullets", x.id + ".bullets", { cls: "job-bullets", ph: "Une réalisation", addLabel: "Ajouter une ligne" })),
        tools(data.experiences, i, "cette expérience"))),
      addBtn("Ajouter une expérience", () => { data.experiences.unshift({ id: uid(), company: "", role: "", dates: "", place: "", sector: "", text: "", bullets: [""] }); changed(true); })));

    /* réalisations */
    const projects = section("projects", "03", h("div", null, h("div", { class: "grid" },
      data.projects.map((p, i) => h("article", { class: "card" },
        imgSlot(p, "image", { cls: "card-img", alt: p.title, keep: true, empty: () => h("div", { class: "card-ph" }, h("span", null, p.context || p.title || "")) }),
        h("div", { class: "card-body" },
          T("p", p, "context", { cls: "card-ctx", ph: "Entreprise / contexte", path: p.id + ".context" }),
          T("h3", p, "title", { cls: "card-title", ph: "Nom du projet", path: p.id + ".title" }),
          T("p", p, "text", { cls: "card-text", ph: "Contexte, action, résultat", path: p.id + ".text", multi: true }),
          strList(p, "tags", p.id + ".tags", { cls: "tags", itemCls: "tag", ph: "mot-clé", addLabel: "Tag" })),
        tools(data.projects, i, "ce projet")))),
      addBtn("Ajouter une réalisation", () => { data.projects.push({ id: uid(), title: "", context: "", image: "", text: "", tags: [] }); changed(true); })));

    /* compétences */
    const skills = section("skills", "04", h("div", null, h("div", { class: "skills" },
      data.skills.map((g, i) => h("div", { class: "skill-group" },
        T("h3", g, "group", { cls: "skill-title", ph: "Catégorie", path: g.id + ".group" }),
        strList(g, "items", g.id + ".items", { cls: "chips", itemCls: "chip", ph: "compétence", addLabel: "Ajouter" }),
        tools(data.skills, i, "ce groupe")))),
      addBtn("Ajouter une catégorie", () => { data.skills.push({ id: uid(), group: "", items: [""] }); changed(true); })));

    /* formation & langues */
    const edu = section("edu", "05", h("div", { class: "edu" },
      h("div", null, h("h3", { class: "edu-sub" }, "Formation"),
        data.education.map((x, i) => h("div", { class: "edu-item" },
          T("p", x, "dates", { cls: "edu-dates", ph: "Années", path: x.id + ".dates" }),
          T("h4", x, "degree", { cls: "edu-degree", ph: "Diplôme", path: x.id + ".degree" }),
          T("p", x, "school", { cls: "edu-school", ph: "École", path: x.id + ".school" }),
          tools(data.education, i, "cette formation"))),
        addBtn("Ajouter une formation", () => { data.education.push({ id: uid(), degree: "", school: "", dates: "" }); changed(true); })),
      h("div", null, h("h3", { class: "edu-sub" }, "Langues"),
        data.languages.map((x, i) => h("div", { class: "lang" },
          T("span", x, "name", { cls: "lang-name", ph: "Langue", path: x.id + ".name" }),
          T("span", x, "level", { cls: "lang-level", ph: "Niveau", path: x.id + ".level" }),
          tools(data.languages, i, "cette langue"))),
        addBtn("Ajouter une langue", () => { data.languages.push({ id: uid(), name: "", level: "" }); changed(true); }))));

    /* contact */
    const links = [
      c.email ? h("a", { class: "big-mail", href: "mailto:" + c.email }, c.email) : null,
      h("div", { class: "contact-btns" },
        c.email ? h("a", { class: "btn btn-accent", href: "mailto:" + c.email }, ico("mail"), "M'écrire") : null,
        c.linkedin ? h("a", { class: "btn btn-line", href: /^https?:/.test(c.linkedin) ? c.linkedin : "https://" + c.linkedin, target: "_blank", rel: "noopener" }, ico("linkedin"), "LinkedIn") : null,
        c.phone ? h("a", { class: "btn btn-line", href: "tel:" + c.phone.replace(/\s/g, "") }, ico("phone"), c.phone) : null,
        c.cv ? h("a", { class: "btn btn-line", href: c.cv, download: c.cvName || "CV.pdf", target: "_blank", rel: "noopener" }, ico("download"), "Mon CV") : null),
    ];
    const noContact = !c.email && !c.linkedin && !c.phone && !c.cv;
    const contact = section("contact", "06", h("div", { class: "contact" },
      T("p", data, "contactText", { cls: "contact-text", ph: "Une phrase d'invitation", multi: true }),
      links,
      E_ON() && noContact ? h("p", { class: "hint" }, "Ajoute ton e-mail, ton LinkedIn et ton CV dans ", h("button", { type: "button", class: "linkish", onclick: () => openSettings() }, "Réglages"), ".") : null), "sec-contact");

    const foot = h("footer", { class: "foot" },
      h("span", null, `© ${new Date().getFullYear()} ${full}`),
      editing ? null : h("button", { type: "button", class: "foot-edit", onclick: () => (canEdit ? startEdit() : login()) }, ico("pencil"), "Modifier"));

    const draft = !data.published && !editing ? h("div", { class: "draft-banner" }, "Portfolio en cours de création") : null;

    root.className = "";
    root.replaceChildren(...[
      draft, E_ON() || (editing && preview) ? toolbar() : null,
      nav,
      h("main", null, hero, stats, about, exp, projects, skills, edu, contact),
      foot,
      canEdit && !editing ? h("button", { type: "button", class: "fab", onclick: startEdit }, ico("pencil"), "Modifier mon portfolio") : null,
      settingsOpen ? settingsPanel() : null].filter(Boolean));
    window.scrollTo(0, scroll);
    if (focusAfter) {
      const el = root.querySelector(`[data-fid="${CSS.escape(focusAfter)}"]`);
      focusAfter = null;
      if (el) { el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    }
    setSave(saveState);
  }

  /* ---------- barre d'édition ---------- */
  function toolbar() {
    const nEx = (data._ex || []).length;
    return h("div", { class: "toolbar" },
      h("div", { class: "tb-left" },
        h("span", { class: "tb-title" }, preview ? "Aperçu" : "Mode édition"),
        h("span", { class: "pf-save" })),
      h("div", { class: "tb-right" },
        !preview && nEx ? h("span", { class: "tb-ex", title: "Textes d'exemple surlignés à remplacer" }, nEx + " exemple" + (nEx > 1 ? "s" : "") + " à remplacer") : null,
        h("button", { type: "button", onclick: () => { preview = !preview; settingsOpen = false; render(); } }, ico(preview ? "pencil" : "eye"), preview ? "Modifier" : "Aperçu"),
        !preview ? h("button", { type: "button", onclick: () => openSettings() }, ico("sliders"), "Réglages") : null,
        h("button", { type: "button", class: "tb-done", onclick: stopEdit }, ico("check"), "Terminer")));
  }
  function openSettings() { settingsOpen = true; render(); }

  /* ---------- réglages ---------- */
  function settingsPanel() {
    const c = data.contact;
    const field = (label, key, type, ph) => h("label", { class: "field" }, h("span", null, label),
      h("input", { type: type || "text", value: c[key] || "", placeholder: ph || "", oninput: (e) => { c[key] = e.target.value.trim(); changed(false); } }));
    const themes = [["champagne", "Champagne"], ["bordeaux", "Bordeaux"], ["sauge", "Sauge"], ["nuit", "Nuit"]];
    const cvInput = h("input", { type: "file", accept: "application/pdf", hidden: true, onchange: () => {
      const f = cvInput.files[0]; if (!f) return;
      if (f.size > 1.8e6) { alert("Ce PDF est trop lourd (1,8 Mo maximum). Compresse-le (ex. : ilovepdf.com) ou mets un lien."); return; }
      const rd = new FileReader(); rd.onload = () => { c.cv = rd.result; c.cvName = f.name; changed(true); }; rd.readAsDataURL(f);
    } });
    const close = () => { settingsOpen = false; render(); };
    return h("div", { class: "overlay", onclick: (e) => { if (e.target.classList.contains("overlay")) close(); } },
      h("aside", { class: "panel", role: "dialog", "aria-label": "Réglages" },
        h("div", { class: "panel-head" }, h("h2", null, "Réglages"), h("button", { type: "button", class: "icon-btn", "aria-label": "Fermer", onclick: close }, ico("x"))),
        h("h3", null, "Couleur"),
        h("div", { class: "swatches" }, themes.map(([k, n]) => h("button", { type: "button", class: "swatch sw-" + k + (data.theme === k ? " on" : ""), onclick: () => { data.theme = k; changed(true); } }, h("i"), n))),
        h("h3", null, "Coordonnées"),
        field("E-mail", "email", "email", "prenom.nom@mail.com"),
        field("LinkedIn", "linkedin", "url", "linkedin.com/in/…"),
        field("Téléphone (facultatif)", "phone", "tel", "06 …"),
        h("h3", null, "CV"),
        c.cv ? h("div", { class: "cv-row" }, ico("file"), h("span", null, c.cvName || (c.cv.startsWith("data:") ? "CV.pdf" : c.cv)),
          h("button", { type: "button", class: "icon-btn danger", title: "Retirer", onclick: () => { c.cv = ""; c.cvName = ""; changed(true); } }, ico("trash"))) : null,
        h("div", { class: "row" }, cvInput, h("button", { type: "button", class: "btn btn-line btn-sm", onclick: () => cvInput.click() }, ico("download"), c.cv ? "Remplacer le PDF" : "Joindre mon CV (PDF)")),
        h("h3", null, "Visibilité"),
        h("label", { class: "toggle" }, h("input", { type: "checkbox", checked: !!data.published, onchange: (e) => {
          const nEx = (data._ex || []).length;
          if (e.target.checked && nEx && !confirm(`Il reste ${nEx} texte${nEx > 1 ? "s" : ""} d'exemple (surlignés). Publier quand même ?`)) { e.target.checked = false; return; }
          data.published = e.target.checked; changed(true);
        } }), h("span", null, "Portfolio terminé (retire la mention « en cours de création »)")),
        h("h3", null, "Partager"),
        h("p", { class: "muted" }, "Le lien à mettre sur ton CV et LinkedIn :"),
        h("div", { class: "row" }, h("code", null, location.host), h("button", { type: "button", class: "btn btn-line btn-sm", onclick: (e) => { navigator.clipboard && navigator.clipboard.writeText(location.origin); e.target.textContent = "Copié"; } }, "Copier")),
        h("button", { type: "button", class: "btn btn-line btn-sm mt", onclick: () => { settingsOpen = false; preview = true; render(); setTimeout(() => window.print(), 300); } }, ico("printer"), "Enregistrer en PDF"),
        h("h3", null, "Recommencer"),
        h("button", { type: "button", class: "btn btn-line btn-sm danger", onclick: () => { if (confirm("Revenir à la maquette de départ ? Tout ce que tu as écrit sera effacé.")) { data = defaults(); settingsOpen = false; changed(true); } } }, ico("undo"), "Revenir à la maquette de départ")));
  }

  /* ---------- connexion / édition ---------- */
  function startEdit() { editing = true; preview = false; lsSet("pf_editing", true); render(); if (!lsGet("pf_tip", false)) tip(); }
  async function stopEdit() { await save(); editing = false; preview = false; settingsOpen = false; lsSet("pf_editing", false); render(); }
  function tip() {
    lsSet("pf_tip", true);
    const close = () => ov.remove();
    const ov = h("div", { class: "overlay center", onclick: (e) => { if (e.target === ov) close(); } },
      h("div", { class: "modal" },
        h("h2", null, "Ton portfolio, à ta façon"),
        h("ul", { class: "tip-list" },
          h("li", null, h("b", null, "Clique sur n'importe quel texte"), " pour le modifier."),
          h("li", null, "Les textes ", h("mark", null, "surlignés"), " sont des exemples : remplace-les par les tiens."),
          h("li", null, "Les flèches et la corbeille servent à réordonner ou supprimer."),
          h("li", null, h("b", null, "Réglages"), " : couleur, coordonnées, CV, et publication."),
          h("li", null, "Tout s'enregistre tout seul.")),
        h("button", { type: "button", class: "btn btn-accent", onclick: close }, "C'est parti")));
    document.body.append(ov);
  }
  async function sha256(s) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""); }
  const normPwd = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[\s/.\-_,]/g, "");
  function login() {
    const input = h("input", { type: "password", class: "input", placeholder: "Mot de passe", autocomplete: "current-password" });
    const err = h("p", { class: "err", hidden: true });
    const close = () => ov.remove();
    const form = h("form", { onsubmit: async (e) => {
      e.preventDefault();
      const raw = input.value.trim(); if (!raw) return;
      err.hidden = true;
      for (const cand of [normPwd(raw), raw]) {
        const tok = await sha256("cda-token:" + cand);
        try { const r = await api("GET", null, tok); if (r.canEdit) { lsSet("pf_token", tok); canEdit = true; close(); startEdit(); return; } }
        catch { err.textContent = "Connexion impossible pour le moment."; err.hidden = false; return; }
      }
      err.textContent = "Mot de passe incorrect."; err.hidden = false; input.select();
    } }, input, err, h("button", { type: "submit", class: "btn btn-accent" }, ico("lock"), "Entrer"));
    const ov = h("div", { class: "overlay center", onclick: (e) => { if (e.target === ov) close(); } },
      h("div", { class: "modal small" }, h("button", { type: "button", class: "icon-btn close", "aria-label": "Fermer", onclick: close }, ico("x")),
        h("h2", null, "Espace d'édition"), h("p", { class: "muted" }, "Réservé à la propriétaire du portfolio."), form));
    document.body.append(ov);
    setTimeout(() => input.focus(), 50);
  }

  load();
})();
