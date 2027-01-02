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
  function seed(o) {
    o.displayName = o.displayName || "";
    o.pictureUrl = o.pictureUrl || "";
    o.timestamp = o.timestamp || "";
    o.fallback = true;
    o.seed = true;
    o.rawText = o.rawText || "";
    return o;
  }
  /* ยอดเวรจริงที่ตรวจสอบแล้ว: 27 ธ.ค. 2569 และ 23–24 ต.ค. 2569 — แถวจริงจากชีตของวัน+เวรเดียวกันจะแทนที่รายการเหล่านี้ */
  var SEEDS = [
    seed({ isoDate: "2026-12-27", shift: "เช้า", total: 49, ett: 19, cat5: 22, cat4: 6, cat3: 21,
      t2: 3, hf: 1, hfNote: "", up: 0, flu: 0, covid: 0, staffRelative: 0, monk: 0, foreign: 0,
      pendingDischarge: "", pendingAdmit: "" }),
    seed({ isoDate: "2026-10-24", shift: "เช้า", total: 40, ett: 8, cat5: 8, cat4: 7, cat3: 25,
      t2: 0, hf: 3, hfNote: "B10, A05, A06", up: 0, flu: 0, covid: null, staffRelative: 0, monk: 0, foreign: 1, foreignNote: "B18",
      pendingDischarge: "ยังไม่รวมจำหน่ายประมาณ 5 คน", pendingAdmit: "รอรับใหม่ 1 คน" }),
    seed({ isoDate: "2026-10-24", shift: "ดึก", total: 34, ett: 6, cat5: 7, cat4: 7, cat3: 20,
      t2: 0, hf: 3, hfNote: "B10, A05, A06", up: 0, flu: 0, covid: null, staffRelative: 0, monk: 1, monkNote: "B1", foreign: 1, foreignNote: "B18",
      pendingDischarge: "", pendingAdmit: "" }),
    seed({ isoDate: "2026-10-23", shift: "บ่าย", total: 32, ett: 8, cat5: 0, cat4: 4, cat3: 20,
      t2: 0, hf: 2, hfNote: "B10, A6", up: 0, flu: 0, covid: null, staffRelative: 0, monk: 1, monkNote: "B1", foreign: 1, foreignNote: "B18",
      pendingDischarge: "", pendingAdmit: "รอรับใหม่ 1 คน" }),
    seed({ isoDate: "2026-10-23", shift: "เช้า", total: 30, ett: 7, cat5: 9, cat4: 4, cat3: 26,
      t2: 0, hf: 0, hfNote: "", up: 0, flu: 0, covid: null, staffRelative: 0, monk: 1, monkNote: "B1", foreign: 1, foreignNote: "B18",
      pendingDischarge: "รอจำหน่ายประมาณ 8 คน", pendingAdmit: "" }),
    seed({ isoDate: "2026-10-23", shift: "ดึก", total: 37, ett: 7, cat5: 9, cat4: 4, cat3: 24,
      t2: 1, t2Note: "A4", hf: 1, hfNote: "A02", up: 0, flu: 0, covid: null, staffRelative: 0, monk: 1, monkNote: "B1", foreign: 1, foreignNote: "B18",
      pendingDischarge: "", pendingAdmit: "" })
  ];

  /* รูปโปรไฟล์ LINE จริงของผู้ส่งยอด — เก็บเป็นไฟล์ใน assets/nb (ไม่ใช่พาธของหน้าตัวอย่าง) */
  SEEDS.push(
    seed({ isoDate: "2026-12-26", shift: "บ่าย", total: 43, ett: 16, cat5: 18, cat4: 3, cat3: 22,
      t2: 1, t2Note: "A7", hf: 1, hfNote: "A20", up: 0, flu: 0, covid: 0, staffRelative: 0, monk: 0, foreign: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "N🌻", pictureUrl: "assets/nb/nan_avatar.jpg",
      timestamp: "22:59 น.", stampText: "22:59 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-27", shift: "ดึก", total: 44, ett: 16, cat5: 18, cat4: 5, cat3: 21,
      t2: 2, t2Note: "A7, A12", hf: 1, hfNote: "A20", up: 0, flu: 0, covid: 0, staffRelative: 0, monk: 0, foreign: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "NUT✨", pictureUrl: "assets/nb/nut_avatar.jpg",
      timestamp: "07:05 น.", stampText: "07:05 น.", realAvatar: true })
  );

  /* ยอดเวรย้อนหลัง 18–21 ธ.ค. 2569 ที่ตรวจสอบจากภาพกลุ่ม LINE (รูปโปรไฟล์ครอปจากภาพผู้ส่ง) */
  SEEDS.push(
    seed({ isoDate: "2026-12-18", shift: "บ่าย", total: 37, ett: 7, cat5: 7, cat4: 4, cat3: 26,
      staffRelative: 1, staffRelativeNote: "B19", monk: 0, foreign: 0, t2: 1, t2Note: "A3", hf: 2, hfNote: "A2, A8", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Mai-Chutimaporn", pictureUrl: "assets/nb/mai_avatar.jpg",
      timestamp: "22:48 น.", stampText: "22:48 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-19", shift: "ดึก", total: 36, ett: 7, cat5: 7, cat4: 4, cat3: 25,
      staffRelative: 1, staffRelativeNote: "B19", monk: 0, foreign: 0, t2: 1, t2Note: "A3", hf: 2, hfNote: "A2, A8", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Nanthiya_thy", pictureUrl: "assets/nb/nanthiya_avatar.jpg",
      timestamp: "07:07 น.", stampText: "07:07 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-19", shift: "เช้า", total: 43, ett: 8, cat5: 9, cat4: 6, cat3: 28,
      staffRelative: 1, staffRelativeNote: "B19", monk: 0, foreign: 0, t2: 1, t2Note: "A3", hf: 3, hfNote: "A2, A8, B1", up: 0, flu: 0, covid: 0,
      pendingDischarge: "ยังไม่รวมจำหน่าย · รอจำหน่ายประมาณ 9 คน", pendingAdmit: "", displayName: "Kodchakron Oonoua🍩", pictureUrl: "assets/nb/kodchakron_avatar.jpg",
      timestamp: "15:24 น.", stampText: "15:24 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-19", shift: "บ่าย", total: 38, ett: 9, cat5: 10, cat4: 8, cat3: 20,
      staffRelative: 1, staffRelativeNote: "B19", monk: 0, foreign: 0, t2: 1, t2Note: "A3", hf: 3, hfNote: "A2, A8, B1", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Kodchakron Oonoua🍩", pictureUrl: "assets/nb/kodchakron_avatar.jpg",
      timestamp: "22:57 น.", stampText: "22:57 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-20", shift: "ดึก", total: 42, ett: 10, cat5: 12, cat4: 7, cat3: 23,
      staffRelative: 1, staffRelativeNote: "B19", monk: 0, foreign: 0, t2: 1, t2Note: "A3", hf: 3, hfNote: "A2, A8, B1", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "jomjam", pictureUrl: "",
      timestamp: "07:34 น.", stampText: "07:34 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-20", shift: "เช้า", total: 46, ett: 10, cat5: 13, cat4: 8, cat3: 25,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A8, B1", up: 0, flu: 0, covid: 0,
      pendingDischarge: "ยังไม่ลบจำหน่าย 8 คน", pendingAdmit: "", displayName: "แฮ๊ค", pictureUrl: "assets/nb/hack_avatar.jpg",
      timestamp: "15:09 น.", stampText: "15:09 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-20", shift: "บ่าย", total: 39, ett: 7, cat5: 10, cat4: 6, cat3: 23,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A8, B1", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "ta'a benjawan", pictureUrl: "assets/nb/taa_avatar.jpg",
      timestamp: "23:06 น.", stampText: "23:06 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-21", shift: "ดึก", total: 42, ett: 9, cat5: 11, cat4: 6, cat3: 25,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 3, hfNote: "A8, B1, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "มะนาว 🍋", pictureUrl: "assets/nb/manao_avatar.jpg",
      timestamp: "07:37 น.", stampText: "07:37 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-21", shift: "เช้า", total: 46, ett: 10, cat5: 12, cat4: 7, cat3: 27,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 3, hfNote: "A8, B1, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "รอจำหน่าย 13 คน", pendingAdmit: "", displayName: "ta'a benjawan", pictureUrl: "assets/nb/taa_avatar.jpg",
      timestamp: "15:14 น.", stampText: "15:14 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-21", shift: "บ่าย", total: 31, ett: 11, cat5: 12, cat4: 6, cat3: 13,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A5, B1, A", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "รอรับใหม่ 1", displayName: "เอิร์นรัชฎาภรณ์🤍🩺", pictureUrl: "assets/nb/earn_avatar.jpg",
      timestamp: "23:12 น.", stampText: "23:12 น.", realAvatar: true })
  );
  /* ยอดเวรย้อนหลัง 6–18 ธ.ค. 2569 ที่ตรวจสอบจากภาพกลุ่ม LINE (ฝั่งขวา/ฟองสีเขียว = ณัฐวุฒิ รังกลิ่น) */
  SEEDS.push(
    seed({ isoDate: "2026-12-06", shift: "บ่าย", total: 44, ett: 11, cat5: 14, cat4: 6, cat3: 24,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7, A15", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "", pictureUrl: "",
      timestamp: "22:32 น.", stampText: "22:32 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-07", shift: "ดึก", total: 44, ett: 11, cat5: 14, cat4: 6, cat3: 24,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 3, hfNote: "A7, A10, A15", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "ปรียา", pictureUrl: "assets/nb/preeya_avatar.jpg",
      timestamp: "", stampText: "", realAvatar: true }),
    seed({ isoDate: "2026-12-07", shift: "เช้า", total: 49, ett: 11, cat5: 14, cat4: 7, cat3: 28,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 3, hfNote: "A7, A10, A15", up: 0, flu: 0, covid: 0,
      pendingDischarge: "รอจำหน่าย 8 คนค่ะ", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "15:00 น.", stampText: "15:00 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-07", shift: "บ่าย", total: 42, ett: 9, cat5: 10, cat4: 5, cat3: 27,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "22:43 น.", stampText: "22:43 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-08", shift: "ดึก", total: 44, ett: 9, cat5: 10, cat4: 5, cat3: 29,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "ปรียา", pictureUrl: "assets/nb/preeya_avatar.jpg",
      timestamp: "", stampText: "", realAvatar: true }),
    seed({ isoDate: "2026-12-08", shift: "เช้า", total: 50, ett: 9, cat5: 11, cat4: 6, cat3: 33,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "15:28 น.", stampText: "15:28 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-08", shift: "บ่าย", total: 47, ett: 9, cat5: 10, cat4: 7, cat3: 37,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "ณัฐวุฒิ", pictureUrl: "",
      timestamp: "23:06 น.", stampText: "23:06 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-09", shift: "ดึก", total: 48, ett: 9, cat5: 9, cat4: 7, cat3: 32,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "NUT✨", pictureUrl: "assets/nb/nut_avatar.jpg",
      timestamp: "07:06 น.", stampText: "07:06 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-09", shift: "เช้า", total: 51, ett: 10, cat5: 10, cat4: 7, cat3: 34,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "ยังไม่ลบจำหน่าย", pendingAdmit: "", displayName: "ณัฐวุฒิ", pictureUrl: "",
      timestamp: "15:05 น.", stampText: "15:05 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-09", shift: "บ่าย", total: 46, ett: 13, cat5: 13, cat4: 8, cat3: 25,
      staffRelative: 0, monk: 1, foreign: 0, t2: 0, hf: 1, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "23:17 น.", stampText: "23:17 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-10", shift: "ดึก", total: 46, ett: 13, cat5: 13, cat4: 8, cat3: 25,
      staffRelative: 0, monk: 1, foreign: 0, t2: 0, hf: 1, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "jomjam", pictureUrl: "",
      timestamp: "07:06 น.", stampText: "07:06 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-10", shift: "เช้า", total: 50, ett: 14, cat5: 14, cat4: 8, cat3: 28,
      staffRelative: 0, monk: 1, foreign: 0, t2: 0, hf: 1, hfNote: "A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "รอจำหน่าย 7 คน", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "15:09 น.", stampText: "15:09 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-10", shift: "บ่าย", total: 46, ett: 12, cat5: 15, cat4: 3, cat3: 28,
      staffRelative: 0, monk: 1, monkNote: "B7", foreign: 0, t2: 1, t2Note: "A14", hf: 3, hfNote: "A3, A7, A12", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Supatthra 95∞", pictureUrl: "",
      timestamp: "22:44 น.", stampText: "22:44 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-11", shift: "ดึก", total: 47, ett: 11, cat5: 14, cat4: 5, cat3: 28,
      staffRelative: 0, monk: 1, monkNote: "B7", foreign: 0, t2: 0, hf: 2, hfNote: "A3, A7", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Auearree", pictureUrl: "",
      timestamp: "07:04 น.", stampText: "07:04 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-11", shift: "บ่าย", total: 47, ett: 17, cat5: 19, cat4: 5, cat3: 23,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A10, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "รอรับใหม่ 1 คน", displayName: "Supatthra 95∞", pictureUrl: "",
      timestamp: "23:45 น.", stampText: "23:45 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-12", shift: "ดึก", total: 49, ett: 17, cat5: 19, cat4: 5, cat3: 25,
      staffRelative: 1, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A10, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "jomjam", pictureUrl: "",
      timestamp: "07:11 น.", stampText: "07:11 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-12", shift: "เช้า", total: 54, ett: 17, cat5: 19, cat4: 6, cat3: 29,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 2, hfNote: "A10, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "รอจำหน่ายประมาณ 10 คน", pendingAdmit: "", displayName: "Supatthra 95∞", pictureUrl: "",
      timestamp: "15:02 น.", stampText: "15:02 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-12", shift: "บ่าย", total: 46, ett: 13, cat5: 15, cat4: 6, cat3: 25,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, t2Note: "A06", hf: 2, hfNote: "A10, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Be-ur'NATAON", pictureUrl: "",
      timestamp: "23:07 น.", stampText: "23:07 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-13", shift: "ดึก", total: 49, ett: 14, cat5: 16, cat4: 6, cat3: 27,
      staffRelative: 0, monk: 0, foreign: 0, t2: 2, t2Note: "A03, A06", hf: 2, hfNote: "A10, A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Supatthra 95∞", pictureUrl: "",
      timestamp: "07:22 น.", stampText: "07:22 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-13", shift: "เช้า", total: 52, ett: 14, cat5: 17, cat4: 5, cat3: 30,
      staffRelative: 0, monk: 0, foreign: 0, t2: 2, t2Note: "A03, A06", hf: 1, hfNote: "A18", up: 0, flu: 0, covid: 0,
      pendingDischarge: "กำลังกลับบ้าน 10", pendingAdmit: "", displayName: "Be-ur'NATAON", pictureUrl: "",
      timestamp: "15:28 น.", stampText: "15:28 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-13", shift: "บ่าย", total: 44, ett: 12, cat5: 14, cat4: 4, cat3: 26,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, t2Note: "A03", hf: 1, hfNote: "A18", up: 0, flu: 1, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Phonsinee❤️💫", pictureUrl: "",
      timestamp: "23:06 น.", stampText: "23:06 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-14", shift: "ดึก", total: 45, ett: 12, cat5: 13, cat4: 5, cat3: 27,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, t2Note: "A03", hf: 1, hfNote: "A18", up: 0, flu: 1, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Be-ur'NATAON", pictureUrl: "",
      timestamp: "06:57 น.", stampText: "06:57 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-15", shift: "ดึก", total: 37, ett: 13, cat5: 14, cat4: 4, cat3: 19,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, t2Note: "A03, A14", hf: 1, hfNote: "A5", up: 1, flu: 1, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Phonsinee❤️💫", pictureUrl: "",
      timestamp: "08:14 น.", stampText: "08:14 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-15", shift: "เช้า", total: 42, ett: 14, cat5: 15, cat4: 5, cat3: 22,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, t2Note: "A03, A14", hf: 1, hfNote: "A5", up: 1, flu: 1, covid: 0,
      pendingDischarge: "ยังไม่รวมจำหน่าย+ย้าย ประมาณ 11คน", pendingAdmit: "", displayName: "thammanat", pictureUrl: "",
      timestamp: "15:17 น.", stampText: "15:17 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-15", shift: "บ่าย", total: 36, ett: 9, cat5: 12, cat4: 3, cat3: 21,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 1, hfNote: "A8", up: 1, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Be-ur'NATAON", pictureUrl: "",
      timestamp: "22:55 น.", stampText: "22:55 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-16", shift: "ดึก", total: 38, ett: 10, cat5: 14, cat4: 3, cat3: 21,
      staffRelative: 0, monk: 0, foreign: 0, t2: 0, hf: 1, hfNote: "A8", up: 1, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "thammanat", pictureUrl: "",
      timestamp: "07:37 น.", stampText: "07:37 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-16", shift: "เช้า", total: 35, ett: 10, cat5: 14, cat4: 3, cat3: 18,
      staffRelative: 0, monk: 0, foreign: 0, t2: 1, hf: 1, hfNote: "A8, A9", up: 1, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Poom Nutchada", pictureUrl: "",
      timestamp: "15:18 น.", stampText: "15:18 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-16", shift: "บ่าย", total: 37, ett: 8, cat5: 12, cat4: 3, cat3: 22,
      staffRelative: 0, monk: 0, foreign: 0, t2: 3, t2Note: "A3, A6, A16", hf: 4, hfNote: "A2, A8, A9, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Poom Nutchada", pictureUrl: "",
      timestamp: "23:04 น.", stampText: "23:04 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-17", shift: "ดึก", total: 36, ett: 6, cat5: 11, cat4: 3, cat3: 22,
      staffRelative: 0, monk: 0, foreign: 0, t2: 2, t2Note: "A3, A6", hf: 4, hfNote: "A2, A8, A9, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "thammanat", pictureUrl: "",
      timestamp: "07:30 น.", stampText: "07:30 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-17", shift: "เช้า", total: 36, ett: 6, cat5: 11, cat4: 3, cat3: 26,
      staffRelative: 0, monk: 0, foreign: 0, t2: 2, t2Note: "A3, A6", hf: 4, hfNote: "A2, A8, A9, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "จำหน่าย 4 คน", pendingAdmit: "", displayName: "Mai-Chutimaporn", pictureUrl: "assets/nb/mai_avatar.jpg",
      timestamp: "15:10 น.", stampText: "15:10 น.", realAvatar: true }),
    seed({ isoDate: "2026-12-18", shift: "ดึก", total: 40, ett: 6, cat5: 11, cat4: 3, cat3: 27,
      staffRelative: 1, staffRelativeNote: "A19", monk: 0, foreign: 0, t2: 2, t2Note: "A3", hf: 4, hfNote: "A2, A8, A9, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "", pendingAdmit: "", displayName: "Poom Nutchada", pictureUrl: "",
      timestamp: "07:14 น.", stampText: "07:14 น.", realAvatar: false }),
    seed({ isoDate: "2026-12-18", shift: "เช้า", total: 38, ett: 6, cat5: 7, cat4: 7, cat3: 31,
      staffRelative: 1, staffRelativeNote: "A19", monk: 0, foreign: 0, t2: 2, t2Note: "A3", hf: 4, hfNote: "A2, A8, A9, A10", up: 0, flu: 0, covid: 0,
      pendingDischarge: "รอจำหน่าย ~ 7 คน", pendingAdmit: "", displayName: "Mai-Chutimaporn", pictureUrl: "assets/nb/mai_avatar.jpg",
      timestamp: "15:13 น.", stampText: "15:13 น.", realAvatar: true })
  );

  var FALLBACK = SEEDS[0];

  var state = {
    records: SEEDS.slice(), live: false, status: "",
    open: false, selected: null, viewYear: 2026, viewMonth: 11,
    meetings: [], meetingIso: ""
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
      pendingAdmit: String(it.pendingAdmit == null ? "" : it.pendingAdmit).trim(),
      staffRelativeNote: String(it.staffRelativeNote || "").trim(),
      monkNote: String(it.monkNote || "").trim(),
      foreignNote: String(it.foreignNote || "").trim(),
      t2Note: String(it.t2Note || "").trim(),
      cannula: num(it.cannula),
      mask: num(it.mask),
      displayName: String(it.displayName || it.senderName || "").trim(),
      pictureUrl: String(it.pictureUrl || it.senderPicture || "").trim(),
      timestamp: it.timestamp || it.sentAt || "",
      userId: String(it.userId || "").trim(),
      rawText: String(it.rawText || ""),
      fallback: false
    };
  }

  function noteFromRaw(raw, label) {
    var re = new RegExp(label + "\s*[:=]?\s*\d+(?:\.\d+)?\s*\(([^)]*)\)", "i");
    var m = String(raw || "").match(re);
    return m ? m[1].trim() : "";
  }
  function enrichFromRaw(r) {
    var raw = r.rawText || "";
    if (!raw) return r;
    if (!r.staffRelativeNote) r.staffRelativeNote = noteFromRaw(raw, "ญาติเจ้าหน้าที่");
    if (!r.monkNote) r.monkNote = noteFromRaw(raw, "พระภิกษุ");
    if (!r.foreignNote) r.foreignNote = noteFromRaw(raw, "ต่างชาติ");
    if (!r.t2Note) r.t2Note = noteFromRaw(raw, "2T");
    if (!r.pendingAdmit) {
      var pa = raw.match(/รอรับใหม่\s*[:=]?\s*([^\n]*)/);
      if (pa) r.pendingAdmit = ("รอรับใหม่ " + pa[1]).replace(/\s+/g, " ").trim();
    }
    if (!r.pendingDischarge) {
      var pd = raw.match(/(ยังไม่รวมจำหน่าย|รอจำหน่าย)\s*[:=]?\s*([^\n]*)/);
      if (pd) r.pendingDischarge = (pd[1] + " " + pd[2]).replace(/\s+/g, " ").trim();
    }
    if (!r.hfNote) {
      var hf = raw.match(/HF\s*[:=]?\s*([^\n]*)/i);
      if (hf) {
        var rest = hf[1].trim();
        var lead = rest.match(/^\d+(?:\.\d+)?\s*\(([^)]*)\)/);
        if (lead) r.hfNote = lead[1].trim();
        else if (!/^\d/.test(rest)) {
          var beds = rest.match(/[A-Za-z]\s*\d+/g) || [];
          if (beds.length) {
            r.hfNote = beds.map(function (x) { return x.replace(/\s+/g, "").toUpperCase(); }).join(", ");
            if (r.hf == null) r.hf = beds.length;
          }
        }
      }
    }
    if (r.cannula == null) {
      var cn = raw.match(/(?:O2\s*)?(?:cannula|canula|แคนนูลา)\s*[:=]?\s*(\d+)/i);
      if (cn) r.cannula = Number(cn[1]);
    }
    if (r.mask == null) {
      var mk = raw.match(/(?:O2\s*)?mask(?:\s*with\s*bag)?\s*[:=]?\s*(\d+)/i);
      if (mk) r.mask = Number(mk[1]);
    }
    return r;
  }

  function mergeRecords(live) {
    var map = {};
    SEEDS.forEach(function (r) { map[keyOf(r)] = r; });
    live.forEach(function (r) {
      var prev = map[keyOf(r)];
      var next = enrichFromRaw(r);
      if (prev) {
        if (!next.pictureUrl && prev.pictureUrl) next.pictureUrl = prev.pictureUrl;
        if (!next.displayName && prev.displayName) next.displayName = prev.displayName;
        if (!next.stampText && prev.stampText) next.stampText = prev.stampText;
        if (!next.staffRelativeNote && prev.staffRelativeNote) next.staffRelativeNote = prev.staffRelativeNote;
      }
      map[keyOf(r)] = next;
    });
    return Object.keys(map).map(function (k) { return applyKnownSender(map[k]); });
  }

  /* ผู้ส่งที่ชื่อ LINE เป็น "preeya" หรือ "P" คือ น.ส.ปรียา แปลงดี — แสดงชื่อและรูปของปรียา
     ผู้ส่งยอดเวรดึก 28 ธ.ค. 2569 (ชื่อ LINE "Kadwadee Lonarai") คือ น.ส.เกตุวดี สุวรรณพิงคา
     ผู้ส่งยอดเวรเช้า 28 ธ.ค. 2569 คือ น.ส.ชุติมา พระโสภา
     ชีตส่ง displayName ว่างเมื่อบอทดึงโปรไฟล์ไม่ได้ จึงจับคู่ด้วย LINE userId ของผู้ส่งด้วย */
  var KNOWN_SENDER_IDS = {
    "Ud341a314f8582ca5c5e01b5d88b8510f": "kadwadee",
    "U519265cc86934180bd33c0fde510decc": "chutima"
  };
  // ผู้ส่งที่ผู้ใช้ยืนยันจากรายการยอดเวร 28 ธ.ค. 2569 – 2 ม.ค. 2570
  var SENDER_ID_STAFF = {
    "U4f0ccb95f45ce08502a4d12f1e022530": ["ศิริญญา", "18"], // น.ส.ศิริญญา จันทร์บุบผา
    "U2b6c4e1891189a163df15924a812aa44": ["ภานุมาส", "16"], // นายภานุมาส ประสานรัมย์
    "Ub629304a8c70491c46d4f6789126e382": ["พรสินี", "25"], // น.ส.พรสินี เการัมย์
    "U4ee9c5c56042ed6b8242d144d0ab1c27": ["หรรษา", "27"], // น.ส.หรรษา ทรงศรี
    "U5ccffac671f1d5ad59af0a2868c1c113": ["ปรียา", "08"] // น.ส.ปรียา แปลงดี
  };
  function senderStaffById(r) {
    var id = String(r && r.userId || "").trim();
    return Object.prototype.hasOwnProperty.call(SENDER_ID_STAFF, id) ? SENDER_ID_STAFF[id] : null;
  }
  // เครื่องส่วนกลางของหอผู้ป่วย: ใช้ตรา Stroke Unit แทนรูปบุคคล
  function isWardDeviceSender(rec) {
    if (!rec) return false;
    var n = String(rec.displayName || "").toLowerCase();
    if (n.indexOf("stroke web bot") !== -1) return false;
    return n.indexOf("stroke unit") !== -1;
  }
  function applyKnownSender(r) {
    var staffById = senderStaffById(r);
    if (staffById) {
      r.displayName = staffById[0];
      return r;
    }
    if (isWardDeviceSender(r)) {
      r.displayName = "เครื่องวอร์ด · Stroke Unit";
      return r;
    }
    var n = String(r.displayName || "").trim().toLowerCase().replace(/\.+$/, "");
    if (n === "preeya" || n === "p" || n === "ปรียา" || n === "พรียา") {
      r.displayName = "ปรียา";
      if (!r.pictureUrl) r.pictureUrl = "assets/nb/preeya_avatar.jpg";
    }
    var who = KNOWN_SENDER_IDS[String(r.userId || "").trim()] || "";
    if (!who && (n === "kadwadee lonarai" || n === "kadwadee" || n === "เกตุวดี" || n.indexOf("kadwadee") === 0)) who = "kadwadee";
    if (!who && (n === "ชุติมา" || n === "chutima")) who = "chutima";
    if (who === "kadwadee") {
      r.displayName = "เกตุวดี";
      if (!r.pictureUrl) r.pictureUrl = "assets/nb/kadwadee_avatar.jpg";
    } else if (who === "chutima") {
      r.displayName = "ชุติมา";
      if (!r.pictureUrl) r.pictureUrl = "assets/nb/chutima_avatar.jpg";
    }
    return r;
  }

  function normalizeMeeting(it) {
    var iso = normIso(it.isoDate || it.date);
    if (!iso) return null;
    return {
      isoDate: iso,
      time: String(it.time || "").trim(),
      title: String(it.title || "").trim(),
      location: String(it.location || "").trim(),
      type: String(it.type || "ประชุม").trim(),
      imageUrl: String(it.imageUrl || "").trim(),
      senderName: String(it.senderName || it.displayName || "").trim()
    };
  }
  function meetingsOn(iso) {
    return state.meetings.filter(function (m) { return m.isoDate === iso; });
  }
  function meetingsInMonth() {
    var prefix = state.viewYear + "-" + String(state.viewMonth + 1).padStart(2, "0");
    return state.meetings.filter(function (m) { return m.isoDate.indexOf(prefix) === 0; })
      .sort(function (a, b) { return a.isoDate < b.isoDate ? -1 : a.isoDate > b.isoDate ? 1 : 0; });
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

  // รูปผู้ส่งยอดเวรใช้รูปพื้นหลังสีม่วงชุดเดียวกับโครงสร้างบุคลากรและตารางเวร
  function senderKey(name) {
    return String(name || "").normalize("NFC").toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/^(นางสาว|น\.ส\.|นส\.|นาย|นาง)\s*/, "")
      .replace(/[\uFE0E\uFE0F\u200D]/g, "")
      .replace(/[^\p{L}\p{M}\p{N}']+/gu, "");
  }
  var SENDER_DIRECTORY_ALIASES = {
    "ปากกี้": "จุฑารัตน์", // น.ส.จุฑารัตน์ ภูมิกาศ — ยังไม่มีรูป
    "Pakky": "จุฑารัตน์", // น.ส.จุฑารัตน์ ภูมิกาศ — ยังไม่มีรูป
    "โบ": "จิตรวิภา", // น.ส.จิตรวิภา ด่านนอก — ยังไม่มีรูป
    // ชื่อ LINE ที่เหลือเป็นบุคลากรที่ไม่ได้ประจำหอผู้ป่วยแล้ว จึงไม่จับคู่
    "เย็น": "ธรรมนาถ", // ยังไม่แน่ใจ — นายธรรมนาถ จรดรัมย์ มีชื่อ LINE อีกชื่อคือ thammanat
    // ชื่อ LINE ชุดใหม่จับคู่จากเสียงพูด
    "แฮ๊ค": "ภานุมาส", // นายภานุมาส ประสานรัมย์
    "Hack": "ภานุมาส", // นายภานุมาส ประสานรัมย์
    "☁️SKY☁️": "ศิริญญา", // น.ส.ศิริญญา จันทร์บุบผา
    "🌻ชนนิ 👑 56 💰": "ชนนิกานต์", // น.ส.ชนนิกานต์ แก้วเรือง
    // ชื่อ LINE ชุดเพิ่มเติม — N🌻 ยังไม่ทราบตัวตน จึงไม่จับคู่
    "Nongyao": "นงเยาว์", // น.ส.นงเยาว์ อรัญ — ยังไม่มีรูป
    "NUT✨": "ปนัดดา บุญมั่น", // น.ส.ปนัดดา บุญมั่น
    "Poom Nutchada": "นุชฎา", // น.ส.นุชฎา ยมไธสง — ยังไม่มีรูป
    "Si❤️": "สร้อยสุดา", // น.ส.สร้อยสุดา เจริญคุณ
    "Sukkasem 19": "สุขเกษม", // นางสุขเกษม ชัยกระสัง — ยังไม่มีรูป
    "Supatthra 95∞": "สุภัทรา", // น.ส.สุภัทรา หอมหวล
    "ta'a benjawan": "เบญจวรรณ", // น.ส.เบญจวรรณ จินันทูยา — ยังไม่มีรูป
    "wichuda": "วิชุดา", // น.ส.วิชุดา กองทอง
    "วิชุดา": "วิชุดา", // น.ส.วิชุดา กองทอง
    "wilaiporn k": "วิไลพร", // น.ส.วิไลพร คำจันทร์วงศ์
    "วิไลพร": "วิไลพร", // น.ส.วิไลพร คำจันทร์วงศ์
    "กาญจนา เสนารินทร์": "กาญจนา", // น.ส.กาญจนา เสนารินทร์ — ยังไม่มีรูป
    "X-MAX 300": "ปราณี", // น.ส.ปราณี แชกรัมย์
    "Y.": "โยธารักษ์", // นายโยธารักษ์ ปรือปรัง
    "Yodnam": "หยดน้ำ", // น.ส.หยดน้ำ ภูมิไธสง
    "_SARUTAz_": "ศรุตา", // น.ส.ศรุตา ดีล้ำ
    "กุสุมา": "กุสุมา", // น.ส.กุสุมา ล้อมไธสง
    "ดาราวดี": "ดาราวดี", // น.ส.ดาราวดี นิธิมงคล
    "มะนาว 🍋": "ปนัดดา เกียงเดิน", // น.ส.ปนัดดา เกียงเดิน
    "ลาเต้🌑🌙💖": "ลัดดาวัลย์", // น.ส.ลัดดาวัลย์ มูลมะณี
    "Latte": "ลัดดาวัลย์", // น.ส.ลัดดาวัลย์ มูลมะณี
    "โก๋คร": "รัตนนคร", // นายรัตนนคร พิมพ์เสนา
    // ชื่อ LINE ที่ผู้ใช้แจ้งเมื่อ 2 ม.ค. 2570
    "Aranya Sombat": "อรัญญา", // น.ส.อรัญญา สมบัติ — ยังไม่มีรูปในโครงสร้างบุคลากร
    "Beam": "อรณิชา", // น.ส.อรณิชา ดวงเกิด
    "GaGae": "พรรณิภา", // น.ส.พรรณิภา พวงจันทร์
    "is am i": "วารุณี", // น.ส.วารุณี เพ็ญสุริยะ — ยังไม่มีรูปในโครงสร้างบุคลากร
    "jomjam": "หรรษา", // น.ส.หรรษา ทรงศรี — ชั่วคราว รอผู้ใช้ยืนยัน
    "Kantiya Worachet": "กันติยา", // น.ส.กันติยา วระเชษฐ
    "Kaykai12": "สุนันธิณี", // น.ส.สุนันธิณี โคตุลามา — ยังไม่มีรูปในโครงสร้างบุคลากร
    "Khongkwan": "กนกวรรณ", // น.ส.กนกวรรณ นาครินทร์
    "มด": "สุพัตรา", // น.ส.สุพัตรา กระแสจันทร์
    // ชุติมาพร: คงชื่อ LINE เดิม Mai-Chutimaporn ไว้ด้านล่าง เนื่องจากยังไม่ทราบชื่อ LINE ใหม่ที่แน่นอน
    "mai-chutimaporn": "ชุติมาพร", "chutimaporn": "ชุติมาพร",
    "nanthiya_thy": "นันติญา", "nanthiya": "นันติญา",
    "kodchakron oonoua": "กชกร", "kodchakron": "กชกร",
    "เอิร์นรัชฎาภรณ์": "รัชฎาภรณ์",
    "auearree": "เอื่ออารีย์",
    "be-ur'nataon": "ณัฐอร", "nataon": "ณัฐอร",
    "phonsinee": "พรสินี",
    "thammanat": "ธรรมนาถ",
    "kadwadee lonarai": "เกตุวดี", "kadwadee": "เกตุวดี",
    "chutima": "ชุติมา",
    "preeya": "ปรียา", "p": "ปรียา", "พรียา": "ปรียา",
    "nattawut": "ณัฐวุฒิ"
  };
  var DIRECTORY_IDS = {
    "วิไลพร":"01", "สุธีรญา":"02", "เอื่ออารีย์":"03", "ชุติมาพร":"04", "ลัดดาวัลย์":"05",
    "ชนนิกานต์":"06", "ชุติมา":"07", "ปรียา":"08", "ณัฐอร":"09", "เกตุวดี":"10",
    "ธรรมนาถ":"12", "ณัฐวุฒิ":"13", "สุพัตรา":"14", "สุภัทรา":"15", "ภานุมาส":"16",
    "ภานุมาศ":"16", "ดาราวดี":"17", "ศิริญญา":"18", "อรณิชา":"19", "โยธารักษ์":"20",
    "สร้อยสุดา":"21", "สินินนาถ":"22", "สินินนา":"22", "รัชฎาภรณ์":"23", "ณัฐมล":"24",
    "พรสินี":"25", "ศรุตา":"26", "หรรษา":"27", "ปนัดดา บุญมั่น":"28", "กุสุมา":"29",
    "ปนัดดา เกียงเดิน":"30", "กชกร":"31", "กันติยา":"32", "หยดน้ำ":"33",
    "นันติญา":"34", "วิชุดา":"35", "ปราณี":"37", "พรรณิภา":"38",
    "ประทีป":"39", "รัตนนคร":"40", "กนกวรรณ":"41"
  };
  function directoryPhoto(rec) {
    var staffById = rec ? senderStaffById(rec) : null;
    if (staffById) return "assets/staff/staff_" + staffById[1] + ".webp";
    if (!rec) return "";
    var known = KNOWN_SENDER_IDS[String(rec.userId || "").trim()];
    if (known === "kadwadee") return "assets/staff/staff_10.webp";
    if (known === "chutima") return "assets/staff/staff_07.webp";
    var key = senderKey(rec.displayName);
    if (!key) return "";
    var aliases = Object.keys(SENDER_DIRECTORY_ALIASES);
    var name = "";
    for (var i = 0; i < aliases.length; i++) {
      if (key === senderKey(aliases[i])) { name = SENDER_DIRECTORY_ALIASES[aliases[i]]; break; }
    }
    // ชื่อ LINE จริงของ Supatthra 95 มีสัญลักษณ์ราศีอยู่ก่อน ∞
    if (!name && /^supatthra95[^0-9]{0,3}$/.test(key)) name = "สุภัทรา";
    if (name) return DIRECTORY_IDS[name] ? "assets/staff/staff_" + DIRECTORY_IDS[name] + ".webp" : "";
    // ชื่อจริง: แยกตามคำแรก ไม่ให้ชื่อที่คล้ายกันหรือชื่อไม่ทราบผู้ส่งได้รูปผิดคน
    var first = String(rec.displayName || "").normalize("NFC").trim()
      .replace(/^(นางสาว|น\.ส\.|นส\.|นาย|นาง)\s*/, "").split(/\s+/)[0];
    if (senderKey(first) === "ปนัดดา") {
      if (key === "ปนัดดาบุญมั่น") return "assets/staff/staff_28.webp";
      if (key === "ปนัดดาเกียงเดิน") return "assets/staff/staff_30.webp";
      return "";
    }
    var fk = senderKey(first);
    if (Object.prototype.hasOwnProperty.call(DIRECTORY_IDS, fk) && fk.indexOf(" ") === -1)
      return "assets/staff/staff_" + DIRECTORY_IDS[fk] + ".webp";
    if (key.indexOf("kadwadee") === 0) return "assets/staff/staff_10.webp";
    return "";
  }
  function avatarHtml(rec, cls) {
    if (isWardDeviceSender(rec)) {
      return '<span class="nb-av ' + (cls || "") + '" title="เครื่องวอร์ด · Stroke Unit" aria-label="เครื่องวอร์ด · Stroke Unit">' +
        '<span>SU</span><img src="assets/nb/stroke_unit_ward.webp?v=ward1" alt="เครื่องวอร์ด · Stroke Unit" loading="lazy" style="object-fit:cover;object-position:50% 50%;background:#89769e" onerror="this.remove()" /></span>';
    }
    var name = rec && rec.displayName ? rec.displayName : "";
    var initial = name ? esc(name.trim().charAt(0)) : "👤";
    var original = rec && rec.pictureUrl && /^(https:\/\/|assets\/nb\/[a-z0-9_]+_avatar\.jpg$)/.test(rec.pictureUrl)
      ? rec.pictureUrl : "";
    var directory = directoryPhoto(rec);
    var src = directory || original;
    var error = directory
      ? 'this.onerror=function(){this.remove()};if(this.dataset.fallback){this.style.objectPosition="";this.style.background="";this.src=this.dataset.fallback}else{this.remove()}'
      : "this.remove()";
    var attrs = directory
      ? ' style="object-position:50% 22%;background:#89769e"' + (original ? ' data-fallback="' + esc(original) + '"' : "")
      : "";
    var img = src
      ? '<img src="' + esc(src) + '" alt="" referrerpolicy="no-referrer" loading="lazy"' + attrs + ' onerror="' + error + '" />'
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
        var pins = meetingsOn(iso);
        var pin = pins.length ? '<button type="button" class="nb-pin" data-nb="meeting" data-iso="' + iso + '" aria-label="ดูตารางประชุมวันที่ ' + esc(thaiShort(iso)) + '">📌</button>' : "";
        var slots = SHIFTS.map(function (s) {
          var rec = findRec(iso, s.key);
          if (rec) {
            var on = state.selected && keyOf(state.selected) === keyOf(rec) ? " on" : "";
            return '<button type="button" class="nb-slot' + on + '" data-nb="pick" data-iso="' + iso + '" data-shift="' + s.key + '" aria-label="เปิดยอดเวร' + s.key + " " + esc(thaiShort(iso)) + '"><small>' + s.label + "</small>" + avatar(rec) + "</button>";
          }
          return '<span class="nb-slot"><small>' + s.label + '</small>' + (iso > today ? "" : '<span class="nb-empty"></span>') + "</span>";
        }).join("");
        html += '<div class="' + cls + '"><span class="n">' + day + "</span>" + pin + (iso === today ? '<span class="nb-today">วันนี้</span>' : "") + '<div class="nb-slots">' + slots + "</div></div>";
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
      '<div class="nb-cal"><div class="nb-wd"><div class="sun d0">อา</div><div class="d1">จ</div><div class="d2">อ</div><div class="d3">พ</div><div class="d4">พฤ</div><div class="d5">ศ</div><div class="sat d6">ส</div></div>' + renderCalendar() + "</div>" +
      '<div class="nb-legend">☀️ เช้า · 🌇 บ่าย · 🌙 ดึก · แตะรูปวงกลมเพื่อเปิดดูยอดเวรนั้น</div>' +
      '<div class="nb-note">รูปวงกลม = ผู้ส่งยอดเวร · วงเส้นประ = ยังไม่ส่งยอด · 📌 = มีตารางประชุม/ตารางเวร</div>' +
      meetingStripHtml() +
      card +
      '<div class="nb-pgnum">— สารบัญ —</div>' +
    "</div>";
  }


  function iconImg(name, alt) {
    return '<img class="nb-ico" src="assets/nb/icon_' + name + '.svg" alt="' + esc(alt) + '" />';
  }
  function bedTag(note) {
    return note ? '<span class="hn">(' + esc(note) + ")</span>" : "";
  }
  function meetingCard(m) {
    var img = m.imageUrl && /^https:\/\//.test(m.imageUrl)
      ? '<a class="nb-meet-img" href="' + esc(m.imageUrl) + '" target="_blank" rel="noopener"><img src="' + esc(m.imageUrl) + '" alt="' + esc(m.title || m.type) + '" loading="lazy" /></a>'
      : "";
    return '<div class="nb-meet"><div class="mh"><b>' + esc(thaiShort(m.isoDate)) + "</b>" +
      (m.time ? '<span class="mt">' + esc(m.time) + "</span>" : "") +
      '<span class="mk">' + esc(m.type || "ประชุม") + "</span></div>" +
      "<div class=" + '"tt">' + esc(m.title || m.type || "ตาราง") + "</div>" +
      (m.location ? '<div class="ml">📍 ' + esc(m.location) + "</div>" : "") +
      img + "</div>";
  }
  function meetingStripHtml() {
    var monthItems = meetingsInMonth();
    var focus = state.meetingIso;
    var shown = focus ? meetingsOn(focus) : monthItems;
    var head = '<button type="button" class="nb-meetstrip" data-nb="meet-month">📌 ตารางประชุม / ตารางเวรเดือนนี้' +
      '<span>' + (monthItems.length ? monthItems.length + " รายการ" : "ยังไม่มีรายการ") + "</span></button>";
    if (!shown.length) {
      return head + (focus || monthItems.length === 0 ? '<div class="nb-meetempty">ยังไม่มีตารางประชุมหรือตารางเวรในเดือนนี้</div>' : "");
    }
    return head + '<div class="nb-meetlist">' + shown.map(meetingCard).join("") + "</div>";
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


  /* ไอคอนการ์ตูนกลุ่มผู้ป่วยเฉพาะ */
  var GROUP_ICONS = {
    staff: '<svg class="nb-gico" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
      + '<circle cx="24" cy="24" r="23" fill="#FDE7EF"/>'
      + '<circle cx="16" cy="17" r="7" fill="#F6C7A1"/><circle cx="32" cy="17" r="7" fill="#F3BE98"/>'
      + '<path d="M9 15c0-6 3.5-9 7-9s7 3 7 8c-2-2-4-3-7-3s-5 1.5-7 4z" fill="#5A3A2A"/>'
      + '<path d="M25 14c0-5 3-8 7-8s7 3.5 7 9c-1.5-3-3.5-4.5-6-4.5-3.5 0-5.5 1.5-8 3.5z" fill="#3B2A24"/>'
      + '<circle cx="13.8" cy="17.5" r="1" fill="#3B2A24"/><circle cx="18.4" cy="17.5" r="1" fill="#3B2A24"/>'
      + '<circle cx="29.8" cy="17.5" r="1" fill="#3B2A24"/><circle cx="34.4" cy="17.5" r="1" fill="#3B2A24"/>'
      + '<path d="M14.5 20.3q1.6 1.4 3.2 0" stroke="#C4645A" stroke-width="1" fill="none" stroke-linecap="round"/>'
      + '<path d="M30.5 20.3q1.6 1.4 3.2 0" stroke="#C4645A" stroke-width="1" fill="none" stroke-linecap="round"/>'
      + '<path d="M6 42c0-8 4.5-13 10-13s10 5 10 13z" fill="#7FB7E6"/>'
      + '<path d="M22 42c0-8 4.5-13 10-13s10 5 10 13z" fill="#F4A7C0"/>'
      + '<path d="M24 40.5c-3.2-2.2-5-3.8-5-5.8 0-1.5 1.1-2.6 2.5-2.6.9 0 1.8.5 2.5 1.4.7-.9 1.6-1.4 2.5-1.4 1.4 0 2.5 1.1 2.5 2.6 0 2-1.8 3.6-5 5.8z" fill="#E0456B" stroke="#fff" stroke-width="1.2"/>'
      + '</svg>',
    monk: '<svg class="nb-gico" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
      + '<circle cx="24" cy="24" r="23" fill="#FFF1D6"/>'
      + '<path d="M8 44c0-9 6.5-14.5 16-14.5S40 35 40 44z" fill="#F28C28"/>'
      + '<path d="M24 29.5c4 0 7.5 1.2 10 3.3L27.5 44H20l-2-8.5c1.8-3.6 3.8-6 6-6z" fill="#E2761A"/>'
      + '<path d="M14.5 33.5C17 31 20.3 29.6 24 29.5l-3.2 5.2c-2.4.4-4.6 1.3-6.3 2.6z" fill="#FFB454"/>'
      + '<ellipse cx="13.6" cy="21" rx="2.2" ry="3" fill="#F2BE93"/><ellipse cx="34.4" cy="21" rx="2.2" ry="3" fill="#F2BE93"/>'
      + '<path d="M13.5 19.5c0-7.2 4.6-12 10.5-12s10.5 4.8 10.5 12c0 6.6-4.6 11.3-10.5 11.3S13.5 26.1 13.5 19.5z" fill="#F7CBA4"/>'
      + '<path d="M14.2 16.5c1-5.4 5-9 9.8-9s8.8 3.6 9.8 9c-2.6-2.4-6-3.6-9.8-3.6s-7.2 1.2-9.8 3.6z" fill="#E9B58C" opacity=".55"/>'
      + '<circle cx="17.5" cy="23" r="2" fill="#F4A08A" opacity=".55"/><circle cx="30.5" cy="23" r="2" fill="#F4A08A" opacity=".55"/>'
      + '<path d="M17.6 19.6q2-1.8 4 0" stroke="#5A3A2A" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
      + '<path d="M26.4 19.6q2-1.8 4 0" stroke="#5A3A2A" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
      + '<path d="M20.8 24.6q3.2 3 6.4 0" stroke="#B5563F" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
      + '<circle cx="24" cy="12.2" r="1" fill="#FFF8EA" opacity=".8"/>'
      + '</svg>',
    foreign: '<svg class="nb-gico" viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
      + '<circle cx="24" cy="24" r="23" fill="#E3F1FC"/>'
      + '<path d="M8 44c0-8.5 6.5-13.5 16-13.5S40 35.5 40 44z" fill="#4F8FD1"/>'
      + '<path d="M20 31.2h8l-1.5 5h-5z" fill="#FFFFFF"/>'
      + '<path d="M12.5 20c0-8 4.8-12.5 11.5-12.5S35.5 12 35.5 20v5.5c-1.2-4-1.6-7.5-2.2-9.3-2.4 1.6-5.6 2.2-9.3 1.6-3.4-.5-6-1.8-7.6-3.4-.6 2.4-1 6.6-1.9 11.1z" fill="#F2C14E"/>'
      + '<ellipse cx="13.8" cy="21.5" rx="2.1" ry="2.8" fill="#F8D3B0"/><ellipse cx="34.2" cy="21.5" rx="2.1" ry="2.8" fill="#F8D3B0"/>'
      + '<path d="M14 19.5c0-6.4 4.4-10.5 10-10.5s10 4.1 10 10.5c0 6.4-4.4 11-10 11s-10-4.6-10-11z" fill="#F9D7B8"/>'
      + '<path d="M13.6 18.8c.4-6.6 4.8-11.3 10.4-11.3s10 4.7 10.4 11.3c-1.4-1.2-2.2-3.4-2.6-5.2-1.8 2.2-4.6 3.3-8 3.3-2.6 0-4.8-.6-6.4-1.8-.6 1.4-1.8 3-3.8 3.7z" fill="#F2C14E"/>'
      + '<circle cx="20" cy="21" r="1.5" fill="#3E6FA8"/><circle cx="28" cy="21" r="1.5" fill="#3E6FA8"/>'
      + '<circle cx="20.5" cy="20.5" r=".5" fill="#fff"/><circle cx="28.5" cy="20.5" r=".5" fill="#fff"/>'
      + '<circle cx="17.6" cy="24" r="1.8" fill="#F4A08A" opacity=".5"/><circle cx="30.4" cy="24" r="1.8" fill="#F4A08A" opacity=".5"/>'
      + '<path d="M21 25.4q3 2.6 6 0" stroke="#B5563F" stroke-width="1.4" fill="none" stroke-linecap="round"/>'
      + '<g transform="translate(31.5 31.5)">'
      + '<circle cx="6" cy="6" r="6.4" fill="#fff"/>'
      + '<circle cx="6" cy="6" r="5.3" fill="#5AA9E6"/>'
      + '<path d="M1.2 4.2c1.6.4 2.6-.6 3.8-.2s1.2 1.8 2.4 1.6 1.4-1.6 3-1.2c.4-1.8-.6-3.4-2.2-4.2-2.6.6-5.4 1.8-7 4z" fill="#7CCB8A"/>'
      + '<path d="M4.4 10.8c.6-1.6 2-1.8 2.4-3.2s2.2-1 3.6-1.6c.6 2.4-.8 4.6-3 5.2-1 .3-2 .1-3-.4z" fill="#7CCB8A"/>'
      + '<ellipse cx="6" cy="6" rx="2.4" ry="5.3" fill="none" stroke="#D6EEFB" stroke-width=".7"/>'
      + '<path d="M.8 6h10.4" stroke="#D6EEFB" stroke-width=".7"/>'
      + '</g>'
      + '</svg>'
  };
  function groupIcon(kind) { return GROUP_ICONS[kind] || ""; }
  function bx(label, v, unit, cls, note, icon) {
    var zero = v === 0 ? " z" : "";
    return '<div class="nb-bx ' + (cls || "") + zero + (icon ? " nb-bx-ico" : "") + '">' + (icon ? groupIcon(icon) : "") + "<small>" + label + "</small><b>" + show(v) + (v != null && unit ? "<em>" + unit + "</em>" : "") + "</b>" + (note ? '<span class="hn">(' + esc(String(note).replace(/^\(|\)$/g, "")) + ")</span>" : "") + "</div>";
  }


  function oxygenTiles(r) {
    var tiles = [];
    if (r.cannula != null && r.cannula > 0) {
      tiles.push('<div class="nb-dev sm">' + iconImg("cannula", "สายออกซิเจน Cannula") + "<div><small>Cannula · สายออกซิเจน</small><b>" + r.cannula + "<em>ราย</em></b></div></div>");
    }
    if (r.mask != null && r.mask > 0) {
      tiles.push('<div class="nb-dev sm">' + iconImg("mask", "หน้ากากออกซิเจน Mask") + "<div><small>Mask · หน้ากากออกซิเจน</small><b>" + r.mask + "<em>ราย</em></b></div></div>");
    }
    return tiles.length ? '<div class="nb-resp extra">' + tiles.join("") + "</div>" : "";
  }

  function shiftStampSrc(k) {
    return k === "เช้า" ? "assets/nb/stamp_morning.svg" : k === "บ่าย" ? "assets/nb/stamp_afternoon.svg" : "assets/nb/stamp_night.svg";
  }
  function cornerCrests() {
    var src = "assets/logos/logo_3_stroke_unit_glass.png";
    return ["tl", "tr", "bl", "br"].map(function (c) {
      return '<img class="nb-crest ' + c + '" src="' + src + '" alt="" aria-hidden="true">';
    }).join("");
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
    var stamp = r.stampText ? r.stampText : (r.timestamp ? thaiTimestamp(r.timestamp) : (r.fallback ? "ตามข้อความในกลุ่ม LINE" : "–"));
    return '<div class="nb-rp nb-dow-' + weekday(r.isoDate) + '">' + cornerCrests() +
      '<div class="nb-stamp ' + si.cls + '"><div class="e">' + si.emo + "</div>" +
        "<div><h3>ยอดเวร" + si.key + '</h3><div class="d">' + esc(thaiFull(r.isoDate)) + "</div></div>" +
        (keyOf(r) === keyOf(latest()) ? '<div class="nb-badge">✦ ล่าสุด</div>' : "") +
        '<div class="nb-rubber ' + si.cls + '" aria-hidden="true"><img src="' + shiftStampSrc(si.key) + '" alt="ตราประทับเวร' + si.key + '"></div>' +
      "</div>" +
      '<div class="nb-hero">' +
        '<div class="nb-hb main"><small>🛏️ คงพยาบาล</small><b>' + show(r.total) + "<em>คน</em></b></div>" +
        '<div class="nb-hb ett"><small>ใส่ท่อช่วยหายใจ</small><b>ETT = ' + show(r.ett) + "<em>ราย</em></b></div>" +
        '<div class="nb-hb dc"><small>รอจำหน่าย</small><span class="t">' + esc(dc) + "</span>" + (r.pendingAdmit ? '<span class="pa">' + esc(r.pendingAdmit) + "</span>" : "") + "</div>" +
      "</div>" +
      '<div class="nb-sec s2"><h4><i>📊</i>ระดับความรุนแรง (ประเภทผู้ป่วย)</h4>' +
        '<div class="nb-row nb-r3">' + bx("ประเภท 5", r.cat5, "ราย", "t5") + bx("ประเภท 4", r.cat4, "ราย", "t4") + bx("ประเภท 3", r.cat3, "ราย", "t3") + "</div>" +
        '<div class="nb-bar"><i style="width:' + w(r.cat5) + '%;background:#C9607F"></i><i style="width:' + w(r.cat4) + '%;background:#E2A64B"></i><i style="width:' + w(r.cat3) + '%;background:#5FAE8B"></i></div>' +
        '<div class="nb-bl"><span><i style="background:#C9607F"></i>ประเภท 5 · ' + pct(r.cat5) + '%</span><span><i style="background:#E2A64B"></i>ประเภท 4 · ' + pct(r.cat4) + '%</span><span><i style="background:#5FAE8B"></i>ประเภท 3 · ' + pct(r.cat3) + "%</span></div>" +
        validationHtml(r) +
      "</div>" +
      '<div class="nb-sec s3"><h4><i>💗</i>เคสพิเศษ &amp; เฝ้าระวัง · อุปกรณ์ช่วยหายใจ</h4>' +
        '<div class="nb-resp">' +
          '<div class="nb-dev' + (r.ett === 0 ? " z" : "") + '">' + iconImg("vent", "เครื่องช่วยหายใจ") + '<div><small>ETT · เครื่องช่วยหายใจ</small><b>' + show(r.ett) + "<em>ราย</em></b></div></div>" +
          '<div class="nb-dev' + (r.hf === 0 ? " z" : "") + '">' + iconImg("hf", "เครื่อง High-Flow") + '<div><small>HF · เครื่อง High-Flow</small><b>' + show(r.hf) + "<em>เคส</em></b>" + (r.hfNote ? '<span class="hn">' + esc(r.hfNote) + "</span>" : "") + "</div></div>" +
        "</div>" +
        oxygenTiles(r) +
        '<div class="nb-row nb-r4">' +
          bx("2T", r.t2, "เคส", "", r.t2Note) + bx("UP", r.up, "") + bx("Flu", r.flu, "") + bx("Covid", r.covid, "") +
        "</div></div>" +
      '<div class="nb-sec s4"><h4><i>🌼</i>กลุ่มผู้ป่วยเฉพาะ</h4><div class="nb-row nb-r3">' +
        bx("ญาติเจ้าหน้าที่", r.staffRelative, "", "", r.staffRelativeNote, "staff") + bx("พระภิกษุ", r.monk, "", "", r.monkNote, "monk") + bx("ต่างชาติ", r.foreign, "", "", r.foreignNote, "foreign") +
      "</div></div>" +
      '<div class="nb-sign"><div class="ava">' + avatar(r) + '<span class="ln">' + LINE_SVG + "</span></div>" +
        '<div class="info"><small>ผู้บันทึกยอด · ส่งผ่าน LINE</small><b>' + esc(senderName) + "</b>" +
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
      return '<button type="button" class="nb-tab ' + s.cls + on + '" data-nb="tab" data-shift="' + s.key + '" aria-pressed="' + (on ? "true" : "false") + '"><span class="e nb-tabstamp"><img src="' + shiftStampSrc(s.key) + '" alt=""></span>' + s.key + (has ? "" : "<small>ยังไม่ส่ง</small>") + "</button>";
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
    if (window.StrokeNurseRoster && window.StrokeNurseRoster.sync) window.StrokeNurseRoster.sync(root);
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
    else if (act === "meeting") {
      state.meetingIso = btn.getAttribute("data-iso") || "";
      var mp = isoParts(state.meetingIso);
      if (mp) { state.viewYear = mp.y; state.viewMonth = mp.m; }
      render();
    }
    else if (act === "meet-month") { state.meetingIso = ""; render(); }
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
        var meetings = data && Array.isArray(data.meetings) ? data.meetings.map(normalizeMeeting).filter(Boolean) : [];
        state.meetings = meetings;
        state.records = mergeRecords(recs);
        if (recs.length) {
          state.live = true;
          state.status = "";
        } else {
          state.live = false;
          state.status = "แสดงยอดเวรที่ตรวจสอบแล้ว · รออัปเดตโค้ดบอท LINE เพื่อซิงก์ยอดเวรใหม่อัตโนมัติ";
        }
        var keep = null;
        for (var i = 0; i < state.records.length; i++) if (keyOf(state.records[i]) === prevKey) keep = state.records[i];
        if (keep) state.selected = keep;
        else select(sorted()[0]);
        render();
      })
      .catch(function () {
        if (!state.live) {
          state.records = mergeRecords([]);
          state.status = "แสดงยอดเวรที่ตรวจสอบแล้ว · รออัปเดตโค้ดบอท LINE เพื่อซิงก์ยอดเวรใหม่อัตโนมัติ";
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
    window.StrokeNumberBook = { refresh: load, state: state, render: render };
    if (window.StrokeNurseRoster && window.StrokeNurseRoster.sync) window.StrokeNurseRoster.sync(root);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
