/* =========================================================
   LINE Activity & New Year Lucky Draw Photo Block
   ดึงภาพจาก LINE กลุ่มหอผู้ป่วยผ่าน Google Apps Script (doGet)
   ========================================================= */
(function () {
  "use strict";

  var LINE_PHOTO_API = "https://script.google.com/macros/s/AKfycbxaoMmeczPodUVdAGEVd0kReSUFE8LICZ166QBne9RhNW14EJVYBDWggZ-AKv2iXYkH/exec";
  var AUTO_REFRESH_MS = 5 * 60 * 1000;
  var CATEGORIES = [
    { key: "ทั้งหมด", label: "ทั้งหมด" },
    { key: "กิจกรรมจับสลากปีใหม่", label: "กิจกรรมจับสลากปีใหม่", festive: true },
    { key: "ข่าวกิจกรรม", label: "ข่าวกิจกรรม" },
    { key: "สุขศึกษา", label: "สุขศึกษา" },
    { key: "นวัตกรรม", label: "นวัตกรรม" },
    { key: "ตัวชี้วัด", label: "ตัวชี้วัด" }
  ];
  var DEFAULT_CAPTION = "ภาพกิจกรรมหอผู้ป่วยโรคหลอดเลือดสมอง";

  /* ภาพกิจกรรมสุขศึกษาที่อัปโหลดไว้บนเว็บโดยตรง (ไม่ต้องพึ่ง LINE Bot) */
  var STATIC_TITLE = "กิจกรรมให้ความรู้ ผู้ป่วยและญาติ หอผู้ป่วยโรคหลอดเลือดสมอง";
  var STATIC_PHOTOS = (function () {
    var list = [];
    for (var i = 1; i <= 15; i++) {
      list.push({
        timestamp: "2026-12-18T09:00:00+07:00",
        date: "2026-12-18",
        category: "สุขศึกษา",
        title: STATIC_TITLE,
        imageUrl: "assets/health-edu/edu-" + (i < 10 ? "0" : "") + i + ".jpg",
        fileId: "",
        isStatic: true
      });
    }
    return list;
  })();
  var PAGE_SIZE = 12;

  function withStatic(live) {
    // ภาพสดจาก LINE อยู่ด้านบนเสมอ แล้วต่อด้วยภาพสุขศึกษาที่เก็บไว้บนเว็บ
    return (live || []).concat(STATIC_PHOTOS.map(function (p) {
      var c = {};
      for (var k in p) c[k] = p[k];
      return c;
    }));
  }

  var state = { items: withStatic([]), filter: "ทั้งหมด", lbIndex: -1, loading: false, lastLoaded: null, expanded: false, liveCount: 0 };
  var root = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function toDate(item) {
    var raw = item.date || item.timestamp;
    if (raw && typeof raw === "object" && raw.seconds) raw = raw.seconds * 1000;
    var d = raw ? new Date(raw) : null;
    return d && !isNaN(d.getTime()) ? d : null;
  }

  function thaiDate(item) {
    var d = toDate(item);
    if (!d) return "";
    try {
      return new Intl.DateTimeFormat("th-TH-u-ca-buddhist", { timeZone: "Asia/Bangkok", day: "numeric", month: "long", year: "numeric" }).format(d);
    } catch (e) {
      return d.toLocaleDateString("th-TH");
    }
  }

  function thaiTime(d) {
    try {
      return new Intl.DateTimeFormat("th-TH", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit", hour12: false }).format(d) + " น.";
    } catch (e) { return ""; }
  }

  var INTERNAL_CAPTION_RE = /ยอดเวร|ETT|ประเภท\s*5|ประเภท\s*4|ประเภท\s*3|คงพยาบาล|รอจำหน่าย|พตส\.|เซ็นรับเงิน|เชนรับเงิน|ญาติเจ้าหน้าที่/i;

  /* ข้อความภายในวอร์ด (เช่น รายงานยอดเวร) ต้องไม่หลุดขึ้นเว็บเป็นคำบรรยายรูป */
  function isInternalCaption(text) {
    var t = String(text == null ? "" : text);
    if (/\r|\n/.test(t)) return true;
    return INTERNAL_CAPTION_RE.test(t);
  }

  function captionOf(item) {
    var raw = String(item.title || item.caption || "");
    if (isInternalCaption(raw)) return DEFAULT_CAPTION;
    var t = raw.trim();
    return t || DEFAULT_CAPTION;
  }

  function normalize(raw) {
    var list = Array.isArray(raw) ? raw : [];
    return list.filter(function (it) { return it && it.imageUrl; }).map(function (it) {
      var url = String(it.imageUrl);
      if (it.fileId && url.indexOf("drive.google.com") !== -1 && url.indexOf("sz=") === -1) {
        url = "https://drive.google.com/thumbnail?id=" + encodeURIComponent(it.fileId) + "&sz=w1600";
      }
      return {
        timestamp: it.timestamp,
        date: it.date,
        category: String(it.category || "ข่าวกิจกรรม").trim(),
        title: captionOf(it),
        imageUrl: url,
        fileId: it.fileId || ""
      };
    });
  }

  var ICON = {
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    zoom: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M11 8.5v5M8.5 11h5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
  };

  function lights() {
    var html = '<div class="lp-lights" aria-hidden="true">';
    for (var i = 0; i < 18; i++) {
      var left = 2 + i * (96 / 17);
      var sag = Math.sin(((i % 3) + 0.5) / 3 * Math.PI) * 0; // gentle even row
      html += '<i style="left:calc(' + left.toFixed(2) + '% - 4px);top:' + (8 + sag) + 'px"></i>';
    }
    return html + "</div>";
  }

  function template() {
    return lights() +
      '<div class="lp-head">' +
        '<div class="lp-head-copy">' +
          '<span class="lp-live"><span class="lp-live-dot" aria-hidden="true"></span><span class="lp-live-text">อัปเดตอัตโนมัติจาก LINE กลุ่มหอผู้ป่วย</span></span>' +
          '<h3 class="lp-title">ภาพกิจกรรมหอผู้ป่วย &amp; <span class="lp-gold">งานจับสลากปีใหม่ 2570</span></h3>' +
          '<p class="lp-note">บุคลากรส่งรูปในกลุ่ม LINE ของหอผู้ป่วย พร้อมพิมพ์ <b>#จับสลาก</b> <b>#ปีใหม่</b> <b>#กิจกรรม</b> <b>#สุขศึกษา</b> หรือ <b>#นวัตกรรม</b> ภาพจะขึ้นแสดงที่นี่โดยอัตโนมัติ</p>' +
        '</div>' +
        '<div class="lp-head-actions">' +
          '<button type="button" class="lp-refresh">' + ICON.refresh + '<span>รีเฟรชภาพล่าสุด</span></button>' +
          '<span class="lp-updated" aria-live="polite">กำลังโหลดภาพล่าสุด…</span>' +
        '</div>' +
      '</div>' +
      '<div class="lp-filters" role="tablist" aria-label="หมวดภาพกิจกรรม"></div>' +
      '<div class="lp-gallery" aria-live="polite"><div class="lp-state">กำลังโหลดภาพจาก LINE กลุ่มหอผู้ป่วย…</div></div>';
  }

  function mount() {
    root = document.getElementById("lineActivityBlock");
    if (!root) {
      var news = document.getElementById("news");
      var grid = document.getElementById("newsGrid");
      if (!news) return false;
      root = document.createElement("div");
      root.id = "lineActivityBlock";
      if (grid && grid.parentNode) grid.parentNode.insertBefore(root, grid);
      else (news.querySelector(".container") || news).appendChild(root);
    }
    root.classList.add("lp-block");
    root.setAttribute("data-state", "loading");
    root.setAttribute("aria-label", "ภาพกิจกรรมหอผู้ป่วยและงานจับสลากปีใหม่ 2570");
    root.innerHTML = template();
    return true;
  }

  function counts() {
    var c = { "ทั้งหมด": state.items.length };
    CATEGORIES.forEach(function (cat) { if (cat.key !== "ทั้งหมด") c[cat.key] = 0; });
    state.items.forEach(function (it) {
      c[it.category] = (c[it.category] || 0) + 1;
    });
    return c;
  }

  function renderFilters() {
    var c = counts();
    var cats = CATEGORIES.slice();
    // include any unexpected category returned by the sheet
    Object.keys(c).forEach(function (k) {
      if (!cats.some(function (x) { return x.key === k; })) cats.push({ key: k, label: k });
    });
    root.querySelector(".lp-filters").innerHTML = cats.map(function (cat) {
      var n = c[cat.key] || 0;
      var cls = "lp-pill" + (cat.festive ? " is-festive" : "") + (state.filter === cat.key ? " is-on" : "") + (n === 0 ? " is-zero" : "");
      return '<button type="button" class="' + cls + '" role="tab" aria-selected="' + (state.filter === cat.key) + '" data-cat="' + esc(cat.key) + '">' +
        (cat.festive ? '<span aria-hidden="true">🎁</span>' : "") + esc(cat.label) + '<span class="lp-count">' + n + "</span></button>";
    }).join("");
  }

  function visibleItems() {
    if (state.filter === "ทั้งหมด") return state.items.slice();
    return state.items.filter(function (it) { return it.category === state.filter; });
  }

  function waitSlot(kind) {
    var title = kind === "empty-filter"
      ? "ยังไม่มีภาพในหมวด “" + esc(state.filter) + "”"
      : "รอภาพบรรยากาศเพิ่มเติมจากกลุ่ม LINE หอผู้ป่วยตลอดวันนี้ 🎄✨";
    var sub = kind === "empty-filter"
      ? "เมื่อมีผู้ส่งภาพหมวดนี้เข้ากลุ่ม LINE ภาพจะขึ้นแสดงที่นี่อัตโนมัติ"
      : "ส่งรูปในกลุ่ม LINE พร้อมแฮชแท็ก แล้วภาพใหม่จะมาต่อแถวที่นี่เอง";
    return '<div class="lp-wait">' +
      '<div class="lp-wait-icon" aria-hidden="true">' + (kind === "empty-filter" ? "🖼️" : "🎄") + "</div>" +
      "<p>" + title + "</p>" +
      "<small>" + sub + "</small>" +
      (kind === "empty-filter" ? "" : '<div class="lp-tags"><span>#จับสลาก</span><span>#ปีใหม่</span><span>#กิจกรรม</span><span>#สุขศึกษา</span><span>#นวัตกรรม</span></div>') +
      "</div>";
  }

  function cardHtml(item, idx) {
    var festive = item.category === "กิจกรรมจับสลากปีใหม่";
    return '<button type="button" class="lp-card" data-idx="' + idx + '" aria-label="เปิดดูภาพขนาดเต็ม: ' + esc(captionOf(item)) + '">' +
      '<span class="lp-frame" style="--lp-bg:url(\'' + esc(item.imageUrl).replace(/'/g, "%27") + '\')">' +
        '<img src="' + esc(item.imageUrl) + '" alt="' + esc(captionOf(item)) + '" loading="eager" decoding="async" referrerpolicy="no-referrer" />' +
        '<span class="lp-cat' + (festive ? " is-festive" : "") + '">' + (festive ? "🎁 " : "") + esc(item.category) + "</span>" +
        '<span class="lp-zoom" aria-hidden="true">' + ICON.zoom + "</span>" +
      "</span>" +
      '<span class="lp-meta">' +
        '<span class="lp-date">' + ICON.cal + esc(thaiDate(item)) + "</span>" +
        '<span class="lp-caption">' + esc(captionOf(item)) + "</span>" +
      "</span>" +
    "</button>";
  }

  function renderGallery() {
    var gallery = root.querySelector(".lp-gallery");
    var items = visibleItems();
    gallery.classList.remove("is-sparse");

    if (root.getAttribute("data-state") === "error" && !state.items.length) {
      gallery.innerHTML = '<div class="lp-state">ยังเชื่อมต่อภาพจาก LINE ไม่ได้ในขณะนี้ กด “รีเฟรชภาพล่าสุด” เพื่อลองอีกครั้ง</div>';
      return;
    }
    if (!state.items.length) {
      gallery.classList.add("is-sparse");
      gallery.innerHTML = waitSlot("none").replace("รอภาพบรรยากาศเพิ่มเติมจากกลุ่ม LINE หอผู้ป่วยตลอดวันนี้ 🎄✨", "รอภาพแรกจากกลุ่ม LINE หอผู้ป่วย 🎄✨");
      return;
    }
    if (!items.length) {
      gallery.classList.add("is-sparse");
      gallery.innerHTML = waitSlot("empty-filter");
      return;
    }
    var sparse = items.length <= 2;
    if (sparse) gallery.classList.add("is-sparse");
    var limitAll = state.filter === "ทั้งหมด" && items.length > PAGE_SIZE;
    var shown = limitAll && !state.expanded ? items.slice(0, PAGE_SIZE) : items;
    var moreHtml = "";
    if (limitAll) {
      moreHtml = '<div class="lp-more-wrap"><button type="button" class="lp-more" aria-expanded="' + state.expanded + '">' +
        (state.expanded ? "แสดงน้อยลง" : "ดูภาพทั้งหมด (" + items.length + " ภาพ)") + "</button></div>";
    }
    gallery.innerHTML = shown.map(cardHtml).join("") + (sparse ? waitSlot("more") : "") + moreHtml;
    var moreBtn = gallery.querySelector(".lp-more");
    if (moreBtn) {
      moreBtn.addEventListener("click", function () {
        state.expanded = !state.expanded;
        renderGallery();
        if (!state.expanded) {
          var wrap = gallery.querySelector(".lp-more");
          if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ block: "center" });
        }
      });
    }

    Array.prototype.forEach.call(gallery.querySelectorAll(".lp-card"), function (card) {
      var img = card.querySelector("img");
      var frame = card.querySelector(".lp-frame");
      function orient() {
        if (img.naturalWidth && img.naturalHeight) frame.classList.add(img.naturalHeight > img.naturalWidth * 1.05 ? "is-portrait" : "is-landscape");
      }
      if (img.complete) orient(); else img.addEventListener("load", orient);
      img.addEventListener("error", function () { card.classList.add("lp-broken"); });
      card.addEventListener("click", function () { openLightbox(Number(card.getAttribute("data-idx"))); });
    });
  }

  function render() {
    renderFilters();
    renderGallery();
  }

  function setUpdated(text) {
    var el = root.querySelector(".lp-updated");
    if (el) el.textContent = text;
  }

  function load(manual) {
    if (state.loading) return Promise.resolve();
    state.loading = true;
    var btn = root.querySelector(".lp-refresh");
    if (btn) { btn.disabled = true; btn.classList.add("is-loading"); }
    if (manual) setUpdated("กำลังโหลดภาพล่าสุด…");
    var url = LINE_PHOTO_API + (LINE_PHOTO_API.indexOf("?") === -1 ? "?" : "&") + "_=" + Date.now();
    return fetch(url, { method: "GET", redirect: "follow", cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || data.ok !== true) throw new Error((data && data.error) || "bad payload");
        var live = normalize(data.items);
        state.liveCount = live.length;
        state.items = withStatic(live);
        state.lastLoaded = new Date();
        root.setAttribute("data-state", "ready");
        setUpdated("อัปเดตล่าสุด " + thaiTime(state.lastLoaded) + " · " + state.items.length + " ภาพ");
        render();
      })
      .catch(function (err) {
        console.warn("[line-photos] โหลดภาพไม่สำเร็จ:", err);
        root.setAttribute("data-state", "error");
        // ถ้ายังไม่เคยโหลดภาพจาก LINE ได้ ให้แสดงภาพสุขศึกษาที่เก็บไว้บนเว็บต่อไป
        if (!state.items.length) state.items = withStatic([]);
        if (state.items.length) root.setAttribute("data-state", "ready-static");
        setUpdated("เชื่อมต่อไม่สำเร็จ ลองกดรีเฟรชอีกครั้ง");
        render();
      })
      .then(function () {
        state.loading = false;
        if (btn) { btn.disabled = false; btn.classList.remove("is-loading"); }
      });
  }

  /* ---------- lightbox ---------- */
  var lb = null;
  var lastFocus = null;

  function ensureLightbox() {
    if (lb) return lb;
    lb = document.createElement("div");
    lb.className = "lp-lightbox";
    lb.hidden = true;
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "ดูภาพกิจกรรมขนาดเต็ม");
    lb.innerHTML =
      '<button type="button" class="lp-lb-btn lp-lb-close" aria-label="ปิด">' + ICON.close + "</button>" +
      '<button type="button" class="lp-lb-btn lp-lb-prev" aria-label="ภาพก่อนหน้า">' + ICON.prev + "</button>" +
      '<button type="button" class="lp-lb-btn lp-lb-next" aria-label="ภาพถัดไป">' + ICON.next + "</button>" +
      '<div class="lp-lb-stage">' +
        '<div class="lp-lb-imgwrap"><img class="lp-lb-img" alt="" referrerpolicy="no-referrer" /></div>' +
        '<div class="lp-lb-info"><span class="lp-cat"></span><span class="lp-lb-caption"></span><span class="lp-lb-date"></span><span class="lp-lb-counter"></span></div>' +
      "</div>";
    document.body.appendChild(lb);
    lb.querySelector(".lp-lb-close").addEventListener("click", closeLightbox);
    lb.querySelector(".lp-lb-prev").addEventListener("click", function (e) { e.stopPropagation(); stepLightbox(-1); });
    lb.querySelector(".lp-lb-next").addEventListener("click", function (e) { e.stopPropagation(); stepLightbox(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lp-lb-stage") || e.target.classList.contains("lp-lb-imgwrap")) closeLightbox(); });
    var touchX = null;
    lb.addEventListener("touchstart", function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX == null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
      touchX = null;
    }, { passive: true });
    return lb;
  }

  function paintLightbox() {
    var items = visibleItems();
    var item = items[state.lbIndex];
    if (!item) return closeLightbox();
    var img = lb.querySelector(".lp-lb-img");
    img.src = item.imageUrl;
    img.alt = captionOf(item);
    var cat = lb.querySelector(".lp-lb-info .lp-cat");
    cat.textContent = (item.category === "กิจกรรมจับสลากปีใหม่" ? "🎁 " : "") + item.category;
    cat.classList.toggle("is-festive", item.category === "กิจกรรมจับสลากปีใหม่");
    lb.querySelector(".lp-lb-caption").textContent = captionOf(item);
    lb.querySelector(".lp-lb-date").textContent = thaiDate(item);
    lb.querySelector(".lp-lb-counter").textContent = items.length > 1 ? (state.lbIndex + 1) + " / " + items.length : "";
    var multi = items.length > 1;
    lb.querySelector(".lp-lb-prev").hidden = !multi;
    lb.querySelector(".lp-lb-next").hidden = !multi;
  }

  function openLightbox(idx) {
    ensureLightbox();
    lastFocus = document.activeElement;
    state.lbIndex = idx;
    paintLightbox();
    lb.hidden = false;
    document.body.classList.add("lp-lock");
    requestAnimationFrame(function () { lb.classList.add("is-open"); });
    lb.querySelector(".lp-lb-close").focus();
  }

  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.classList.remove("is-open");
    document.body.classList.remove("lp-lock");
    setTimeout(function () { lb.hidden = true; }, 200);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function stepLightbox(dir) {
    var n = visibleItems().length;
    if (n < 2) return;
    state.lbIndex = (state.lbIndex + dir + n) % n;
    paintLightbox();
  }

  document.addEventListener("keydown", function (e) {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") stepLightbox(-1);
    else if (e.key === "ArrowRight") stepLightbox(1);
  });

  function init() {
    if (!mount()) return;
    root.querySelector(".lp-refresh").addEventListener("click", function () { load(true); });
    root.querySelector(".lp-filters").addEventListener("click", function (e) {
      var pill = e.target.closest(".lp-pill");
      if (!pill) return;
      state.filter = pill.getAttribute("data-cat");
      render();
    });
    load(false);
    setInterval(function () { if (!document.hidden) load(false); }, AUTO_REFRESH_MS);
    window.StrokeLinePhotos = { refresh: function () { return load(true); }, api: LINE_PHOTO_API, getItems: function () { return state.items.slice(); } };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
