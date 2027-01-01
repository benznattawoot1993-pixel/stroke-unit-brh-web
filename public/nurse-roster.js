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
    ["น.ส.เอื่ออารีย์ ศรีมุม", "RN", "(ช) (บ) (ช) (ด) บ ปช ดs ด (ช)/บ บ บ (ช)/บ ช ด ด บ (ช) ด ช ด ด off off off พัก พัก off บ ช off off", 6, 7, 13],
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
    ["น.ส.คาราวดี นิธิมงคล", "RN", "off off off (บ) (ช) (ช) ด ด/บ (ช) (ช) ด ด ช ด บ (ช)/บ บ ช บ ช ด ด (ช)/บ (ช) off off ช ด ด (ช) (ช)/บ", 5, 10, 16],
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
    {"day":6,"topic":"ปีใหม่กลุ่มการพยาบาล","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นางสุธีรญา พันธุ์ธนาวัฒน์","นางสาวเอื่ออารีย์ ศรีมุม"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":8,"topic":"ประชุม PCT MED","attendees":["นางสาววิไลพร คำจันทร์วงศ์"],"room":"ห้องประชุม 902 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":11,"topic":"ติดตามและนำเสนอ web site","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นายณัฐวุฒิ รังกลิ่น"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":12,"topic":"CoPs Sepsis","attendees":["นางสาวชนนิกานต์ แก้วเรือง"],"room":"ห้องประชุมรักสามัคคี"},
    {"day":13,"topic":"ระบบมอบหมายงาน","attendees":["นางสาววิไลพร คำจันทร์วงศ์","นางสุธีรญา พันธุ์ธนาวัฒน์"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":14,"topic":"ICWN","attendees":["นางสาวชุติมา พระโสภา","นางสาวสุพัตรา กระแสจันทร์"],"room":"ห้องประชุมเฉลิมพระเกียรติ ชั้น 5 อาคารอำนวยการเก่า"},
    {"day":19,"topic":"CoPs PI","attendees":["นางสาวสุภัทรา หอมหวล"],"room":"ห้องประชุมเฉลิมพระเกียรติ ชั้น 5 อาคารอำนวยการเก่า"},
    {"day":22,"topic":"TCWN","attendees":["นายธรรมนาถ จรดรัมย์"],"room":"ห้องประชุม 902 อาคารเฉลิมพระเกียรติชั้น 9"},
    {"day":28,"topic":"ประชุมกลุ่มการพยาบาล","attendees":["นางสาววิไลพร คำจันทร์วงศ์"],"room":"ห้องประชุม 901 อาคารเฉลิมพระเกียรติชั้น 9"}
  ];
  function meetingOn(day) { return MEETINGS.filter(function (m) { return m.day === day; })[0] || null; }
  function referOn(day) {
    return (REFER[day] || []).slice().sort(function (a, b) { return a.code === b.code ? 0 : a.code === "Rช" ? -1 : 1; });
  }
  function referOf(idx, day) {
    var hit = (REFER[day] || []).filter(function (r) { return r.idx === idx; })[0];
    return hit ? hit.code : "";
  }

  var PHOTOS = [
    ["วิไลพร", "01"],
    ["สุธีรญา", "02"], ["เอื่ออารีย์", "03"], ["ชุติมาพร", "04"], ["ลัดดาวัลย์", "05"],
    ["ชนนิกานต์", "06"], ["ชุติมา", "07"], ["ปรียา", "08"], ["ณัฐอร", "09"], ["เกตุวดี", "10"],
    ["ธรรมนาถ", "12"], ["ณัฐวุฒิ", "13"], ["สุพัตรา", "14"], ["สุภัทรา", "15"], ["ภานุมาส", "16"],
    ["คาราวดี", "17"], ["ศิริญญา", "18"], ["อรณิชา", "19"], ["โยธารักษ์", "20"], ["สร้อยสุดา", "21"],
    ["สินินนา", "22"], ["รัชฎาภรณ์", "23"], ["ณัฐมล", "24"], ["พรสินี", "25"], ["ศรุตา", "26"],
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
  var MONTHS = [
    { key: SAMPLE_MONTH, pill: "ธ.ค. 69 (ตัวอย่าง)", real: false },
    { key: REAL_MONTH, pill: "ม.ค. 70 (ตารางจริง ✨)", real: true }
  ];

  /* ---------- roster code helpers ---------- */
  var SPECIAL = { "ปช": "ไปประชุม", "ชF": "Float เช้า", "ช*": "พิเศษ" };
  function isReal(mk) { return mk === REAL_MONTH; }
  function hasRoster(mk) { return mk === REAL_MONTH || mk === SAMPLE_MONTH; }
  function staffCount(mk) { return mk === REAL_MONTH ? STAFF.length : Math.min(STAFF.length, 36); }
  function monthTitle(mk) {
    var hit = MONTHS.filter(function (x) { return x.key === mk; })[0];
    if (hit) return hit.pill.replace(/\s*\(.*\)/, "");
    if (!mk || mk.length < 7) return mk || "";
    var y = Number(mk.slice(0, 4)), m = Number(mk.slice(5, 7));
    return (TH_MONTHS[m - 1] || mk) + " " + (y + 543);
  }
  function parts(code) {
    if (!code || code === "off" || code === "พัก") return code ? [code] : [];
    return String(code).split("/").map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function isOt(code) {
    return /^\(.+\)$/.test(String(code || "").trim());
  }
  function shiftOf(code) {
    var s = String(code || "").replace(/[()]/g, "").trim();
    if (s === "ด" || s === "ดs") return "night";
    if (s === "ช" || s === "ชF" || s === "ช*") return "morning";
    if (s === "บ") return "afternoon";
    return "";
  }
  function codeAt(mk, nIdx, day) {
    if (mk === REAL_MONTH) {
      var st = STAFF[nIdx];
      return (st && st.days[day - 1]) || "";
    }
    if (mk === SAMPLE_MONTH) return sampleCode(nIdx, day);
    return "";
  }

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
    if (c === "ดs") return "";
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
    var cur = now.iso.slice(0