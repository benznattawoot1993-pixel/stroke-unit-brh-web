/* ตู้เอกสาร 3D คลังเอกสารประจำวอร์ด — ใช้ข้อมูลและรูปแบบการ์ดจาก documents.js */
export function mountDocumentsCabinet(root, opts) {
  const CATS = [
    ["cpg", "แนวทางปฏิบัติ (CPG / Protocol)", "แนวทางปฏิบัติ (CPG)", "C"],
    ["assess", "แบบประเมินทางการพยาบาล", "แบบประเมิน", "A"],
    ["form", "แบบฟอร์ม / โน้ตประจำวอร์ด", "แบบฟอร์ม / โน้ตวอร์ด", "F"],
    ["edu", "สุขศึกษาและคู่มือ", "สุขศึกษาและคู่มือ", "E"],
  ];
  let DOCS = [];
  let signature = "";
  let page = 0;
  let cardId = null;
  const N = 16; // ลิ้นชักต่อตู้ (ตามตู้จริงในวอร์ด)
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
  const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/></svg>';

  // drawer id: "L1".. or "R1"..  — 4 หมวดอยู่ลิ้นชักบนของตู้ซ้าย
  const drawers = [];
  for (let i = 1; i <= N; i++) drawers.push({ id: "L" + i, side: "left", n: i, cat: i <= CATS.length ? CATS[i - 1][0] : null });
  for (let i = 1; i <= N; i++) drawers.push({ id: "R" + i, side: "right", n: i, cat: null });
  const SHORT = { cpg: "แนวทางปฏิบัติ (CPG)", assess: "แบบประเมินทางการพยาบาล", form: "แบบฟอร์ม / โน้ตวอร์ด", edu: "สุขศึกษาและคู่มือ" };
  const categoryOf = (d) => (CATS.some((c) => c[0] === d.category) ? d.category : "cpg");
  const docsOf = (cat) => (cat ? DOCS.filter((d) => categoryOf(d) === cat) : []);
  const catOf = (id) => CATS.find((c) => c[0] === id);

  const chromeSVG = (uid) => `<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="ch${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f3f4"/><stop offset=".35" stop-color="#b9bdc0"/><stop offset=".6" stop-color="#8d9296"/><stop offset="1" stop-color="#c9ccce"/></linearGradient>
      <linearGradient id="cp${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9ebec"/><stop offset=".5" stop-color="#a4a9ac"/><stop offset="1" stop-color="#6e7377"/></linearGradient>
    </defs>
    <path d="M8 3 H92 L97 9 V25 L92 31 H60 L56 37 H44 L40 31 H8 L3 25 V9 Z" fill="url(#ch${uid})" stroke="#4d5154" stroke-width="1"/>
    <rect x="14" y="7" width="72" height="19" rx="1.5" fill="#5a5e61" stroke="#d7dadc" stroke-width="1.2"/>
    <rect x="15" y="8" width="70" height="17" fill="#4b4f52" opacity=".55"/>
    <path d="M30 17 Q50 27 70 17 Q66 23 50 24.5 Q34 23 30 17Z" fill="url(#cp${uid})" stroke="#3e4245" stroke-width=".8"/>
    <circle cx="8" cy="17" r="2.3" fill="#dfe2e3" stroke="#555" stroke-width=".7"/>
    <circle cx="92" cy="17" r="2.3" fill="#dfe2e3" stroke="#555" stroke-width=".7"/>
    <circle cx="50" cy="33" r="2.2" fill="#dfe2e3" stroke="#555" stroke-width=".7"/>
    <circle cx="50" cy="5.5" r="1.6" fill="#dfe2e3" stroke="#555" stroke-width=".6"/>
  </svg>`;

  function labelHTML(d) {
    if (!d.cat) return '<span class="rc-label blank"><span class="t">ว่าง</span></span>';
    const c = catOf(d.cat);
    const n = docsOf(d.cat).length;
    return '<span class="rc-label"><span class="t">' + esc(SHORT[d.cat] || c[2]) + '</span><span class="c">' + n + ' เอกสาร</span></span>';
  }

  function insideHTML(d) {
    const docs = docsOf(d.cat);
    if (!docs.length) return '<div class="rc-empty-in">' + (d.cat ? "ยังไม่มีเอกสารในลิ้นชักนี้" : "ลิ้นชักว่าง") + '</div>';
    const pages = Math.ceil(docs.length / 3);
    page = Math.max(0, Math.min(page, pages - 1));
    const visible = docs.slice(page * 3, page * 3 + 3);
    const items = visible.map((doc, i) => {
      const w = visible.length === 1 ? 64 : visible.length === 2 ? 45 : 30;
      const gap = visible.length === 1 ? 4 : 3;
      const left = visible.length === 1 ? 18 : gap + i * (w + 2);
      const cls = i % 2 ? "rc-folder paper" : "rc-folder";
      return '<div class="' + cls + '" role="button" tabindex="0" data-doc="' + esc(doc.id) + '" style="left:' + left + '%;width:' + w + '%" title="' + esc(doc.title) + '" aria-label="' + esc(doc.title) + '"><span class="fl">' + esc(doc.title) + '</span></div>';
    }).join("");
    const nav = pages > 1 ? '<div class="rc-pages"><button type="button" data-page="-1" aria-label="เอกสารก่อนหน้า"' + (page === 0 ? ' disabled' : '') + '>‹</button><span>' + (page + 1) + '/' + pages + '</span><button type="button" data-page="1" aria-label="เอกสารถัดไป"' + (page >= pages - 1 ? ' disabled' : '') + '>›</button></div>' : '';
    return '<div class="rc-papers' + (nav ? ' has-pages' : '') + '">' + items + '</div>' + nav;
  }

  function drawerHTML(d, uid) {
    const handle = d.side === "left" ? '<span class="rc-chrome">' + chromeSVG(uid) + '</span>' : '<span class="rc-black"></span>';
    const c = d.cat ? catOf(d.cat) : null;
    const aria = c ? c[1] + " " + docsOf(d.cat).length + " เอกสาร" : "ลิ้นชักว่าง";
    return '<div class="rc-slot"><div class="rc-drawer" role="button" tabindex="0" data-drawer="' + d.id + '" aria-label="' + esc(aria) + '">' +
      '<div class="rc-bin"></div>' +
      '<div class="rc-front">' + handle + labelHTML(d) + '</div>' +
      '</div></div>';
  }

  function cabinetHTML(side) {
    const list = drawers.filter((d) => d.side === side);
    let uid = side === "left" ? 0 : 100;
    const top = side === "left"
      ? '<div class="rc-top"><span class="rc-lock"></span></div>'
      : '<div class="rc-top"><span class="rc-iso"><b>IS</b>O</span><span class="rc-lock"></span></div>';
    const base = side === "left"
      ? '<div class="rc-base"><div class="rc-apron"></div><div class="rc-under"></div><div class="rc-leg l"></div><div class="rc-leg r"></div></div>'
      : '<div class="rc-base"></div>';
    return '<div class="rc-cab ' + side + '"><div class="rc-body"><div class="rc-face-t"></div><div class="rc-face-r"></div>' +
      '<div class="rc-shell">' + top + '<div class="rc-stack">' + list.map((d) => drawerHTML(d, uid++)).join("") + '</div></div>' +
      base + '</div></div>';
  }

  root.innerHTML =
    '<div class="rc-head"><div class="rc-title"><i>🗄</i>ตู้เอกสารคลังเอกสารประจำวอร์ด <small>แตะลิ้นชักเพื่อเปิดดูเอกสาร</small></div>' +
      '<div class="rc-legend"><span><b style="background:#6a6e71"></b>ตู้ซ้าย · มือจับโครเมียม</span><span><b style="background:#c6c0ad"></b>ตู้ขวา ISO · มือจับสีดำ</span></div></div>' +
    '<div class="rc-scene">' +
      '<svg class="rc-links" id="rcLinks"></svg>' +
      '<div class="rc-chips" id="rcChips">' + CATS.map((c) =>
        '<button type="button" class="rc-chip" data-cat="' + c[0] + '"><span class="bdg">' + c[3] + '</span><span class="nm">' + esc(c[2]) + '</span><span class="cnt">' + docsOf(c[0]).length + ' เอกสาร</span></button>').join("") +
      '</div>' +
      '<div class="rc-cabs-area"><div class="rc-floor-plane"></div><div class="rc-floor"></div><div class="rc-persp"><div class="rc-cabs">' +
        cabinetHTML("left") + cabinetHTML("right") + '</div></div></div>' +
      '<div class="rc-mascot-col"><img class="rc-mascot" src="assets/mascot/suki_thumb.webp" alt="น้องสุกี้"></div>' +
    '</div>' +
    '<div class="rc-hint">แตะลิ้นชักบนรูปตู้ หรือรายการหมวดด้านข้าง เพื่อเลื่อนออกมา</div>' +
    '<div class="rc-cardwrap" id="rcCard"></div>';

  let openId = null;
  const pull = document.createElement("div");
  pull.id = "rcPull";
  pull.className = "rc-pull";
  root.appendChild(pull);

  const cardWrap = root.querySelector("#rcCard");
  // Keep the dialog outside the clipped cabinet so it can cover the viewport.
  (root.closest("#documents") || document.body).appendChild(cardWrap);
  cardWrap.hidden = true;

  let lastFocus = null;

  function setOpen(id) {
    openId = openId === id ? null : id;
    page = 0;
    root.querySelectorAll(".rc-drawer").forEach((el) => {
      const on = el.dataset.drawer === openId;
      el.classList.toggle("is-open", on);
      el.setAttribute("aria-expanded", String(on));
      if (!on) el.style.removeProperty("--rc-drop");
    });
    const d = drawers.find((x) => x.id === openId);
    root.querySelectorAll(".rc-chip").forEach((el) => {
      const on = !!d && d.cat === el.dataset.chipCat;
      el.classList.toggle("is-active", on);
      el.setAttribute("aria-expanded", String(on));
    });
    placePull(true);
    drawLinks();
  }

  function openCat(cat) {
    const d = drawers.find((x) => x.cat === cat);
    if (!d) return;
    if (openId === d.id) { setOpen(d.id); return; }
    openId = null;
    setOpen(d.id);
  }

  function drawLinks() {
    const svg = root.querySelector("#rcLinks");
    if (getComputedStyle(svg).display === "none") return;
    const sr = root.querySelector(".rc-scene").getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    let html = "";
    root.querySelectorAll(".rc-chip").forEach((chip) => {
      const d = drawers.find((x) => x.cat === chip.dataset.chipCat);
      const dr = root.querySelector('.rc-drawer[data-drawer="' + d.id + '"]');
      const a = chip.getBoundingClientRect();
      const b = dr.parentElement.getBoundingClientRect();
      const x1 = a.right - sr.left, y1 = a.top + a.height / 2 - sr.top;
      const x2 = b.left - sr.left + 2, y2 = b.top + b.height / 2 - sr.top;
      const on = chip.classList.contains("is-active");
      html += '<path class="' + (on ? "on" : "") + '" d="M' + x1 + ' ' + y1 + ' C' + (x1 + 30) + ' ' + y1 + ' ' + (x2 - 30) + ' ' + y2 + ' ' + x2 + ' ' + y2 + '"/>';
      if (on) html += '<circle cx="' + x2 + '" cy="' + y2 + '" r="3"/>';
    });
    svg.innerHTML = html;
  }

  function finalRect(drawer, drop) {
    const clone = drawer.cloneNode(true);
    clone.removeAttribute("data-drawer");
    clone.setAttribute("aria-hidden", "true");
    clone.removeAttribute("tabindex");
    clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    clone.classList.add("is-open");
    clone.style.transition = "none";
    clone.style.visibility = "hidden";
    clone.style.pointerEvents = "none";
    clone.style.setProperty("--rc-drop", drop + "px");
    drawer.parentElement.appendChild(clone);
    const r = clone.querySelector(".rc-front").getBoundingClientRect();
    clone.remove();
    return r;
  }

  function placePull(rebuild) {
    const d = drawers.find((x) => x.id === openId);
    if (!d) {
      pull.classList.remove("show");
      pull.innerHTML = "";
      return;
    }
    if (!root.offsetWidth) return;
    const drawer = root.querySelector('.rc-drawer[data-drawer="' + d.id + '"]');
    let fr = finalRect(drawer, 0);
    const head = root.querySelector(".rc-head").getBoundingClientRect();
    const sr = root.getBoundingClientRect();
    const trayH = Math.max(matchMedia("(max-width: 700px)").matches ? 82 : 100, Math.round(fr.height * 2.7));
    const overlap = Math.max(3, fr.height * 0.12);
    let trayTop = fr.top - trayH + overlap;
    let minTop = Math.max(sr.top + 12, head.bottom + 12);
    if (getComputedStyle(root.querySelector(".rc-scene")).display === "block") {
      const chips = root.querySelector(".rc-chips").getBoundingClientRect();
      minTop = Math.max(minTop, chips.bottom + 8);
    }
    let drop = 0;

    // Upper drawers pull forward and downward so their contents stay below the title.
    if (trayTop < minTop) {
      const probe = finalRect(drawer, 100);
      const ratio = (probe.top - fr.top) / 100 || 1;
      drop = (minTop - trayTop) / ratio;
      fr = finalRect(drawer, drop);
      trayTop = fr.top - trayH + overlap;
      if (trayTop < minTop) {
        drop += (minTop - trayTop) / ratio;
        fr = finalRect(drawer, drop);
      }
    }
    drawer.style.setProperty("--rc-drop", drop.toFixed(2) + "px");

    const pad = Math.round(fr.width * 0.045);
    let width = fr.width + pad * 2;
    let left = fr.left - pad;
    left = Math.max(sr.left + 4, Math.min(left, sr.right - width - 4));
    const bl = root.clientLeft || 0, bt = root.clientTop || 0;
    pull.style.left = (left - sr.left - bl) + "px";
    pull.style.width = width + "px";
    pull.style.height = trayH + "px";
    pull.style.top = (fr.top - sr.top - bt - trayH + overlap) + "px";
    pull.dataset.side = d.side;
    if (rebuild || !pull.classList.contains("show")) {
      pull.innerHTML = '<div class="rc-pull-tray">' + insideHTML(d) + '</div>';
    }
    pull.classList.add("show");
  }

  function closeCard() {
    if (!cardId) return;
    cardId = null;
    cardWrap.classList.remove("open");
    cardWrap.hidden = true;
    cardWrap.innerHTML = "";
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  function showCard(id) {
    const d = DOCS.find((x) => String(x.id) === String(id));
    if (!d) return;
    if (!cardId) lastFocus = document.activeElement;
    cardId = d.id;
    cardWrap.innerHTML = '<div class="rc-card" role="dialog" aria-modal="true" aria-label="' + esc(d.title) + '">' +
      '<button type="button" class="x" aria-label="ปิด">×</button>' + opts.renderCard(d) + '</div>';
    cardWrap.hidden = false;
    cardWrap.classList.add("open");
    cardWrap.querySelector(".x").focus({ preventScroll: true });
  }

  root.addEventListener("click", (e) => {
    const folder = e.target.closest("[data-doc]");
    if (folder && root.contains(folder)) { showCard(folder.dataset.doc); return; }
    const paging = e.target.closest("[data-page]");
    if (paging) { page += Number(paging.dataset.page); placePull(true); return; }
    const dr = e.target.closest(".rc-drawer[data-drawer]");
    if (dr && root.contains(dr)) { setOpen(dr.dataset.drawer); return; }
    const chip = e.target.closest(".rc-chip");
    if (chip && root.contains(chip)) openCat(chip.dataset.chipCat);
  });

  cardWrap.addEventListener("click", (e) => {
    if (e.target.closest(".rc-card .x") || e.target === cardWrap) { closeCard(); return; }
    if (e.target.closest("[data-doc-edit], [data-doc-del]")) {
      // Let the existing documents handler run first, using the same card actions.
      lastFocus = null;
      setTimeout(closeCard, 0);
    }
  });

  root.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const folder = e.target.closest("[data-doc]");
    if (folder && root.contains(folder)) { e.preventDefault(); showCard(folder.dataset.doc); return; }
    const dr = e.target.closest(".rc-drawer[data-drawer]");
    if (dr && root.contains(dr)) { e.preventDefault(); setOpen(dr.dataset.drawer); }
  });

  document.addEventListener("keydown", (e) => {
    if (!cardId) return;
    if (e.key === "Escape") { closeCard(); return; }
    if (e.key === "Tab") {
      const focusable = [...cardWrap.querySelectorAll('button, a[href], [tabindex="0"]')].filter((el) => !el.disabled && el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function fit() {
    const area = root.querySelector(".rc-cabs-area");
    const persp = root.querySelector(".rc-persp");
    const cabs = root.querySelector(".rc-cabs");
    const phone = matchMedia("(max-width: 700px)").matches;
    root.classList.toggle("rc-compact", !phone && root.clientWidth > 0 && root.clientWidth < 760);
    if (!root.offsetWidth) return;
    persp.style.transform = "none";
    persp.style.marginBottom = "0";
    const naturalW = cabs.offsetWidth + 18;
    const available = area.clientWidth - (phone ? 10 : 24);
    const scale = Math.min(1, available / naturalW);
    const s = Math.max(0.3, scale);
    persp.style.transformOrigin = "50% 0";
    persp.style.transform = s < 1 ? "scale(" + s.toFixed(4) + ")" : "none";
    persp.style.marginBottom = s < 1 ? (-persp.offsetHeight * (1 - s)).toFixed(2) + "px" : "0";
  }

  let raf = 0;
  function relayout() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      fit();
      placePull(false);
      drawLinks();
    });
  }
  window.addEventListener("resize", relayout);
  if (window.ResizeObserver) new ResizeObserver(relayout).observe(root);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  // Use a separate attribute so category filters above retain their existing behavior.
  root.querySelectorAll(".rc-chip").forEach((chip) => {
    chip.dataset.chipCat = chip.dataset.cat;
    chip.removeAttribute("data-cat");
    chip.setAttribute("aria-expanded", "false");
  });
  root.querySelectorAll(".rc-drawer").forEach((el) => el.setAttribute("aria-expanded", "false"));

  function update(docs, force) {
    const next = Array.isArray(docs) ? docs : [];
    const sig = JSON.stringify(next);
    const changed = force || sig !== signature;
    DOCS = next;
    if (!changed) return;
    signature = sig;
    drawers.forEach((d) => {
      const el = root.querySelector('.rc-drawer[data-drawer="' + d.id + '"]');
      const front = el.querySelector(".rc-front");
      front.querySelector(".rc-label").outerHTML = labelHTML(d);
      const c = d.cat ? catOf(d.cat) : null;
      el.setAttribute("aria-label", c ? c[1] + " " + docsOf(d.cat).length + " เอกสาร" : "ลิ้นชักว่าง");
    });
    root.querySelectorAll(".rc-chip").forEach((chip) => {
      chip.querySelector(".cnt").textContent = docsOf(chip.dataset.chipCat).length + " เอกสาร";
    });
    if (openId) placePull(true);
    if (cardId) {
      const d = DOCS.find((x) => x.id === cardId);
      if (d) showCard(d.id); else closeCard();
    }
    relayout();
  }

  return { update };
}
