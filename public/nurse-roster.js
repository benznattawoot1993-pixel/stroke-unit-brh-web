/* =========================================================
   ตารางเวรพยาบาล — มุมมองในสมุดนัมเบอร์ · Stroke Unit BRH
   ข้อมูลเวรในไฟล์นี้เป็น "ข้อมูลตัวอย่าง" (สร้างจากสูตรคงที่) ยังไม่ใช่ตารางเวรจริง
   รูปต้นฉบับตารางเวรจริง: assets/roster/roster_2569_12.jpg
   ========================================================= */
(function () {
  "use strict";

  var THEME_KEY = "nbTheme";
  var VIEW_KEY = "nbView";
  var ROSTER_IMG = "assets/roster/roster_2569_12.jpg";
  var TH_MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
  var TH_MONTHS_SHORT = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  var TH_DAYS = ["วันอาทิตย์","วันจันทร์","วันอังคาร","วันพุธ","วันพฤหัสบดี","วันศุกร์","วันเสาร์"];
  var TH_DAYS_SHORT = ["อา","จ","อ","พ","พฤ","ศ","ส"];

  // รายชื่อจากตารางเวรเดือนธันวาคม 2569 (36 คน)
  var NURSES = [
    "น.ส.วิไลพร คำจันทร์วงศ์", "นางสุธีรญา พันธุ์ธนาวัฒน์", "น.ส.เอื้ออารีย์ ศรีมูล", "นางชุติมาพร คำมณี",
    "น.ส.ลัดดาวัลย์ มูลมะณี", "น.ส.ชนนิกานต์ แก้วเรือง", "น.ส.ชุติมา พระโสภา", "น.ส.ปรียา แปลงดี",
    "น.ส.ณัฐอร นาสมบัติ", "น.ส.เกตุวดี สุวรรณพิงคา", "นายธรรมนาถ จรดรัมย์", "นายณัฐวุฒิ รังกลิ่น",
    "น.ส.นุชฎา ยมไธสง", "น.ส.สุพัตรา กระแสจันทร์", "น.ส.สุภัทรา หอมทวล", "นายภานุมาส ประสานรัมย์",
    "น.ส.คาราวดี นิธิมงคล", "น.ส.ศิริญญา จันทร์บุบผา", "น.ส.อรณิชา ดวงเกิด", "น.ส.เบญจวรรณ จินันทูยา",
    "นายโยธารักษ์ ปริยปรัง", "น.ส.สร้อยสุดา เจริญคุณ", "น.ส.สินินนาด พงษ์บรรเทา", "น.ส.รัชฎาภรณ์ สิมสาร",
    "น.ส.ณัฐมล โพธินาแค", "น.ส.พรสินี เกวรัมย์", "น.ส.ศรุตา ดีล้ำ", "น.ส.หรรษา ทรงศรี",
    "น.ส.ปนัดดา บุญมั่น", "น.ส.กุสุมา ล้อมไธสง", "น.ส.ปนัดดา เกียงเดิน", "น.ส.กชกร อ่อนอั้ว",
    "น.ส.กันติยา วะระเชน", "น.ส.หยดน้ำ ภูมิไธสง", "น.ส.นันติญา อัฐแป", "น.ส.วิชุดา กองทอง"
  ];
  var PHOTOS = [
    ["สุธีรญา", "02"], ["เอื้ออารีย์", "03"], ["ชุติมาพร", "04"], ["ลัดดาวัลย์", "05"],
    ["ชนนิกานต์", "06"], ["ชุติมา", "07"], ["ปรียา", "08"], ["ณัฐอร", "09"], ["เกตุวดี", "10"],
    ["ธรรมนาถ", "12"], ["ณัฐวุฒิ", "13"], ["สุพัตรา", "14"], ["สุภัทรา", "15"], ["ภานุมาส", "16"],
    ["คาราวดี", "17"], ["ศิริญญา", "18"], ["อรณิชา", "19"], ["โยธารักษ์", "20"], ["สร้อยสุดา", "21"],
    ["สินินนาด", "22"], ["รัชฎาภรณ์", "23"], ["ณัฐมล", "24"], ["พรสินี", "25"], ["ศรุตา", "26"],
    ["หรรษา", "27"], ["บุญมั่น", "28"], ["กุสุมา", "29"], ["เกียงเดิน", "30"], ["กชกร", "31"],
    ["กันติยา", "32"], ["หยดน้ำ", "33"], ["นันติญา", "34"], ["วิชุดา", "35"]
  ];
  var PASTEL = ["#F8D7E8", "#FDE7C7", "#D9F2E3", "#D9E8FB", "#E7DDF8", "#FBE3D6", "#E4F4C9", "#F7D6D6"];

  /* ---------- ข้อมูลตัวอย่าง ธันวาคม 2569 (deterministic) ---------- */
  var SAMPLE_MONTH = "2026-12";
  var PATTERN = ["ด","ด","off","ช","ช","บ","บ","ด","ด","ช","(ช)","off","บ","ด","ด","ช","ช","บ","บ","off","ด","ช","บ","ด","ช","บ","ด","ด","ช","บ","off"];
  var OVERRIDES = {
    11: { 27: "ด" },
    7:  { 27: "ด/บ" },
    26: { 27: "(ช)" },
    2:  { 27: "(ช)" },
    16: { 27: "ปช" },
    32: { 27: "(บ)" }
  };
  function sampleCode(nIdx, day) {
    var o = OVERRIDES[nIdx];
    if (o && o[day]) return o[day];
    return PATTERN[(day - 1 + nIdx * 5) % PATTERN.length];
  }
  function hasRoster(monthKey) { return monthKey === SAMPLE_MONTH; }
  function codeOf(nIdx, iso) {
    if (!iso || iso.slice(0, 7) !== SAMPLE_MONTH) return "";
    return sampleCode(nIdx, Number(iso.slice(8, 10)));
  }
  function inNight(c) { return c.indexOf("ด") !== -1; }
  function inMorning(c) { return c.indexOf("ช") !== -1; }
  function inAfternoon(c) { return c.indexOf("บ") !== -1 && c !== "ปช"; }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function bangkokNow() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var m = {};
    parts.forEach(function (p) { m[p.type] = p.value; });
    var hour = Number(m.hour);
    var shift = hour < 8 ? "night" : hour < 16 ? "morning" : "afternoon";
    return { iso: m.year + "-" + m.month + "-" + m.day, hour: hour, minute: Number(m.minute), shift: shift };
  }
  function dowOf(iso) { return new Date(iso + "T12:00:00+07:00").getDay(); }
  function daysInMonth(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
  function photoOf(name) {
    if (!name) return "";
    if (name.indexOf("ปนัดดา") !== -1 && name.indexOf("บุญมั่น") === -1 && name.indexOf("เกียงเดิน") === -1) return "";
    for (var i = 0; i < PHOTOS.length; i++) if (name.indexOf(PHOTOS[i][0]) !== -1) return "assets/staff/staff_" + PHOTOS[i][1] + ".webp";
    return "";
  }
  function avatar(name, size, cls) {
    var dim = "width:" + size + "px;height:" + size + "px";
    var p = photoOf(name);
    if (p) return '<img class="nr-av ' + (cls || "") + '" src="' + p + '" alt="" loading="lazy" style="' + dim + '">';
    var s = String(name || "").replace(/^(น\.ส\.|นาง|นาย)\s*/, "").trim();
    var bg = PASTEL[Array.from(name).reduce(function (a, c) { return a + c.charCodeAt(0); }, 0) % PASTEL.length];
    return '<span class="nr-av nr-av-ini ' + (cls || "") + '" style="' + dim + ';background:' + bg + '">' + esc(s.charAt(0) || "·") + "</span>";
  }
  function codeClass(c) {
    if (!c) return "c-o";
    if (/^\(.*\)$/.test(c)) return "c-ot";
    if (c === "off") return "c-o";
    if (c.indexOf("ด") !== -1) return "c-d";
    if (c.indexOf("ช") !== -1) return "c-m";
    if (c.indexOf("บ") !== -1) return "c-a";
    return "c-o";
  }
  function codeLabel(c) {
    if (c === "off") return "หยุด";
    if (/^\(.*\)$/.test(c)) return "OT";
    if (c === "ด/บ") return "ด+บ";
    if (c === "ปช") return "ปกติ";
    if (c === "ด") return "ดึก";
    if (c === "ช") return "เช้า";
    if (c === "บ") return "บ่าย";
    return "";
  }
  function shortName(n) { return n; }

  /* ---------- state ---------- */
  var state = {
    view: "book",
    theme: "dark",
    nurse: 11,
    selIso: "",
    monthKey: "",
    menuOpen: false,
    modal: "",
    zoom: 1
  };
  try {
    var t = localStorage.getItem(THEME_KEY);
    if (t === "light" || t === "dark") state.theme = t;
    var v = sessionStorage.getItem(VIEW_KEY);
    if (v === "roster" || v === "book") state.view = v;
    var nn = Number(localStorage.getItem("nrNurse"));
    if (nn >= 0 && nn < NURSES.length && localStorage.getItem("nrNurse") !== null) state.nurse = nn;
  } catch (e) {}

  function save(k, val) { try { localStorage.setItem(k, val); } catch (e) {} }

  function ensureDates() {
    var now = bangkokNow();
    if (!state.selIso) state.selIso = now.iso;
    if (!state.monthKey) state.monthKey = state.selIso.slice(0, 7);
  }

  /* ---------- theme ---------- */
  function applyTheme() {
    var host = document.getElementById("number-book");
    if (!host) return;
    host.classList.toggle("nb-dark", state.theme === "dark");
    host.classList.toggle("nb-light", state.theme !== "dark");
    host.setAttribute("data-nb-theme", state.theme);
  }

  /* ---------- rendering ---------- */
  var ICO_MOON = '<svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="#F8E3B4"/></svg>';
  var ICO_SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 18h18"/><path d="M6.5 18a5.5 5.5 0 0 1 11 0"/><path d="M12 6V3.5M5 9 3.4 7.4M19 9l1.6-1.6"/></svg>';
  var ICO_SUNSET = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M2 19h20"/><path d="M6 19a6 6 0 0 1 12 0"/><path d="M12 8V5M4.5 11 3 9.5M19.5 11 21 9.5"/></svg>';

  function barHtml() {
    var roster = state.view === "roster";
    return '<div class="nr-bar" role="toolbar" aria-label="สลับมุมมองสมุดนัมเบอร์">' +
      '<div class="nr-seg" role="tablist">' +
        '<button type="button" role="tab" class="' + (!roster ? "on" : "") + '" data-nr="view" data-view="book" aria-selected="' + (!roster) + '"><span class="dot"></span>📖 สมุดนัมเบอร์</button>' +
        '<button type="button" role="tab" class="' + (roster ? "on" : "") + '" data-nr="view" data-view="roster" aria-selected="' + roster + '"><span class="dot"></span>🗓️ ตารางเวรพยาบาล</button>' +
      "</div>" +
      '<div class="nr-sp"></div>' +
      (roster ? '<span class="nr-sample">ข้อมูลตัวอย่าง · รอนำเข้าไฟล์ตารางเวรจริง (Excel/CSV)</span>' : "") +
      '<div class="nr-mode" role="group" aria-label="โหมดสี">' +
        '<button type="button" class="' + (state.theme !== "dark" ? "on" : "") + '" data-nr="theme" data-theme="light" aria-pressed="' + (state.theme !== "dark") + '">☀️ โหมดสว่าง</button>' +
        '<button type="button" class="' + (state.theme === "dark" ? "on" : "") + '" data-nr="theme" data-theme="dark" aria-pressed="' + (state.theme === "dark") + '">🌙 โหมดมืด</button>' +
      "</div>" +
      (roster ? '<button type="button" class="nr-act gold" data-nr="matrix">📋 ตารางรวมทั้งเดือน</button>' +
                '<button type="button" class="nr-act" data-nr="photo">🖼️ ดูรูปต้นฉบับ</button>' : "") +
    "</div>";
  }

  function summary(nIdx, monthKey) {
    var y = Number(monthKey.slice(0, 4)), m = Number(monthKey.slice(5, 7));
    var n = daysInMonth(y, m), s = { d: 0, m: 0, a: 0, o: 0 };
    if (!hasRoster(monthKey)) return null;
    for (var d = 1; d <= n; d++) {
      var c = sampleCode(nIdx, d);
      if (c === "off") { s.o++; continue; }
      if (inNight(c)) s.d++;
      if (inMorning(c)) s.m++;
      if (inAfternoon(c)) s.a++;
    }
    return s;
  }

  function nurseMenuHtml() {
    if (!state.menuOpen) return "";
    return '<div class="nr-menu" role="listbox">' + NURSES.map(function (n, i) {
      return '<button type="button" role="option" class="nr-opt' + (i === state.nurse ? " on" : "") + '" data-nr="nurse" data-idx="' + i + '" aria-selected="' + (i === state.nurse) + '">' +
        avatar(n, 28) + "<span>" + esc(n) + "</span></button>";
    }).join("") + "</div>";
  }

  function leftHtml() {
    ensureDates();
    var now = bangkokNow();
    var mk = state.monthKey;
    var y = Number(mk.slice(0, 4)), m = Number(mk.slice(5, 7));
    var name = NURSES[state.nurse];
    var sum = summary(state.nurse, mk);
    var h = '<div class="nr-page nr-left"><div class="nr-lp">' +
      '<div class="nr-kicker">ตารางเวรพยาบาล · STROKE UNIT</div>' +
      '<div class="nr-calhead"><div><h3>ปฏิทินเวรของฉัน</h3><div class="nr-sub">แสดงเวรของพยาบาลที่เลือก · กดวันเพื่อดูรายชื่อทั้งเวร</div></div>' +
      '<div class="nr-monthnav"><button type="button" data-nr="prev-month" aria-label="เดือนก่อนหน้า">‹</button><b>' + TH_MONTHS[m - 1] + " " + (y + 543) + '</b><button type="button" data-nr="next-month" aria-label="เดือนถัดไป">›</button></div></div>' +
      '<div class="nr-filter"><div class="nr-pickwrap"><button type="button" class="nr-who" data-nr="menu" aria-haspopup="listbox" aria-expanded="' + state.menuOpen + '">' +
        avatar(name, 32) + '<span class="lbl">🔍 ดูเวรของฉัน:</span><b>' + esc(name) + '</b><span class="car">▾</span></button>' + nurseMenuHtml() + "</div>" +
      '<div class="nr-chips">' + (sum
        ? '<span class="nr-chip c-d"><small>ดึก</small>' + sum.d + '</span><span class="nr-chip c-m"><small>เช้า</small>' + sum.m + '</span><span class="nr-chip c-a"><small>บ่าย</small>' + sum.a + '</span><span class="nr-chip c-o"><small>off</small>' + sum.o + "</span>"
        : '<span class="nr-chip c-o">ยังไม่มีข้อมูลเดือนนี้</span>') + "</div></div>";

    h += '<div class="nr-cal"><div class="nr-wd">' + TH_DAYS_SHORT.map(function (d, i) {
      return '<div class="' + (i === 0 ? "sun" : i === 6 ? "sat" : "") + '">' + d + "</div>";
    }).join("") + '</div><div class="nr-wk">';
    var first = new Date(mk + "-01T12:00:00+07:00").getDay();
    var dim = daysInMonth(y, m);
    for (var i = 0; i < first; i++) h += '<div class="nr-day out"></div>';
    for (var d = 1; d <= dim; d++) {
      var iso = mk + "-" + pad(d);
      var col = (first + d - 1) % 7;
      var c = hasRoster(mk) ? sampleCode(state.nurse, d) : "";
      var cls = (col === 0 ? " sun" : col === 6 ? " sat" : "") + (iso === state.selIso ? " sel" : "") + (iso === now.iso ? " today" : "");
      var ot = /^\(.*\)$/.test(c);
      h += '<button type="button" class="nr-day' + cls + '" data-nr="day" data-iso="' + iso + '" aria-pressed="' + (iso === state.selIso) + '">' +
        (iso === now.iso ? '<span class="nr-livedot nr-daylive" title="วันนี้"></span>' : "") +
        '<span class="n">' + d + "</span>" +
        (c ? '<span class="nr-badge ' + codeClass(c) + (ot ? " ot" : "") + (c === "off" ? " off" : "") + '">' + esc(c) + (ot ? '<span class="star">★</span>' : "") + "<small>" + esc(codeLabel(c)) + "</small></span>"
           : '<span class="nr-badge c-none">–</span>') +
        "</button>";
    }
    var tail = (first + dim) % 7;
    if (tail) for (var j = tail; j < 7; j++) h += '<div class="nr-day out"></div>';
    h += "</div></div>";
    h += '<div class="nr-legend"><span class="lg"><i class="c-d">ด</i>ดึก</span><span class="lg"><i class="c-m">ช</i>เช้า</span><span class="lg"><i class="c-a">บ</i>บ่าย</span>' +
      '<span class="lg"><i class="c-o">off</i>หยุด</span><span class="lg"><i class="c-ot">(ช)</i>OT ★</span><span class="sep">|</span>' +
      '<span class="lg"><span class="nr-livedot"></span>วันนี้ / เวรที่กำลังขึ้นอยู่</span></div>';
    h += "</div></div>";
    return h;
  }

  function nurseChip(nIdx, code, live) {
    var n = NURSES[nIdx];
    var me = nIdx === state.nurse;
    var ot = /^\(.*\)$/.test(code);
    return '<button type="button" class="nr-nc' + (me ? " me" : "") + '" data-nr="nurse" data-idx="' + nIdx + '" title="ดูตารางเวรทั้งเดือนของ ' + esc(n) + '">' +
      (live ? '<span class="nr-livedot nr-chiplive" aria-hidden="true"></span>' : "") +
      avatar(n, 28) + '<span class="nm">' + esc(shortName(n)) + "</span>" +
      (me ? '<span class="me-tag">เลือกอยู่</span>' : "") +
      '<span class="nr-code ' + codeClass(code) + (ot ? " ot" : "") + '">' + esc(code) + "</span></button>";
  }

  var SECTIONS = [
    { key: "night", title: "เวรดึก", time: "00:00–08:00", cls: "night", ico: ICO_MOON, test: inNight, chip: "c-d" },
    { key: "morning", title: "เวรเช้า", time: "08:00–16:00", cls: "morn", ico: ICO_SUN, test: inMorning, chip: "c-m" },
    { key: "afternoon", title: "เวรบ่าย", time: "16:00–24:00", cls: "aft", ico: ICO_SUNSET, test: inAfternoon, chip: "c-a" }
  ];

  function groupsFor(iso) {
    var g = { night: [], morning: [], afternoon: [] };
    if (!iso || iso.slice(0, 7) !== SAMPLE_MONTH) return g;
    var day = Number(iso.slice(8, 10));
    NURSES.forEach(function (_, i) {
      var c = sampleCode(i, day);
      SECTIONS.forEach(function (s) { if (s.test(c)) g[s.key].push({ idx: i, code: c }); });
    });
    return g;
  }

  function rightHtml() {
    ensureDates();
    var now = bangkokNow();
    var iso = state.selIso;
    var dow = dowOf(iso);
    var p = iso.split("-");
    var g = groupsFor(iso);
    var isToday = iso === now.iso;
    var has = iso.slice(0, 7) === SAMPLE_MONTH;
    var dateTxt = Number(p[2]) + " " + TH_MONTHS_SHORT[Number(p[1]) - 1] + " " + (Number(p[0]) + 543);
    var h = '<div class="nr-page nr-right"><div class="nr-rp">' +
      '<div class="nr-rhead"><div><span class="nr-dow dow-' + dow + '">● ' + TH_DAYS[dow] + (isToday ? " · วันนี้" : "") + "</span>" +
      "<h3>รายชื่อพยาบาลขึ้นเวร · " + TH_DAYS[dow] + " " + dateTxt + "</h3></div>" +
      '<div class="nr-chips nr-counts"><span class="nr-chip c-d">ดึก ' + g.night.length + ' คน</span><span class="nr-chip c-m">เช้า ' + g.morning.length + ' คน</span><span class="nr-chip c-a">บ่าย ' + g.afternoon.length + " คน</span></div></div>" +
      '<div class="nr-samplebar">⚠️ ข้อมูลตัวอย่าง · รอนำเข้าไฟล์ตารางเวรจริง (Excel/CSV) — รายชื่อเวรด้านล่างยังไม่ใช่ตารางเวรจริง กด “ดูรูปต้นฉบับ” เพื่อดูตารางเวรจริง</div>';
    if (!has) {
      h += '<div class="nr-empty"><span>🗓️</span><b>ยังไม่มีข้อมูลตารางเวรของเดือนนี้</b><small>ตอนนี้มีเฉพาะข้อมูลตัวอย่างเดือนธันวาคม 2569</small></div>';
    } else {
      SECTIONS.forEach(function (s) {
        var live = isToday && now.shift === s.key;
        var list = g[s.key];
        h += '<section class="nr-sec ' + s.cls + (live ? " live" : "") + '" data-shift="' + s.key + '">' +
          '<div class="nr-sec-h"><span class="ico">' + s.ico + "</span><b>" + s.title + '</b><span class="tm">(' + s.time + ")</span>" +
          (live ? '<span class="nr-livepill"><span class="nr-livedot"></span>กำลังขึ้นเวรตอนนี้</span>' : "") +
          '<span class="nr-chip cnt ' + s.chip + '">' + list.length + " คน</span></div>" +
          '<div class="nr-grid">' + list.map(function (x) { return nurseChip(x.idx, x.code, live); }).join("") + "</div></section>";
      });
    }
    h += '<div class="nr-foot">หมายเหตุ: กดชื่อใครก็ได้เพื่อดูตารางเวรของคนนั้นทั้งเดือนบนปฏิทินฝั่งซ้าย · ไฟกระพริบสีเขียว = เวรที่กำลังขึ้นอยู่ตอนนี้ (อัปเดตอัตโนมัติทุก 1 นาที)</div>';
    h += "</div></div>";
    return h;
  }

  function matrixHtml() {
    var mk = SAMPLE_MONTH;
    var now = bangkokNow();
    var dim = 31;
    var h = '<div class="nr-modal" data-nr="close-modal"><div class="nr-dialog nr-matrix" role="dialog" aria-modal="true" aria-label="ตารางรวมทั้งเดือน">' +
      '<div class="nr-dlg-h"><b>📋 ตารางเวรรวมทั้งเดือน · ธันวาคม 2569</b><span class="nr-sample">ข้อมูลตัวอย่าง · รอนำเข้าไฟล์ตารางเวรจริง (Excel/CSV)</span><button type="button" class="nr-x" data-nr="close-modal" aria-label="ปิด">✕</button></div>' +
      '<div class="nr-matrix-scroll"><table class="nr-table"><thead><tr><th class="nm">ชื่อ – สกุล</th>';
    for (var d = 1; d <= dim; d++) {
      var iso = mk + "-" + pad(d);
      var dw = dowOf(iso);
      h += '<th class="' + (dw === 0 ? "sun" : dw === 6 ? "sat" : "") + (iso === now.iso ? " today" : "") + '"><small>' + TH_DAYS_SHORT[dw] + "</small>" + d + "</th>";
    }
    h += "</tr></thead><tbody>";
    NURSES.forEach(function (n, i) {
      h += '<tr class="' + (i === state.nurse ? "me" : "") + '"><th class="nm"><button type="button" data-nr="nurse" data-idx="' + i + '">' + avatar(n, 22) + "<span>" + (i + 1) + ". " + esc(n) + "</span></button></th>";
      for (var d2 = 1; d2 <= dim; d2++) {
        var c = sampleCode(i, d2);
        var iso2 = mk + "-" + pad(d2);
        h += '<td class="' + (iso2 === now.iso ? "today" : "") + '"><span class="nr-mc ' + codeClass(c) + (/^\(.*\)$/.test(c) ? " ot" : "") + '">' + esc(c) + "</span></td>";
      }
      h += "</tr>";
    });
    h += "</tbody></table></div></div></div>";
    return h;
  }

  function photoHtml() {
    return '<div class="nr-modal" data-nr="close-modal"><div class="nr-dialog nr-photo" role="dialog" aria-modal="true" aria-label="รูปต้นฉบับตารางเวร">' +
      '<div class="nr-dlg-h"><b>🖼️ รูปต้นฉบับตารางเวร · ธันวาคม 2569</b>' +
      '<span class="nr-zoom"><button type="button" data-nr="zoom-out" aria-label="ซูมออก">－</button><span>' + Math.round(state.zoom * 100) + '%</span><button type="button" data-nr="zoom-in" aria-label="ซูมเข้า">＋</button><button type="button" data-nr="zoom-reset">พอดีจอ</button></span>' +
      '<button type="button" class="nr-x" data-nr="close-modal" aria-label="ปิด">✕</button></div>' +
      '<div class="nr-photo-scroll"><img src="' + ROSTER_IMG + '" alt="ตารางเวรปฏิบัติงาน เดือนธันวาคม 2569" style="width:' + (state.zoom * 100) + '%" draggable="false"></div>' +
      "</div></div>";
  }

  function modalHost() {
    var el = document.getElementById("nrModalHost");
    if (!el) { el = document.createElement("div"); el.id = "nrModalHost"; document.body.appendChild(el); }
    return el;
  }
  function renderModal() {
    var host = modalHost();
    var themeCls = state.theme === "dark" ? " nb-dark" : " nb-light";
    host.className = "nr-modalhost" + themeCls;
    if (state.modal === "matrix") host.innerHTML = matrixHtml();
    else if (state.modal === "photo") host.innerHTML = photoHtml();
    else host.innerHTML = "";
    document.documentElement.classList.toggle("nr-lock", !!state.modal);
  }

  /* ---------- integration with number-book ---------- */
  function sync(root) {
    root = root || document.getElementById("nbRoot");
    if (!root) return;
    applyTheme();
    ensureDates();
    var book = root.querySelector(".nb-bookopen");
    if (!book) return; // cover is showing
    var wrap = book.parentNode;
    book.classList.add("nr-hasbar");
    var old = book.querySelector(".nr-bar");
    if (old) old.remove();
    book.querySelectorAll(".nr-page").forEach(function (p) { p.remove(); });
    book.insertAdjacentHTML("afterbegin", barHtml());
    var roster = state.view === "roster";
    wrap.classList.toggle("nr-roster-on", roster);
    book.classList.toggle("nr-roster-on", roster);
    if (roster) book.insertAdjacentHTML("beforeend", leftHtml() + rightHtml());
  }

  function rerenderBook() {
    var nb = window.StrokeNumberBook;
    if (nb && typeof nb.render === "function") nb.render();
    else sync();
  }

  function onClick(e) {
    var btn = e.target.closest("[data-nr]");
    if (!btn) return;
    var act = btn.getAttribute("data-nr");
    if (act === "close-modal") {
      if (btn.classList.contains("nr-modal") && e.target !== btn) return;
      state.modal = ""; renderModal(); return;
    }
    if (act === "view") {
      state.view = btn.getAttribute("data-view") === "roster" ? "roster" : "book";
      state.menuOpen = false;
      try { sessionStorage.setItem(VIEW_KEY, state.view); } catch (err) {}
      if (state.view === "roster") { var now = bangkokNow(); state.selIso = now.iso; state.monthKey = now.iso.slice(0, 7); }
      rerenderBook();
    } else if (act === "theme") {
      state.theme = btn.getAttribute("data-theme") === "light" ? "light" : "dark";
      save(THEME_KEY, state.theme);
      applyTheme(); rerenderBook(); renderModal();
    } else if (act === "menu") {
      state.menuOpen = !state.menuOpen; sync();
    } else if (act === "nurse") {
      state.nurse = Number(btn.getAttribute("data-idx")) || 0;
      state.menuOpen = false;
      save("nrNurse", String(state.nurse));
      sync();
      if (state.modal === "matrix") renderModal();
    } else if (act === "day") {
      state.selIso = btn.getAttribute("data-iso");
      state.menuOpen = false;
      sync();
    } else if (act === "prev-month" || act === "next-month") {
      var y = Number(state.monthKey.slice(0, 4)), m = Number(state.monthKey.slice(5, 7));
      m += act === "next-month" ? 1 : -1;
      if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; }
      state.monthKey = y + "-" + pad(m);
      state.menuOpen = false;
      sync();
    } else if (act === "matrix") { state.modal = "matrix"; renderModal(); }
    else if (act === "photo") { state.modal = "photo"; state.zoom = 1; renderModal(); }
    else if (act === "zoom-in") { state.zoom = Math.min(4, state.zoom + 0.5); renderModal(); }
    else if (act === "zoom-out") { state.zoom = Math.max(0.5, state.zoom - 0.5); renderModal(); }
    else if (act === "zoom-reset") { state.zoom = 1; renderModal(); }
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-nr]")) { onClick(e); return; }
    if (state.menuOpen && !e.target.closest(".nr-pickwrap")) { state.menuOpen = false; sync(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (state.modal) { state.modal = ""; renderModal(); }
      else if (state.menuOpen) { state.menuOpen = false; sync(); }
    }
  });

  // ตรวจเวลาไทยทุก 60 วินาที เพื่อสลับไฟกระพริบเมื่อเปลี่ยนเวร (00:00 / 08:00 / 16:00) และเมื่อขึ้นวันใหม่
  var lastKey = "";
  function tick() {
    var now = bangkokNow();
    var key = now.iso + "|" + now.shift;
    if (key !== lastKey) {
      var prevDay = lastKey.split("|")[0];
      lastKey = key;
      if (prevDay && prevDay !== now.iso && state.selIso === prevDay) { state.selIso = now.iso; state.monthKey = now.iso.slice(0, 7); }
      if (state.view === "roster") sync();
      if (state.modal === "matrix") renderModal();
    }
  }
  setInterval(tick, 60 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });

  function boot() {
    applyTheme();
    ensureDates();
    lastKey = (function () { var n = bangkokNow(); return n.iso + "|" + n.shift; })();
    sync();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 0); });
  else setTimeout(boot, 0);

  window.StrokeNurseRoster = {
    sync: sync,
    state: state,
    now: bangkokNow,
    setTheme: function (t) { state.theme = t === "light" ? "light" : "dark"; save(THEME_KEY, state.theme); applyTheme(); rerenderBook(); }
  };
})();
