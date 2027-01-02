/* ผังพยาบาลประจำล็อก L1–L7 — Stroke Unit BRH */
(function () {
  "use strict";
  if (window.__assignmentMapLoaded) return;
  window.__assignmentMapLoaded = true;

  var API = "https://script.google.com/macros/s/AKfycbxaoMmeczPodUVdAGEVd0kReSUFE8LICZ166QBne9RhNW14EJVYBDWggZ-AKv2iXYkH/exec";
  var CREST = "assets/logos/logo_3_stroke_unit_glass.png";
  var MAP = "assets/orientation/layout_transparent.png";
  var SEED_DATE = "2026-12-24";
  var SEED = {"เช้า": {"L1": [{"slot": "L1/1", "name": "นายณัฐวุฒิ รังกลิ่น", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": "11.00"}, {"slot": "L1/2", "name": "น.ส.สินินนาด พงษ์บรรเทา", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": "12.00"}, {"slot": "PN/NA1", "name": "สุกาญจน์", "beds": "", "duty": "เตรียมอุปกรณ์ FEED, เครื่องชั่ง / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "11.00"}], "L2": [{"slot": "L2/1", "name": "น.ส.ชนนิกานต์ แก้วเรือง", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "น.ส.ชุติมา พระโสภา", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": "12.00"}, {"slot": "PN/NA2", "name": "นงเยาว์", "beds": "", "duty": "เตรียมอุปกรณ์ suction, เครื่องวัดเซ็น / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "12.00"}], "L3": [{"slot": "L3/1", "name": "น.ส.หรรษา ทรงศรี · น.ส.กุสุมา ล้อมไธสง", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "น.ส.ปนัดดา บุญมั่น · น.ส.นุชฎา ยมไธสง", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "น.ส.สุพัตรา กระแสจันทร์", "beds": "B1–B5", "duty": "ตรวจสอบเครื่อง U/S, ทีมเตรียมจุดรวมพล", "breakTime": "11.00"}, {"slot": "L4/2", "name": "กนกชล", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/ stock ยาเย็น, อพยพโซน B", "breakTime": "12.00"}, {"slot": "PN/NA4", "name": "น.ส.กนกวรรณ นาครินทร์", "beds": "", "duty": "เดินออกนอก/เก็บน้ำดื่ม/ อพยพผู้ป่วย โซน B", "breakTime": "11.00"}], "L5": [{"slot": "L5/1", "name": "น.ส.ปรียา แปลงดี", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ", "breakTime": "11.00"}, {"slot": "L5/2", "name": "น.ส.สุภัทรา หอมทวล", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": "12.00"}, {"slot": "PN/NA5", "name": "น.ส.พรรณิภา พวงจันทร์", "beds": "", "duty": "ช่วยเดินออกแผนก/เก็บล้างขวด suction / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "12.00"}], "L6": [{"slot": "L6/1", "name": "น.ส.ศรุตา ดีล้ำ · น.ส.เกตุวดี สุวรรณพิงคา", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": "11.00"}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": "12.00"}, {"slot": "PN/NA6", "name": "สุนันทินี", "beds": "", "duty": "ช่วยเดินออกแผนก / เท urine", "breakTime": "12.00"}], "L7": [{"slot": "L7", "name": "น.ส.สุภัทรา หอมทวล", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}, "บ่าย": {"L1": [{"slot": "L1/1", "name": "น.ส.ลัดดาวัลย์ มูลมะณี", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": "18.00"}, {"slot": "L1/2", "name": "น.ส.สินินนาด พงษ์บรรเทา", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": "19.00"}, {"slot": "PN/NA1", "name": "จุฑารัตน์", "beds": "", "duty": "เตรียมอุปกรณ์ FEED, เครื่องชั่ง / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "18.00"}], "L2": [{"slot": "L2/1", "name": "น.ส.ศิริญญา จันทร์บุบผา", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "น.ส.เบญจวรรณ จินันทูยา", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": "19.00"}, {"slot": "PN/NA2", "name": "ปาณี", "beds": "", "duty": "เตรียมอุปกรณ์ suction, เครื่องวัดเซ็น / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "19.00"}], "L3": [{"slot": "L3/1", "name": "น.ส.คาราวดี นิธิมงคล", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "น.ส.ปนัดดา บุญมั่น · น.ส.นุชฎา ยมไธสง", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "น.ส.ณัฐอร นาสมบัติ", "beds": "B1–B5", "duty": "ตรวจสอบเครื่อง U/S, ทีมเตรียมจุดรวมพล", "breakTime": "18.00"}, {"slot": "L4/2", "name": "น.ส.ปนัดดา เกียงเดิน", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/ stock ยาเย็น, อพยพโซน B", "breakTime": "19.00"}, {"slot": "PN/NA4", "name": "นายประทีป ทัศนะ", "beds": "", "duty": "เดินออกนอกแผนก / เก็บล้างขวด suction", "breakTime": "18.00"}], "L5": [{"slot": "L5/1", "name": "น.ส.เกตุวดี สุวรรณพิงคา", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ", "breakTime": "18.00"}, {"slot": "L5/2", "name": "น.ส.ศรุตา ดีล้ำ", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": "19.00"}, {"slot": "PN/NA5", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "ช่วยเดินออกแผนก/เท urine / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "19.00"}], "L6": [{"slot": "L6/1", "name": "น.ส.วิชุดา กองทอง", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": "18.00"}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": "19.00"}, {"slot": "PN/NA6", "name": "วรรณี", "beds": "", "duty": "ช่วยเดินออกแผนก", "breakTime": "19.00"}], "L7": [{"slot": "L7", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}, "ดึก": {"L1": [{"slot": "L1/1", "name": "โชคไกร", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": ""}, {"slot": "L1/2", "name": "น.ส.นุชฎา ยมไธสง", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": ""}, {"slot": "PN/NA1", "name": "กาญจนา", "beds": "", "duty": "ทำความสะอาดรถฉุกเฉิน/เตรียมอุปกรณ์ FEED/ เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L2": [{"slot": "L2/1", "name": "โชฏกาน์", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "น.ส.สร้อยสุดา เจริญคุณ", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA2", "name": "ปาณี", "beds": "", "duty": "ทำความสะอาดรถฉุกเฉิน/เตรียมอุปกรณ์ suction / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L3": [{"slot": "L3/1", "name": "ปนัดดา", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "ยังไม่มีชื่อ", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "นายธรรมนาถ จรดรัมย์", "beds": "B1–B5", "duty": "เบิกน้ำเกลือ/Lab(วันจันทร์)/ ตรวจสอบ U/S, ทีมเตรียมจุดรวมพล", "breakTime": ""}, {"slot": "L4/2", "name": "น.ส.นุชฎา ยมไธสง", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/Floor stock ยาเย็น, อพยพผู้ป่วยโซน B", "breakTime": ""}, {"slot": "PN/NA4", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "เดินออกแผนก / เก็บล้างขวด suction / เติมน้ำดื่ม, อพยพผู้ป่วย โซน B", "breakTime": ""}], "L5": [{"slot": "L5/1", "name": "น.ส.ชนนิกานต์ แก้วเรือง", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ โซน B", "breakTime": ""}, {"slot": "L5/2", "name": "น.ส.ณัฐมล โพธินาแค", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": ""}, {"slot": "PN/NA5", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "ช่วยเดินออกแผนก, ทำความสะอาดเคาน์เตอร์ / เตรียมชุดรับใหม่, เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L6": [{"slot": "L6/1", "name": "น.ส.เกตุวดี สุวรรณพิงคา", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": ""}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": ""}, {"slot": "PN/NA6", "name": "รุ่งทิพย์", "beds": "", "duty": "ช่วยเดินออกแผนก / เท urine / เบิกผ้า / เบิกจ่ายกลาง bird", "breakTime": ""}], "L7": [{"slot": "L7", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}};

  var DAYS = [
    { key: "อา", bg: "#FFF1F2", border: "#FECDD3", accent: "#E11D48", name: "วันอาทิตย์" },
    { key: "จ", bg: "#FEFCE8", border: "#FEF08A", accent: "#CA8A04", name: "วันจันทร์" },
    { key: "อ", bg: "#FDF2F8", border: "#FBCFE8", accent: "#DB2777", name: "วันอังคาร" },
    { key: "พ", bg: "#F0FDF4", border: "#BBF7D0", accent: "#16A34A", name: "วันพุธ" },
    { key: "พฤ", bg: "#FFF7ED", border: "#FED7AA", accent: "#EA580C", name: "วันพฤหัสบดี" },
    { key: "ศ", bg: "#F0F9FF", border: "#BAE6FD", accent: "#0284C7", name: "วันศุกร์" },
    { key: "ส", bg: "#FAF5FF", border: "#E9D5FF", accent: "#9333EA", name: "วันเสาร์" }
  ];
  var MONTHS = ["", "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
  var MONTHS_SHORT = ["", "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
  var LOCKS = [
    { id: "L1", beds: "A1–A7", zone: "Zone A", color: "#C45C26", left: "67%", top: "24%" },
    { id: "L2", beds: "A8–A13", zone: "Zone A", color: "#B8860B", left: "56%", top: "57%" },
    { id: "L3", beds: "A14–A20", zone: "Zone A", color: "#2F6F8F", left: "33%", top: "73%" },
    { id: "L4", beds: "B1–B10", zone: "Zone B", color: "#6E3F86", left: "15%", top: "13%" },
    { id: "L5", beds: "B11–B20", zone: "Zone B", color: "#2E7D5B", left: "4%", top: "30%" },
    { id: "L6", beds: "B21–B26", zone: "Zone B", color: "#A33B5A", left: "2%", top: "48%" }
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
  var SHIFT_META = {
    "ดึก": { stamp: "assets/nb/stamp_night.svg", label: "ตราเวรดึก" },
    "เช้า": { stamp: "assets/nb/stamp_morning.svg", label: "ตราเวรเช้า" },
    "บ่าย": { stamp: "assets/nb/stamp_afternoon.svg", label: "ตราเวรบ่าย" }
  };

  var records = {};
  var state = { iso: "", shift: "", followLive: true, selectedLock: "L1", liveOk: false, status: "" };
  var root = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function bangkokNow() {
    var parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var map = {};
    parts.forEach(function (p) { map[p.type] = p.value; });
    var hour = Number(map.hour);
    var shift = hour < 8 ? "ดึก" : hour < 16 ? "เช้า" : "บ่าย";
    return { iso: map.year + "-" + map.month + "-" + map.day, shift: shift, hour: hour };
  }

  function dowOf(iso) {
    return new Date(iso + "T12:00:00+07:00").getDay();
  }

  function thaiLong(iso) {
    var p = iso.split("-");
    return Number(p[2]) + " " + MONTHS[Number(p[1])] + " " + (Number(p[0]) + 543);
  }
  function thaiShort(iso) {
    var p = iso.split("-");
    return Number(p[2]) + " " + MONTHS_SHORT[Number(p[1])] + " " + (Number(p[0]) + 543);
  }

  function keyOf(iso, shift) { return iso + "|" + shift; }

  function asPeople(rows, lock) {
    if (!rows) return [];
    if (typeof rows === "string") return [{ slot: lock, name: rows, beds: "", duty: "", breakTime: "" }];
    if (!Array.isArray(rows)) {
      if (rows.name || rows.duty) return [normPerson(rows, lock)];
      return [];
    }
    if (rows.length && typeof rows[0] === "string") {
      return [{ slot: lock || "L7", name: rows[0] || "", beds: "", duty: rows[1] || "", breakTime: rows[2] || "" }];
    }
    return rows.map(function (p) {
      if (Array.isArray(p)) {
        return { slot: p[0] || lock, name: p[1] || "", beds: p[2] || "", duty: p[3] || "", breakTime: p[4] || "" };
      }
      return normPerson(p, lock);
    });
  }

  function normPerson(p, lock) {
    p = p || {};
    return {
      slot: String(p.slot || lock || ""),
      name: String(p.name || "").trim(),
      beds: String(p.beds || "").trim(),
      duty: String(p.duty || p["หน้าที่พิเศษ"] || "").trim(),
      breakTime: String(p.breakTime || p.break || p["เวลาพัก"] || "").trim()
    };
  }

  function normalizeLocks(locks) {
    var out = {};
    ["L1", "L2", "L3", "L4", "L5", "L6", "L7"].forEach(function (lk) {
      out[lk] = asPeople(locks && locks[lk], lk);
    });
    return out;
  }

  function hasContent(locks) {
    if (!locks) return false;
    return ["L1", "L2", "L3", "L4", "L5", "L6", "L7"].some(function (lk) {
      return (locks[lk] || []).some(function (p) {
        var n = String(p.name || "").trim();
        return (n && n !== "ยังไม่มีชื่อ") || String(p.duty || "").trim();
      });
    });
  }

  var SEED_EXTRA = {"2026-12-28": {"ดึก": {"L1": [{"slot": "L1/1", "name": "น.ส.ลัดดาวัลย์ มูลมะณี", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": ""}, {"slot": "L1/2", "name": "นายธรรมนาถ จรดรัมย์", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": ""}, {"slot": "PN/NA1", "name": "น.ส.สุกัญญา ศรีสง่า", "beds": "", "duty": "ทำความสะอาดรถฉุกเฉิน/เตรียมอุปกรณ์ FEED/ เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L2": [{"slot": "L2/1", "name": "ศิพัชรา (?)", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "ปิยดา ชช (?)", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA2", "name": "น.ส.วารุณี เพ็ญสุริยะ", "beds": "", "duty": "ทำความสะอาดรถฉุกเฉิน/เตรียมอุปกรณ์ suction / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L3": [{"slot": "L3/1", "name": "ชลธิชา เกร (?)", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "ยังไม่มีชื่อ", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "น.ส.เอื้ออารีย์ ศรีมุม", "beds": "B1–B5", "duty": "เบิกน้ำเกลือ/Lab(วันจันทร์)/ ตรวจสอบ U/S, ทีมเตรียมจุดรวมพล", "breakTime": ""}, {"slot": "L4/2", "name": "ธนสิตา", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/Floor stock ยาเย็น, อพยพผู้ป่วยโซน B", "breakTime": ""}, {"slot": "PN/NA4", "name": "น.ส.จิตรวิภา ด่านนอก", "beds": "", "duty": "เดินออกแผนก / เก็บล้างขวด suction / เติมน้ำดื่ม, อพยพผู้ป่วย โซน B", "breakTime": ""}], "L5": [{"slot": "L5/1", "name": "น.ส.สุพัตรา กระแสจันทร์", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ โซน B", "breakTime": ""}, {"slot": "L5/2", "name": "น.ส.หรรษา ทรงศรี", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": ""}, {"slot": "PN/NA5", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "ช่วยเดินออกแผนก, ทำความสะอาดเคาน์เตอร์ / เตรียมชุดรับใหม่, เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": ""}], "L6": [{"slot": "L6/1", "name": "น.ส.ศิริญญา จันทร์บุบผา", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": ""}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": ""}, {"slot": "PN/NA6", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "ช่วยเดินออกแผนก / เท urine / เบิกผ้า / เบิกจ่ายกลาง bird", "breakTime": ""}], "L7": [{"slot": "L7", "name": "* PN,NA มี 3 คน", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}, "เช้า": {"L1": [{"slot": "L1/1", "name": "นายโยธารักษ์ ปรือปรัง", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": "11.00"}, {"slot": "L1/2", "name": "น.ส.สร้อยสุดา เจริญคุณ", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": "12.00"}, {"slot": "PN/NA1", "name": "น.ส.กนกวรรณ นาครินทร์", "beds": "", "duty": "เตรียมอุปกรณ์ FEED, เครื่องชั่ง / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "11.00"}], "L2": [{"slot": "L2/1", "name": "น.ส.คาราวดี นิธิมงคล", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "น.ส.เบญจวรรณ จินันทูยา", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": "12.00"}, {"slot": "PN/NA2", "name": "น.ส.พรสินี เการัมย์", "beds": "", "duty": "เตรียมอุปกรณ์ suction, เครื่องวัดเซ็น / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "12.00"}], "L3": [{"slot": "L3/1", "name": "น.ส.จิตรวิภา ด่านนอก", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "น.ส.ศิริญญา จันทร์บุบผา", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "ธนุกานต์", "beds": "B1–B5", "duty": "ตรวจสอบเครื่อง U/S, ทีมเตรียมจุดรวมพล", "breakTime": "11.00"}, {"slot": "L4/2", "name": "น.ส.กชกร อ่อนอ้ว", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/ stock ยาเย็น, อพยพโซน B", "breakTime": "12.00"}, {"slot": "PN/NA4", "name": "รัตนาพร", "beds": "", "duty": "เดินออกนอก/เก็บน้ำดื่ม/ อพยพผู้ป่วย โซน B", "breakTime": "11.00"}], "L5": [{"slot": "L5/1", "name": "ธนินทร์", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ", "breakTime": "11.00"}, {"slot": "L5/2", "name": "น.ส.กุสุมา ล้อมไธสง", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": "12.00"}, {"slot": "PN/NA5", "name": "น.ส.ปราณี แชกรัมย์", "beds": "", "duty": "ช่วยเดินออกแผนก/เก็บล้างขวด suction / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "12.00"}], "L6": [{"slot": "L6/1", "name": "น.ส.ณัฐมล โพธินาแค", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": "11.00"}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": "12.00"}, {"slot": "PN/NA6", "name": "น.ส.ปราณี แชกรัมย์", "beds": "", "duty": "ช่วยเดินออกแผนก / เท urine", "breakTime": "12.00"}], "L7": [{"slot": "L7", "name": "น.ส.นุชฎา ยมไธสง", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}, "บ่าย": {"L1": [{"slot": "L1/1", "name": "นายโยธารักษ์ ปรือปรัง", "beds": "A1–A4", "duty": "ตรวจสอบ รถ Emergency/หัวหน้าทีม/อัคคีภัย", "breakTime": "18.00"}, {"slot": "L1/2", "name": "น.ส.สร้อยสุดา เจริญคุณ", "beds": "A5–A7", "duty": "ตรวจสอบเครื่อง Defib/ แจ้งเหตุและประสานงาน", "breakTime": "19.00"}, {"slot": "PN/NA1", "name": "น.ส.นงเยาว์ อรัญ", "beds": "", "duty": "เตรียมอุปกรณ์ FEED, เครื่องชั่ง / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "18.00"}], "L2": [{"slot": "L2/1", "name": "ชลิตา", "beds": "A8–A10", "duty": "ลงยอดตัวชี้วัด/กลุ่มการ/ดูแลผู้ป่วยวิกฤต", "breakTime": ""}, {"slot": "L2/2", "name": "น.ส.สุภัทรา หอมหวล", "beds": "A11–A13", "duty": "ตรวจสอบเครื่อง EKG/รถเข็นผู้ป่วย โซน A", "breakTime": "19.00"}, {"slot": "PN/NA2", "name": "น.ส.สุนันธิณี โคตุลามา", "beds": "", "duty": "เตรียมอุปกรณ์ suction, เครื่องวัดเซ็น / เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "19.00"}], "L3": [{"slot": "L3/1", "name": "น.ส.ศรุตา ดีล้ำ", "beds": "A14–A16", "duty": "OK floor stock ยากิน/ยาฉีด", "breakTime": ""}, {"slot": "L3/2", "name": "ธนสิตาพร", "beds": "A17–A20", "duty": "อพยพผู้ป่วย โซน A", "breakTime": ""}, {"slot": "PN/NA3", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "", "breakTime": ""}], "L4": [{"slot": "L4/1", "name": "น.ส.ปรียา แปลงดี", "beds": "B1–B5", "duty": "ตรวจสอบเครื่อง U/S, ทีมเตรียมจุดรวมพล", "breakTime": "18.00"}, {"slot": "L4/2", "name": "น.ส.กชกร อ่อนอ้ว", "beds": "B6–B10", "duty": "ตรวจสอบอุณหภูมิผู้ลี้ภัย/ stock ยาเย็น, อพยพโซน B", "breakTime": "19.00"}, {"slot": "PN/NA4", "name": "น.ส.จิตรวิภา ด่านนอก", "beds": "", "duty": "เดินออกนอกแผนก / เก็บล้างขวด suction", "breakTime": "18.00"}], "L5": [{"slot": "L5/1", "name": "นางสุธีรญา พันธุ์ธนาวัฒน์", "beds": "B11–B15", "duty": "OK ยาเสพติด/ยาออกฤทธิ์ระบบประสาท/ยาหมดอายุ", "breakTime": "18.00"}, {"slot": "L5/2", "name": "ปุณยวี (?)", "beds": "B16–B20", "duty": "เก็บตัวชี้วัด/บริการพยาบาล/ผู้ควบคุมคลื่นพลัง", "breakTime": "19.00"}, {"slot": "PN/NA5", "name": "น.ส.กนกวรรณ นาครินทร์", "beds": "", "duty": "ช่วยเดินออกแผนก/เท urine / เตรียมรถเข็น/เตียงและช่วยเคลื่อนย้ายผู้ป่วย", "breakTime": "19.00"}], "L6": [{"slot": "L6/1", "name": "จุฑามาศ (?)", "beds": "B21–B24", "duty": "เก็บบันทึกข้อมูลความเสี่ยง", "breakTime": "18.00"}, {"slot": "L6/2", "name": "ยังไม่มีชื่อ", "beds": "B25–B26", "duty": "รับใหม่/ช่วยอุบัติเหตุ", "breakTime": "19.00"}, {"slot": "PN/NA6", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "ช่วยเดินออกแผนก", "breakTime": "19.00"}], "L7": [{"slot": "L7", "name": "ยังไม่มีชื่อ", "beds": "", "duty": "จำหน่าย/สอนสุขศึกษา", "breakTime": ""}]}}};
  function seedRecords() {
    Object.keys(SEED).forEach(function (shift) {
      records[keyOf(SEED_DATE, shift)] = { isoDate: SEED_DATE, shift: shift, locks: normalizeLocks(SEED[shift]), source: "seed" };
    });
    Object.keys(SEED_EXTRA).forEach(function (iso) {
      Object.keys(SEED_EXTRA[iso]).forEach(function (shift) {
        records[keyOf(iso, shift)] = { isoDate: iso, shift: shift, locks: normalizeLocks(SEED_EXTRA[iso][shift]), source: "seed" };
      });
    });
  }

  function photoOf(name) {
    if (!name || name === "ยังไม่มีชื่อ") return "";
    if (name.indexOf("ปนัดดา") !== -1 && name.indexOf("บุญมั่น") === -1 && name.indexOf("เกียงเดิน") === -1) return "";
    for (var i = 0; i < PHOTOS.length; i++) {
      if (name.indexOf(PHOTOS[i][0]) !== -1) return "assets/staff/staff_" + PHOTOS[i][1] + ".webp";
    }
    return "";
  }

  function initial(name) {
    var s = String(name || "").replace(/^(น\.ส\.|นาง|นาย)\s*/, "").trim();
    return s ? s.charAt(0) : "·";
  }

  function avatar(name, size) {
    size = size || 26;
    var dim = "width:" + size + "px;height:" + size + "px";
    if (!name || name === "ยังไม่มีชื่อ") {
      return '<span class="am-av am-av-empty" style="' + dim + '" aria-hidden="true"></span>';
    }
    var p = photoOf(name);
    if (p) return '<img class="am-av" src="' + p + '" alt="" style="' + dim + '">';
    var bg = PASTEL[Array.from(name).reduce(function (a, c) { return a + c.charCodeAt(0); }, 0) % PASTEL.length];
    return '<span class="am-av am-av-init" style="' + dim + ';background:' + bg + '">' + esc(initial(name)) + "</span>";
  }

  function splitNames(name) {
    var t = String(name || "").trim();
    if (!t) return ["ยังไม่มีชื่อ"];
    return t.split(/\s*·\s*/).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function namesHtml(name, size) {
    return splitNames(name).map(function (p) {
      return '<span class="am-who-one">' + avatar(p, size) + '<span class="am-nm">' + esc(p) + "</span></span>";
    }).join("");
  }

  function crests() {
    return ["tl", "tr", "bl", "br"].map(function (c) {
      return '<img class="am-crest ' + c + '" src="' + CREST + '" alt="" aria-hidden="true">';
    }).join("");
  }

  function personHtml(p) {
    var blank = !p.name || p.name === "ยังไม่มีชื่อ";
    var beds = p.beds ? '<span class="am-beds">' + esc(p.beds) + "</span>" : "";
    var brk = p.breakTime ? '<span class="am-brk">พัก ' + esc(p.breakTime) + "</span>" : "";
    var duty = p.duty ? esc(p.duty) : "—";
    return '<div class="am-person' + (blank ? " am-blank" : "") + '"><div class="am-who"><span class="am-slot">' + esc(p.slot) + '</span><span class="am-nms">' + namesHtml(blank ? "ยังไม่มีชื่อ" : p.name, 26) + "</span>" + beds + brk + '</div><div class="am-duty"><b>หน้าที่พิเศษ</b> ' + duty + "</div></div>";
  }

  function chipNames(rows) {
    var bits = [];
    (rows || []).forEach(function (p) {
      if (String(p.slot || "").indexOf("PN") === 0) return;
      if (!p.name || p.name === "ยังไม่มีชื่อ") return;
      splitNames(p.name).forEach(function (one) {
        var label = one.replace(/^(น\.ส\.|นาง|นาย)\s*/, "");
        bits.push('<span class="am-chipwho">' + avatar(one, 22) + "<span>" + esc(label) + "</span></span>");
      });
    });
    if (!bits.length) bits.push('<span class="am-chipwho"><span>ยังไม่มีชื่อ</span></span>');
    return bits.join("");
  }

  function l7Of(locks) {
    var rows = (locks && locks.L7) || [];
    return rows[0] || { slot: "L7", name: "ยังไม่มีชื่อ", duty: "จำหน่าย/สอนสุขศึกษา", breakTime: "" };
  }

  function applyDay(iso) {
    var d = DAYS[dowOf(iso)];
    var host = document.getElementById("assignment-map");
    if (!host) return d;
    host.style.setProperty("--am-day-bg", d.bg);
    host.style.setProperty("--am-day-border", d.border);
    host.style.setProperty("--am-day-accent", d.accent);
    return d;
  }

  function currentRecord() {
    return records[keyOf(state.iso, state.shift)] || null;
  }

  function render() {
    if (!root) return;
    var day = applyDay(state.iso);
    var rec = currentRecord();
    var has = rec && hasContent(rec.locks);
    var now = bangkokNow();
    var pills = DAYS.map(function (d) {
      return '<span class="am-pill' + (d.key === day.key ? " on" : "") + '" style="background:' + d.bg + ';border-color:' + d.border + ';color:' + d.accent + '">' + d.key + "</span>";
    }).join("");
    var tabs = ["ดึก", "เช้า", "บ่าย"].map(function (s) {
      return '<button type="button" class="' + (state.shift === s ? "active" : "") + '" data-am="shift" data-shift="' + s + '" aria-pressed="' + (state.shift === s ? "true" : "false") + '"><span class="am-mini"><img src="' + SHIFT_META[s].stamp + '" alt=""></span>' + s + "</button>";
    }).join("");

    var body;
    if (!has) {
      body = '<div class="am-empty">' + crests() + '<h3>ยังไม่มีข้อมูลเวรนี้</h3><div class="am-erow">' +
        ["L1", "L2", "L3", "L4", "L5", "L6"].map(function (lk) { return '<div class="am-ebox"><b>' + lk + "</b>ยังไม่มีข้อมูลเวรนี้</div>"; }).join("") +
        '</div><div class="am-note">เมื่อมีใบ Assignment ของวันที่และเวรนี้ ชื่อพยาบาลประจำล็อกจะขึ้นบนผังอัตโนมัติ</div></div>';
    } else {
      var locks = rec.locks;
      var chips = LOCKS.map(function (lk) {
        return '<button type="button" class="am-chip' + (state.selectedLock === lk.id ? " on" : "") + '" data-am="lock" data-lock="' + lk.id + '" style="left:' + lk.left + ';top:' + lk.top + ';--c:' + lk.color + '"><b>' + lk.id + '</b><div class="names">' + chipNames(locks[lk.id]) + "</div></button>";
      }).join("");
      var l7 = l7Of(locks);
      var l7name = (!l7.name || l7.name === "ยังไม่มีชื่อ") ? "ยังไม่มีชื่อ" : l7.name;
      var l7pin = '<button type="button" class="am-l7pin" data-am="lock" data-lock="L7">' + avatar(l7name, 28) + '<div><b>L7 · Nurse Station</b><span class="nm7">' + esc(l7name) + '</span><span class="duty7">' + esc(l7.duty || "จำหน่าย/สอนสุขศึกษา") + " · เคาน์เตอร์พยาบาล</span></div></button>";

      var detailLock = state.selectedLock || "L1";
      var detailMeta = LOCKS.filter(function (x) { return x.id === detailLock; })[0];
      var detailTitle = detailLock === "L7" ? "L7 · เคาน์เตอร์พยาบาล · จำหน่าย/สอนสุขศึกษา" : (detailLock + " · " + (detailMeta ? detailMeta.beds : "") + " · รายละเอียดล็อก");
      var detailRows = detailLock === "L7" ? [l7] : (locks[detailLock] || []);
      var detail = '<div class="am-detail">' + crests() + "<h3>" + esc(detailTitle) + '</h3><div class="am-body">' + detailRows.map(personHtml).join("") + "</div></div>";

      var side = LOCKS.map(function (lk) {
        return '<article class="am-lock">' + crests() + "<header><span class=\"am-lid\">" + lk.id + '</span><span class="am-lb">' + lk.beds + '</span><span class="am-zn">' + lk.zone + "</span></header>" + (locks[lk.id] || []).map(personHtml).join("") + "</article>";
      }).join("");
      var l7card = '<div class="am-l7">' + crests() + '<div class="am-l7line">' + avatar(l7name, 28) + "<b>L7 จำหน่าย/สอนสุขศึกษา</b> · <span>" + esc(l7name) + "</span>" + (l7.breakTime ? '<span class="am-brk">พัก ' + esc(l7.breakTime) + "</span>" : "") + "<span class=\"am-note\">เคาน์เตอร์พยาบาล</span></div></div>";

      body = '<div class="am-stagewrap"><div class="am-left"><div class="am-stage"><img class="am-map" src="' + MAP + '" alt="ผังสามมิติหอผู้ป่วยโรคหลอดเลือดสมอง">' + chips + l7pin + "</div>" + detail + '</div><div class="am-side"><div class="am-hero" title="' + SHIFT_META[state.shift].label + '"><img src="' + SHIFT_META[state.shift].stamp + '" alt="' + SHIFT_META[state.shift].label + '"></div><h3>เวร' + esc(state.shift) + " · " + esc(thaiShort(state.iso)) + ' <span class="am-daytag">' + esc(day.name) + " · สีประจำวัน</span></h3><div class=\"am-locks\">" + side + "</div>" + l7card + "</div></div>";
    }

    root.innerHTML =
      '<div class="am-wrap" id="amCard">' +
        '<div class="am-banner"><div><div class="am-eyebrow">STROKE UNIT · BURIRAM HOSPITAL</div><h2 class="am-title">ผังพยาบาลประจำล็อก <span class="en">Orientation Map · L1–L7</span></h2><p class="am-sub">ชื่อ หน้าที่พิเศษ และเวลาพัก จากใบ Assignment ที่ส่งในกลุ่ม LINE · สำหรับเจ้าหน้าที่</p></div>' +
        '<div class="am-daylegend" aria-label="สีประจำวัน"><div class="cap">สีการ์ดตามวัน · พาสเทล</div><div class="am-pills">' + pills + "</div></div></div>" +
        '<div class="am-toolbar"><label class="am-date">📅 <input type="date" data-am="date" value="' + esc(state.iso) + '" aria-label="เลือกวันที่"> <span>' + esc(thaiLong(state.iso)) + '</span></label>' +
        '<div class="am-tabs" role="tablist" aria-label="เลือกเวร">' + tabs + "</div>" +
        '<button type="button" class="am-now" data-am="now">🕒 เวรปัจจุบัน</button>' +
        '<button type="button" class="am-save" data-am="save">บันทึกรูปการ์ด</button>' +
        '<div class="am-live">สลับเวรตามเวลาจริง · ดึก 00–08 · เช้า 08–16 · บ่าย 16–24' + (state.followLive && state.iso === now.iso ? " · กำลังตามเวลาจริง" : "") + "</div></div>" +
        '<p class="am-hint">รูปวงกลมหน้าชื่อใช้รูปบุคลากรจากผังเจ้าหน้าที่ · คนที่ยังไม่มีรูปใช้วงกลมอักษรย่อสีพาสเทล · ' + esc(state.status || "") + "</p>" +
        body +
      "</div>";
  }

  function mergeLive(items) {
    if (!Array.isArray(items)) return 0;
    var n = 0;
    items.forEach(function (it) {
      if (!it || !it.locks || !it.shift) return;
      var iso = String(it.isoDate || it.date || "").slice(0, 10);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return;
      var shift = String(it.shift).replace(/^เวร/, "").trim();
      if (["ดึก", "เช้า", "บ่าย"].indexOf(shift) === -1) return;
      var locks = normalizeLocks(it.locks);
      if (!hasContent(locks)) return;
      records[keyOf(iso, shift)] = { isoDate: iso, shift: shift, locks: locks, source: "live" };
      n++;
    });
    return n;
  }

  function loadLive() {
    return fetch(API + "?type=assignment&_=" + Date.now(), { cache: "no-store" })
      .then(function (res) { if (!res.ok) throw new Error("HTTP " + res.status); return res.json(); })
      .then(function (data) {
        var items = data && Array.isArray(data.items) ? data.items : [];
        var looksLikeAssignment = items.some(function (it) { return it && it.locks && it.shift; }) || (data && data.currentShift && Array.isArray(data.items) && data.today);
        if (!looksLikeAssignment) {
          state.liveOk = false;
          state.status = "แสดงข้อมูลที่ตรวจสอบแล้วของ 24 และ 28 ธ.ค. 2569 · รออัปเดตโค้ดบอทเพื่อซิงก์ใบ Assignment ใหม่";
        } else {
          var n = mergeLive(items);
          state.liveOk = true;
          state.status = n ? "ซิงก์ใบ Assignment จากชีตแล้ว " + n + " เวร" : "เชื่อมชีต Assignment แล้ว · ยังไม่มีแถวใหม่";
        }
        render();
      })
      .catch(function () {
        state.status = "แสดงข้อมูลที่ตรวจสอบแล้วของ 24 และ 28 ธ.ค. 2569 · เชื่อมชีตไม่สำเร็จชั่วคราว";
        render();
      });
  }

  function syncLiveClock() {
    if (!state.followLive) return;
    var now = bangkokNow();
    if (state.iso !== now.iso || state.shift !== now.shift) {
      state.iso = now.iso;
      state.shift = now.shift;
      render();
    }
  }

  function onClick(ev) {
    var btn = ev.target.closest("[data-am]");
    if (!btn || !root.contains(btn)) return;
    var act = btn.getAttribute("data-am");
    if (act === "shift") {
      state.shift = btn.getAttribute("data-shift");
      state.followLive = false;
      render();
    } else if (act === "lock") {
      state.selectedLock = btn.getAttribute("data-lock") || "L1";
      render();
    } else if (act === "now") {
      var now = bangkokNow();
      state.iso = now.iso;
      state.shift = now.shift;
      state.followLive = true;
      render();
    } else if (act === "save") {
      document.body.classList.add("am-printing");
      window.print();
      setTimeout(function () { document.body.classList.remove("am-printing"); }, 500);
    }
  }

  function onChange(ev) {
    var inp = ev.target.closest('[data-am="date"]');
    if (!inp) return;
    if (/^\d{4}-\d{2}-\d{2}$/.test(inp.value)) {
      state.iso = inp.value;
      state.followLive = false;
      render();
    }
  }

  function init() {
    var host = document.getElementById("assignment-map");
    if (!host) return;
    root = host.querySelector(".am-root");
    if (!root) {
      root = document.createElement("div");
      root.className = "am-root";
      host.appendChild(root);
    }
    seedRecords();
    var now = bangkokNow();
    state.iso = now.iso;
    state.shift = now.shift;
    root.addEventListener("click", onClick);
    root.addEventListener("change", onChange);
    render();
    loadLive();
    setInterval(syncLiveClock, 30000);
    setInterval(function () { if (!document.hidden) loadLive(); }, 120000);
    window.StrokeAssignmentMap = { refresh: loadLive, state: state, records: records };
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
