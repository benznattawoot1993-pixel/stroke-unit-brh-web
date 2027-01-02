/* ค้นหาผู้ขึ้นเวรแทนและคู่แลกเวร — ใช้เวลานาฬิกาจริงตามเวลาไทย
 * ใช้เป็นไฟล์แยก หรือคัดลอกเนื้อหาโรงงานเข้าไปใน nurse-roster.js ได้
 */
(function (root, factory) {
  "use strict";
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ShiftSwapLogic = api;
})(typeof window !== "undefined" ? window : this, function () {
  "use strict";

  var DEFAULTS = {
    // บ่าย (16:00–24:00) → ดึกวันถัดไป (00:00–08:00): ยืนยันแล้วว่าไม่อนุญาต
    allowAfternoonThenNight: false,
    // ไม่เพิ่มเพดานจำนวนวันทำงาน เพราะวอร์ดยังไม่ได้กำหนดเพดานเหล่านี้
    maxConsecutiveWorkDays: null,
    maxShiftsPer7Days: null
  };
  var HOURS = { "ด": [0, 8], "ช": [8, 16], "บ": [16, 24] };
  var NAMES = { "ด": "ดึก", "ช": "เช้า", "บ": "บ่าย" };

  function parts(code) { return code ? String(code).split("/") : []; }
  function base(p) { return String(p || "").replace(/^\(|\)$/g, ""); }
  function isShift(p) { return Object.prototype.hasOwnProperty.call(HOURS, base(p)); }
  function normalize(n) {
    return String(n || "").replace(/[\s.]/g, "").replace(/^(นางสาว|นส|นาง|นาย)/, "");
  }

  function create(options) {
    options = options || {};
    var cfg = Object.assign({}, DEFAULTS, options.config || {});
    var staff = options.staff;
    var month = options.month || "2027-01";
    var refer = options.refer || function () { return ""; };
    var meetings = options.meetings || [];
    var length = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();

    function meetingList(idx, day) {
      return meetings.filter(function (m) {
        return m.day === day && (m.attendees || []).some(function (a) {
          return normalize(a) === normalize(staff[idx].name);
        });
      });
    }
    function cell(idx, day) {
      if (day >= 1 && day <= length) return staff[idx].days[day - 1] || "";
      // วันของเดือนข้างเคียง (ถ้ามีข้อมูลจริง): boundary[idx][0] และ [length + 1]
      var adjacent = options.boundary && options.boundary[idx];
      return adjacent && adjacent[day] || "";
    }
    function referAt(idx, day) {
      return day >= 1 && day <= length ? refer(idx, day) || "" : "";
    }
    function referConflict(idx, day, shift) {
      var r = referAt(idx, day);
      return !!r && r.slice(1) === base(shift);
    }

    // แกนเวลาต่อเนื่อง: จำนวนชั่วโมงนับจาก 00:00 ของวันที่ 1
    // ด = 00–08 ของวันที่ระบุ, ช = 08–16, บ = 16–24
    function timeline(idx, changes) {
      changes = changes || {};
      var out = [];
      for (var d = 0; d <= length + 1; d++) {
        var code = Object.prototype.hasOwnProperty.call(changes, d) ? changes[d] : cell(idx, d);
        parts(code).forEach(function (raw) {
          var b = base(raw), h = null, kind = "shift";
          if (HOURS[b]) h = HOURS[b];
          else if (b === "ดs") { h = HOURS["ด"]; b = "ด"; } // ดึก Supervisor ของโรงพยาบาล: ใช้ตรวจเวลาเวรติดกันเท่านั้น
          else if (b === "ชF" || b === "ช*") { h = HOURS["ช"]; b = "ช"; }
          else if (b === "ปช") { h = HOURS["ช"]; b = "ปช"; kind = "meeting"; }
          else if (b === "off" || b === "พัก") return;
          else { h = [0, 24]; kind = "unknown"; }
          out.push({
            day: d, code: b, raw: raw, kind: kind,
            start: (d - 1) * 24 + h[0], end: (d - 1) * 24 + h[1]
          });
        });
      }
      return out.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    }

    function totalOf(idx) {
      var n = 0;
      for (var d = 1; d <= length; d++) {
        parts(cell(idx, d)).forEach(function (p) {
          var b = base(p);
          if (isShift(p) || b === "ดs" || b === "ชF" || b === "ช*") n++;
        });
      }
      return n;
    }

    function available(idx, day, shift) {
      if (day < 1 || day > length) return "นอกช่วงตารางเดือนนี้";
      var c = cell(idx, day);
      if (shift && parts(c).some(function (p) { return base(p) === base(shift); })) return "ขึ้นเวรนี้อยู่แล้ว";
      if (parts(c).some(function (p) { return base(p) === "ดs"; })) return "เวรดึก Supervisor";
      if (c === "พัก") return "ลาพัก";
      if (c === "ปช") return "มีประชุม";
      if (c !== "off") return c ? "มีเวรหรือภาระเดิม" : "ไม่มีข้อมูลตารางเวร";
      if (meetingList(idx, day).length) return "มีประชุม";
      if (shift && referConflict(idx, day, shift)) return "มีเวร Refer ช่วงเวลาเดียวกัน";
      return "";
    }

    function allowedPairNote(a, b) {
      if (a.code === "ด" && b.code === "บ" && a.day === b.day) return "ดึกต่อบ่าย · พัก 8 ชม.";
      if (a.code === "ช" && b.code === "ด" && b.day === a.day + 1) return "เช้าต่อดึก · พัก 8 ชม.";
      if (a.code === "ช" && b.code === "บ" && a.day === b.day) return "เช้าต่อบ่ายได้";
      return "";
    }

    function checkAdded(idx, changes, day, raw) {
      var shift = base(raw);
      if (!HOURS[shift]) return { ok: false, reason: "ชนิดเวรนี้ไม่รองรับการเปลี่ยน" };
      var line = timeline(idx, changes);
      var start = (day - 1) * 24 + HOURS[shift][0];
      var me = null;
      for (var k = 0; k < line.length; k++) {
        if (line[k].day === day && line[k].start === start && line[k].code === shift) { me = line[k]; break; }
      }
      if (!me) return { ok: false, reason: "ไม่พบเวรที่ต้องการตรวจสอบ" };

      for (var i = 0; i < line.length; i++) {
        var o = line[i];
        if (o !== me && o.start < me.end && me.start < o.end) {
          return { ok: false, reason: "เวลาชนกับ" + (o.code === "ปช" ? "ประชุม" : "เวร" + (NAMES[o.code] || o.code)) };
        }
      }
      if (referConflict(idx, day, shift)) return { ok: false, reason: "มีเวร Refer ช่วงเวลาเดียวกัน" };

      // รวมทุกช่วงที่เวลาต่อกันพอดี (end == start) รวมถึงช่วงข้ามเที่ยงคืน
      var lo = line.indexOf(me), hi = lo;
      while (lo > 0 && line[lo - 1].end >= line[lo].start) lo--;
      var chainEnd = me.end;
      while (hi < line.length - 1 && line[hi + 1].start <= chainEnd) {
        hi++;
        chainEnd = Math.max(chainEnd, line[hi].end);
      }
      for (i = lo; i < hi; i++) {
        var a = line[i], b = line[i + 1];
        if (a.end === b.start) {
          if (a.code === "ด" && (b.code === "ช" || b.code === "ปช")) {
            return { ok: false, reason: b.code === "ปช" ? "ห้ามดึกต่อประชุมช่วงเช้า" : "ห้ามดึกต่อเช้า" };
          }
          if (a.code === "บ" && b.code === "ด" && !cfg.allowAfternoonThenNight) {
            return { ok: false, reason: "ห้ามบ่ายต่อดึก" };
          }
        }
      }
      var continuous = chainEnd - line[lo].start;
      if (continuous >= 24 || continuous > 16) {
        return { ok: false, reason: "ห้ามทำงานต่อเนื่อง " + continuous + " ชั่วโมง" };
      }

      var byDay = {};
      line.forEach(function (x) { (byDay[x.day] = byDay[x.day] || []).push(x); });
      if (cfg.maxConsecutiveWorkDays != null) {
        var first = day, last = day;
        while (byDay[first - 1]) first--;
        while (byDay[last + 1]) last++;
        if (last - first + 1 > cfg.maxConsecutiveWorkDays) return { ok: false, reason: "ทำงานหลายวันต่อเนื่องเกินเกณฑ์" };
      }
      if (cfg.maxShiftsPer7Days != null) {
        var before = timeline(idx, {});
        for (var w = day - 6; w <= day; w++) {
          var inWindow = function (x) { return x.day >= w && x.day < w + 7 && x.kind === "shift"; };
          var ac = line.filter(inWindow).length, bc = before.filter(inWindow).length;
          if (ac > cfg.maxShiftsPer7Days && ac > bc) return { ok: false, reason: "จำนวนเวรรายสัปดาห์เกินเกณฑ์" };
        }
      }

      var prev = null, next = null;
      line.forEach(function (x) {
        if (x === me) return;
        if (x.end <= me.start && (!prev || x.end > prev.end)) prev = x;
        if (x.start >= me.end && (!next || x.start < next.start)) next = x;
      });
      var notes = [];
      if (prev && allowedPairNote(prev, me)) notes.push(allowedPairNote(prev, me));
      if (next && allowedPairNote(me, next)) notes.push(allowedPairNote(me, next));
      var reason = notes.length ? notes[0] :
        shift === "ด" ? "ไม่ติดกับบ่ายหรือเช้า" :
        shift === "ช" ? "ไม่มีดึกต่อเช้า" : "ไม่มีบ่ายต่อดึก";
      return {
        ok: true, reason: reason, continuousHours: continuous,
        restBefore: prev ? me.start - prev.end : null,
        restAfter: next ? next.start - me.end : null
      };
    }

    function transferable(idx, day, raw) {
      if (base(raw) === "ดs") return "เวรดึก Supervisor ส่งต่อหรือแลกผ่านเมนูนี้ไม่ได้";
      if (!staff[idx] || !isShift(raw)) return "เลือกได้เฉพาะเวรเช้า บ่าย หรือดึก";
      if (parts(cell(idx, day)).indexOf(raw) === -1) return "ไม่พบเวรที่เลือก";
      if (referConflict(idx, day, raw)) return "เวรนี้มีหน้าที่ Refer ต้องประสานผู้จัดตาราง";
      return "";
    }
    function removeOne(code, raw) {
      var ps = parts(code), i = ps.indexOf(raw);
      if (i !== -1) ps.splice(i, 1);
      return ps.length ? ps.join("/") : "off";
    }
    function past(day, raw) {
      if (!options.now) return false;
      var start = Date.parse(month + "-" + String(day).padStart(2, "0") + "T00:00:00+07:00") + HOURS[base(raw)][0] * 3600000;
      return start <= new Date(options.now).getTime();
    }
    function person(idx, day) {
      return {
        idx: idx, name: staff[idx].name, cat: staff[idx].cat,
        current: cell(idx, day), previous: cell(idx, day - 1), next: cell(idx, day + 1),
        total: totalOf(idx)
      };
    }
    function sortPeople(a, b) { return a.total - b.total || a.idx - b.idx; }

    function find(idx, day, raw) {
      day = Number(day);
      raw = raw || cell(idx, day);
      var result = { cover: [], swap: [], excluded: [], error: "" };
      var err = transferable(idx, day, raw);
      if (err) { result.error = err; return result; }
      if (past(day, raw)) { result.error = "เวรนี้เริ่มแล้วหรือผ่านไปแล้ว"; return result; }
      var shift = base(raw);
      result.given = { day: day, code: raw, shift: shift };

      staff.forEach(function (p, j) {
        if (j === idx || p.cat !== staff[idx].cat) return;
        var why = available(j, day, shift);
        if (!why) {
          var changes = {};
          changes[day] = raw; // คงสถานะเวร OT (รหัสในวงเล็บ)
          var check = checkAdded(j, changes, day, raw);
          if (check.ok) {
            var c = person(j, day);
            c.rule = check.reason;
            c.check = check;
            result.cover.push(c);
          } else why = check.reason;
        }
        if (why) {
          var ex = person(j, day);
          ex.reason = why;
          result.excluded.push(ex);
        }

        // ทั้งสองฝ่ายต้องว่างในวันที่รับเวรของอีกฝ่าย
        if (available(j, day, shift)) return;
        var offers = [];
        for (var d = 1; d <= length; d++) {
          if (d === day) continue;
          for (var other of parts(cell(j, d))) {
            if (!isShift(other) || past(d, other) || transferable(j, d, other)) continue;
            if (available(idx, d, base(other))) continue;
            var mine = {}, theirs = {};
            mine[day] = removeOne(cell(idx, day), raw);
            mine[d] = other;
            theirs[d] = removeOne(cell(j, d), other);
            theirs[day] = raw;
            var ca = checkAdded(idx, mine, d, other);
            var cb = checkAdded(j, theirs, day, raw);
            if (!ca.ok || !cb.ok) continue;
            offers.push({
              give: { day: day, code: raw, shift: shift },
              receive: { day: d, code: other, shift: base(other) },
              myRule: ca.reason, theirRule: cb.reason
            });
          }
        }
        if (offers.length) {
          offers.sort(function (a, b) { return a.receive.day - b.receive.day; });
          var s = person(j, day);
          s.offers = offers;
          result.swap.push(s);
        }
      });
      result.cover.sort(sortPeople);
      result.swap.sort(sortPeople);
      return result;
    }

    return { find: find, totalOf: totalOf, timeline: timeline, checkAdded: checkAdded, available: available, config: cfg, days: length };
  }
  return { create: create, DEFAULTS: DEFAULTS, HOURS: HOURS, NAMES: NAMES, base: base, isShift: isShift, parts: parts };
});
