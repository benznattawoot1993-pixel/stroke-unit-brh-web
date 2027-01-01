function resetDates() {
    var now = bangkokNow();
    var cur = now.iso.slice(0, 7);
    if (hasRoster(cur)) goMonth(cur);
    else goMonth(REAL_MONTH);
  }
  function ensureDates() {
    if (!state.monthKey || !state.selIso) resetDates();
  }

  /* ---------- UI helpers ---------- */
  function statusBadge(mk) {
    if (isReal(mk)) return '<span class="nr-real">✅ ข้อมูลจริง · ตรวจยอดครบ 100%</span>';
    if (mk === SAMPLE_MONTH) return '<span class="nr-sample">ข้อมูลตัวอย่าง · รอนำเข้าไฟล์ตารางเวรจริง (Excel/CSV)</span>';
    return "";
  }

  function barHtml() {
    var roster = state.view === "roster";
    return '<div class="nr-bar" role="toolbar" aria-label="สลับมุมมองสมุดนัมเบอร์">' +
      '<div class="nr-seg" role="tablist">' +
        '<button type="button" role="tab" class="' + (!roster ? "on" : "") + '" data-nr="view" data-view="book" aria-selected="' + (!roster) + '"><span class="dot"></span>📖 สมุดนัมเบอร์</button>' +
        '<button type="button" role="tab" class="' + (roster ? "on" : "") + '" data-nr="view" data-view="roster" aria-selected="' + roster + '"><span class="dot"></span>🗓️ ตารางเวรพยาบาล</button>' +
      "</div>" +
      '<div class="nr-sp"></div>' +
      (roster ? statusBadge(state.monthKey) : "") +
      '<div class="nr-mode" role="group" aria-label="โหมดสี">' +
        '<button type="button" class="' + (state.theme !== "dark" ? "on" : "") + '" data-nr="theme" data-theme="light" aria-pressed="' + (state.theme !== "dark") + '">☀️ โหมดสว่าง</button>' +
        '<button type="button" class="' + (state.theme === "dark" ? "on" : "") + '" data-nr="theme" data-theme="dark" aria-pressed="' + (state.theme === "dark") + '">🌙 โหมดมืด</button>' +
      "</div>" +
      (roster ? '<button type="button" class="nr-act gold" data-nr="matrix">📋 ตารางรวมทั้งเดือน</button>' +
                (isReal(state.monthKey) ? '<button type="button" class="nr-act" data-nr="meetings">📅 ตารางประชุมทั้งเดือน</button>' : "") +
                '<button type="button" class="nr-act" data-nr="photo">🖼️ ดูรูปต้นฉบับ</button>' : "") +
    "</div>";
  }

  function summary(nIdx, monthKey) {
    var y = Number(monthKey.slice(0, 4)), m = Number(monthKey.slice(5, 7));
    var n = daysInMonth(y, m), s = { d: 0, m: 0, a: 0, o: 0, ot: 0, lv: 0, ref: 0 };
    if (!hasRoster(monthKey)) return null;
    for (var d = 1; d <= n; d++) {
      var c = codeAt(monthKey, nIdx, d);
      if (c === "off") s.o++;
      if (c === "พัก") s.lv++;
      parts(c).forEach(function (p) {
        var k = shiftOf(p);
        if (k === "night") s.d++; else if (k === "morning") s.m++; else if (k === "afternoon") s.a++;
        if (isOt(p)) s.ot++;
      });
      if (isReal(monthKey) && referOf(nIdx, d)) s.ref++;
    }
    if (isReal(monthKey)) s.ot = STAFF[nIdx].ot;
    return s;
  }

  function nurseMenuHtml() {
    if (!state.menuOpen) return "";
    var lim = staffCount(state.monthKey);
    var h = '<div class="nr-menu" role="listbox">';
    CATS.forEach(function (cat) {
      var opts = "";
      STAFF.forEach(function (s, i) {
        if (i >= lim || s.cat !== cat.key) return;
        opts += '<button type="button" role="option" class="nr-opt' + (i === state.nurse ? " on" : "") + '" data-nr="nurse" data-idx="' + i + '" aria-selected="' + (i === state.nurse) + '">' +
          avatar(s.name, 28) + "<span>" + esc(s.name) + "</span></button>";
      });
      if (opts) h += '<div class="nr-mgroup" role="presentation">' + cat.label + " (" + catCount(cat.key) + ")</div>" + opts;
    });
    return h + "</div>";
  }

  function dayBadge(c) {
    if (!c) return '<span class="nr-badge c-none">–</span>';
    var ps = parts(c);
    var ot = ps.some(isOt);
    var star = ot ? '<span class="star">★</span>' : "";
    if (ps.length > 1) {
      return '<span class="nr-badge duo ' + codeClass(ps[0]) + (ot ? " ot" : "") + '">' + esc(ps[0]) + star +
        '<span class="sub2 ' + codeClass(ps[1]) + '">' + esc(ps[1]) + "</span></span>";
    }
    return '<span class="nr-badge ' + codeClass(c) + (ot ? " ot" : "") + (c === "off" || c === "พัก" ? " off" : "") + '">' + esc(c) + star + "<small>" + esc(codeLabel(c)) + "</small></span>";
  }

  function leftHtml() {
    ensureDates();
    var now = bangkokNow();
    var mk = state.monthKey;
    var real = isReal(mk);
    var y = Number(mk.slice(0, 4)), m = Number(mk.slice(5, 7));
    var name = NURSES[state.nurse];
    var sum = summary(state.nurse, mk);
    var mi = MONTHS.map(function (x) { return x.key; }).indexOf(mk);
    var h = '<div class="nr-page nr-left"><div class="nr-lp">' +
      '<div class="nr-kicker">ตารางเวรพยาบาล · STROKE UNIT</div>' +
      '<div class="nr-calhead"><div><h3>ปฏิทินเวรของฉัน</h3><div class="nr-sub">แสดงเวรของผู้ที่เลือก · กดวันเพื่อดูรายชื่อทั้งเวร</div></div>' +
      '<div class="nr-monthnav"><button type="button" data-nr="prev-month" aria-label="เดือนก่อนหน้า"' + (mi <= 0 ? " disabled" : "") + '>‹</button><b>' + TH_MONTHS[m - 1] + " " + (y + 543) + '</b><button type="button" data-nr="next-month" aria-label="เดือนถัดไป"' + (mi >= MONTHS.length - 1 ? " disabled" : "") + '>›</button></div></div>' +
      '<div class="nr-mpills" role="group" aria-label="เลือกเดือน">' + MONTHS.map(function (x) {
        return '<button type="button" class="nr-pill' + (x.key === mk ? " on" : "") + (x.real ? " real" : "") + '" data-nr="month" data-mk="' + x.key + '" aria-pressed="' + (x.key === mk) + '">' + x.pill + "</button>";
      }).join("") +
      '<button type="button" class="nr-pill today" data-nr="today"><span class="nr-livedot"></span>วันนี้</button></div>' +
      '<div class="nr-filter"><div class="nr-pickwrap"><button type="button" class="nr-who" data-nr="menu" aria-haspopup="listbox" aria-expanded="' + state.menuOpen + '">' +
        avatar(name, 32) + '<span class="lbl">🔍 ดูเวรของฉัน:</span><b>' + esc(name) + '</b><span class="car">▾</span></button>' + nurseMenuHtml() + "</div>" +
      '<div class="nr-chips">' + (sum
        ? '<span class="nr-chip c-d"><small>ดึก</small>' + sum.d + '</span><span class="nr-chip c-m"><small>เช้า</small>' + sum.m + '</span><span class="nr-chip c-a"><small>บ่าย</small>' + sum.a + '</span><span class="nr-chip c-o"><small>off</small>' + sum.o + "</span>" +
          (real ? '<span class="nr-chip c-ot"><small>OT</small>' + sum.ot + "</span>" +
            (sum.lv ? '<span class="nr-chip c-lv"><small>พัก</small>' + sum.lv + "</span>" : "") +
            (sum.ref ? '<span class="nr-chip c-ref"><small>Refer</small>' + sum.ref + "</span>" : "") : "")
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
      var c = codeAt(mk, state.nurse, d);
      var cls = (col === 0 ? " sun" : col === 6 ? " sat" : "") + (iso === state.selIso ? " sel" : "") + (iso === now.iso ? " today" : "");
      var mt = real ? meetingOn(d) : null;
      var rf = real ? referOf(state.nurse, d) : "";
      h += '<button type="button" class="nr-day' + cls + '" data-nr="day" data-iso="' + iso + '" aria-pressed="' + (iso === state.selIso) + '">' +
        (iso === now.iso ? '<span class="nr-livedot nr-daylive" title="วันนี้"></span>' : "") +
        '<span class="n">' + d + "</span>" +
        (mt ? '<span class="nr-mdot' + (iso === now.iso ? " shift" : "") + '" title="📌 ประชุม: ' + esc(mt.topic) + '"></span>' : "") +
        dayBadge(c) +
        (rf ? '<span class="nr-rday">' + rf + "</span>" : "") +
        "</button>";
    }
    var tail = (first + dim) % 7;
    if (tail) for (var j = tail; j < 7; j++) h += '<div class="nr-day out"></div>';
    h += "</div></div>";
    h += '<div class="nr-legend"><span class="lg"><i class="c-d">ด</i>ดึก</span><span class="lg"><i class="c-m">ช</i>เช้า</span><span class="lg"><i class="c-a">บ</i>บ่าย</span>' +
      '<span class="lg"><i class="c-o">off</i>หยุด</span><span class="lg"><i class="c-ot">(ช)</i>OT ★</span>' +
      (real ? '<span class="lg"><i class="c-lv">พัก</i>ลาพัก</span><span class="lg"><i class="c-mt">ปช</i>ไปประชุม</span><span class="lg"><i class="c-fl">ชF</i>Float</span>' +
        '<span class="lg"><i class="c-ref">Rช</i>Refer</span><span class="lg"><span class="nr-mdot inline"></span>📌 ประชุม</span>' : "") +
      '<span class="sep">|</span>' +
      '<span class="lg"><span class="nr-livedot"></span>วันนี้ / เวรที่กำลังขึ้นอยู่</span></div>';
    h += "</div></div>";
    return h;
  }

  function nurseChip(nIdx, code, live, ref) {
    var n = NURSES[nIdx];
    var me = nIdx === state.nurse;
    var ot = isOt(code);
    return '<button type="button" class="nr-nc' + (me ? " me" : "") + '" data-nr="nurse" data-idx="' + nIdx + '" title="ดูตารางเวรทั้งเดือนของ ' + esc(n) + '">' +
      (live ? '<span class="nr-livedot nr-chiplive" aria-hidden="true"></span>' : "") +
      avatar(n, 28) + '<span class="nm">' + esc(shortName(n)) + "</span>" +
      (me && !ref ? '<span class="me-tag">เลือกอยู่</span>' : "") +
      (ref ? '<span class="nr-ref" title="เวร Refer ' + ref + '">🚑 ' + ref + "</span>" : "") +
      '<span class="nr-code ' + codeClass(code) + (ot ? " ot" : "") + '">' + esc(code) + "</span></button>";
  }

  var SECTIONS = [
    { key: "night", title: "เวรดึก", time: "00:00–08:00", cls: "night", ico: ICO_MOON, chip: "c-d" },
    { key: "morning", title: "เวรเช้า", time: "08:00–16:00", cls: "morn", ico: ICO_SUN, chip: "c-m" },
    { key: "afternoon", title: "เวรบ่าย", time: "16:00–24:00", cls: "aft", ico: ICO_SUNSET, chip: "c-a" }
  ];

  function groupsFor(iso) {
    var g = { night: [], morning: [], afternoon: [], special: [] };
    var mk = iso ? iso.slice(0, 7) : "";
    if (!hasRoster(mk)) return g;
    var day = Number(iso.slice(8, 10));
    var lim = staffCount(mk);
    for (var i = 0; i < lim; i++) {
      var cat = STAFF[i].cat;
      if (isReal(mk) && state.cat !== "all" && cat !== state.cat) continue;
      var c = codeAt(mk, i, day);
      var ps = parts(c);
      var ref = isReal(mk) ? referOf(i, day) : "";
      for (var k = 0; k < ps.length; k++) {
        var p = ps[k], s = shiftOf(p) || (!isReal(mk) && p === "ปช" ? "morning" : "");
        var item = { idx: i, code: p, cat: cat, ref: k === 0 ? ref : "" };
        if (s) g[s].push(item);
        else if (SPECIAL[p]) g.special.push(item);
      }
    }
    return g;
  }

  function catPills(cur, act) {
    var all = [{ key: "all", label: "ทั้งหมด", n: STAFF.length }].concat(CATS.map(function (c) { return { key: c.key, label: c.label, n: catCount(c.key) }; }));
    return '<div class="nr-cats" role="group" aria-label="กรองกลุ่มบุคลากร">' + all.map(function (c) {
      return '<button type="button" class="nr-pill' + (cur === c.key ? " on" : "") + '" data-nr="' + act + '" data-cat="' + c.key + '" aria-pressed="' + (cur === c.key) + '">' + c.label + " (" + c.n + ")</button>";
    }).join("") + "</div>";
  }

  function meetingCard(mt, mk, withDay) {
    var dt = mt.day + " " + TH_MONTHS_SHORT[Number(mk.slice(5, 7)) - 1] + " " + (Number(mk.slice(0, 4)) + 543);
    return '<div class="nr-meet">' +
      '<div class="nr-meet-h"><b>' + (withDay ? "📌 " + dt : "📌 ตารางประชุมวันนี้") + "</b>" +
      (withDay ? "" : '<button type="button" class="nr-link" data-nr="meetings">📅 ตารางประชุมทั้งเดือน</button>') + "</div>" +
      '<div class="nr-meet-t">' + (withDay ? "" : dt + " · ") + esc(mt.topic) + "</div>" +
      '<div class="nr-meet-r"><span>👥</span>' + esc(mt.attendees.join(", ")) + "</div>" +
      '<div class="nr-meet-r"><span>📍</span>' + esc(mt.room) + "</div></div>";
  }

  function rightHtml() {
    ensureDates();
    var now = bangkokNow();
    var iso = state.selIso;
    var mk = iso.slice(0, 7);
    var real = isReal(mk);
    var dow = dowOf(iso);
    var p = iso.split("-");
    var day = Number(p[2]);
    var g = groupsFor(iso);
    var isToday = iso === now.iso;
    var has = hasRoster(mk);
    var dateTxt = day + " " + TH_MONTHS_SHORT[Number(p[1]) - 1] + " " + (Number(p[0]) + 543);
    var h = '<div class="nr-page nr-right"><div class="nr-rp">' +
      '<div class="nr-rhead"><div><span class="nr-dow dow-' + dow + '">● ' + TH_DAYS[dow] + (isToday ? " · วันนี้" : "") + "</span>" +
      "<h3>รายชื่อผู้ขึ้นเวร · " + TH_DAYS[dow] + " " + dateTxt + "</h3></div>" +
      '<div class="nr-chips nr-counts"><span class="nr-chip c-d">ดึก ' + g.night.length + ' คน</span><span class="nr-chip c-m">เช้า ' + g.morning.length + ' คน</span><span class="nr-chip c-a">บ่าย ' + g.afternoon.length + " คน</span></div></div>";
    if (mk === SAMPLE_MONTH) h += '<div class="nr-samplebar">⚠️ ข้อมูลตัวอย่าง · รอนำเข้าไฟล์ตารางเวรจริง (Excel/CSV) — รายชื่อเวรด้านล่างยังไม่ใช่ตารางเวรจริง กด “ดูรูปต้นฉบับ” เพื่อดูตารางเวรจริง</div>';
    if (real) {
      h += catPills(state.cat, "cat");
      var mt = meetingOn(day);
      if (mt) h += meetingCard(mt, mk, false);
    }
    if (!has) {
      h += '<div class="nr-empty"><span>🗓️</span><b>ยังไม่มีข้อมูลตารางเวรของเดือนนี้</b><small>เลือกเดือน ธ.ค. 69 หรือ ม.ค. 70</small></div>';
    } else {
      SECTIONS.forEach(function (s) {
        var live = isToday && now.shift === s.key;
        var list = g[s.key];
        var body = "";
        if (real && state.cat === "all") {
          CATS.forEach(function (cat) {
            var sub = list.filter(function (x) { return x.cat === cat.key; });
            if (!sub.length) return;
            body += '<div class="nr-subcat">' + cat.short + " · " + sub.length + "</div>" +
              '<div class="nr-grid">' + sub.map(function (x) { return nurseChip(x.idx, x.code, live, x.ref); }).join("") + "</div>";
          });
        } else {
          body = '<div class="nr-grid">' + list.map(function (x) { return nurseChip(x.idx, x.code, live, x.ref); }).join("") + "</div>";
        }
        h += '<section class="nr-sec ' + s.cls + (live ? " live" : "") + '" data-shift="' + s.key + '">' +
          '<div class="nr-sec-h"><span class="ico">' + s.ico + "</span><b>" + s.title + '</b><span class="tm">(' + s.time + ")</span>" +
          (live ? '<span class="nr-livepill"><span class="nr-livedot"></span>กำลังขึ้นเวรตอนนี้</span>' : "") +
          '<span class="nr-chip cnt ' + s.chip + '">' + list.length + " คน</span></div>" + body + "</section>";
      });
      if (real && g.special.length) {
        h += '<section class="nr-sec spec"><div class="nr-sec-h"><b>📌 ประชุม / Float / อื่น ๆ</b><span class="tm">(ไม่นับรวมในยอดเวร)</span>' +
          '<span class="nr-chip cnt c-mt">' + g.special.length + ' คน</span></div><div class="nr-grid">' +
          g.special.map(function (x) { return nurseChip(x.idx, x.code, false, x.ref); }).join("") + "</div></section>";
      }
      if (real) {
        var refs = referOn(day);
        h += '<div class="nr-refstrip"><b>🚑 เวร Refer ประจำวัน</b>' + (refs.length ? refs.map(function (r) {
          return '<button type="button" class="nr-refitem" data-nr="nurse" data-idx="' + r.idx + '"><span class="nr-ref">' + r.code + "</span>" + esc(NURSES[r.idx]) + "</button>";
        }).join("") : '<span class="none">ไม่มีเวร Refer ในวันนี้</span>') + "</div>";
      }
    }
    h += '<div class="nr-foot">หมายเหตุ: กดชื่อใครก็ได้เพื่อดูตารางเวรของคนนั้นทั้งเดือนบนปฏิทินฝั่งซ้าย · ไฟกระพริบสีเขียว = เวรที่กำลังขึ้นอยู่ตอนนี้ (อัปเดตอัตโนมัติทุก 1 นาที)</div>';
    h += "</div></div>";
    return h;
  }

  function matrixHtml() {
    var mk = state.monthKey;
    var real = isReal(mk);
    var now = bangkokNow();
    var dim = 31;
    var tab = real ? state.mtab : "matrix";
    var h = '<div class="nr-modal" data-nr="close-modal"><div class="nr-dialog nr-matrix" role="dialog" aria-modal="true" aria-label="ตารางรวมทั้งเดือน">' +
      '<div class="nr-dlg-h"><b>' + (tab === "meetings" ? "📅 ตารางประชุมประจำเดือน · " : "📋 ตารางเวรรวมทั้งเดือน · ") + monthTitle(mk) + "</b>" + statusBadge(mk) +
      '<button type="button" class="nr-x" data-nr="close-modal" aria-label="ปิด">✕</button></div>';
    if (real) {
      h += '<div class="nr-mtabs"><button type="button" class="nr-pill' + (tab === "matrix" ? " on" : "") + '" data-nr="mtab" data-tab="matrix">📋 ตารางเวร</button>' +
        '<button type="button" class="nr-pill' + (tab === "meetings" ? " on" : "") + '" data-nr="mtab" data-tab="meetings">📅 ตารางประชุมทั้งเดือน (' + MEETINGS.length + ")</button>" +
        (tab === "matrix" ? catPills(state.mcat, "mcat") : "") + "</div>";
    }
    if (tab === "meetings") {
      h += '<div class="nr-matrix-scroll nr-mlist">' + MEETINGS.map(function (m) {
        return '<div class="nr-mitem">' + meetingCard(m, mk, true) + '<button type="button" class="nr-pill" data-nr="goto" data-iso="' + mk + "-" + pad(m.day) + '">ดูเวรวันนี้</button></div>';
      }).join("") + "</div></div></div>";
      return h;
    }
    h += '<div class="nr-matrix-scroll"><table class="nr-table"><thead><tr><th class="nm">ชื่อ – สกุล</th>';
    for (var d = 1; d <= dim; d++) {
      var iso = mk + "-" + pad(d);
      var dw = dowOf(iso);
      h += '<th class="' + (dw === 0 ? "sun" : dw === 6 ? "sat" : "") + (iso === now.iso ? " today" : "") + '"><small>' + TH_DAYS_SHORT[dw] + "</small>" + d + "</th>";
    }
    if (real) h += "<th>off</th><th>OT</th><th>ด/บ</th>";
    h += "</tr></thead><tbody>";
    var lim = staffCount(mk);
    CATS.forEach(function (cat) {
      if (real && state.mcat !== "all" && state.mcat !== cat.key) return;
      var rowsH = "", no = 0;
      for (var i = 0; i < lim; i++) {
        var s = STAFF[i];
        if (s.cat !== cat.key) continue;
        no++;
        rowsH += '<tr class="' + (i === state.nurse ? "me" : "") + '"><th class="nm"><button type="button" data-nr="nurse" data-idx="' + i + '">' + avatar(s.name, 22) + "<span>" + no + ". " + esc(s.name) + "</span></button></th>";
        for (var d2 = 1; d2 <= dim; d2++) {
          var iso2 = mk + "-" + pad(d2);
          var rf = real ? referOf(i, d2) : "";
          rowsH += '<td class="' + (iso2 === now.iso ? "today" : "") + '"><div class="nr-mstack">' + parts(codeAt(mk, i, d2)).map(function (c) {
            return '<span class="nr-mc ' + codeClass(c) + (isOt(c) ? " ot" : "") + '">' + esc(c) + "</span>";
          }).join("") + (rf ? '<span class="nr-mref">' + rf + "</span>" : "") + "</div></td>";
        }
        if (real) rowsH += "<td>" + s.off + "</td><td>" + s.ot + "</td><td>" + (s.db == null ? "–" : s.db) + "</td>";
        rowsH += "</tr>";
      }
      if (rowsH) h += (real ? '<tr class="nr-tcat"><th class="nm">' + cat.label + " (" + catCount(cat.key) + ')</th><td colspan="34"></td></tr>' : "") + rowsH;
    });
    h += "</tbody></table></div></div></div>";
    return h;
  }

  var JAN_PAGES = [
    ["01_rn_01-12", "พยาบาล แผ่น 1"], ["02_rn_13-24", "พยาบาล แผ่น 2"], ["03_rn_25-35", "พยาบาล แผ่น 3"], ["04_rn_36_totals", "พยาบาล แผ่น 4"],
    ["05_refer_01-25", "เวร Refer 1"], ["06_refer_26-28", "เวร Refer 2"],
    ["07_pn_na_01-11", "ผู้ช่วยฯ/พนง. 1"], ["08_na_12-13_totals", "ผู้ช่วยฯ/พนง. 2"], ["09_meetings", "ตารางประชุม"]
  ].map(function (x) { return { src: "assets/roster/2570_01/" + x[0] + ".jpg", label: x[1] }; });
  function photoPages() {
    return isReal(state.monthKey) ? JAN_PAGES : [{ src: ROSTER_IMG, label: "ธันวาคม 2569" }];
  }
  function photoHtml() {
    var pages = photoPages();
    var cur = Math.max(0, Math.min(pages.length - 1, state.page));
    var pg = pages[cur];
    return '<div class="nr-modal" data-nr="close-modal"><div class="nr-dialog nr-photo" role="dialog" aria-modal="true" aria-label="รูปต้นฉบับตารางเวร">' +
      '<div class="nr-dlg-h"><b>🖼️ รูปต้นฉบับตารางเวร · ' + monthTitle(state.monthKey) + "</b>" +
      '<span class="nr-zoom"><button type="button" data-nr="zoom-out" aria-label="ซูมออก">－</button><span>' + Math.round(state.zoom * 100) + '%</span><button type="button" data-nr="zoom-in" aria-label="ซูมเข้า">＋</button><button type="button" data-nr="zoom-reset">พอดีจอ</button></span>' +
      '<button type="button" class="nr-x" data-nr="close-modal" aria-label="ปิด">✕</button></div>' +
      (pages.length > 1 ? '<div class="nr-mtabs nr-pages">' +
        pages.map(function (x, i) { return '<button type="button" class="nr-pill' + (i === cur ? " on" : "") + '" data-nr="page" data-page="' + i + '" aria-pressed="' + (i === cur) + '">' + x.label + "</button>"; }).join("") +
        '</div>' : "") +
      '<div class="nr-photo-scroll"><img src="' + pg.src + '" alt="รูปต้นฉบับ ' + monthTitle(state.monthKey) + " · " + esc(pg.label) + '" style="width:' + (state.zoom * 100) + '%" draggable="false"></div>' +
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
    if (!book) return;
    var wrap = book.parentNode;
    book.classList.add("nr-hasbar");
    var old = book.querySelector(".nr-bar");
    if (old) old.remove();
    book.insertAdjacentHTML("afterbegin", barHtml());

    var roster = state.view === "roster";
    var nextHtml = roster ? (leftHtml() + rightHtml()) : "";
    if (roster && !nextHtml) return;

    book.querySelectorAll(".nr-page").forEach(function (p) { p.remove(); });
    wrap.classList.toggle("nr-roster-on", roster);
    book.classList.toggle("nr-roster-on", roster);
    if (nextHtml) book.insertAdjacentHTML("beforeend", nextHtml);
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
      if (state.view === "roster") resetDates();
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
      var keys = MONTHS.map(function (x) { return x.key; });
      var ni = keys.indexOf(state.monthKey) + (act === "next-month" ? 1 : -1);
      if (ni >= 0 && ni < keys.length) goMonth(keys[ni]);
      state.menuOpen = false;
      sync();
    } else if (act === "month") {
      goMonth(btn.getAttribute("data-mk")); state.menuOpen = false; sync();
    } else if (act === "today") {
      var now = bangkokNow();
      goMonth(hasRoster(now.iso.slice(0, 7)) ? now.iso.slice(0, 7) : REAL_MONTH);
      state.menuOpen = false; sync();
    } else if (act === "cat") {
      state.cat = btn.getAttribute("data-cat"); sync();
    } else if (act === "mcat") { state.mcat = btn.getAttribute("data-cat"); renderModal(); }
    else if (act === "mtab") { state.mtab = btn.getAttribute("data-tab"); renderModal(); }
    else if (act === "goto") { state.selIso = btn.getAttribute("data-iso"); state.modal = ""; renderModal(); sync(); }
    else if (act === "matrix") { state.modal = "matrix"; state.mtab = "matrix"; renderModal(); }
    else if (act === "meetings") { state.modal = "matrix"; state.mtab = "meetings"; renderModal(); }
    else if (act === "photo") { state.modal = "photo"; state.zoom = 1; state.page = 0; renderModal(); }
    else if (act === "page") { state.page = Number(btn.getAttribute("data-page")) || 0; state.zoom = 1; renderModal(); }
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

  var lastKey = "";
  function tick() {
    var now = bangkokNow();
    var key = now.iso + "|" + now.shift;
    if (key !== lastKey) {
      var prevDay = lastKey.split("|")[0];
      lastKey = key;
      if (prevDay && prevDay !== now.iso && state.selIso === prevDay) { resetDates(); }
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
})();