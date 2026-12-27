/* Sidebar Navigation (เมนูข้าง) — Stroke Unit BRH [LOCAL PREVIEW] */
(function () {
  "use strict";
  if (window.__sbNavLoaded) return;
  window.__sbNavLoaded = true;

  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>',
    kpi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10"/><path d="M9.3 20V4"/><path d="M14.7 20v-7"/><path d="M20 20V8"/><path d="M3 20h18"/></svg>',
    staff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.3.2 4 1.8 4.5 4.4"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.6"/><path d="m21 16-5-5-8.5 8"/></svg>',
    innovations: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    "assignment-map": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM13 13h3v3h-3z"/></svg>',
    "number-book": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/><path d="M9 7.5h7M9 11h5"/></svg>',
    feedback: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3.5 2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.9l-5.3 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
    admin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6-6 6 6 6"/></svg>'
  };

  var CATS = [
    { id: "home", label: "หน้าหลัก", sub: "ภาพรวมและวิดีโอแนะนำ", hash: "#home" },
    { id: "kpi", label: "ตัวชี้วัด & แผนที่วอร์ด", sub: "SMART STROKE · แผนผัง", hash: "#kpi" },
    { id: "staff", label: "บุคลากร", sub: "ทำเนียบทีม · ผังองค์กร", hash: "#staff" },
    { id: "news", label: "ภาพกิจกรรม & สุขศึกษา", sub: "ภาพสดจากกลุ่ม LINE", hash: "#news" },
    { id: "innovations", label: "นวัตกรรม", sub: "Stroke Code Blue · LINE OA", hash: "#innovations" },
    { id: "number-book", label: "สมุดนัมเบอร์", sub: "บันทึกยอดประจำเวร", hash: "#number-book" },
    { id: "assignment-map", label: "ผังพยาบาลประจำล็อก", sub: "Assignment L1–L7 · เจ้าหน้าที่", hash: "#assignment-map" },
    { id: "feedback", label: "ประเมินความพึงพอใจ", sub: "ให้คะแนน · ข้อเสนอแนะ", hash: "#feedback" }
  ];

  // section id -> category
  var VIEW_OF = {
    top: "home", home: "home", hero: "home", video: "home",
    kpi: "kpi", "orientation-map": "kpi", befast: "kpi",
    staff: "staff", team: "staff",
    news: "news",
    innovations: "innovations", innovation: "innovations",
    "number-book": "number-book", numberbook: "number-book",
    "assignment-map": "assignment-map",
    feedback: "feedback"
  };
  // section -> category membership
  var SECTION_VIEWS = {
    hero: "home", video: "home",
    kpi: "kpi", "orientation-map": "kpi", befast: "kpi",
    team: "staff",
    news: "news",
    innovation: "innovations",
    "number-book": "number-book",
    "assignment-map": "assignment-map",
    feedback: "feedback"
  };

  var current = null;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function menuHtml(withSub) {
    return CATS.map(function (c) {
      return '<li><a class="sb-item" href="' + c.hash + '" data-sb-cat="' + c.id + '" data-tip="' + c.label + '">' +
        '<span class="sb-ico" aria-hidden="true">' + ICONS[c.id] + '</span>' +
        '<span class="sb-txt"><span>' + c.label + '</span>' + (withSub ? '<small>' + c.sub + '</small>' : '') + '</span></a></li>';
    }).join("");
  }
  function brandHtml(extra) {
    return '<a class="sb-brand" href="#home" data-sb-cat="home" aria-label="Stroke Unit BRH หน้าหลัก">' +
      '<span class="sb-brand-emblem"><img src="assets/logo_web_stroke_unit.webp" alt="" width="42" height="47"></span>' +
      '<span class="sb-brand-text"><strong>Stroke Unit BRH</strong><small>หอผู้ป่วยโรคหลอดเลือดสมอง · รพ.บุรีรัมย์</small></span>' +
      (extra || "") + '</a>';
  }
  function adminHtml() {
    return '<a class="sb-admin" href="/admin">' + ICONS.admin + '<span>เข้าสู่ระบบ Admin</span></a>';
  }

  function buildUI() {
    // Desktop sidebar
    var side = document.createElement("aside");
    side.className = "sb-side";
    side.id = "sbSide";
    side.setAttribute("aria-label", "เมนูหมวดหมู่");
    side.innerHTML =
      brandHtml() +
      '<button class="sb-collapse" type="button" id="sbCollapse" aria-label="ย่อ/ขยายเมนูข้าง" aria-expanded="true">' + ICONS.chev + '</button>' +
      '<div class="sb-divider"></div>' +
      '<div class="sb-label">หมวดหมู่</div>' +
      '<nav aria-label="หมวดหมู่เว็บไซต์"><ul class="sb-menu">' + menuHtml(true) + '</ul></nav>' +
      '<div class="sb-foot">' +
        '<div class="sb-status" id="sbStatus"><span class="sb-dot" aria-hidden="true"></span><span id="sbStatusText">สถานะข้อมูล</span></div>' +
        adminHtml() +
      '</div>';
    document.body.insertBefore(side, document.body.firstChild);

    // Mobile burger in existing header
    var navRight = document.querySelector(".nav .nav-right");
    if (navRight) {
      var burger = document.createElement("button");
      burger.className = "sb-burger";
      burger.id = "sbBurger";
      burger.type = "button";
      burger.setAttribute("aria-label", "เปิดเมนูหมวดหมู่");
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-controls", "sbDrawer");
      burger.innerHTML = "<span></span><span></span><span></span>";
      navRight.appendChild(burger);
    }

    // Mobile pill bar
    var bar = document.createElement("div");
    bar.className = "sb-mobilebar";
    bar.id = "sbMobileBar";
    bar.innerHTML = '<nav class="sb-pills" aria-label="หมวดหมู่เว็บไซต์">' + CATS.map(function (c) {
      return '<a class="sb-pill" href="' + c.hash + '" data-sb-cat="' + c.id + '">' + ICONS[c.id] + '<span>' + c.label + '</span></a>';
    }).join("") + '</nav>';
    var header = document.querySelector("header.nav");
    if (header && header.nextSibling) header.parentNode.insertBefore(bar, header.nextSibling);
    else document.body.appendChild(bar);

    // Mobile drawer
    var backdrop = document.createElement("div");
    backdrop.className = "sb-backdrop";
    backdrop.id = "sbBackdrop";
    var drawer = document.createElement("aside");
    drawer.className = "sb-drawer";
    drawer.id = "sbDrawer";
    drawer.setAttribute("aria-label", "เมนูหมวดหมู่");
    drawer.innerHTML =
      brandHtml('<button class="sb-close" type="button" id="sbDrawerClose" aria-label="ปิดเมนู">×</button>') +
      '<div class="sb-divider"></div><div class="sb-label">หมวดหมู่</div>' +
      '<nav aria-label="หมวดหมู่เว็บไซต์"><ul class="sb-menu">' + menuHtml(true) + '</ul></nav>' +
      '<div class="sb-foot">' + adminHtml() + '</div>';
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
  }

  function buildExplore() {
    var video = document.getElementById("video");
    if (!video || document.getElementById("sbExplore")) return;
    var cards = [
      { id: "kpi", title: "ตัวชี้วัด & แผนที่วอร์ด", desc: "แดชบอร์ด SMART STROKE แบบเรียลไทม์ และแผนผังแนะนำหอผู้ป่วยสำหรับผู้ป่วยและญาติ", badge: '<span class="sb-live-dot"></span>อัปเดตสด' },
      { id: "staff", title: "บุคลากร", desc: "ทำเนียบทีมสหสาขาวิชาชีพและผังองค์กรของหอผู้ป่วยโรคหลอดเลือดสมอง", badge: '<span data-sb-count="staff">45 อัตรา</span>' },
      { id: "news", title: "ภาพกิจกรรม & สุขศึกษา", desc: "ภาพกิจกรรมจากกลุ่ม LINE ของหอผู้ป่วย งานจับสลากปีใหม่ และกิจกรรมให้ความรู้ผู้ป่วยและญาติ", badge: '<span class="sb-live-dot"></span><span data-sb-count="news">ภาพกิจกรรม</span>' },
      { id: "innovations", title: "นวัตกรรม", desc: "Stroke Code Blue และ LINE OA น้องสโตรกี้ ผลงานนวัตกรรมดิจิทัลของทีมพยาบาล", badge: "Stroke Code Blue" },
      { id: "feedback", title: "ประเมินความพึงพอใจ", desc: "ร่วมให้คะแนนและข้อเสนอแนะ เพื่อพัฒนาการบริการและเว็บไซต์ของหอผู้ป่วย", badge: "★ ให้คะแนน" }
    ];
    var sec = document.createElement("section");
    sec.className = "sb-explore";
    sec.id = "sbExplore";
    sec.setAttribute("aria-labelledby", "sbExploreTitle");
    sec.innerHTML = '<div class="container">' +
      '<div class="sb-explore-head">' +
        '<span class="sb-explore-kicker">✦ Explore · สำรวจหมวดหมู่</span>' +
        '<h2 id="sbExploreTitle">เลือกชม<span class="sb-gold-text">หมวดหมู่ที่สนใจ</span></h2>' +
        '<p>ทุกหมวดจัดเป็นหน้าแยก อ่านง่าย ไม่ต้องเลื่อนยาว แตะการ์ดเพื่อเข้าชมได้ทันที</p>' +
      '</div>' +
      '<div class="sb-xgrid">' + cards.map(function (c) {
        var cat = CATS.filter(function (x) { return x.id === c.id; })[0];
        return '<a class="sb-xcard" href="' + cat.hash + '" data-sb-cat="' + c.id + '">' +
          '<div class="sb-xtop"><span class="sb-xico" aria-hidden="true">' + ICONS[c.id] + '</span><span class="sb-xbadge">' + c.badge + '</span></div>' +
          '<h3>' + c.title + '</h3><p>' + c.desc + '</p>' +
          '<span class="sb-xgo">เข้าชมหมวดนี้ <span class="sb-arrow" aria-hidden="true">→</span></span>' +
        '</a>';
      }).join("") + '</div></div>';
    video.parentNode.insertBefore(sec, video.nextSibling);
  }


  /* Hero showcase: the existing #heroPhoto frame (admin-managed purple hospital building photo)
     becomes a rounded gold-bordered, slideshow-ready frame. Slide 1 is always the current admin photo. */
  var SHOWCASE_EXTRA = [
    { src: "assets/hero/hospital_building_twilight_2.webp", alt: "อาคารโรงพยาบาลบุรีรัมย์ยามสนธยา โทนสีม่วงทไวไลท์และแสงสีทอง" }
  ];
  var showcaseIdx = 0, showcaseTimer = null, showcaseSig = "";

  /* Today's ward LINE-group activity photos, shown right after the signature twilight building (slide 1).
     Same Google Apps Script feed as line-photos.js. */
  var LINE_PHOTO_API = "https://script.google.com/macros/s/AKfycbxaoMmeczPodUVdAGEVd0kReSUFE8LICZ166QBne9RhNW14EJVYBDWggZ-AKv2iXYkH/exec";
  var LINE_TODAY_MAX = 10;     // up to 10 of today's latest photos
  var LINE_FALLBACK_MAX = 6;   // if today has none: latest 6 live photos
  var LINE_REFRESH_MS = 5 * 60 * 1000;
  var LINE_DEFAULT_CAPTION = "ภาพกิจกรรมหอผู้ป่วยโรคหลอดเลือดสมอง";
  var LINE_SAFE_CAPTION = "กิจกรรมหอผู้ป่วยโรคหลอดเลือดสมอง";
  var INTERNAL_CAPTION_RE = /ยอดเวร|ETT|ประเภท\s*5|ประเภท\s*4|ประเภท\s*3|คงพยาบาล|รอจำหน่าย|พตส\.|เซ็นรับเงิน|เชนรับเงิน|ญาติเจ้าหน้าที่/i;
  function isInternalCaption(text) {
    var t = String(text == null ? "" : text);
    if (/\r|\n/.test(t)) return true;
    return INTERNAL_CAPTION_RE.test(t);
  }
  var lineActivity = [];       // [{ src, alt, label, today }]
  var lineActivityToday = false;

  function sbEsc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bkkDay(value) {
    if (value && typeof value === "object" && value.seconds) value = value.seconds * 1000;
    if (!value) return "";
    var d = new Date(value);
    if (isNaN(d.getTime())) return "";
    try {
      // en-CA gives YYYY-MM-DD
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
    } catch (e) {
      return new Date(d.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
    }
  }
  function lineTime(it) {
    var t = it.timestamp || it.date;
    if (t && typeof t === "object" && t.seconds) t = t.seconds * 1000;
    var n = t ? new Date(t).getTime() : 0;
    return isNaN(n) ? 0 : n;
  }
  function pickLineActivity(items) {
    var live = (Array.isArray(items) ? items : []).filter(function (it) {
      if (!it || !it.imageUrl || it.isStatic) return false;
      var cat = String(it.category || "").trim();
      // skip health-education sheets; the hero shows ward activity moments
      if (cat === "สุขศึกษา") return false;
      if (String(it.imageUrl).indexOf("assets/health-edu/") !== -1) return false;
      return true;
    }).map(function (it) {
      var url = String(it.imageUrl);
      if (it.fileId && url.indexOf("drive.google.com") !== -1 && url.indexOf("sz=") === -1) {
        url = "https://drive.google.com/thumbnail?id=" + encodeURIComponent(it.fileId) + "&sz=w1600";
      }
      return { it: it, url: url, t: lineTime(it), day: bkkDay(it.timestamp || it.date) };
    });
    // de-duplicate by image
    var seen = {};
    live = live.filter(function (x) { if (seen[x.url]) return false; seen[x.url] = 1; return true; });
    live.sort(function (a, b) { return b.t - a.t; });
    var today = bkkDay(Date.now());
    var todays = live.filter(function (x) { return x.day === today; });
    var chosen, isToday;
    if (todays.length) { chosen = todays.slice(0, LINE_TODAY_MAX); isToday = true; }
    else { chosen = live.slice(0, LINE_FALLBACK_MAX); isToday = false; }
    return {
      today: isToday,
      slides: chosen.map(function (x) {
        var cat = String(x.it.category || "ข่าวกิจกรรม").trim();
        var rawTitle = String(x.it.title || x.it.caption || "");
        var title = isInternalCaption(rawTitle) ? LINE_SAFE_CAPTION : rawTitle.trim();
        var detail = (title && title !== LINE_DEFAULT_CAPTION) ? title : cat;
        var prefix = isToday ? "ภาพกิจกรรมวันนี้" : "ภาพกิจกรรมล่าสุด";
        return {
          src: x.url,
          alt: prefix + " " + (title || cat),
          label: prefix + " · " + detail,
          activity: true
        };
      })
    };
  }
  function loadLineActivity() {
    if (!window.fetch) return;
    var url = LINE_PHOTO_API + "?_=" + Date.now();
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, 25000) : null;
    fetch(url, { method: "GET", redirect: "follow", cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (data) {
        if (!data || data.ok !== true || !Array.isArray(data.items)) return;
        var picked = pickLineActivity(data.items);
        lineActivity = picked.slides;
        lineActivityToday = picked.today;
        renderShowcase();
      })
      .catch(function () { /* keep the building slides; never break the hero */ })
      .then(function () { if (timer) clearTimeout(timer); });
  }

  function showcaseSlides() {
    var img = document.getElementById("heroPhotoImg");
    var list = [];
    if (img && img.getAttribute("src")) list.push({ src: img.getAttribute("src"), alt: img.alt || "ภาพหอผู้ป่วยโรคหลอดเลือดสมอง" });
    if (!list.length) {
      var bg = document.getElementById("heroDynamicBg");
      if (bg && bg.src) list.push({ src: bg.src, alt: "ภาพพื้นหลังหอผู้ป่วยโรคหลอดเลือดสมอง" });
    }
    if (lineActivity.length) {
      // Slide 1: signature twilight building, then today's live LINE activity photos
      lineActivity.forEach(function (s) { list.push(s); });
    } else {
      SHOWCASE_EXTRA.forEach(function (s) { list.push(s); });
    }
    return list;
  }
  function syncShowcaseUi() {
    var fig = document.getElementById("heroPhoto");
    if (!fig) return;
    fig.querySelectorAll(".sb-show-slide").forEach(function (f) { f.classList.toggle("is-active", +f.dataset.i === showcaseIdx); });
    fig.querySelectorAll(".sb-show-dot").forEach(function (d) {
      var on = +d.dataset.i === showcaseIdx;
      d.classList.toggle("is-active", on);
      if (on) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
  }
  function renderShowcase() {
    var fig = document.getElementById("heroPhoto");
    var stage = document.getElementById("sbShowStage");
    if (!fig || !stage) return;
    var slides = showcaseSlides();
    var sig = slides.map(function (s) { return s.src.length + ":" + s.src.slice(-40) + ":" + (s.label || ""); }).join("|");
    if (sig === showcaseSig) return;
    // keep showing the same photo if it is still in the list after new slides arrive
    var prevSlides = stage.querySelectorAll(".sb-show-slide");
    var prevActive = prevSlides[showcaseIdx] ? prevSlides[showcaseIdx].querySelector("img") : null;
    var prevSrc = prevActive ? prevActive.getAttribute("src") : "";
    showcaseSig = sig;
    var keep = -1;
    if (prevSrc) slides.forEach(function (s, i) { if (keep < 0 && s.src === prevSrc) keep = i; });
    showcaseIdx = keep >= 0 ? keep : 0;
    if (showcaseIdx >= slides.length) showcaseIdx = 0;
    stage.innerHTML = slides.map(function (s, i) {
      var cap = s.activity
        ? '<a class="sb-show-cap" href="#news" title="ดูภาพกิจกรรมทั้งหมด">' +
            '<span class="sb-show-cap-dot" aria-hidden="true"></span>' +
            '<span class="sb-show-cap-txt">' + sbEsc(s.label) + '</span>' +
            '<span class="sb-show-cap-more">ดูทั้งหมด <span aria-hidden="true">→</span></span>' +
          '</a>'
        : "";
      return '<div class="sb-show-slide' + (s.activity ? " is-activity" : "") + (i === showcaseIdx ? " is-active" : "") + '" data-i="' + i + '">' +
        '<img src="' + sbEsc(s.src) + '" alt="' + sbEsc(s.alt) + '" decoding="async"' + (s.activity ? ' loading="lazy"' : "") + '>' + cap + '</div>';
    }).join("");
    // if an activity photo fails to load, drop that slide quietly
    stage.querySelectorAll(".sb-show-slide.is-activity img").forEach(function (im) {
      im.addEventListener("error", function () {
        var src = im.getAttribute("src");
        lineActivity = lineActivity.filter(function (s) { return s.src !== src; });
        showcaseSig = "";
        renderShowcase();
      });
    });
    var dots = document.getElementById("sbShowDots");
    dots.innerHTML = slides.map(function (s, i) {
      return '<button type="button" class="sb-show-dot' + (i === showcaseIdx ? " is-active" : "") + '" data-i="' + i + '" aria-label="ภาพที่ ' + (i + 1) + '"></button>';
    }).join("");
    dots.classList.toggle("is-many", slides.length > 5);
    fig.classList.toggle("has-activity", lineActivity.length > 0);
    var multi = slides.length > 1;
    fig.querySelectorAll(".sb-show-nav").forEach(function (b) { b.hidden = !multi; });
    dots.hidden = !multi;
  }
  function goShowcase(i) {
    var n = showcaseSlides().length;
    showcaseIdx = (i + n) % n;
    syncShowcaseUi();
  }
  function startShowcaseAuto() {
    clearInterval(showcaseTimer);
    if (reduce) return;
    showcaseTimer = setInterval(function () {
      if (document.body.getAttribute("data-sb-view") !== "home" || document.hidden) return;
      var fig = document.getElementById("heroPhoto");
      if (fig && fig.matches(":hover")) return;
      if (showcaseSlides().length > 1) goShowcase(showcaseIdx + 1);
    }, 6000);
  }
  function buildShowcase() {
    var fig = document.getElementById("heroPhoto");
    var img = document.getElementById("heroPhotoImg");
    if (!fig || !img || fig.dataset.sbShowcase) return;
    fig.dataset.sbShowcase = "1";
    fig.classList.add("sb-showcase");
    fig.setAttribute("aria-roledescription", "สไลด์ภาพ");
    var stage = document.createElement("div");
    stage.className = "sb-show-stage";
    stage.id = "sbShowStage";
    fig.appendChild(stage);
    fig.insertAdjacentHTML("beforeend",
      '<button type="button" class="sb-show-nav sb-show-prev" aria-label="ภาพก่อนหน้า">\u2039</button>' +
      '<button type="button" class="sb-show-nav sb-show-next" aria-label="ภาพถัดไป">\u203A</button>' +
      '<div class="sb-show-dots" id="sbShowDots"></div>');
    // If admin has no hero photo, still show the building showcase with the fallback slide
    if (fig.hidden) { fig.hidden = false; fig.dataset.sbFallback = "1"; }
    renderShowcase();
    fig.querySelector(".sb-show-prev").addEventListener("click", function () { goShowcase(showcaseIdx - 1); startShowcaseAuto(); });
    fig.querySelector(".sb-show-next").addEventListener("click", function () { goShowcase(showcaseIdx + 1); startShowcaseAuto(); });
    document.getElementById("sbShowDots").addEventListener("click", function (e) {
      var d = e.target.closest(".sb-show-dot"); if (d) { goShowcase(+d.dataset.i); startShowcaseAuto(); }
    });
    new MutationObserver(function () {
      if (fig.hidden && img.getAttribute("src")) fig.hidden = false;
      renderShowcase();
    }).observe(img, { attributes: true, attributeFilter: ["src"] });
    new MutationObserver(function () {
      if (fig.hidden && fig.dataset.sbFallback === "1") fig.hidden = false;
    }).observe(fig, { attributes: true, attributeFilter: ["hidden"] });
    startShowcaseAuto();
    loadLineActivity();
    setInterval(function () { if (!document.hidden) loadLineActivity(); }, LINE_REFRESH_MS);
  }

  function tagSections() {
    Object.keys(SECTION_VIEWS).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.setAttribute("data-sb-views", SECTION_VIEWS[id]);
    });
    var mq = document.querySelector(".welcome-marquee");
    if (mq) mq.setAttribute("data-sb-views", "home");
  }

  function setActive(view) {
    document.querySelectorAll("[data-sb-cat]").forEach(function (el) {
      if (el.classList.contains("sb-brand")) return;
      var on = el.getAttribute("data-sb-cat") === view;
      el.classList.toggle("is-active", on);
      if (on) el.setAttribute("aria-current", "page"); else el.removeAttribute("aria-current");
    });
    // keep active pill visible in horizontal bar
    var pill = document.querySelector('.sb-pill[data-sb-cat="' + view + '"]');
    if (pill && pill.scrollIntoView && window.innerWidth < 960) {
      try { pill.scrollIntoView({ behavior: reduce ? "auto" : "smooth", inline: "center", block: "nearest" }); } catch (e) {}
    }
  }

  function refreshLayout() {
    // Chart.js / responsive widgets recalc when they were hidden
    [30, 250, 700].forEach(function (ms) {
      setTimeout(function () {
        window.dispatchEvent(new Event("resize"));
        if (window.Chart && window.Chart.instances) {
          try {
            var inst = window.Chart.instances;
            Object.keys(inst).forEach(function (k) { if (inst[k] && inst[k].resize) inst[k].resize(); });
          } catch (e) {}
        }
      }, ms);
    });
  }

  function scrollTop() {
    try { window.scrollTo({ top: 0, left: 0, behavior: "auto" }); } catch (e) { window.scrollTo(0, 0); }
  }

  function showView(view, opts) {
    opts = opts || {};
    if (!SECTION_VIEWS || !view) view = "home";
    var changed = current !== view;
    current = view;
    document.body.setAttribute("data-sb-view", view);
    setActive(view);
    if (changed && !reduce) {
      document.body.classList.remove("sb-switching");
      void document.body.offsetWidth;
      document.body.classList.add("sb-switching");
    }
    if (opts.scrollTo) {
      var target = document.getElementById(opts.scrollTo) || document.querySelector(opts.scrollTo);
      if (target) {
        setTimeout(function () { target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }, 40);
      } else scrollTop();
    } else if (opts.keepScroll !== true) {
      scrollTop();
    }
    refreshLayout();
    closeDrawer();
  }

  function parseHash(hash) {
    var h = (hash || "").replace(/^#/, "");
    if (!h) return { view: "home", anchor: null };
    var id = h;
    try { id = decodeURIComponent(h); } catch (e) {}
    var view = VIEW_OF[id];
    if (view) {
      // deep subsection anchors scroll to the element; category roots go to top
      var sub = (id === "orientation-map" || id === "befast" || id === "video") ? id : null;
      return { view: view, anchor: sub };
    }
    var el = document.getElementById(id);
    if (el) {
      var host = el.closest("[data-sb-views]");
      if (host) return { view: host.getAttribute("data-sb-views").split(/\s+/)[0], anchor: id };
    }
    return { view: "home", anchor: null };
  }

  function applyHash(keepScrollIfSame) {
    var p = parseHash(location.hash);
    showView(p.view, { scrollTo: p.anchor, keepScroll: keepScrollIfSame && p.view === current && !p.anchor });
  }

  function openDrawer() {
    document.body.classList.add("sb-drawer-open");
    var b = document.getElementById("sbBurger");
    if (b) b.setAttribute("aria-expanded", "true");
  }
  function closeDrawer() {
    if (!document.body.classList.contains("sb-drawer-open")) return;
    document.body.classList.remove("sb-drawer-open");
    var b = document.getElementById("sbBurger");
    if (b) b.setAttribute("aria-expanded", "false");
  }

  function syncStatus() {
    var pill = document.getElementById("statusPill");
    var box = document.getElementById("sbStatus");
    var txt = document.getElementById("sbStatusText");
    if (!pill || !box || !txt) return;
    box.setAttribute("data-state", pill.getAttribute("data-state") || "");
    var src = document.getElementById("statusText");
    txt.textContent = src ? src.textContent : "";
  }

  function updateCounts() {
    var newsEl = document.querySelector('[data-sb-count="news"]');
    if (newsEl) {
      var lp = document.querySelectorAll("#lineActivityBlock .lp-card, #lineActivityBlock figure, #lineActivityBlock .lp-item").length;
      var he = document.querySelectorAll('#lineActivityBlock img[src*="health-edu"], #news img[src*="health-edu"]').length;
      var n = document.querySelectorAll("#newsGrid > *").length;
      var total = lp || 0;
      if (total > 0) newsEl.textContent = total + " ภาพ";
    }
    var staffEl = document.querySelector('[data-sb-count="staff"]');
    if (staffEl) {
      var m = document.querySelectorAll("#staffGallery img").length;
      // keep 45 อัตรา text (official roster count) — do not override with gallery image count
    }
  }


  /* Phanom Rung gold line-art watermark + Like pill + copyright line (local preview) */
  var PHANOM_SVG = "assets/phanom_rung_lineart.svg";
  function buildHeritage() {
    var hero = document.getElementById("hero");
    if (hero && !hero.querySelector(".sb-phanom")) {
      var wm = document.createElement("div");
      wm.className = "sb-phanom";
      wm.setAttribute("aria-hidden", "true");
      wm.innerHTML = '<img src="' + PHANOM_SVG + '" alt="" decoding="async">';
      var overlay = hero.querySelector(".hero-bg-overlay");
      if (overlay && overlay.nextSibling) hero.insertBefore(wm, overlay.nextSibling);
      else hero.appendChild(wm);
    }
    var fig = document.getElementById("heroPhoto");
    if (fig && !fig.querySelector(".sb-credit")) {
      var cr = document.createElement("span");
      cr.className = "sb-credit";
      cr.setAttribute("aria-hidden", "true");
      cr.textContent = "\u00A9 Stroke Unit BRH";
      fig.appendChild(cr);
    }
    var cta = document.querySelector(".hero-cta");
    if (cta && !document.getElementById("sbLike")) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sb-like";
      b.id = "sbLike";
      b.innerHTML = '<span class="sb-like-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M12 20.5s-7.2-4.4-9.3-8.6C1.2 8.8 2.8 5.5 6.1 5.2c1.9-.2 3.6.8 4.6 2.3.3.4.9.4 1.2 0 1-1.5 2.7-2.5 4.6-2.3 3.3.3 4.9 3.6 3.4 6.7-2.1 4.2-9.3 8.6-9.3 8.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg></span>' +
        '<span class="sb-like-txt">\u0e01\u0e14\u0e44\u0e25\u0e04\u0e4c / \u0e2a\u0e48\u0e07\u0e01\u0e33\u0e25\u0e31\u0e07\u0e43\u0e08</span>' +
        '<span class="sb-like-count" id="sbLikeCount">0</span>';
      cta.appendChild(b);
      var liked = false, count = 0;
      try { liked = localStorage.getItem("sbLikePreview") === "1"; count = +(localStorage.getItem("sbLikePreviewCount") || "0") || 0; } catch (e) {}
      function paint() {
        b.classList.toggle("is-liked", liked);
        b.setAttribute("aria-pressed", liked ? "true" : "false");
        b.setAttribute("aria-label", liked ? "\u0e02\u0e2d\u0e1a\u0e04\u0e38\u0e13\u0e17\u0e35\u0e48\u0e2a\u0e48\u0e07\u0e01\u0e33\u0e25\u0e31\u0e07\u0e43\u0e08" : "\u0e01\u0e14\u0e44\u0e25\u0e04\u0e4c / \u0e2a\u0e48\u0e07\u0e01\u0e33\u0e25\u0e31\u0e07\u0e43\u0e08");
        b.querySelector(".sb-like-txt").textContent = liked ? "\u0e02\u0e2d\u0e1a\u0e04\u0e38\u0e13\u0e17\u0e35\u0e48\u0e2a\u0e48\u0e07\u0e01\u0e33\u0e25\u0e31\u0e07\u0e43\u0e08" : "\u0e01\u0e14\u0e44\u0e25\u0e04\u0e4c / \u0e2a\u0e48\u0e07\u0e01\u0e33\u0e25\u0e31\u0e07\u0e43\u0e08";
        document.getElementById("sbLikeCount").textContent = String(count);
      }
      b.addEventListener("click", function () {
        liked = !liked;
        count = Math.max(0, count + (liked ? 1 : -1));
        try { localStorage.setItem("sbLikePreview", liked ? "1" : "0"); localStorage.setItem("sbLikePreviewCount", String(count)); } catch (e) {}
        b.classList.remove("is-pop"); void b.offsetWidth; b.classList.add("is-pop");
        paint();
      });
      paint();
    }
    var fb = document.querySelector(".footer-bottom");
    if (fb && !fb.querySelector(".sb-copy")) {
      var first = fb.querySelector("span");
      var line = document.createElement("span");
      line.className = "sb-copy";
      line.innerHTML = '<img class="sb-copy-crest" src="' + PHANOM_SVG + '" alt="" aria-hidden="true">' +
        '<span>\u00A9 2569 \u0e2b\u0e2d\u0e1c\u0e39\u0e49\u0e1b\u0e48\u0e27\u0e22\u0e42\u0e23\u0e04\u0e2b\u0e25\u0e2d\u0e14\u0e40\u0e25\u0e37\u0e2d\u0e14\u0e2a\u0e21\u0e2d\u0e07 (Stroke Unit) \u0e42\u0e23\u0e07\u0e1e\u0e22\u0e32\u0e1a\u0e32\u0e25\u0e1a\u0e38\u0e23\u0e35\u0e23\u0e31\u0e21\u0e22\u0e4c \u00B7 \u0e2a\u0e07\u0e27\u0e19\u0e25\u0e34\u0e02\u0e2a\u0e34\u0e17\u0e18\u0e34\u0e4c</span>';
      if (first) first.replaceWith(line); else fb.insertBefore(line, fb.firstChild);
    }
    var foot = document.querySelector(".sb-side .sb-foot");
    if (foot && !foot.querySelector(".sb-crest")) {
      var crest = document.createElement("div");
      crest.className = "sb-crest";
      crest.innerHTML = '<img src="' + PHANOM_SVG + '" alt="" aria-hidden="true"><span>\u0e1b\u0e23\u0e32\u0e2a\u0e32\u0e17\u0e2b\u0e34\u0e19\u0e1e\u0e19\u0e21\u0e23\u0e38\u0e49\u0e07 \u00B7 \u0e1a\u0e38\u0e23\u0e35\u0e23\u0e31\u0e21\u0e22\u0e4c</span>';
      foot.insertBefore(crest, foot.firstChild);
    }
  }


  /* ===== Ambient classical piano (Erik Satie · Gymnopédie No. 1, public domain) + Time is Brain badge ===== */
  var AMB_KEY = "brh_ambient_music_muted";
  var AMB_SRC = "assets/audio/classical-piano.mp3";
  var AMB_VOL = 0.23;
  var ambAudio = null, ambPlaying = false, ambStarted = false, ambFadeTimer = null, ambPausedByMedia = false;

  function ambMutedPref() { try { return localStorage.getItem(AMB_KEY) === "1"; } catch (e) { return false; } }
  function ambSetPref(m) { try { localStorage.setItem(AMB_KEY, m ? "1" : "0"); } catch (e) {} }

  function ambWave() {
    return '<span class="sb-amb-ico" aria-hidden="true">' +
      '<svg class="sb-amb-note" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>' +
      '<span class="sb-amb-wave"><i></i><i></i><i></i></span></span>';
  }

  function ambPaint() {
    var btns = document.querySelectorAll(".sb-amb");
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      b.classList.toggle("is-playing", ambPlaying);
      b.setAttribute("aria-pressed", ambPlaying ? "true" : "false");
      b.setAttribute("aria-label", ambPlaying ? "\u0e1b\u0e34\u0e14\u0e40\u0e1e\u0e25\u0e07\u0e04\u0e25\u0e2d\u0e04\u0e25\u0e32\u0e2a\u0e2a\u0e34\u0e04" : "\u0e40\u0e1b\u0e34\u0e14\u0e40\u0e1e\u0e25\u0e07\u0e04\u0e25\u0e2d\u0e04\u0e25\u0e32\u0e2a\u0e2a\u0e34\u0e04");
      b.title = ambPlaying ? "\u0e1b\u0e34\u0e14\u0e40\u0e2a\u0e35\u0e22\u0e07\u0e40\u0e1e\u0e25\u0e07" : "\u0e40\u0e1b\u0e25\u0e07\u0e04\u0e25\u0e2d \u00b7 \u0e04\u0e25\u0e32\u0e2a\u0e2a\u0e34\u0e04";
      var t = b.querySelector(".sb-amb-txt");
      if (t) t.textContent = ambPlaying ? "\u0e1b\u0e34\u0e14\u0e40\u0e2a\u0e35\u0e22\u0e07\u0e40\u0e1e\u0e25\u0e07" : "\u0e40\u0e1e\u0e25\u0e07\u0e04\u0e25\u0e2d \u00b7 \u0e04\u0e25\u0e32\u0e2a\u0e2a\u0e34\u0e04";
      var s = b.querySelector(".sb-amb-sub");
      if (s) s.textContent = ambPlaying ? "Gymnop\u00e9die No. 1 \u00b7 Satie" : "\u0e41\u0e15\u0e30\u0e40\u0e1e\u0e37\u0e48\u0e2d\u0e40\u0e1b\u0e34\u0e14\u0e40\u0e1e\u0e25\u0e07";
    }
  }

  function ambEnsure() {
    if (ambAudio) return ambAudio;
    ambAudio = new Audio(AMB_SRC);
    ambAudio.loop = true;
    ambAudio.preload = "none";
    ambAudio.volume = 0;
    ambAudio.setAttribute("data-sb-ambient", "1");
    return ambAudio;
  }

  function ambFade(to, ms, done) {
    var a = ambEnsure();
    if (ambFadeTimer) { clearInterval(ambFadeTimer); ambFadeTimer = null; }
    var from = a.volume, t0 = Date.now();
    if (reduce || ms <= 0) { a.volume = to; if (done) done(); return; }
    ambFadeTimer = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      a.volume = Math.max(0, Math.min(1, from + (to - from) * e));
      if (k >= 1) { clearInterval(ambFadeTimer); ambFadeTimer = null; if (done) done(); }
    }, 40);
  }

  function ambPlay() {
    var a = ambEnsure();
    ambPausedByMedia = false;
    var p;
    try { p = a.play(); } catch (e) { return; }
    ambPlaying = true; ambStarted = true;
    ambPaint();
    ambFade(AMB_VOL, 1200);
    if (p && p.catch) p.catch(function () { ambPlaying = false; ambPaint(); });
  }

  function ambPause(fade) {
    if (!ambAudio) { ambPlaying = false; ambPaint(); return; }
    var a = ambAudio;
    ambPlaying = false; ambPaint();
    if (fade === false) { if (ambFadeTimer) clearInterval(ambFadeTimer); a.pause(); return; }
    ambFade(0, 450, function () { if (!ambPlaying) a.pause(); });
  }

  function ambBuildUI() {
    // Desktop sidebar: above the Phanom Rung crest in the bottom utility area
    var foot = document.querySelector(".sb-side .sb-foot");
    if (foot && !foot.querySelector(".sb-amb")) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "sb-amb sb-amb-side";
      b.innerHTML = ambWave() + '<span class="sb-amb-label"><span class="sb-amb-txt"></span><small class="sb-amb-sub"></small></span>';
      var crest = foot.querySelector(".sb-crest");
      foot.insertBefore(b, crest || foot.firstChild);
    }
    // Mobile sticky top bar: next to the burger / brand area
    var navRight = document.querySelector(".nav .nav-right");
    if (navRight && !navRight.querySelector(".sb-amb")) {
      var m = document.createElement("button");
      m.type = "button";
      m.className = "sb-amb sb-amb-mobile";
      m.innerHTML = ambWave();
      var burger = navRight.querySelector(".sb-burger");
      if (burger) navRight.insertBefore(m, burger); else navRight.appendChild(m);
    }
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".sb-amb");
      if (!btn) return;
      e.preventDefault();
      if (ambPlaying) { ambSetPref(true); ambPause(true); }
      else { ambSetPref(false); ambPlay(); }
    });
    ambPaint();
  }

  function ambArmAutoStart() {
    var evs = ["pointerdown", "touchend", "click", "keydown"];
    function onFirst(e) {
      if (e.target && e.target.closest && e.target.closest(".sb-amb")) return; // toggle handles itself
      evs.forEach(function (n) { window.removeEventListener(n, onFirst, true); });
      if (ambStarted || ambMutedPref() || ambPausedByMedia) return;
      // don't start if this very interaction is opening the ward video
      if (e.target && e.target.closest && ambIsMediaTarget(e.target)) { return; }
      ambPlay();
    }
    evs.forEach(function (n) { window.addEventListener(n, onFirst, true); });
  }

  function ambIsMediaTarget(t) {
    if (!t || !t.closest) return false;
    return !!t.closest('#videoFrame, .video-shell, .video-placeholder, iframe, video, a[href="#video"], [data-video]');
  }

  function ambPauseForMedia() {
    if (ambPlaying) { ambPausedByMedia = true; ambPause(true); }
  }

  function ambWatchMedia() {
    document.addEventListener("play", function (e) {
      var t = e.target;
      if (t && t !== ambAudio && (t.tagName === "VIDEO" || t.tagName === "AUDIO")) ambPauseForMedia();
    }, true);
    document.addEventListener("click", function (e) {
      if (ambIsMediaTarget(e.target)) ambPauseForMedia();
    }, true);
    document.addEventListener("pointerdown", function (e) {
      if (ambIsMediaTarget(e.target)) ambPauseForMedia();
    }, true);
    // Clicking inside a YouTube iframe moves focus to the iframe (window blur)
    window.addEventListener("blur", function () {
      setTimeout(function () {
        var a = document.activeElement;
        if (a && a.tagName === "IFRAME") ambPauseForMedia();
      }, 0);
    });
  }

  function buildTimeIsBrain() {
    var row = document.querySelector(".hero .badge-row");
    if (!row || row.querySelector(".sb-tib")) return;
    var b = document.createElement("span");
    b.className = "badge sb-tib";
    b.innerHTML = '<span class="sb-tib-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5"/><path d="M9.5 2.5h5"/></svg></span>' +
      '<span class="sb-tib-txt">TIME IS BRAIN</span><span class="sb-tib-dot" aria-hidden="true"></span>';
    row.appendChild(b);
  }

  function buildAmbient() {
    buildTimeIsBrain();
    ambBuildUI();
    ambArmAutoStart();
    ambWatchMedia();
  }

  function init() {
    tagSections();
    buildUI();
    buildExplore();
    buildShowcase();
    buildHeritage();
    buildAmbient();
    document.body.classList.add("sb-on");
    document.documentElement.classList.add("sb-on");

    // collapse
    var col = document.getElementById("sbCollapse");
    try { if (localStorage.getItem("sbCollapsed") === "1") document.body.classList.add("sb-collapsed"); } catch (e) {}
    if (col) {
      col.setAttribute("aria-expanded", document.body.classList.contains("sb-collapsed") ? "false" : "true");
      col.addEventListener("click", function () {
        var c = document.body.classList.toggle("sb-collapsed");
        col.setAttribute("aria-expanded", c ? "false" : "true");
        try { localStorage.setItem("sbCollapsed", c ? "1" : "0"); } catch (e) {}
        refreshLayout();
      });
    }

    var burger = document.getElementById("sbBurger");
    if (burger) burger.addEventListener("click", function () {
      if (document.body.classList.contains("sb-drawer-open")) closeDrawer(); else openDrawer();
    });
    var dc = document.getElementById("sbDrawerClose");
    if (dc) dc.addEventListener("click", closeDrawer);
    var bd = document.getElementById("sbBackdrop");
    if (bd) bd.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawer(); });

    // Intercept in-page anchor links (hero buttons, footer links, sidebar, pills, cards)
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href === "#") return;
      var p = parseHash(href);
      e.preventDefault();
      if (location.hash !== href) {
        try { history.pushState(null, "", href); } catch (err) { location.hash = href; }
      }
      showView(p.view, { scrollTo: p.anchor });
    }, true);

    window.addEventListener("hashchange", function () { applyHash(false); });
    window.addEventListener("popstate", function () { applyHash(false); });

    // Mascot assistant shortcuts scroll to sections; make sure the right category is visible first
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".stk-act");
      if (!btn) return;
      var idx = +btn.dataset.idx;
      var map = ["kpi", "kpi", "kpi", "kpi", "home"];
      // ACTIONS order: kpi, orientation-map, orientation-map rules, befast, footer
      var view = idx === 4 ? current : map[idx];
      if (idx === 4) {
        // footer is on every tab; scroll there after card closes
        setTimeout(function () {
          var f = document.querySelector(".footer");
          if (f) f.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }, 120);
        return;
      }
      if (view && view !== current) showView(view, { keepScroll: true });
    }, true);

    // status pill mirror
    var pill = document.getElementById("statusPill");
    if (pill) {
      new MutationObserver(syncStatus).observe(pill, { attributes: true, childList: true, subtree: true, attributeFilter: ["data-state"] });
      syncStatus();
    }

    applyHash(false);
    if (!location.hash) scrollTop();

    setTimeout(updateCounts, 2500);
    setTimeout(updateCounts, 6000);
    var lpBlock = document.getElementById("lineActivityBlock");
    if (lpBlock) new MutationObserver(function () { updateCounts(); }).observe(lpBlock, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
