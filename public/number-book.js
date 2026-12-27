/* =========================================================
   สมุดนัมเบอร์ — บันทึกยอดประจำเวร (E-Book) · Stroke Unit BRH
   ดึงยอดเวรจาก Google Apps Script (?type=census) ที่บอท LINE บันทึกลงชีต "ยอดเวรรายวัน"
   ========================================================= */
(function () {
  "use strict";
  var API = "https://script.google.com/macros/s/AKfycbxaoMmeczPodUVdAGEVd0kReSUFE8LICZ166QBne9RhNW14EJVYBDWggZ-AKv2iXYkH/exec";
  var REFRESH_MS = 5 * 60 * 1000;
  var TH_MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
  var TH_MONTHS_SHORT = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
  var TH_DAYS = ["วันอาทิตย์","วันจันทร์","วันอังคาร","วันพุธ","วันพฤหัสบดี","วันศุกร์","วันเสาร์"];
  var SHIFTS = [
    { key: "เช้า", label: "ช", emo: "☀️", cls: "am" },
    { key: "บ่าย", label: "บ", emo: "🌇", cls: "pm" },
    { key: "ดึก", label: "ด", emo: "🌙", cls: "nt" }
  ];
  var LINE_SVG = '<svg viewBox="0 0 24 24" width="12" height="12"><path d="M12 4.5C7.3 4.5 3.5 7.5 3.5 11.2c0 3.3 3 6.1 7 6.6.3 0 .6.2.7.4.1.2.1.5 0 .8l-.1.7c0 .2-.2.9.8.5.9-.4 5-2.9 6.8-5 1.3-1.4 1.8-2.8 1.8-4.2C20.5 7.5 16.7 4.5 12 4.5z" fill="#fff"/></svg>';

  /* ยอดเวรเช้า 27 ธ.ค. 2569 ที่ตรวจสอบแล้ว — ใช้แสดงระหว่างที่บอท LINE ยังไม่ได้อัปเดต */
  var FALLBACK = {
    isoDate: "2026-12-27", shift: "เช้า", total: 49, ett: 19, cat5: 22, cat4: 6, cat3: 21,
    t2: 3, hf: 1, hfNote: "", up: 0, flu: 0, covid: 0, staffRelative: 0, monk: 0, foreign: 0,
    pendingDischarge: "", displayName: "", pictureUrl: "", timestamp: "", fallback: true
  };

  var state = {
    records: [FALLBACK], live: false, status: "",
    open: false, selected: null, viewYear: 2026, viewMonth: 11
  };
  var root = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function num(v) {
    if (v === "" || v == null) return null;
    var n = Number(String(v).replace(/[^\d.\-]/g, ""));
    return isNaN(n) ? null : n;
  }
  function show(v) { return v == null ? "–" : String(v); }
  function shiftInfo(k) {
    for (var i = 0; i < SHIFTS.length; i++) if (SHIFTS[i].key === k) return SHIFTS[i];
    return SHIFTS[0];
  }
  function normShift(s) {
    s = String(s || "");
    if (/เช้า|morning/i.test(s)) return "เช้า";
    if (/บ่าย|afternoon/i.test(s)) return "บ่าย";
    if (/ดึก|night/i.test(s)) return "ดึก";
    return "";
  }
  function normIso(v) {
    if (v == null || v === "") return "";
    var s = String(v).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      var y = +m[1];
      if (y > 2400) y -= 543;
      return y + "-" + m[2] + "-" + m[3];
    }
    var d = new Date(s);
    if (isNaN(d.getTime())) return "";
    try {
      var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      return parts;
    } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function isoParts(iso) {
    var m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? { y: +m[1], m: +m[2] - 1, d: +m[3] } : null;
  }
  function weekday(iso) {
    var p = isoParts(iso);
    return p ? new Date(Date.UTC(p.y, p.m, p.d)).getUTCDay() : 0;
  }
  function thaiShort(iso) {
    var p = isoParts(iso);
    return p ? p.d + " " + TH_MONTHS_SHORT[p.m] + " " + (p.y + 543) : "";
  }
  function thaiFull(iso) {
    var p = isoParts(iso);
    return p ? TH_DAYS[weekday(iso)] + "ที่ " + p.d + " " + TH_MONTHS[p.m] + " " + (p.y + 543) : "";
  }
  function todayIso() {
    try {
      return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function thaiTimestamp(ts) {
    if (!ts) return "";
    var d = new Date(ts);
    if (isNaN(d.getTime())) return String(ts);
    try {
      var date = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", { timeZone: "Asia/Bangkok", day: "numeric", month: "short", year: "numeric" }).format(d);
      var time = new Intl.DateTimeFormat("th-TH", { timeZone: "Asia/Bangkok", hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
      return date + " · " + time + " น.";
    } catch (e) { return d.toLocaleString("th-TH"); }
  }
  function shiftOrder(k) { return k === "เช้า" ? 0 : k === "บ่าย" ? 1 : 2; }

  function normalizeRecord(it) {
    var iso = normIso(it.isoDate || it.date);
    var shift = normShift(it.shift);
    if (!iso || !shift) return null;
    return {
      isoDate: iso, shift: shift,
      total: num(it.total != null ? it.total : it.คงพยาบาล),
      ett: num(it.ett), cat5: num(it.cat5), cat4: num(it.cat4), cat3: num(it.cat3),
      t2: num(it.t2 != null ? it.t2 : it["2T"]), hf: num(it.hf), hfNote: String(it.hfNote || ""),
      up: num(it.up), flu: num(it.flu), covid: num(it.covid),
      staffRelative: num(it.staffRelative), monk: num(it.monk), foreign: num(it.foreign != null ? it.foreign : it.foreigner),
      pendingDischarge: String(it.pendingDischarge == null ? "" : it.pendingDischarge).trim(),
      displayName: String(it.displayName || it.senderName || "").trim(),
      pictureUrl: String(it.pictureUrl || it.senderPicture || "").trim(),
      timestamp: it.timestamp || it.sentAt || "",
      rawText: String(it.rawText || ""),
      fallback: false
    };
  }

  function sorted() {
    return state.records.slice().sort(function (a, b) {
      if (a.isoDate !== b.isoDate) return a.isoDate < b.isoDate ? 1 : -1;
      return shiftOrder(b.shift) - shiftOrder(a.shift);
    });
  }
  function findRec(iso, shift) {
    for (var i = 0; i < state.records.length; i++) {
      var r = state.records[i];
      if (r.isoDate === iso && r.shift === shift) return r;
    }
    return null;
  }
  function keyOf(r) { return r ? r.isoDate + "|" + r.shift : ""; }

  function avatarHtml(rec, cls) {
    var name = rec && rec.displayName ? rec.displayName : "";
    var initial = name ? esc(name.trim().charAt(0)) : "👤";
    var img = rec && rec.pictureUrl && /^https:\/\//.test(rec.pictureUrl)
      ? '<img src="' + esc(rec.pictureUrl) + '" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()" />'
      : "";
    return '<span class="nb-av ' + (cls || "") + '"><span>' + initial + "</span>" + img + "</span>";
  }
  // put image over initial; if image fails it removes itself and initial shows
  function avatar(rec) {
    return avatarHtml(rec).replace('<span>', '<span style="position:absolute">').replace('class="nb-av ', 'style="position:relative" class="nb-av ');
  }

  /* ---------------- cover ---------------- */
  function latest() { return sorted()[0] || null; }

  function coverMonthLabel() {
    var r = latest();
    var p = r ? isoParts(r.isoDate) : null;
    return p ? TH_MONTHS[p.m] + " " + (p.y + 543) : "";
  }

  function renderCover() {
    var r = latest();
    var si = r ? shiftInfo(r.shift) : SHIFTS[0];
    return '<div class="nb-cover-scene">' +
      '<div class="nb-book" aria-hidden="true">' +
        '<div class="nb-book-pages-r"></div><div class="nb-book-pages-b"></div>' +
        '<div class="nb-book-cover"><div class="nb-book-spine"></div><div class="nb-book-frame"></div>' +
          '<div class="nb-book-inner">' +
            '<div class="nb-book-kicker">STROKE UNIT BRH</div>' +
            '<div class="nb-emblem"><img src="assets/phanom_rung_lineart.svg" alt="" /></div>' +
            '<div class="nb-book-title">สมุดนัมเบอร์</div>' +
            '<div class="nb-orn"><span></span><i></i><span></span></div>' +
            '<div class="nb-book-sub">บันทึกยอดประจำเวร<br>หอผู้ป่วยโรคหลอดเลือดสมอง</div>' +
            '<div class="nb-book-year">ประจำเดือน ' + esc(coverMonthLabel()) + '</div>' +
            '<div class="nb-book-hosp">โรงพยาบาลบุรีรัมย์</div>' +
          '</div>' +
        '</div>' +
        '<div class="nb-ribbon"></div>' +
      '</div>' +
      '<div class="nb-panel">' +
        '<div class="nb-kicker">📚 สมุดบันทึกดิจิทัลแบบเปิดพลิกหน้าได้</div>' +
        '<h2>สมุดนัมเบอร์<br><em>ประจำเวรของหอผู้ป่วย</em></h2>' +
        '<p class="nb-lead">เก็บข้อความรายงานยอดเวรเช้า บ่าย ดึก จากกลุ่ม LINE ไว้เป็นหน้าสมุด เปิดดูย้อนหลังได้ทีละวัน เหมือนเปิดสมุดนัมเบอร์เล่มจริง</p>' +
        '<div class="nb-feats">' +
          '<div class="nb-feat"><i>💬</i><div><b>บันทึกอัตโนมัติจากกลุ่ม LINE</b><span>เมื่อมีคนส่ง “ยอดเวร…” บอทจะจดลงสมุดให้ทันที</span></div></div>' +
          '<div class="nb-feat"><i>🖼️</i><div><b>แยกจากภาพกิจกรรมสาธารณะ</b><span>ข้อความยอดเวรไม่ถูกนำไปเป็นคำบรรยายรูปบนหน้าเว็บ</span></div></div>' +
          '<div class="nb-feat"><i>🔖</i><div><b>ที่คั่นสามสี แยกเวรเช้า บ่าย ดึก</b><span>แตะที่คั่นด้านข้างเพื่อเปิดไปหน้าที่ต้องการได้เร็ว</span></div></div>' +
        '</div>' +
        '<button type="button" class="nb-open" data-nb="open">📖 เปิดสมุดนัมเบอร์</button>' +
        '<div class="nb-stats">' +
          '<div class="nb-st"><small>อัปเดตอัตโนมัติจากกลุ่ม LINE</small><b>ทุกเวร เช้า · บ่าย · ดึก</b></div>' +
          '<div class="nb-st"><small>ล่าสุด</small><b>' + (r ? "เวร" + si.key + " " + esc(thaiShort(r.isoDate)) : "–") + '</b></div>' +
          '<div class="nb-st"><small>คงพยาบาล</small><b class="big">' + (r ? show(r.total) : "–") + ' คน</b></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ---------------- left page: calendar ---------------- */
  function renderCalendar() {
    var y = state.viewYear, m = state.viewMonth;
    var first = new Date(Date.UTC(y, m, 1)).getUTCDay();
    var days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    var today = todayIso();
    var selIso = state.selected ? state.selected.isoDate : "";
    var cells = [];
    for (var i = 0; i < first; i++) cells.push(null);
    for (var d = 1; d <= days; d++) cells.push(d);
    while (cells.length % 7) cells.push(null);
    var html = "";
    for (var w = 0; w < cells.length; w += 7) {
      html += '<div class="nb-wk">';
      for (var c = 0; c < 7; c++) {
        var day = cells[w + c];
        var cls = "nb-day" + (c === 0 ? " sun" : "") + (c === 6 ? " sat" : "");
        if (!day) { html += '<div class="' + cls + ' out"></div>'; continue; }
        var iso = y + "-" + String(m + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
        if (iso === selIso) cls += " sel";
        if (iso > today) cls += " future";
        var slots = SHIFTS.map(function (s) {
          var rec = findRec(iso, s.key);
          if (rec) {
            var on = state.selected && keyOf(state.selected) === keyOf(rec) ? " on" : "";
            return '<button type="button" class="nb-slot' + on + '" data-nb="pick" data-iso="' + iso + '" data-shift="' + s.key + '" aria-label="เปิดยอดเวร' + s.key + " " + esc(thaiShort(iso)) + '"><small>' + s.label + "</small>" + avatar(rec) + "</button>";
          }
          return '<span class="nb-slot"><small>' + s.label + '</small>' + (iso > today ? "" : '<span class="nb-empty"></span>') + "</span>";
        }).join("");
        html += '<div class="' + cls + '"><span class="n">' + day + "</span>" + (iso === today ? '<span class="nb-today">วันนี้</span>' : "") + '<div class="nb-slots">' + slots + "</div></div>";
      }
      html += "</div>";
    }
    return html;
  }

  function renderLeft() {
    var r = state.selected;
    var si = r ? shiftInfo(r.shift) : null;
    var card = r
      ? '<div class="nb-selcard">' + avatar(r) +
        '<div class="t"><small>กำลังเปิดดู · หน้าที่เลือก</small><b>' + si.emo + " ยอดเวร" + si.key + " · " + esc(thaiShort(r.isoDate)) + "</b>" +
        "<span>ผู้บันทึกยอด: " + esc(r.displayName || (r.fallback ? "รอซิงก์ชื่อผู้ส่งจาก LINE" : "ไม่ระบุ")) + "</span></div>" +
        '<div class="num"><b>' + show(r.total) + "</b><small>คงพยาบาล</small></div></div>"
      : "";
    return '<div class="nb-lp">' +
      '<div class="nb-cal-head"><div>' +
        '<div class="nb-lp-kicker">สารบัญเดือน · ผู้บันทึกยอด</div>' +
        "<h3>ปฏิทินภาพรวมผู้บันทึกยอด</h3>" +
        '<div class="nb-lp-sub">ดูว่าแต่ละเวรใครเป็นผู้ส่งยอด</div>' +
      "</div>" +
      '<div class="nb-monthnav"><button type="button" data-nb="prev-month" aria-label="เดือนก่อน">‹</button><b>' + TH_MONTHS[state.viewMonth] + " " + (state.viewYear + 543) + '</b><button type="button" data-nb="next-month" aria-label="เดือนถัดไป">›</button></div>' +
      "</div>" +
      '<div class="nb-cal"><div class="nb-wd"><div class="sun">อา</div><div>จ</div><div>อ</div><div>พ</div><div>พฤ</div><div>ศ</div><div class="sat">ส</div></div>' + renderCalendar() + "</div>" +
      '<div class="nb-legend">☀️ เช้า · 🌇 บ่าย · 🌙 ดึก · แตะรูปวงกลมเพื่อเปิดดูยอดเวรนั้น</div>' +
      '<div class="nb-note">รูปวงกลม = รูปโปรไฟล์ LINE ผู้ส่ง · วงเส้นประ = ยังไม่ส่งยอด</div>' +
      card +
      '<div class="nb-pgnum">— สารบัญ —</div>' +
    "</div>";
  }

  /* ---------------- right page ---------------- */
  function validationHtml(r) {
    if (r.total == null || r.cat5 == null || r.cat4 == null || r.cat3 == null) {
      return '<div class="nb-valid na"><span class="vk">–</span> ข้อมูลไม่ครบสำหรับตรวจยอดรวม</div>';
    }
    var sum = r.cat5 + r.cat4 + r.cat3;
    var ettBad = r.ett != null && r.ett > r.total;
    if (sum === r.total && !ettBad) {
      return '<div class="nb-valid"><span class="vk">✓</span> ยอดรวมตรงกัน (' + r.cat5 + " + " + r.cat4 + " + " + r.cat3 + " = " + r.total + " คน)</div>";
    }
    var msg = "⚠ ยอดรวมไม่ตรง (";
    if (sum !== r.total) msg += r.cat5 + " + " + r.cat4 + " + " + r.cat3 + " = " + sum + " แต่คงพยาบาล " + r.total + " คน";
    if (ettBad) msg += (sum !== r.total ? " · " : "") + "ETT " + r.ett + " มากกว่าคงพยาบาล";
    return '<div class="nb-valid bad"><span class="vk">!</span> ' + msg + ")</div>";
  }

  function bx(label, v, unit, cls, note) {
    var zero = v === 0 ? " z" : "";
    return '<div class="nb-bx ' + (cls || "") + zero + '"><small>' + label + "</small><b>" + show(v) + (v != null && unit ? "<em>" + unit + "</em>" : "") + "</b>" + (note ? '<span class="hn">' + esc(note) + "</span>" : "") + "</div>";
  }

  function renderRight() {
    var r = state.selected;
    if (!r) {
      return '<div class="nb-rp"><div class="nb-empty-page"><span class="e">📖</span><b>ยังไม่มีบันทึกยอดเวร</b><span>เมื่อมีการส่งยอดเวรในกลุ่ม LINE หน้าสมุดจะแสดงที่นี่</span></div></div>';
    }
    var si = shiftInfo(r.shift);
    var sum = (r.cat5 || 0) + (r.cat4 || 0) + (r.cat3 || 0);
    var pct = function (v) { return sum ? Math.round((v || 0) / sum * 100) : 0; };
    var w = function (v) { return sum ? ((v || 0) / sum * 100).toFixed(1) : 0; };
    var dc = r.pendingDischarge ? r.pendingDischarge : "(ตามบันทึกเวร)";
    var senderName = r.displayName || (r.fallback ? "รอซิงก์ชื่อผู้ส่งจาก LINE" : "ไม่ระบุชื่อผู้ส่ง");
    var stamp = r.timestamp ? thaiTimestamp(r.timestamp) : (r.fallback ? "ตามข้อความในกลุ่ม LINE" : "–");
    return '<div class="nb-rp">' +
      '<div class="nb-stamp ' + si.cls + '"><div class="e">' + si.emo + "</div>" +
        "<div><h3>ยอดเวร" + si.key + '</h3><div class="d">' + esc(thaiFull(r.isoDate)) + "</div></div>" +
        (keyOf(r) === keyOf(latest()) ? '<div class="nb-badge">✦ ล่าสุด</div>' : "") +
      "</div>" +
      '<div class="nb-hero">' +
        '<div class="nb-hb main"><small>🛏️ คงพยาบาล</small><b>' + show(r.total) + "<em>คน</em></b></div>" +
        '<div class="nb-hb ett"><small>ใส่ท่อช่วยหายใจ</small><b>ETT = ' + show(r.ett) + "<em>ราย</em></b></div>" +
        '<div class="nb-hb dc"><small>รอจำหน่าย</small><span class="t">' + esc(dc) + "</span></div>" +
      "</div>" +
      '<div class="nb-sec s2"><h4><i>📊</i>ระดับความรุนแรง (ประเภทผู้ป่วย)</h4>' +
        '<div class="nb-row nb-r3">' + bx("ประเภท 5", r.cat5, "ราย", "t5") + bx("ประเภท 4", r.cat4, "ราย", "t4") + bx("ประเภท 3", r.cat3, "ราย", "t3") + "</div>" +
        '<div class="nb-bar"><i style="width:' + w(r.cat5) + '%;background:#C9607F"></i><i style="width:' + w(r.cat4) + '%;background:#E2A64B"></i><i style="width:' + w(r.cat3) + '%;background:#5FAE8B"></i></div>' +
        '<div class="nb-bl"><span><i style="background:#C9607F"></i>ประเภท 5 · ' + pct(r.cat5) + '%</span><span><i style="background:#E2A64B"></i>ประเภท 4 · ' + pct(r.cat4) + '%</span><span><i style="background:#5FAE8B"></i>ประเภท 3 · ' + pct(r.cat3) + "%</span></div>" +
        validationHtml(r) +
      "</div>" +
      '<div class="nb-sec s3"><h4><i>💗</i>เคสพิเศษ &amp; เฝ้าระวัง</h4><div class="nb-row nb-r5">' +
        bx("2T", r.t2, "เคส") + bx("HF", r.hf, "เคส", "", r.hfNote) + bx("UP", r.up, "") + bx("Flu", r.flu, "") + bx("Covid", r.covid, "") +
      "</div></div>" +
      '<div class="nb-sec s4"><h4><i>🌼</i>กลุ่มผู้ป่วยเฉพาะ</h4><div class="nb-row nb-r3">' +
        bx("ญาติเจ้าหน้าที่", r.staffRelative, "") + bx("พระภิกษุ", r.monk, "") + bx("ต่างชาติ", r.foreign, "") +
      "</div></div>" +
      '<div class="nb-sign"><div class="ava">' + avatar(r) + '<span class="ln">' + LINE_SVG + "</span></div>" +
        '<div class="info"><small>ผู้บันทึกยอด · รูปโปรไฟล์ LINE ผู้ส่ง</small><b>' + esc(senderName) + "</b>" +
        '<div class="ph">บอท LINE ประทับชื่อผู้ส่งรายงานยอดเวรในกลุ่มให้อัตโนมัติ</div></div>' +
        '<div class="nb-tstamp"><small>ประทับเวลาส่ง</small><b>' + esc(stamp) + "</b></div>" +
      "</div>" +
      '<div class="nb-rp-foot"><button type="button" class="nb-copy" data-nb="copy">📋 คัดลอกข้อความยอดเวร</button>' +
        '<span class="pn">หน้า ' + esc(thaiShort(r.isoDate)) + " · เวร" + si.key + "</span></div>" +
    "</div>";
  }

  function tabsHtml(mobile) {
    var r = state.selected;
    return SHIFTS.map(function (s) {
      var on = r && r.shift === s.key ? " on" : "";
      var has = r && findRec(r.isoDate, s.key);
      return '<button type="button" class="nb-tab ' + s.cls + on + '" data-nb="tab" data-shift="' + s.key + '" aria-pressed="' + (on ? "true" : "false") + '"><span class="e">' + s.emo + "</span>" + s.key + (has ? "" : "<small>ยังไม่ส่ง</small>") + "</button>";
    }).join("");
  }

  function renderSpread() {
    var list = sorted();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === keyOf(state.selected)) idx = i;
    var r = state.selected;
    return '<div class="nb-spread-head"><button type="button" class="nb-close" data-nb="close">📕 ปิดปกสมุด</button></div>' +
      (state.status ? '<div class="nb-status">' + esc(state.status) + "</div>" : "") +
      '<div class="nb-mobile-tabs">' + tabsHtml(true) + "</div>" +
      '<div class="nb-bookwrap"><div class="nb-bookopen">' +
        '<div class="nb-stack-l"></div><div class="nb-stack-r"></div><div class="nb-stack-b"></div>' +
        '<div class="nb-page nb-page-left">' + renderLeft() + "</div>" +
        '<div class="nb-page nb-page-right">' + renderRight() + "</div>" +
      "</div>" +
      '<div class="nb-tabs">' + tabsHtml(false) + "</div></div>" +
      '<div class="nb-flip"><div class="nb-fc">' +
        '<button type="button" data-nb="older"' + (idx < 0 || idx >= list.length - 1 ? " disabled" : "") + ">◀ หน้าก่อนหน้า</button>" +
        '<span class="mid">' + (r ? "หน้า " + esc(thaiShort(r.isoDate)) : "–") + "</span>" +
        '<button type="button" data-nb="newer"' + (idx <= 0 ? " disabled" : "") + ">หน้าถัดไป ▶</button>" +
      '</div><button type="button" class="nb-latest" data-nb="latest">🔖 ไปหน้าล่าสุด</button></div>';
  }

  function render() {
    if (!root) return;
    root.innerHTML =
      '<div class="nb-top"><div class="nb-top-title">📖 สมุดนัมเบอร์ <span>·</span> บันทึกยอดประจำเวร</div><div class="nb-private">🔒 สำหรับบุคลากรในหอผู้ป่วย</div></div>' +
      (state.open ? renderSpread() : renderCover() + (state.status ? '<div class="nb-status" style="margin-top:16px">' + esc(state.status) + "</div>" : ""));
  }

  function select(rec, keepMonth) {
    state.selected = rec;
    if (rec && !keepMonth) {
      var p = isoParts(rec.isoDate);
      if (p) { state.viewYear = p.y; state.viewMonth = p.m; }
    }
    render();
  }

  function censusText(r) {
    if (r.rawText) return r.rawText;
    var si = shiftInfo(r.shift);
    var lines = [
      "ยอดเวร" + si.key,
      "วันที่ " + thaiShort(r.isoDate),
      "คงพยาบาล " + show(r.total) + " คน",
      "ETT = " + show(r.ett),
      "ประเภท 5 = " + show(r.cat5),
      "ประเภท 4 = " + show(r.cat4),
      "ประเภท 3 = " + show(r.cat3),
      "2T = " + show(r.t2),
      "HF = " + show(r.hf) + (r.hfNote ? " (" + r.hfNote + ")" : ""),
      "UP = " + show(r.up),
      "Flu = " + show(r.flu),
      "Covid = " + show(r.covid),
      "ญาติเจ้าหน้าที่ = " + show(r.staffRelative),
      "พระภิกษุ = " + show(r.monk),
      "ต่างชาติ = " + show(r.foreign)
    ];
    if (r.pendingDischarge) lines.push("รอจำหน่าย " + r.pendingDischarge);
    return lines.join("\n");
  }

  function toast(msg) {
    var t = document.querySelector(".nb-toast");
    if (!t) { t = document.createElement("div"); t.className = "nb-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }

  function onClick(e) {
    var btn = e.target.closest("[data-nb]");
    if (!btn || !root.contains(btn)) return;
    var act = btn.getAttribute("data-nb");
    var list = sorted();
    var idx = -1;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i]) === keyOf(state.selected)) idx = i;
    if (act === "open") { state.open = true; render(); }
    else if (act === "close") { state.open = false; render(); }
    else if (act === "pick") { select(findRec(btn.getAttribute("data-iso"), btn.getAttribute("data-shift")), true); }
    else if (act === "tab") {
      if (!state.selected) return;
      var s = btn.getAttribute("data-shift");
      var rec = findRec(state.selected.isoDate, s);
      if (rec) select(rec, true);
      else toast("ยังไม่มีบันทึกยอดเวร" + s + " ของวันที่ " + thaiShort(state.selected.isoDate));
    }
    else if (act === "older") { if (idx >= 0 && idx < list.length - 1) select(list[idx + 1]); }
    else if (act === "newer") { if (idx > 0) select(list[idx - 1]); }
    else if (act === "latest") { if (list.length) select(list[0]); }
    else if (act === "prev-month") { state.viewMonth--; if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear--; } render(); }
    else if (act === "next-month") { state.viewMonth++; if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear++; } render(); }
    else if (act === "copy") {
      if (!state.selected) return;
      copyText(censusText(state.selected)).then(function () { toast("คัดลอกข้อความยอดเวรแล้ว ✓"); }, function () { toast("คัดลอกไม่สำเร็จ"); });
    }
  }

  function load() {
    return fetch(API + "?type=census&_=" + Date.now(), { cache: "no-store" })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (data) {
        var items = data && Array.isArray(data.items) ? data.items : [];
        var recs = items.map(normalizeRecord).filter(Boolean);
        // de-duplicate by date+shift (keep first = newest updated)
        var seen = {};
        recs = recs.filter(function (r) { var k = keyOf(r); if (seen[k]) return false; seen[k] = 1; return true; });
        var prevKey = keyOf(state.selected);
        if (recs.length) {
          state.records = recs;
          state.live = true;
          state.status = "";
        } else {
          state.records = [FALLBACK];
          state.live = false;
          state.status = "รออัปเดตโค้ดบอท LINE เพื่อซิงก์ยอดเวรใหม่อัตโนมัติ";
        }
        var keep = null;
        for (var i = 0; i < state.records.length; i++) if (keyOf(state.records[i]) === prevKey) keep = state.records[i];
        if (keep) state.selected = keep;
        else select(sorted()[0]);
        render();
      })
      .catch(function () {
        if (!state.live) {
          state.records = [FALLBACK];
          state.status = "รออัปเดตโค้ดบอท LINE เพื่อซิงก์ยอดเวรใหม่อัตโนมัติ";
          if (!state.selected) state.selected = FALLBACK;
        }
        render();
      });
  }

  function init() {
    var host = document.getElementById("number-book");
    if (!host || document.getElementById("nbRoot")) return;
    root = document.createElement("div");
    root.className = "nb";
    root.id = "nbRoot";
    var container = host.querySelector(".container") || host;
    container.appendChild(root);
    root.addEventListener("click", onClick);
    state.selected = FALLBACK;
    render();
    load();
    setInterval(function () { if (!document.hidden) load(); }, REFRESH_MS);
    window.StrokeNumberBook = { refresh: load, state: state };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
