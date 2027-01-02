/* =========================================================
   ตารางเวรพยาบาล — มุมมองในสมุดนัมเบอร์ · Stroke Unit BRH
   มกราคม 2570: ข้อมูลจริงจากตารางเวรต้นฉบับ (ตรวจยอดรายคนและรายวันครบ 100%)
   ธันวาคม 2569: ข้อมูลตัวอย่าง (สร้างจากสูตรคงที่)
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

  /* ---------- ข้อมูลจริง มกราคม 2570 ----------
     [ชื่อ, กลุ่ม, เวรวันที่ 1–31 (เวรซ้อนคั่นด้วย /), off, OT, ด/บ ตามต้นฉบับ] */
  var REAL_MONTH = "2027-01";
  var JAN_RAW = [
    ["น.ส.วิไลพร คำจันทร์วงศ์", "RN", "off off off ปช ช ปช ชF ปช off off ปช ช ปช ชF ช off off ชF ช ช ชF ช off off ชF ช ช ปช ช off off", 11, 0, 0],
    ["นางสุธีรญา พันธุ์ธนาวัฒน์", "RN", "(บ) off (ช) (บ) ช ปช (ช)/บ บ off บ ช บ ปช บ บ ช off off บ ช บ พัก off off บ ช ช บ บ off off", 8, 4, 11],
    ["น.ส.เอื้ออารีย์ ศรีมุม", "RN", "(ช) (บ) (ช) (ด) บ ปช ดs ด (ช)/บ บ บ (ช)/บ ช ด ด บ (ช) ด ช ด ด off off off พัก พัก off บ ช off off", 6, 7, 13],
    ["นางชุติมาพร คำมณี", "RN", "off off off (ช) ด ด/บ (ช) บ (ช)/บ off (ช) ด ด บ บ off off บ ช ด ด บ (ช) off (ช)/บ ช ด ด (ช)/บ (ช) ด", 7, 8, 18],
    ["น.ส.ลัดดาวัลย์ มูลมะณี", "RN", "(บ) (ช) (ด) (ด) off off พัก บ (ช)/บ บ (ช) ด ด/บ (ช) ด บ (ช) ด ด บ (ช) ด off off บ (ช)/บ บ ช ด ด (ช)/บ", 4, 11, 18],
    ["น.ส.ชนนิกานต์ แก้วเรือง", "RN", "(ช) (ช)/(บ) (ช) (ด) ด บ ช ด off off บ ปช ด ช ด off off บ ช ช ด บ (ช) ด ด/บ (ช)/บ บ ช ด ด off", 5, 9, 16],
    ["น.ส.ชุติมา พระโสภา", "RN", "(ช)/(บ) (ช) (ช) (ด) ด (ช) (ช)/บ ช ด ด/บ บ (ช) ด ปช (ช) off off บ (ช) (ช)/บ บ ช ด บ (ช) ด ด (ช)/บ บ (ช) ด", 2, 14, 17],
    ["น.ส.ปรียา แปลงดี", "RN", "(ด) (ด) (ช)/(บ) (บ) ปช ด บ (ช) off off off พัก บ (ช)/บ ช ด ด/บ บ (ช) (ช) ด ด/บ (ช)/บ บ (ช) (ช) ช ด ด บ (ช)", 3, 13, 16],
    ["น.ส.ณัฐอร นาสมบัติ", "RN", "off off off (บ) (ช)/บ (ช) ด บ (ช) ด ด/บ บ (ช) (ช) (ช) ด ด/บ บ บ ช ช ด ด off off off บ ช ด บ (ช)", 6, 8, 17],
    ["น.ส.เกตุวดี สุวรรณพิงคา", "RN", "off off off (ช) ด ด/บ (ช) (ช)/บ (ช) ด ด ช (ช) ด บ (ช)/บ (ช) ด บ บ (ช) (ช) ด ด/บ บ (ช) ด พัก พัก off off", 5, 10, 17],
    ["นายธรรมนาถ จรดรัมย์", "RN", "(ด) (ด) (บ) (ช)/(บ) บ ช ด ด off off บ (ช) (ช) ด ด off off บ บ บ (ช) ปช ด (ช)/บ บ บ ช ด/บ ช ด off", 5, 9, 16],
    ["นายณัฐวุฒิ รังกลิ่น", "RN", "(ด) (ช) (ด) พัก พัก พัก บ ช ด ด/บ ปช บ บ (ช)/บ ช ด ด ช บ (ช) ด off (ช)/บ (ช) ด ด บ (ช) ด off off", 3, 11, 16],
    ["น.ส.นุชฎา ยมไธสง", "RN", "(ด)/(บ) (บ) (ช) (ช) (บ) บ (ช)/บ (ช) ด ด พัก พัก บ (ช)/บ (ช) ด ด/บ (ช) บ ช ด ด บ (ช) ด ด off ช ด off off", 3, 12, 16],
    ["น.ส.สุพัตรา กระแสจันทร์", "RN", "(บ) (บ) (ช)/(บ) (บ) ช ด ด (ช)/บ off (ช)/บ ช ด ด ปช ด off บ (ช) ด ด บ ช off (ช) ด ด พัก บ ช off off", 5, 9, 14],
    ["น.ส.สุภัทรา หอมหวล", "RN", "ช* (ช)/(บ) (ช) (ด) บ (ช)/บ (ช) ด ด/บ (ช) พัก off off off บ (ช)/บ (ช) ด ปช บ (ช) ด ด บ (ช) ด ด บ ช ด off", 4, 11, 16],
    ["นายภานุมาส ประสานรัมย์", "RN", "(ช)/(บ) (ช) (ด) (ด) บ (ช) ด ด off off บ (ช)/บ ช ด บ (ช) (ช)/บ ช ด บ บ (ช) ด ด ช ด ด off off บ (ช)/บ", 4, 11, 17],
    ["น.ส.ดาราวดี นิธิมงคล", "RN", "off off off (บ) (ช) (ช) ด ด/บ (ช) (ช) ด ด ช ด บ (ช)/บ บ ช บ ช ด ด (ช)/บ (ช) off off ช ด ด (ช) (ช)/บ", 5, 10, 16],
    ["น.ส.ศิริญญา จันทร์บุบผา", "RN", "(ช) (ด) (ด) (ช) ช ด off off (ช)/บ (ช) ด (ช)/บ บ ช ด บ (ช)/บ บ ช บ (ช) (ช) ด ด off off บ (ช) ช ด ด/บ", 4, 11, 16],
    ["น.ส.อรณิชา ดวงเกิด", "RN", "(ช) (ด) (ด) (ช) (ช) บ (ช)/บ ช ด (ช) ด off off off บ (ช) ด ด บ ช บ ช ด ด/บ บ (ช)/บ (ช) ด ด (ช)/บ (ช)", 3, 12, 17],
    ["น.ส.เบญจวรรณ จินันทูยา", "RN", "(ด) (ด) (ช)/(บ) (ช) ด off off off (ช) ด ด/บ บ ช ด บ (ช) (ช) ด ด บ ช ด off บ (ช)/บ บ ช บ (ช)/บ (ช) ด", 4, 11, 17],
    ["นายโยธารักษ์ ปรือปรัง", "RN", "(ช) (ด) (ด) (บ) (ช) (ช) ด ด/บ (ช)/บ (ช) ช ด ด off off off บ ช ด off บ (ช)/บ (ช) ด ด บ ช ช บ (ช) ด/บ", 4, 11, 16],
    ["น.ส.สร้อยสุดา เจริญคุณ", "RN", "(ช)/(บ) (ช) (ด) (ด) (ช) บ ช ด ด (ช)/บ บ ช ช ด ด (ช)/บ (ช) ด ด off off off บ (ช)/บ บ ช ด ด บ off off", 5, 10, 16],
    ["น.ส.สินินนาถ พงษ์บรรเทา", "RN", "(ด) (ด)/(บ) (บ) (ช) ด off off off บ (ช)/บ (ช) ด ด/บ บ ช ด (ช) (ช)/บ ช ด ด บ (ช)/บ บ (ช) ด ด พัก off off off", 6, 10, 16],
    ["น.ส.รัชฎาภรณ์ สิมสาร", "RN", "(ช) (ช)/(บ) (บ) (ช) ด ด บ (ช) ด ด ช ด off off off off บ ช ด ด บ (ช)/บ (ช) ด ด บ ช ด บ (ช)/บ (ช)", 4, 10, 17],
    ["น.ส.ณัฐมล โพธินาแค", "RN", "off off off (บ) บ (ช)/บ (ช) พัก off บ (ช) ด ด/บ บ (ช) ด ด บ (ช) ด (ช) ด/บ (ช)/บ (ช) ด ด บ (ช) (ช) ด ด", 4, 11, 19],
    ["น.ส.พรสินี เการัมย์", "RN", "(ด) (ช) (ช)/(บ) (บ) (ช) ด ด บ (ช)/บ ช ด ด บ (ช)/บ (ช) ด ช off off off พัก off off บ ช บ บ ช ด ด/บ (ช)", 5, 10, 15],
    ["น.ส.ศรุตา ดีล้ำ", "RN", "(ด) (บ) (บ) (ช) บ (ช)/บ บ (ช) ด ด ด off off บ ช ด ด (ช)/บ ช ด ช ด off off พัก off บ (ช) ด (ช)/บ บ", 5, 9, 16],
    ["น.ส.หรรษา ทรงศรี", "RN", "off off off (บ) (ช) ด ด/บ (ช)/บ (ช) ด ด/บ (ช) ด off off (ช)/บ บ ช ด ด บ (ช) บ (ช) ช บ (ช) ด บ (ช)/บ (ช)", 5, 11, 18],
    ["น.ส.ปนัดดา บุญมั่น", "RN", "(บ) (ช) (ด) (ด) บ (ช)/บ บ (ช) off off ช ด off off บ (ช)/บ บ ช ด ด บ บ (ช)/บ (ช) ด off (ช) บ ช ด ด/บ", 5, 10, 17],
    ["น.ส.กุสุมา ล้อมไธสง", "RN", "(ด) (ด) (บ) (ช) ด ด off off off บ (ช)/บ บ ช ด บ (ช)/บ (ช) ด บ (ช) ช บ บ (ช) ด off ช ด บ บ (ช)/บ", 4, 10, 17],
    ["น.ส.ปนัดดา เกียงเดิน", "RN", "(ด) (ด) (บ) (บ) (ช) ด ด off off off พัก บ ช ด ช ด ด ช บ บ (ช)/บ off off (ช) บ (ช)/บ บ บ ช ด ด", 5, 8, 15],
    ["น.ส.กชกร อ่อนอ้ว", "RN", "(ช) (ช) (ด) off off off บ (ช)/บ (ช) ด ด (ช) บ ช ด off off บ ช ด ด บ (ช) บ ช ด ด บ บ (ช)/บ บ", 5, 8, 17],
    ["น.ส.กันติยา วระเชษฐ", "RN", "(บ) (บ) (ช) (ด) ด/บ บ (ช) ด ด/บ (ช) (ช) บ ช ช ด off off off บ ช ด บ บ (ช) ด ด บ ช off (ช) (ช)/บ", 4, 10, 16],
    ["น.ส.หยดน้ำ ภูมิไธสง", "RN", "(ช)/(บ) (บ) (ช) (ด) ด (ช) ช ด ด/บ (ช) ช ช บ (ช)/บ ช ด ด off off off off (ช) ด ด บ ช ด บ บ (ช) ด", 4, 10, 15],
    ["น.ส.นันติญา อัฐแป", "RN", "(บ) (ช)/(บ) (บ) (ช) บ ช ด off off off off บ (ช)/บ ช ด บ (ช) ด ด บ ช ด (ช) ด ช ช ด ด off บ (ช)/บ", 5, 9, 15],
    ["น.ส.วิชุดา กองทอง", "RN", "(ช) (ด) (ด) off off off พัก พัก บ (ช)/บ บ (ช) ด ด/บ บ (ช) ด ด ช บ บ (ช) ด ด (ช) บ บ off (ช) ด ด", 4, 9, 17],
    ["นางสุขเกษม ชัยกระสัง", "PN", "(ช) (ช) (ด)/(บ) (ช)/(บ) off ช ด ด off บ (ช)/บ ช ด ด (ช)/บ ช ด ด/บ off off บ บ (ช) ด บ ช ด off (ช) ด (ช)", 5, 11, 16],
    ["น.ส.นงเยาว์ อรัญ", "PN", "off off off (ด) ด/บ (ช) ช ด ด บ (ช)/บ (ช) ด ด off (ช)/บ (ช) (ช) ด ด (ช)/บ ช ด (ช)/บ บ (ช) (ช) ด off บ บ", 5, 11, 18],
    ["น.ส.ปราณี แชกรัมย์", "PN", "(ช) (ด) (ด)/(บ) (ช)/(บ) ช ด off off บ (ช)/บ บ off (ช)/บ (ช) ด บ (ช)/บ ช ด off บ ช (ช) ด ด บ ช ด ด บ (ช)", 4, 12, 16],
    ["น.ส.อรัญญา สมบัติ", "PN", "(ด)/(บ) (ช)/(บ) (ช) off off บ บ (ช)/บ (ช) ด off (ช)/บ ช ด ด off off บ (ช) ด ด บ บ (ช)/บ ช ด ด (ช)/บ ช ด (ช)", 5, 12, 17],
    ["น.ส.กาญจนา เสนารินทร์", "PN", "(ช)/(บ) (ช) off พัก พัก บ บ (ช)/บ บ (ช) ด ด/บ off (ช) (ช)/บ (ช) ด ด off (ช) ด ด (ช) ด ด (ช)/บ ช ด off (ช) ด", 4, 12, 17],
    ["น.ส.จุฑารัตน์ ภูมิกาศ", "PN", "(ช)/(บ) (ช) (ด) (บ) (ช)/บ (ช) (ช) ด ด off (ช) ด ช (ช) ด ด (ช) (ช) ด/บ บ ช ด ด/บ off ช ด/บ บ ช ด off off", 4, 12, 16],
    ["น.ส.สุนันธิณี โคตุลามา", "PN", "(ช) (ด)/(บ) (ช) (ช) ช ด ด (ช)/บ (ช) ด off off บ บ (ช) ด/บ บ (ช) off บ ช ช (ช) ด ด/บ ช off บ (ช)/บ (ช) ด", 4, 12, 16],
    ["น.ส.พรรณิภา พวงจันทร์", "PN", "off off off (ด) ด (ช) (ช)/บ off (ช) ด ด/บ (ช) ด บ บ (ช) ด ด off (ช)/บ (ช) บ บ (ช)/บ (ช) ด ด/บ (ช) บ (ช)/บ บ", 5, 12, 20],
    ["น.ส.กนกวรรณ นาครินทร์", "NA", "(ด) (ด)/(บ) (ช) (บ) ช ด ด ช (ช)/บ (ช) ด off off บ ช ด/บ (ช) ด (ช)/บ ช ด ด off off พัก พัก off บ บ (ช) (ช)/บ", 5, 11, 14],
    ["น.ส.วารุณี เพ็ญสุริยะ", "NA", "off off off (ด) ด/บ บ (ช) ด ด (ช)/บ (ช) ด ด (ช) ด off off บ (ช)/บ (ช) (ช) ช ด บ (ช)/บ ช ด ช (ช)/บ (ช) ด", 5, 11, 17],
    ["นายประทีป ทัศนะ", "NA", "off off (ช)/(บ) (ช) ด ด บ บ off off พัก พัก (ช)/บ (ช) (ช) ด ด/บ ช ด ด/บ off (ช) ด (ช) ช off (ช) ด ด บ (ช)/บ", 6, 10, 16],
    ["นายรัตนนคร พิมพ์เสนา", "NA", "(ด)/(บ) (ช) (ด) (ด) (ช)/บ บ (ช) (ช) ด ด ช ด/บ ช ด พัก off off บ (ช)/บ ช ด ด off off off บ (ช)/บ บ (ช) ด ด", 5, 11, 16],
    ["น.ส.จิตรวิภา ด่านนอก", "NA", "(ด) (ด)/(บ) (ช)/(บ) (ช) off ช ด off (ช)/บ (ช) ด (ช)/บ บ บ บ (ช) (ช)/บ off ช ด บ บ (ช)/บ (ช) ด ด บ ช ด ด off", 4, 13, null]
  ];
  var STAFF = JAN_RAW.map(function (r) {
    return { name: r[0], cat: r[1], days: r[2].split(" "), off: r[3], ot: r[4], db: r[5] };
  });
  var NURSES = STAFF.map(function (s) { return s.name; });
  var CATS = [
    { key: "RN", label: "พยาบาลวิชาชีพ", short: "พยาบาล" },
    { key: "PN", label: "ผู้ช่วยพยาบาล", short: "ผู้ช่วยฯ" },
    { key: "NA", label: "พนักงานช่วยเหลือคนไข้", short: "พนง.ช่วยเหลือฯ" }
  ];
  function catCount(k) { return STAFF.filter(function (s) { return s.cat === k; }).length; }
  function catOf(k) { return CATS.filter(function (c) { return c.key === k; })[0]; }

  var REFER = {};
  [[2,18,"Rช"],[3,13,"Rช"],[3,21,"Rบ"],[4,19,"Rบ"],[5,5,"Rช"],[6,27,"Rช"],[7,2,"Rช"],[7,29,"Rช"],[8,14,"Rบ"],[9,11,"Rช"],[9,14,"Rช"],[10,2,"Rบ"],[10,23,"Rบ"],[11,1,"Rบ"],[11,17,"Rช"],[11,26,"Rช"],[12,22,"Rบ"],[13,7,"Rช"],[13,20,"Rบ"],[14,4,"Rช"],[15,4,"Rบ"],[15,24,"Rช"],[16,22,"Rช"],[17,3,"Rช"],[17,11,"Rบ"],[18,18,"Rบ"],[19,19,"Rช"],[20,3,"Rบ"],[20,25,"Rบ"],[21,5,"Rบ"],[21,15,"Rช"],[22,16,"Rช"],[22,21,"Rช"],[23,6,"Rบ"],[23,25,"Rช"],[24,17,"Rบ"],[24,26,"Rบ"],[25,7,"Rบ"],[25,16,"Rบ"],[26,1,"Rช"],[28,20,"Rช"]].forEach(function (r) {
    (REFER[r[1]] = REFER[r[1]] || []).push({ idx: r[0], code: r[2] });
  });
  var MEETINGS = [
    {"day":4,"topic":"ปฐมนิเทศนักศึกษา มรภ.บุรีรัมย์ ปี 2 และ ม.เวสเทิร์น ปี 4","attendees":["นางสาววิไลพร คำจันทร์วงศ์"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":5,"topic":"CoPs บันทึก","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นางสาวปรียา แปลงดี"],"room":"ห้องประชุมเฉลิมพระเกียรติ ชั้น 5 อาคารอำนวยการเก่า"},
    {"day":6,"topic":"ปีใหม่กลุ่มการพยาบาล","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นางสุธีรญา พันธุ์ธนาวัฒน์","นางสาวเอื้ออารีย์ ศรีมุม"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":8,"topic":"ประชุม PCT MED","attendees":["นางสาววิไลพร คำจันทร์วงศ์"],"room":"ห้องประชุม 902 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":11,"topic":"ติดตามและนำเสนอ web site","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นายณัฐวุฒิ รังกลิ่น"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":12,"topic":"CoPs Sepsis","attendees":["นางสาวชนนิกานต์ แก้วเรือง"],"room":"ห้องประชุมรักสามัคคี"},
    {"day":13,"topic":"ระบบมอบหมายงาน","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นางสุธีรญา พันธุ์ธนาวัฒน์"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":14,"topic":"ICWN","attendees":["นางสาวชุติมา พระโสภา","นางสาวสุพัตรา กระแสจันทร์"],"room":"ห้องประชุมเฉลิมพระเกียรติ ชั้น 5 อาคารอำนวยการเก่า"},
    {"day":19,"topic":"CoPs PI","attendees":["นางสาวสุภัทรา หอมหวล"],"room":"ห้องประชุมเฉลิมพระเกียรติ ชั้น 5 อาคารอำนวยการเก่า"},
    {"day":22,"topic":"TCWN","attendees":["นายธรรมนาถ จรดรัมย์"],"room":"ห้องประชุม 902 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":28,"topic":"ประชุมกลุ่มการพยาบาล","attendees":["นางสาววิไลพร คำจันทร์วงศ์"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"}
  ];
  function meetingOn(day) { if (state.monthKey !== REAL_MONTH) return null; return MEETINGS.filter(function (m) { return m.day === day; })[0] || null; }
  function referOn(day) {
    if (state.monthKey !== REAL_MONTH) return [];
    return (REFER[day] || []).slice().sort(function (a, b) { return a.code === b.code ? 0 : a.code === "Rช" ? -1 : 1; });
  }
  function referOf(idx, day) {
    if (state.monthKey !== REAL_MONTH) return "";
    var hit = (REFER[day] || []).filter(function (r) { return r.idx === idx; })[0];
    return hit ? hit.code : "";
  }

  var PHOTOS = [
    ["วิไลพร", "01"],
    ["สุธีรญา", "02"], ["เอื้ออารีย์", "03"], ["ชุติมาพร", "04"], ["ลัดดาวัลย์", "05"],
    ["ชนนิกานต์", "06"], ["ชุติมา", "07"], ["ปรียา", "08"], ["ณัฐอร", "09"], ["เกตุวดี", "10"],
    ["ธรรมนาถ", "12"], ["ณัฐวุฒิ", "13"], ["สุพัตรา", "14"], ["สุภัทรา", "15"], ["ภานุมาส", "16"],
    ["ดาราวดี", "17"], ["ศิริญญา", "18"], ["อรณิชา", "19"], ["โยธารักษ์", "20"], ["สร้อยสุดา", "21"],
    ["สินินนา", "22"], ["รัชฎาภรณ์", "23"], ["ณัฐมล", "24"], ["พรสินี", "25"], ["ศรุตา", "26"],
    ["หรรษา", "27"], ["บุญมั่น", "28"], ["กุสุมา", "29"], ["เกียงเดิน", "30"], ["กชกร", "31"],
    ["กันติยา", "32"], ["หยดน้ำ", "33"], ["นันติญา", "34"], ["วิชุดา", "35"],
    ["ปราณี", "37"], ["พรรณิภา", "38"], ["ประทีป", "39"], ["รัตนนคร", "40"], ["กนกวรรณ", "41"]
  ];
  var PASTEL = ["#F8D7E8", "#FDE7C7", "#D9F2E3", "#D9E8FB", "#E7DDF8", "#FBE3D6", "#E4F4C9", "#F7D6D6"];

  /* ---------- ข้อมูลตัวอย่าง ธันวาคม 2569 (deterministic) ---------- */
  var REMOTE = {};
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
  var MONTHS = [
    { key: SAMPLE_MONTH, pill: "ธ.ค. 69 (ตัวอย่าง)", real: false },
    { key: REAL_MONTH, pill: "ม.ค. 70 (ตารางจริง ✨)", real: true }
  ];
  function isReal(mk) { return mk === REAL_MONTH || !!REMOTE[mk]; }
  function hasRoster(mk) { return mk === SAMPLE_MONTH || mk === REAL_MONTH || !!REMOTE[mk]; }
  function staffCount(mk) { return REMOTE[mk] ? REMOTE[mk].length : (isReal(mk) ? STAFF.length : 36); }
  function codeAt(mk, idx, day) {
    if (REMOTE[mk]) return REMOTE[mk][idx] ? (REMOTE[mk][idx][day - 1] || "") : "";
    if (mk === REAL_MONTH) return STAFF[idx] ? STAFF[idx].days[day - 1] : "";
    if (mk === SAMPLE_MONTH) return idx < 36 ? sampleCode(idx, day) : "";
    return "";
  }
  function monthTitle(mk) { return TH_MONTHS[Number(mk.slice(5, 7)) - 1] + " " + (Number(mk.slice(0, 4)) + 543); }
  function parts(c) { return c ? c.split("/") : []; }
  function base(p) { return p.replace(/^\(|\)$/g, ""); }
  function isOt(p) { return /^\(.*\)$/.test(p); }
  function shiftOf(p) {
    var b = base(p);
    return b === "ด" ? "night" : b === "ช" ? "morning" : b === "บ" ? "afternoon" : "";
  }
  var SPECIAL = { "ปช": "ประชุม", "ชF": "Float", "ช*": "Float", "ดs": "ดึก Supervisor" };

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
    var p = parts(c)[0];
    if (isOt(p)) return "c-ot";
    if (p === "ปช") return "c-mt";
    if (p === "ชF" || p === "ช*") return "c-fl";
    if (p === "พัก") return "c-lv";
    var s = shiftOf(p);
    if (s === "night" || p === "ดs") return "c-d";
    if (s === "morning") return "c-m";
    if (s === "afternoon") return "c-a";
    return "c-o";
  }
  function codeLabel(c) {
    if (c === "off") return "หยุด";
    if (c === "พัก") return "ลาพัก";
    if (isOt(c)) return "OT";
    if (c === "ด") return "ดึก";
    if (c === "ช") return "เช้า";
    if (c === "บ") return "บ่าย";
    if (c === "ดs") return "ดึก Supervisor";
    return SPECIAL[c] || "";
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
    mtab: "matrix",
    cat: "RN",
    mcat: "all",
    page: 0,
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

  function goMonth(mk) {
    var now = bangkokNow();
    state.monthKey = mk;
    state.selIso = now.iso.slice(0, 7) === mk ? now.iso : mk + "-01";
    if (state.nurse >= staffCount(mk)) state.nurse = 11;
  }
  function resetDates() {
    var now = bangkokNow();
    var cur = now.iso.slice(0, 7);
    // ก่อนถึงเดือนจริง ให้เปิดตารางจริง ม.ค. 2570 ก่อน; เมื่อถึงเดือนนั้นแล้วใช้วันปัจจุบัน
    if (cur === REAL_MONTH) goMonth(REAL_MONTH);
    else if (cur < REAL_MONTH) goMonth(REAL_MONTH);
    else goMonth(MONTHS[MONTHS.length - 1].key);
  }
  function ensureDates() {
    if (!state.selIso || !state.monthKey) resetDates();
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
    if (c === "ดs") return '<span class="nr-badge c-d ss-supervisor-day" title="ดึก Supervisor ของโรงพยาบาล 00:00–08:00">ดึก <small>Supervisor</small></span>';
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
      (real ? '<span class="lg"><i class="c-lv">พัก</i>ลาพัก</span><span class="lg"><i class="c-mt">ปช</i>ไปประชุม</span><span class="lg"><i class="c-fl">ชF</i>Float</span><span class="lg"><i class="c-d">ดs</i>ดึก Supervisor</span>' +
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
      '<span class="nr-code ' + codeClass(code) + (ot ? " ot" : "") + '">' + esc(code === "ดs" ? "ดึก Supervisor" : code) + "</span></button>";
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

  /* ---------- ยกเวร แลกเวร และพยาบาลเฉพาะทาง ---------- */
  var swapUI = null;
  function ownNurseIndex() {
    var gate = window.StrokeStaffGate;
    var user = gate && typeof gate.currentUser === "function" ? gate.currentUser() : null;
    if (!user || !user.name) return -1;
    function norm(n) {
      return String(n || "").normalize("NFC").replace(/^(นางสาว|น\.ส\.|นาง|นาย)\s*/, "").replace(/\s+/g, "").trim();
    }
    var n = norm(user.name);
    for (var i = 0; i < STAFF.length; i++) if (norm(STAFF[i].name) === n) return i;
    var matches = [];
    STAFF.forEach(function (s, i) {
      var first = String(s.name).replace(/^(นางสาว|น\.ส\.|นาง|นาย)\s*/, "").split(/\s+/)[0];
      if (norm(first) === n) matches.push(i);
    });
    if (matches.length === 1) return matches[0];
    // ผู้ดูแลระบบที่ไม่ได้อยู่ในตารางเวรสามารถจัดการเวรของบุคลากรที่เลือกได้
    if (user.admin && STAFF[state.nurse]) return state.nurse;
    return -1;
  }
  if (window.StrokeShiftSwap && window.ShiftSwapLogic && window.SpecialtyRoster) {
    swapUI = window.StrokeShiftSwap.bind({
      staff: function () { return STAFF; },
      month: function () { return REAL_MONTH; },
      me: ownNurseIndex,
      refer: referOf,
      meetings: function () { return MEETINGS; },
      allowed: function () { return rosterAllowed(); },
      avatar: avatar, codeClass: codeClass, isOt: isOt,
      role: function (k) { var c = catOf(k); return c ? c.label : ""; }
    });
  }

  function matrixHtml() {
    var mk = state.monthKey;
    var real = isReal(mk);
    var now = bangkokNow();
    var dim = daysInMonth(Number(mk.slice(0, 4)), Number(mk.slice(5, 7)));
    var ss = real && swapUI ? swapUI : null;
    if (ss) ss.refresh();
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
        rowsH += '<tr class="' + (i === state.nurse ? "me" : "") + '"><th class="nm"><button type="button" data-nr="nurse" data-idx="' + i + '">' + avatar(s.name, 22) + "<span>" + no + ". " + esc(s.name) + "</span>" + (ss ? ss.icon(i) : "") + "</button></th>";
        for (var d2 = 1; d2 <= dim; d2++) {
          var iso2 = mk + "-" + pad(d2);
          var rf = real ? referOf(i, d2) : "";
          rowsH += '<td class="' + (iso2 === now.iso ? "today" : "") + '"><div class="nr-mstack">' + parts(codeAt(mk, i, d2)).map(function (c) {
            if (ss) return ss.cell(c, i, d2, ss.isOwn(i));
            return '<span class="nr-mc ' + codeClass(c) + (isOt(c) ? " ot" : "") + '">' + esc(c) + "</span>";
          }).join("") + (rf ? '<span class="nr-mref">' + rf + "</span>" : "") + "</div></td>";
        }
        if (real) rowsH += "<td>" + s.off + "</td><td>" + s.ot + "</td><td>" + (s.db == null ? "–" : s.db) + "</td>";
        rowsH += "</tr>";
      }
      if (rowsH) h += (real ? '<tr class="nr-tcat"><th class="nm">' + cat.label + " (" + catCount(cat.key) + ')</th><td colspan="34"></td></tr>' : "") + rowsH;
    });
    h += "</tbody>" + (ss ? ss.footer() : "") + "</table></div>" + (ss ? ss.legend() : "") + "</div></div>";
    return h;
  }

  var JAN_PAGES = [
    ["01_rn_01-12", "พยาบาล แผ่น 1"], ["02_rn_13-24", "พยาบาล แผ่น 2"], ["03_rn_25-35", "พยาบาล แผ่น 3"], ["04_rn_36_totals", "พยาบาล แผ่น 4"],
    ["05_refer_01-25", "เวร Refer 1"], ["06_refer_26-28", "เวร Refer 2"],
    ["07_pn_na_01-11", "ผู้ช่วยฯ/พนง. 1"], ["08_na_12-13_totals", "ผู้ช่วยฯ/พนง. 2"], ["09_meetings", "ตารางประชุม"]
  ].map(function (x) { return { src: "assets/roster/2570_01/" + x[0] + ".jpg", label: x[1] }; });
  function photoPages() {
    if (REMOTE[state.monthKey]) return [];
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

  function rosterAllowed() {
    return !!(window.StrokeStaffGate && window.StrokeStaffGate.isUnlocked("number-book"));
  }

  function modalHost() {
    var el = document.getElementById("nrModalHost");
    if (!el) { el = document.createElement("div"); el.id = "nrModalHost"; document.body.appendChild(el); }
    return el;
  }
  function renderModal() {
    if (!rosterAllowed()) { lockRoster(); return; }
    var host = modalHost();
    var themeCls = state.theme === "dark" ? " nb-dark" : " nb-light";
    host.className = "nr-modalhost" + themeCls;
    if (state.modal !== "matrix" && swapUI) swapUI.close(false);
    var prevScroll = host.querySelector(".nr-matrix .nr-matrix-scroll");
    var keepScroll = prevScroll && state.modal === "matrix" ? [prevScroll.scrollTop, prevScroll.scrollLeft] : null;
    if (state.modal === "matrix") host.innerHTML = matrixHtml();
    else if (state.modal === "photo") host.innerHTML = photoHtml();
    else host.innerHTML = "";
    if (state.modal === "matrix" && swapUI) {
      var newScroll = host.querySelector(".nr-matrix .nr-matrix-scroll");
      if (newScroll && keepScroll) { newScroll.scrollTop = keepScroll[0]; newScroll.scrollLeft = keepScroll[1]; }
      swapUI.measureFooter();
    }
    document.documentElement.classList.toggle("nr-lock", !!state.modal);
  }

  function lockRoster() {
    if (typeof swapUI !== "undefined" && swapUI) swapUI.close(false);
    state.modal = "";
    state.menuOpen = false;
    var host = document.getElementById("nrModalHost");
    if (host && host.innerHTML) host.innerHTML = "";
    document.documentElement.classList.remove("nr-lock");
    document.querySelectorAll("#number-book .nr-bar, #number-book .nr-page").forEach(function (el) { el.remove(); });
    document.querySelectorAll("#number-book .nr-roster-on, #number-book .nr-hasbar").forEach(function (el) {
      el.classList.remove("nr-roster-on", "nr-hasbar");
    });
  }

  /* ---------- integration with number-book ---------- */
  function sync(root) {
    if (!rosterAllowed()) {
      lockRoster();
      applyTheme();
      return;
    }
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
    if (!rosterAllowed()) { lockRoster(); return; }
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
    if (!rosterAllowed()) return;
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
    if (!rosterAllowed()) return;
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


  /* ---------- ตารางเวรที่เผยแพร่จากหน้าผู้ดูแล (Firestore: rosters/YYYY-MM) ----------
     ถ้ามีเอกสารของเดือนนั้น ใช้ข้อมูลจาก Firestore ก่อน ถ้าไม่มีหรืออ่านไม่ได้ ใช้ข้อมูลเดิมในไฟล์นี้ */
  var REMOTE_META = {};
  (function loadPublishedRosters() {
    var base = "https://firestore.googleapis.com/v1/projects/cpr-46b94/databases/(default)/documents/rosters";
    var key = "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM";
    function val(v) {
      if (!v) return null;
      if ("stringValue" in v) return v.stringValue;
      if ("integerValue" in v) return Number(v.integerValue);
      if ("booleanValue" in v) return v.booleanValue;
      if ("arrayValue" in v) return (v.arrayValue.values || []).map(val);
      if ("mapValue" in v) {
        var o = {}, f = v.mapValue.fields || {};
        Object.keys(f).forEach(function (k) { o[k] = val(f[k]); });
        return o;
      }
      return null;
    }
    function apply(mk, doc) {
      var f = doc.fields || {};
      var staff = val(f.staff);
      if (!Array.isArray(staff) || !staff.length) return false;
      var byName = {};
      staff.forEach(function (row) { if (row && row.name) byName[row.name] = row.days || []; });
      var grid = STAFF.map(function (s) {
        var days = byName[s.name];
        return Array.isArray(days) ? days.map(function (c) { return String(c || ""); }) : s.days.slice();
      });
      REMOTE[mk] = grid;
      REMOTE_META[mk] = { revision: val(f.revision) || 1, publishedAt: val(f.publishedAt) || "" };
      if (mk === REAL_MONTH) {
        STAFF.forEach(function (s, i) { if (grid[i]) s.days = grid[i].slice(); });
      }
      if (!MONTHS.some(function (x) { return x.key === mk; })) {
        var m = Number(mk.slice(5, 7)), y = Number(mk.slice(0, 4)) + 543;
        MONTHS.push({ key: mk, pill: TH_MONTHS_SHORT[m - 1] + " " + String(y).slice(2) + " (ตารางจริง ✨)", real: true });
        MONTHS.sort(function (a, b) { return a.key < b.key ? -1 : a.key > b.key ? 1 : 0; });
      }
      return true;
    }
    function monthsToTry() {
      var now = bangkokNow();
      var y = Number(now.iso.slice(0, 4)), m = Number(now.iso.slice(5, 7));
      var out = [];
      for (var i = -1; i <= 3; i++) {
        var d = new Date(Date.UTC(y, m - 1 + i, 1));
        out.push(d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1));
      }
      return out;
    }
    if (!window.fetch) return;
    Promise.all(monthsToTry().map(function (mk) {
      return fetch(base + "/" + mk + "?key=" + key, { cache: "no-store" }).then(function (res) {
        if (!res.ok) return null;
        return res.json().then(function (doc) { return { mk: mk, doc: doc }; });
      }).catch(function () { return null; });
    })).then(function (rows) {
      var changed = false;
      rows.forEach(function (r) { if (r && apply(r.mk, r.doc)) changed = true; });
      if (changed) rerenderBook();
    }).catch(function () {});
  })();

  window.StrokeNurseRoster = {
    sync: sync,
    lock: function () { lockRoster(); },
    state: state,
    now: bangkokNow,
    setTheme: function (t) { state.theme = t === "light" ? "light" : "dark"; save(THEME_KEY, state.theme); applyTheme(); rerenderBook(); }
  };
})();
