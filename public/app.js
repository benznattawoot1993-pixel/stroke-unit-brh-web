// =============================================================
// Stroke Unit BRH — เชื่อมต่อ Firestore แบบเรียลไทม์ (Firebase JS SDK v10+ modular)
// Collections: ward_config/main · ward_kpi/current · ward_staff · ward_news
// หากยังไม่มีข้อมูล / ออฟไลน์ / ไม่มีสิทธิ์อ่าน → แสดง "ข้อมูลตัวอย่าง" พร้อมป้ายกำกับชัดเจน
// =============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getFirestore, doc, collection, onSnapshot,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// ---------- Firebase config (โปรเจกต์ cpr-46b94) ----------
const firebaseConfig = {
  apiKey: "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM",
  authDomain: "cpr-46b94.firebaseapp.com",
  projectId: "cpr-46b94",
  storageBucket: "cpr-46b94.firebasestorage.app",
  messagingSenderId: "397665714288",
  appId: "1:397665714288:web:fc7d5fb177d5829af634b5",
  measurementId: "G-YPNQYW6ZLF",
};

const SAMPLE_LABEL = "ข้อมูลตัวอย่าง — รอเชื่อมข้อมูลจริงจาก Firestore";
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

// =============================================================
// ข้อมูลตัวอย่าง (ใช้เมื่อ Firestore ยังว่าง)
// =============================================================
const SAMPLE_KPI = {
  doorToCt: 21,
  doorToCtTarget: 25,
  doorToNeedle: 46,
  doorToNeedleTarget: 60,
  rtpaRate: 22.4,
  rtpaTarget: 20,
  admissions: 128,
  admissionsPeriod: "ปีงบประมาณ 2569",
  satisfaction: 94.6,
  satisfactionTarget: 90,
  fastTrackRate: 91.2,
  fastTrackTarget: 85,
  monthly: [
    { month: "ก.ค.", admissions: 18, doorToNeedle: 52 },
    { month: "ส.ค.", admissions: 21, doorToNeedle: 49 },
    { month: "ก.ย.", admissions: 19, doorToNeedle: 51 },
    { month: "ต.ค.", admissions: 23, doorToNeedle: 47 },
    { month: "พ.ย.", admissions: 22, doorToNeedle: 45 },
    { month: "ธ.ค.", admissions: 25, doorToNeedle: 46 },
  ],
};

const ROLE_INFO = {
  HN: { th: "หัวหน้าหอผู้ป่วย", ref: 1 },
  RN: { th: "พยาบาลวิชาชีพ", ref: 35 },
  PN: { th: "ผู้ช่วยพยาบาล", ref: 4 },
  NA: { th: "พนักงานช่วยเหลือคนไข้", ref: 5 },
};

// ทำเนียบบุคลากรตั้งต้น: รายชื่อจริง 49 คนจากตารางเวร มกราคม 2570
// พยาบาลวิชาชีพ 36 (รวมหัวหน้าหอผู้ป่วย) · ผู้ช่วยพยาบาล (PN) 8 · พนักงานช่วยเหลือคนไข้ (NA) 5
function sampleStaff() {
  const list = [
    { name: "น.ส.วิไลพร คำจันทร์วงศ์", role: "HN", position: "พยาบาลวิชาชีพชำนาญการพิเศษ", duty: "หัวหน้าหอผู้ป่วย", branch: "hn", order: 1 },
    { name: "นางสุธีรญา พันธุ์ธนาวัฒน์", role: "RN", position: "พยาบาลวิชาชีพชำนาญการพิเศษ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 2 },
    { name: "น.ส.เอื่ออารีย์ ศรีมุม", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 3 },
    { name: "นางชุติมาพร คำมณี", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 4 },
    { name: "น.ส.ลัดดาวัลย์ มูลมะณี", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 5 },
    { name: "น.ส.ชนนิกานต์ แก้วเรือง", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 6 },
    { name: "น.ส.ชุติมา พระโสภา", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 7 },
    { name: "น.ส.ปรียา แปลงดี", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 8 },
    { name: "น.ส.ณัฐอร นาสมบัติ", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 9 },
    { name: "น.ส.เกตุวดี สุวรรณพิงคา", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 10 },
    { name: "นายธรรมนาถ จรดรัมย์", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 11 },
    { name: "นายณัฐวุฒิ รังกลิ่น", role: "RN", position: "พยาบาลวิชาชีพปฏิบัติการ", duty: "งาน IT & นวัตกรรม — แอป Stroke Code Blue & LINE OA", branch: "it", order: 12 },
    { name: "น.ส.นุชฎา ยมไธสง", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 13 },
    { name: "น.ส.สุพัตรา กระแสจันทร์", role: "RN", position: "พยาบาลวิชาชีพปฏิบัติการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 14 },
    { name: "น.ส.สุภัทรา หอมหวล", role: "RN", position: "พยาบาลวิชาชีพปฏิบัติการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 15 },
    { name: "นายภานุมาส ประสานรัมย์", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 16 },
    { name: "น.ส.ดาราวดี นิธิมงคล", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 17 },
    { name: "น.ส.ศิริญญา จันทร์บุบผา", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 18 },
    { name: "น.ส.อรณิชา ดวงเกิด", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 19 },
    { name: "น.ส.เบญจวรรณ จินันทูยา", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 20 },
    { name: "นายโยธารักษ์ ปรือปรัง", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 21 },
    { name: "น.ส.สร้อยสุดา เจริญคุณ", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 22 },
    { name: "น.ส.สินินนาถ พงษ์บรรเทา", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 23 },
    { name: "น.ส.รัชฎาภรณ์ สิมสาร", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 24 },
    { name: "น.ส.ณัฐมล โพธินาแค", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 25 },
    { name: "น.ส.พรสินี เการัมย์", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 26 },
    { name: "น.ส.ศรุตา ดีล้ำ", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 27 },
    { name: "น.ส.หรรษา ทรงศรี", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 28 },
    { name: "น.ส.ปนัดดา บุญมั่น", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 29 },
    { name: "น.ส.กุสุมา ล้อมไธสง", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 30 },
    { name: "น.ส.ปนัดดา เกียงเดิน", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 31 },
    { name: "น.ส.กชกร อ่อนอ้ว", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 32 },
    { name: "น.ส.กันติยา วระเชษฐ", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 33 },
    { name: "น.ส.หยดน้ำ ภูมิไธสง", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 34 },
    { name: "น.ส.นันติญา อัฐแป", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 35 },
    { name: "น.ส.วิชุดา กองทอง", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 36 },
  ];
  // ผู้ช่วยพยาบาล (PN) 8 คน และพนักงานช่วยเหลือคนไข้ (NA) 5 คน — รายชื่อจริงจากตารางเวร ม.ค. 2570
  list.push({ name: "นางสุขเกษม ชัยกระสัง", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 101 });
  list.push({ name: "น.ส.นงเยาว์ อรัญ", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 102 });
  list.push({ name: "น.ส.ปราณี แชกรัมย์", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 103 });
  list.push({ name: "น.ส.อรัญญา สมบัติ", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 104 });
  list.push({ name: "น.ส.กาญจนา เสนารินทร์", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 105 });
  list.push({ name: "น.ส.จุฑารัตน์ ภูมิกาศ", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 106 });
  list.push({ name: "น.ส.สุนันธิณี โคตุลามา", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 107 });
  list.push({ name: "น.ส.พรรณิภา พวงจันทร์", role: "PN", position: "ผู้ช่วยพยาบาล", duty: "ผู้ช่วยพยาบาลประจำหอผู้ป่วย", branch: "pn", order: 108 });
  list.push({ name: "น.ส.กนกวรรณ นาครินทร์", role: "NA", position: "พนักงานช่วยเหลือคนไข้", duty: "พนักงานช่วยเหลือคนไข้ประจำหอผู้ป่วย", branch: "na", order: 201 });
  list.push({ name: "น.ส.วารุณี เพ็ญสุริยะ", role: "NA", position: "พนักงานช่วยเหลือคนไข้", duty: "พนักงานช่วยเหลือคนไข้ประจำหอผู้ป่วย", branch: "na", order: 202 });
  list.push({ name: "นายประทีป ทัศนะ", role: "NA", position: "พนักงานช่วยเหลือคนไข้", duty: "พนักงานช่วยเหลือคนไข้ประจำหอผู้ป่วย", branch: "na", order: 203 });
  list.push({ name: "นายรัตนนคร พิมพ์เสนา", role: "NA", position: "พนักงานช่วยเหลือคนไข้", duty: "พนักงานช่วยเหลือคนไข้ประจำหอผู้ป่วย", branch: "na", order: 204 });
  list.push({ name: "น.ส.จิตรวิภา ด่านนอก", role: "NA", position: "พนักงานช่วยเหลือคนไข้", duty: "พนักงานช่วยเหลือคนไข้ประจำหอผู้ป่วย", branch: "na", order: 205 });
  return list;
}

const SAMPLE_NEWS = [
  {
    title: "ซ้อมแผน Stroke Fast Track ร่วมกับทีมสหสาขาวิชาชีพ",
    summary: "ทบทวนขั้นตอนการดูแลผู้ป่วยโรคหลอดเลือดสมองเฉียบพลัน ตั้งแต่แรกรับจนถึงการให้ยาละลายลิ่มเลือด เพื่อลดระยะเวลา Door-to-Needle",
    category: "พัฒนาคุณภาพ",
    date: "2569-12-15",
    art: "fast",
  },
  {
    title: "กิจกรรมให้ความรู้ BEFAST แก่ผู้ป่วยและญาติ",
    summary: "พยาบาลประจำหอผู้ป่วยให้ความรู้สัญญาณเตือนโรคหลอดเลือดสมอง BEFAST และการโทรแจ้ง 1669 ทันทีเมื่อพบอาการ",
    category: "สุขศึกษา",
    date: "2569-12-08",
    art: "befast",
  },
  {
    title: "เปิดใช้งานแอป Stroke Code Blue และระบบ LINE OA ประจำหอผู้ป่วย",
    summary: "นวัตกรรมดิจิทัลช่วยบันทึกการช่วยฟื้นคืนชีพ ตรวจสอบรถ Emergency และแจ้งเตือนงานประจำของทีมอย่างเป็นระบบ",
    category: "นวัตกรรม",
    date: "2569-11-28",
    art: "innovation",
  },
];

// =============================================================
// สถานะการเชื่อมต่อ
// =============================================================
const sourceState = { config: "pending", kpi: "pending", staff: "pending", news: "pending" };
function setSource(key, state) {
  sourceState[key] = state;
  const badgeId = { kpi: "kpiSource", staff: "staffSource", news: "newsSource" }[key];
  if (badgeId) {
    const el = $(badgeId);
    if (!el) { updatePill(); return; }
    el.dataset.kind = state === "live" ? "live" : "sample";
    el.textContent = state === "live" ? "ข้อมูลจริงจาก Firestore · อัปเดตแบบเรียลไทม์" : SAMPLE_LABEL;
  }
  updatePill();
}
function setPillText(long, short) {
  $("statusText").innerHTML = `<span class="status-long">${esc(long)}</span><span class="status-short">${esc(short)}</span>`;
}
function updatePill() {
  const states = Object.values(sourceState);
  const pill = $("statusPill");
  if (states.includes("pending")) { pill.dataset.state = "connecting"; setPillText("กำลังเชื่อมต่อ Firestore…", "กำลังเชื่อมต่อ…"); return; }
  const live = states.filter((s) => s === "live").length;
  if (live === states.length) { pill.dataset.state = "live"; setPillText("เชื่อมต่อ Firestore แล้ว · สด", "Firestore สด"); }
  else if (live > 0) { pill.dataset.state = "live"; setPillText(`Firestore เชื่อมต่อแล้ว · ข้อมูลจริง ${live}/${states.length} ส่วน`, "เชื่อมต่อแล้ว"); }
  else { pill.dataset.state = "sample"; setPillText("แสดงข้อมูลตัวอย่าง · รอข้อมูล Firestore", "ข้อมูลตัวอย่าง"); }
}

// =============================================================
// แบรนด์ / ธีมสี / โลโก้ / รูปหน้าแรก (ตั้งค่าจากหน้า /admin → ward_config/main)
// =============================================================
const THEME_PRESETS = {
  "canva-purple": { primary: "#492B54", secondary: "#8A759F", accent: "#6E3F86" },
  "clinical-navy": { primary: "#1E3A8A", secondary: "#0284C7", accent: "#4F46E5" },
  "royal-violet": { primary: "#4C1D95", secondary: "#7C3AED", accent: "#0284C7" },
  "medical-emerald": { primary: "#065F46", secondary: "#0D9488", accent: "#0284C7" },
  "soft-sky": { primary: "#0369A1", secondary: "#38BDF8", accent: "#6366F1" },
};
const DEFAULT_THEME = THEME_PRESETS["canva-purple"];
const LOCK_CANVA_PURPLE = true;

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgbToHex = (rgb) => "#" + rgb.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const normHex = (hex) => { const rgb = hexToRgb(hex); return rgb ? rgbToHex(rgb) : null; };

function safeImageUrl(url) {
  const s = String(url || "").trim();
  if (/^https:\/\//i.test(s)) return s;
  if (/^assets\/[A-Za-z0-9_\-\/.]+\.(webp|png|jpe?g|svg)$/i.test(s) && !s.includes("..")) return s;
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml)[;,]/i.test(s)) return s;
  return "";
}

const emblemDefaults = new Map();
function applyLogo(url) {
  const src = safeImageUrl(url);
  document.querySelectorAll(".brand-emblem").forEach((el) => {
    if (!emblemDefaults.has(el)) emblemDefaults.set(el, el.innerHTML);
    if (src) {
      const img = document.createElement("img");
      img.className = "brand-logo";
      img.alt = "โลโก้หอผู้ป่วยโรคหลอดเลือดสมอง โรงพยาบาลบุรีรัมย์";
      img.src = src;
      img.onerror = () => { el.innerHTML = emblemDefaults.get(el); };
      el.replaceChildren(img);
    } else {
      el.innerHTML = emblemDefaults.get(el);
    }
  });
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) {
    if (!icon.dataset.default) icon.dataset.default = icon.getAttribute("href");
    icon.setAttribute("href", src || icon.dataset.default);
  }
}

function applyHeroImage(url) {
  const fig = $("heroPhoto");
  const img = $("heroPhotoImg");
  if (!fig || !img) return;
  const src = safeImageUrl(url);
  if (src) {
    img.onerror = () => { fig.hidden = true; };
    img.src = src;
    fig.hidden = false;
  } else {
    img.removeAttribute("src");
    fig.hidden = true;
  }
}

function applyTheme(cfg) {
  // ธีมเริ่มต้นใหม่ = ม่วง Canva: ถ้าค่าที่บันทึกไว้ยังเป็นชุดฟ้า–น้ำเงินเดิม (ค่าเริ่มต้นเก่า) ให้ใช้ธีมม่วงแทน
  const legacyNavy = cfg.themePreset === "clinical-navy"
    && [cfg.primaryColor, cfg.secondaryColor, cfg.accentColor].every((v, i) => !normHex(v) || normHex(v) === ["#1E3A8A", "#0284C7", "#4F46E5"][i]);
  if (legacyNavy) cfg = { ...cfg, themePreset: "canva-purple", primaryColor: "", secondaryColor: "", accentColor: "" };
  // ธีมม่วง Canva เป็นธีมหลักของเว็บ: ใช้ธีมนี้เสมอ เว้นแต่ผู้ดูแลเลือกธีมอื่นที่ไม่ใช่ค่าเริ่มต้นเก่าไว้อย่างชัดเจน
  if (LOCK_CANVA_PURPLE) cfg = { themePreset: "canva-purple" };
  const preset = THEME_PRESETS[cfg.themePreset] || null;
  const base = preset || DEFAULT_THEME;
  const primary = normHex(cfg.primaryColor) || base.primary;
  const secondary = normHex(cfg.secondaryColor) || base.secondary;
  const accent = normHex(cfg.accentColor) || base.accent;
  const root = document.documentElement.style;
  const themed = !!preset || !!normHex(cfg.primaryColor) || !!normHex(cfg.secondaryColor) || !!normHex(cfg.accentColor);
  const vars = ["--navy", "--navy-deep", "--sky", "--sky-light", "--indigo", "--navy-rgb", "--sky-rgb", "--indigo-rgb"];
  if (!themed) { vars.forEach((v) => root.removeProperty(v)); return { primary: DEFAULT_THEME.primary }; }
  const p = hexToRgb(primary), s = hexToRgb(secondary), a = hexToRgb(accent);
  root.setProperty("--navy", primary);
  root.setProperty("--navy-deep", rgbToHex(mixRgb(p, [0, 0, 0], 0.46)));
  root.setProperty("--sky", secondary);
  root.setProperty("--sky-light", rgbToHex(mixRgb(s, [255, 255, 255], 0.42)));
  root.setProperty("--indigo", accent);
  root.setProperty("--navy-rgb", p.join(","));
  root.setProperty("--sky-rgb", s.join(","));
  root.setProperty("--indigo-rgb", a.join(","));
  return { primary };
}

function applyBranding(cfg) {
  applyLogo(cfg.logoUrl);
  applyHeroImage(cfg.heroImageUrl);
  const t = applyTheme(cfg);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", t.primary);
}

// =============================================================
// ward_config/main
// =============================================================
function youtubeId(url) {
  if (!url) return null;
  const s = String(url).trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname.includes("youtu.be")) return u.pathname.split("/").filter(Boolean)[0] || null;
    if (u.searchParams.get("v")) return u.searchParams.get("v");
    const m = u.pathname.match(/\/(embed|shorts|live)\/([\w-]{11})/);
    if (m) return m[2];
  } catch (_) { /* ไม่ใช่ URL */ }
  return null;
}

function renderConfig(cfg) {
  cfg = cfg || {};
  applyBranding(cfg);
  if (cfg.unitName) document.querySelectorAll(".brand-text strong").forEach((el) => { el.textContent = cfg.unitName; });
  if (cfg.heroBadge && $("heroBadgeText")) $("heroBadgeText").textContent = cfg.heroBadge;
  const vid = youtubeId(cfg.youtubeUrl);
  const frame = $("videoFrame");
  if (vid) {
    frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${esc(vid)}?rel=0" title="วิดีโอแนะนำหอผู้ป่วยโรคหลอดเลือดสมอง 5 นาที" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen loading="lazy"></iframe>`;
  } else {
    const chip = $("videoChip");
    if (chip) chip.textContent = cfg.youtubeUrl ? "ลิงก์ YouTube ไม่ถูกต้อง — กรุณาตรวจสอบ ward_config/main" : "วิดีโอกำลังจัดทำ · พร้อมเผยแพร่ก่อนการตรวจเยี่ยม";
  }
  if (Object.keys(cfg).length) {
    tributeEnabled = cfg.tributePopupEnabled !== false;
    tributeConfigReady = true;
    if (!tributeEnabled) { const m = $("tributeModal"); if (m && !m.hidden) { m.hidden = true; document.body.classList.remove("tribute-open"); } }
    maybeShowTribute();
  }

  if (cfg.vision) $("visionText").textContent = `“${String(cfg.vision).replace(/^[“"]|[”"]$/g, "")}”`;
  if (cfg.coreValue) $("coreValue").textContent = cfg.coreValue;
  if (cfg.coreValueSub) $("coreSub").textContent = cfg.coreValueSub;
  if (cfg.announcement) {
    $("announceText").textContent = cfg.announcement;
    $("announceBar").hidden = false;
  } else {
    $("announceBar").hidden = true;
  }
}

// =============================================================
// ward_kpi/current
// =============================================================
const ICONS = {
  ct: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="4" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="11" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 21h8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  needle: '<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 13V8.5M9.5 2.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  drop: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3s6 6.4 6 10.5A6 6 0 0 1 6 13.5C6 9.4 12 3 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  bed: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M3 18V7m0 7h18v4m-18-4v-3h18v3M7 11V9.5A1.5 1.5 0 0 1 8.5 8h2A1.5 1.5 0 0 1 12 9.5V11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

function fmt(v, digits = 0) {
  return Number(v).toLocaleString("th-TH", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function renderKpi(k) {
  if (!$("kpiGrid")) return;
  const d = { ...SAMPLE_KPI, ...(k || {}) };
  const cards = [
    { icon: "ct", label: "Door-to-CT (ค่ามัธยฐาน)", value: fmt(num(d.doorToCt)), unit: "นาที", target: `เป้าหมาย ≤ ${fmt(num(d.doorToCtTarget, 25))} นาที`, pass: num(d.doorToCt) <= num(d.doorToCtTarget, 25), pct: Math.min(100, (num(d.doorToCt) / (num(d.doorToCtTarget, 25) * 1.6)) * 100) },
    { icon: "needle", label: "Door-to-Needle (ค่ามัธยฐาน)", value: fmt(num(d.doorToNeedle)), unit: "นาที", target: `เป้าหมาย ≤ ${fmt(num(d.doorToNeedleTarget, 60))} นาที`, pass: num(d.doorToNeedle) <= num(d.doorToNeedleTarget, 60), pct: Math.min(100, (num(d.doorToNeedle) / (num(d.doorToNeedleTarget, 60) * 1.5)) * 100) },
    { icon: "drop", label: "อัตราผู้ป่วยได้รับยา rt-PA", value: fmt(num(d.rtpaRate), 1), unit: "%", target: `เป้าหมาย ≥ ${fmt(num(d.rtpaTarget, 20))} %`, pass: num(d.rtpaRate) >= num(d.rtpaTarget, 20), pct: Math.min(100, num(d.rtpaRate) * 2.5) },
    { icon: "bed", label: "จำนวนผู้ป่วยรับใหม่", value: fmt(num(d.admissions)), unit: "ราย", target: d.admissionsPeriod || "สะสม", pass: null, pct: 100 },
    { icon: "heart", label: "ความพึงพอใจของผู้ป่วยและญาติ", value: fmt(num(d.satisfaction), 1), unit: "%", target: `เป้าหมาย ≥ ${fmt(num(d.satisfactionTarget, 90))} %`, pass: num(d.satisfaction) >= num(d.satisfactionTarget, 90), pct: num(d.satisfaction) },
    { icon: "bolt", label: "ผู้ป่วยเข้าถึง Stroke Fast Track", value: fmt(num(d.fastTrackRate), 1), unit: "%", target: `เป้าหมาย ≥ ${fmt(num(d.fastTrackTarget, 85))} %`, pass: num(d.fastTrackRate) >= num(d.fastTrackTarget, 85), pct: num(d.fastTrackRate) },
  ];
  $("kpiGrid").innerHTML = cards.map((c) => `
    <article class="kpi-card">
      <div class="kpi-top"><span class="kpi-icon">${ICONS[c.icon]}</span><span class="kpi-target">${esc(c.target)}</span></div>
      <div class="kpi-label">${esc(c.label)}</div>
      <div class="kpi-value"><strong>${esc(c.value)}</strong><span>${esc(c.unit)}</span></div>
      <div class="kpi-bar"><i style="width:${Math.max(4, Math.min(100, c.pct)).toFixed(1)}%"></i></div>
      <div class="kpi-foot"><span>${c.pass === null ? "ข้อมูลสะสม" : "เทียบกับเป้าหมาย"}</span>${c.pass === null ? "" : `<span class="kpi-status ${c.pass ? "pass" : "watch"}">${c.pass ? "ผ่านเกณฑ์" : "ต้องติดตาม"}</span>`}</div>
    </article>`).join("");

  renderTrend(Array.isArray(d.monthly) && d.monthly.length ? d.monthly : SAMPLE_KPI.monthly, num(d.doorToNeedleTarget, 60));
  renderTargets(d);
}

function renderTrend(monthly, dnTarget) {
  const W = 760, H = 320, padL = 46, padR = 50, padT = 20, padB = 44;
  const iw = W - padL - padR, ih = H - padT - padB;
  const maxAdm = Math.max(10, Math.ceil((Math.max(...monthly.map((m) => num(m.admissions))) * 2.1) / 10) * 10);
  const maxDn = Math.max(dnTarget, Math.max(...monthly.map((m) => num(m.doorToNeedle)))) / 0.8;
  const n = monthly.length;
  const slot = iw / n;
  const bw = Math.min(46, slot * 0.5);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟแนวโน้มรายเดือน">
    <defs><linearGradient id="barG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky-light)"/><stop offset="1" style="stop-color:var(--navy)"/></linearGradient></defs>`;
  for (let i = 0; i <= 4; i++) {
    const y = padT + ih - (ih * i) / 4;
    svg += `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="#E2E8F0" stroke-dasharray="${i ? "4 5" : "0"}"/>`;
    svg += `<text x="${padL - 10}" y="${y + 4}" text-anchor="end" font-size="12" fill="#64748B" font-family="Sarabun, sans-serif">${fmt((maxAdm * i) / 4)}</text>`;
    svg += `<text x="${W - padR + 10}" y="${y + 4}" text-anchor="start" font-size="12" style="fill:var(--indigo)" font-family="Sarabun, sans-serif">${fmt((maxDn * i) / 4)}</text>`;
  }
  const pts = [];
  monthly.forEach((m, i) => {
    const cx = padL + slot * i + slot / 2;
    const h = (num(m.admissions) / maxAdm) * ih;
    const y = padT + ih - h;
    svg += `<rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${h}" rx="8" fill="url(#barG)" opacity=".92"/>`;
    svg += `<text x="${cx}" y="${y - 7}" text-anchor="middle" font-size="12.5" font-weight="600" style="fill:var(--navy)" font-family="Prompt, sans-serif">${fmt(num(m.admissions))}</text>`;
    svg += `<text x="${cx}" y="${H - 16}" text-anchor="middle" font-size="13" fill="#475569" font-family="Sarabun, sans-serif">${esc(m.month)}</text>`;
    pts.push([cx, padT + ih - (num(m.doorToNeedle) / maxDn) * ih, num(m.doorToNeedle)]);
  });
  const ty = padT + ih - (dnTarget / maxDn) * ih;
  svg += `<line x1="${padL}" x2="${W - padR}" y1="${ty}" y2="${ty}" stroke="#F59E0B" stroke-width="1.5" stroke-dasharray="6 5"/>`;
  svg += `<text x="${W - padR - 4}" y="${ty - 7}" text-anchor="end" stroke="#fff" stroke-width="4" paint-order="stroke" font-size="11.5" fill="#B45309" font-family="Sarabun, sans-serif">เป้าหมาย Door-to-Needle ≤ ${fmt(dnTarget)} นาที</text>`;
  svg += `<polyline points="${pts.map((p) => `${p[0]},${p[1]}`).join(" ")}" fill="none" style="stroke:var(--indigo)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((p) => {
    svg += `<circle cx="${p[0]}" cy="${p[1]}" r="5.5" fill="#fff" style="stroke:var(--indigo)" stroke-width="3"/>`;
    svg += `<text x="${p[0]}" y="${p[1] - 12}" text-anchor="middle" font-size="12.5" font-weight="600" style="fill:var(--indigo)" stroke="#fff" stroke-width="4" paint-order="stroke" font-family="Prompt, sans-serif">${fmt(p[2])}</text>`;
  });
  svg += "</svg>";
  $("trendChart").innerHTML = svg;
}

function renderTargets(d) {
  const rows = [
    { name: "Door-to-CT", val: num(d.doorToCt), target: num(d.doorToCtTarget, 25), unit: "นาที", lower: true },
    { name: "Door-to-Needle", val: num(d.doorToNeedle), target: num(d.doorToNeedleTarget, 60), unit: "นาที", lower: true },
    { name: "อัตราได้รับ rt-PA", val: num(d.rtpaRate), target: num(d.rtpaTarget, 20), unit: "%", lower: false },
    { name: "ความพึงพอใจ", val: num(d.satisfaction), target: num(d.satisfactionTarget, 90), unit: "%", lower: false },
  ];
  $("targetList").innerHTML = rows.map((r) => {
    const pass = r.lower ? r.val <= r.target : r.val >= r.target;
    const pct = r.lower ? Math.min(100, (r.val / (r.target * 1.5)) * 100) : Math.min(100, r.val);
    return `<div class="tg-row">
      <div class="tg-top"><b>${esc(r.name)}</b><span>${fmt(r.val, r.unit === "%" ? 1 : 0)} ${r.unit}</span></div>
      <div class="tg-bar"><i style="width:${pct.toFixed(1)}%;${pass ? "" : "background:linear-gradient(90deg,#F59E0B,#EA580C)"}"></i></div>
      <div class="tg-note">เป้าหมาย ${r.lower ? "≤" : "≥"} ${fmt(r.target)} ${r.unit} · <span style="color:${pass ? "#059669" : "#D97706"};font-weight:600">${pass ? "ผ่านเกณฑ์" : "ต้องติดตาม"}</span></div>
    </div>`;
  }).join("");
}

// =============================================================
// ward_staff
// =============================================================
let staffData = [];
let staffRole = "ALL";
let staffQuery = "";
let staffExpanded = false;
const STAFF_PREVIEW = 10;
const ROLE_ORDER = { HN: 0, RN: 1, PN: 2, NA: 3 };

function normalizeRole(r) {
  const s = String(r || "").trim().toUpperCase();
  if (["HN", "RN", "PN", "NA"].includes(s)) return s;
  if (s.includes("หัวหน้า")) return "HN";
  if (s.includes("ผู้ช่วยพยาบาล")) return "PN";
  if (s.includes("พนักงาน")) return "NA";
  return "RN";
}

function renderStaffMetrics(list) {
  const counts = { HN: 0, RN: 0, PN: 0, NA: 0 };
  list.forEach((s) => { counts[s.role] = (counts[s.role] || 0) + 1; });
  const total = list.length;
  const nurses = counts.HN + counts.RN; // พยาบาลวิชาชีพ รวมหัวหน้าหอผู้ป่วย
  $("staffMetrics").innerHTML = `
    <div class="sm-card total"><span class="sm-code">TOTAL</span><span class="sm-num">${fmt(total)}<small>อัตรา</small></span><span class="sm-name">อัตรากำลังทั้งหมด (ตามตารางเวร ม.ค. 2570)</span></div>
    <div class="sm-card"><span class="sm-code">RN</span><span class="sm-num">${fmt(nurses)}<small>คน</small></span><span class="sm-name">พยาบาลวิชาชีพ (รวมหัวหน้าหอผู้ป่วย)</span></div>
    <div class="sm-card"><span class="sm-code">PN</span><span class="sm-num">${fmt(counts.PN)}<small>คน</small></span><span class="sm-name">ผู้ช่วยพยาบาล (PN)</span></div>
    <div class="sm-card"><span class="sm-code">NA</span><span class="sm-num">${fmt(counts.NA)}<small>คน</small></span><span class="sm-name">พนักงานช่วยเหลือคนไข้ (Nurse Aide)</span></div>`;
  const tabs = $("roleTabs");
  if (tabs) {
    const label = { ALL: `ทั้งหมด ${total}`, RN: `พยาบาลวิชาชีพ ${nurses}`, PN: `ผู้ช่วยพยาบาล (PN) ${counts.PN}`, NA: `พนักงานช่วยเหลือคนไข้ (NA) ${counts.NA}` };
    tabs.querySelectorAll(".tab").forEach((t) => { if (label[t.dataset.role]) t.textContent = label[t.dataset.role]; });
  }
}

function shortName(s) {
  if (s.placeholder) return s.name.replace(/ \(อัตราที่ (\d+)\)/, " #$1");
  return s.name;
}

// รูปกรอบภาพบุคคลจากผังองค์กร (ไฟล์มีชื่อและตำแหน่งอยู่ในการ์ดแล้ว)
const ORG_PHOTOS = {
  hn: "assets/staff/staff_01.webp",
  // ตัดออก 2 คนที่ไม่อยู่ในตารางเวร ธ.ค. 2569: staff_11 (ไปรยดา), staff_36 (ปวันรัตน์)
  // staff_20 (โยธารักษ์) กลับมาอยู่ในตารางเวร ธ.ค. 2569
  rn: Array.from({ length: 35 }, (_, i) => i + 2).filter((n) => ![11, 36].includes(n)).map((n) => `assets/staff/staff_${String(n).padStart(2, "0")}.webp`),
  pn: ["assets/staff/staff_37.webp", "assets/staff/staff_38.webp"],
  na: ["assets/staff/staff_39.webp", "assets/staff/staff_40.webp", "assets/staff/staff_41.webp", "assets/staff/staff_42.webp"],
};
const ORG_GROUP_INFO = {
  RN: { th: "กลุ่มพยาบาลวิชาชีพ", cls: "rn" },
  PN: { th: "กลุ่มผู้ช่วยพยาบาล", cls: "pn" },
  NA: { th: "กลุ่มพนักงานช่วยเหลือคนไข้", cls: "na" },
};

// จับคู่รูปให้แต่ละคน: ใช้ photoUrl ถ้ามี มิฉะนั้นใช้รูปจากผังตามลำดับของกลุ่ม
// จับคู่รูปพยาบาลวิชาชีพตามชื่อ เพื่อไม่ให้รูปเลื่อนเมื่อมีคนใหม่ที่ยังไม่มีรูป
const ORG_RN_PHOTO_BY_NAME = [
  ["สุธีรญา", "02"],
  ["เอื่ออารีย์", "03"],
  ["ชุติมาพร", "04"],
  ["ลัดดาวัลย์", "05"],
  ["ชนนิกานต์", "06"],
  ["ชุติมา", "07"],
  ["ปรียา", "08"],
  ["ณัฐอร", "09"],
  ["เกตุวดี", "10"],
  ["ธรรมนาถ", "12"],
  ["ณัฐวุฒิ", "13"],
  ["สุพัตรา", "14"],
  ["สุภัทรา", "15"],
  ["ภานุมาส", "16"],
  ["ภานุมาศ", "16"],
  ["ดาราวดี", "17"],
  ["ศิริญญา", "18"],
  ["อรณิชา", "19"],
  ["โยธารักษ์", "20"],
  ["สร้อยสุดา", "21"],
  ["สินินนา", "22"],
  ["รัชฎาภรณ์", "23"],
  ["ณัฐมล", "24"],
  ["พรสินี", "25"],
  ["ศรุตา", "26"],
  ["หรรษา", "27"],
  ["บุญมั่น", "28"],
  ["กุสุมา", "29"],
  ["เกียงเดิน", "30"],
  ["กชกร", "31"],
  ["กันติยา", "32"],
  ["หยดน้ำ", "33"],
  ["นันติญา", "34"],
  ["วิชุดา", "35"],
];
function orgRnPhoto(s) {
  const n = String(s.name || "");
  const hit = ORG_RN_PHOTO_BY_NAME.find(([key]) => n.includes(key));
  return hit ? `assets/staff/staff_${hit[1]}.webp` : "";
}

// รูปผู้ช่วยพยาบาลและพนักงานช่วยเหลือคนไข้ จับคู่ตามชื่อที่พิมพ์อยู่ในการ์ดรูป
// (staff_42 เป็นรูป น.ส.โยธิยา วงเวียน ซึ่งไม่อยู่ในตารางเวร ม.ค. 2570 จึงไม่ใช้กับใคร)
const ORG_SUPPORT_PHOTO_BY_NAME = [
  ["ปราณี", "37"],
  ["พรรณิภา", "38"],
  ["ประทีป", "39"],
  ["รัตนนคร", "40"],
  ["กนกวรรณ", "41"],
];
function orgSupportPhoto(s) {
  const n = String(s.name || "");
  const hit = ORG_SUPPORT_PHOTO_BY_NAME.find(([key]) => n.includes(key));
  return hit ? `assets/staff/staff_${hit[1]}.webp` : "";
}

function orgAssignPhotos(people, pool, used, byName) {
  const free = pool.filter((p) => !used.has(p));
  return people.map((s) => {
    const own = safeImageUrl(s.photoUrl);
    if (own) return { s, photo: own, own: true };
    if (byName) {
      const photo = byName === "support" ? orgSupportPhoto(s) : orgRnPhoto(s);
      if (photo) used.add(photo);
      return { s, photo, own: false };
    }
    const photo = free.shift() || "";
    if (photo) used.add(photo);
    return { s, photo, own: false };
  });
}

function orgPersonCard(item, role) {
  const { s, photo, own } = item;
  const label = s.placeholder ? shortName(s) : s.name;
  if (photo && !own) {
    return `<figure class="pcard pcard-img"><img src="${esc(photo)}" alt="${esc(label)}" loading="lazy" /></figure>`;
  }
  if (photo && own) {
    return `<figure class="pcard pcard-own"><div class="pcard-photo"><img src="${esc(photo)}" alt="${esc(label)}" loading="lazy" /></div><figcaption><b>${esc(label)}</b><span>${esc(s.position || ROLE_INFO[role]?.th || "")}</span></figcaption></figure>`;
  }
  return `<figure class="pcard pcard-wait"><div class="pcard-photo pcard-photo-empty" aria-hidden="true"><svg viewBox="0 0 64 64" width="44" height="44"><circle cx="32" cy="24" r="12" fill="currentColor"/><path d="M10 58c2-13 11-20 22-20s20 7 22 20z" fill="currentColor"/></svg></div><figcaption><b>${esc(label)}</b><span>${esc(ROLE_INFO[role]?.th || "")}</span><em>รออัปเดตรูปภาพ</em></figcaption></figure>`;
}

function renderOrg(list) {
  const hn = list.find((s) => s.role === "HN");
  const used = new Set([ORG_PHOTOS.hn]);
  // เรียงรูปตามลำดับเดิมของผังองค์กร (เรียงตามอาวุโส): RN = staff_02..staff_36, PN = staff_37..staff_38, NA = staff_39..staff_42
  const rn = list.filter((s) => s.role === "RN");
  const rnFinal = orgAssignPhotos(rn, ORG_PHOTOS.rn, used, true);
  const byRole = (r) => list.filter((s) => s.role === r);
  const groups = [
    { role: "RN", items: rnFinal, count: rn.length },
    { role: "PN", items: orgAssignPhotos(byRole("PN"), ORG_PHOTOS.pn, used, "support"), count: byRole("PN").length },
    { role: "NA", items: orgAssignPhotos(byRole("NA"), ORG_PHOTOS.na, used, "support"), count: byRole("NA").length },
  ];

  const hnPhoto = hn ? safeImageUrl(hn.photoUrl) : "";
  const hnCard = hnPhoto
    ? `<figure class="lead-card lead-hn"><div class="lead-frame"><img src="${esc(hnPhoto)}" alt="${esc(hn.name)}" loading="lazy" /></div><div class="lead-cap"><b class="lead-name">${esc(hn.name)}</b><span class="lead-role">หัวหน้าหอผู้ป่วยโรคหลอดเลือดสมอง</span></div></figure>`
    : `<figure class="lead-card lead-hn lead-img"><img src="${ORG_PHOTOS.hn}" alt="${esc(hn ? hn.name : "หัวหน้าหอผู้ป่วย")} หัวหน้าหอผู้ป่วยโรคหลอดเลือดสมอง" loading="lazy" /><figcaption class="lead-title">หัวหน้าหอผู้ป่วยโรคหลอดเลือดสมอง</figcaption></figure>`;

  $("orgChart").innerHTML = `
    ${hnCard}
    ${groups.map((g) => `
    <div class="org-link" aria-hidden="true"><span></span></div>
    <section class="pgroup pgroup-${ORG_GROUP_INFO[g.role].cls}">
      <header class="pgroup-head"><span class="pg-code">${g.role}</span><span class="pg-name">${ORG_GROUP_INFO[g.role].th}</span><span class="pg-count">${g.count} อัตรา</span></header>
      <div class="pgrid">${g.items.map((it) => orgPersonCard(it, g.role)).join("")}</div>
    </section>`).join("")}`;
}

function renderStaffTable() {
  const q = staffQuery.trim().toLowerCase();
  const filtered = staffData
    .filter((s) => staffRole === "ALL" || s.role === staffRole || (staffRole === "RN" && s.role === "HN"))
    .filter((s) => !q || [s.name, s.position, s.duty, s.role].some((v) => String(v || "").toLowerCase().includes(q)));
  const collapsible = filtered.length > STAFF_PREVIEW + 2;
  const rows = collapsible && !staffExpanded ? filtered.slice(0, STAFF_PREVIEW) : filtered;
  const body = $("staffBody");
  if (!rows.length) {
    body.innerHTML = `<tr class="empty-row"><td colspan="4">ไม่พบบุคลากรที่ตรงกับคำค้นหา</td></tr>`;
  } else {
    body.innerHTML = rows.map((s, i) => {
      const initial = s.placeholder ? s.role : String(s.name).replace(/^(นาย|นางสาว|นาง|น\.ส\.|นพ\.|พญ\.)\s*/, "").charAt(0);
      return `<tr>
        <td class="col-no">${i + 1}</td>
        <td><div class="person">${safeImageUrl(s.photoUrl) ? `<span class="avatar ${s.role} has-photo"><img src="${esc(safeImageUrl(s.photoUrl))}" alt="" loading="lazy" /></span>` : `<span class="avatar ${s.role}">${esc(initial)}</span>`}<b>${esc(s.name)}</b></div></td>
        <td><span class="role-pill ${s.role}">${s.role}</span> <span style="color:#475569">${esc(s.position || ROLE_INFO[s.role]?.th || "")}</span></td>
        <td>${esc(s.duty || "-")}</td>
      </tr>`;
    }).join("");
  }
  const more = $("staffMore");
  more.hidden = !collapsible;
  more.textContent = staffExpanded ? "ย่อรายชื่อ" : `แสดงรายชื่อทั้งหมด (${filtered.length} อัตรา)`;
  $("staffCount").textContent = `แสดง ${rows.length} จาก ${filtered.length} อัตรา${filtered.length !== staffData.length ? ` (ทั้งหมด ${staffData.length} อัตรา)` : ""}`;
}

// บุคลากรที่ตัดออกจากผัง (กรองออกแม้ข้อมูลสดจาก Firestore ยังมีรายชื่อ)
const ORG_REMOVED_NAMES = ["ไปรยดา", "ปวันรัตน์", "โยธิยา"];
function orgIsRemoved(s) {
  const n = String(s.name || "");
  return ORG_REMOVED_NAMES.some((k) => n.includes(k));
}

// จับคู่ชื่อแบบไม่สนคำนำหน้า และรองรับการสะกดเดิมใน Firestore (หอมทวล/สินินนาด)
function staffNameKey(name) {
  return String(name || "")
    .replace(/^(นางสาว|น\.ส\.|นส\.|นาย|นาง|ดร\.|นพ\.|พญ\.)\s*/, "")
    .replace(/\s+/g, "")
    .replace(/หอมทวล/g, "หอมหวล")
    .replace(/สินินนาด/g, "สินินนาถ");
}

// ยึดรายชื่อจริง 49 คนจากตารางเวร ม.ค. 2570 เป็นหลัก
// ถ้า Firestore ward_staff มีข้อมูลเดิม (เช่น 45 อัตราแบบมีชื่ออัตราว่าง) จะนำเฉพาะรูป/ตำแหน่ง/หน้าที่
// ของคนที่ชื่อตรงกันมาใช้ต่อ โดยไม่ทำให้รายชื่อหรือยอดรวมของ 3 กลุ่มหายไป
function mergeRosterStaff(liveList) {
  const base = sampleStaff();
  const byKey = new Map(base.map((s) => [staffNameKey(s.name), s]));
  (liveList || []).forEach((live) => {
    if (!live || live.placeholder) return;
    const hit = byKey.get(staffNameKey(live.name));
    if (!hit) return;
    const photo = safeImageUrl(live.photoUrl);
    if (photo) hit.photoUrl = photo;
    if (live.position && String(live.position).trim()) hit.position = String(live.position).trim();
    if (live.duty && String(live.duty).trim()) hit.duty = String(live.duty).trim();
  });
  return base;
}

function renderStaff(list) {
  list = list.filter((s) => !orgIsRemoved(s));
  staffData = [...list].sort((a, b) => (ROLE_ORDER[a.role] - ROLE_ORDER[b.role]) || (num(a.order, 999) - num(b.order, 999)) || String(a.name).localeCompare(String(b.name), "th"));
  renderStaffMetrics(staffData);
  renderOrg(staffData);
  renderStaffTable();
}

function setupStaffControls() {
  $("roleTabs").addEventListener("click", (e) => {
    const btn = e.target.closest(".tab");
    if (!btn) return;
    staffRole = btn.dataset.role;
    $("roleTabs").querySelectorAll(".tab").forEach((t) => {
      const on = t === btn;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    renderStaffTable();
  });
  $("staffSearch").addEventListener("input", (e) => { staffQuery = e.target.value; renderStaffTable(); });
  $("staffMore").addEventListener("click", () => { staffExpanded = !staffExpanded; renderStaffTable(); });
}

// =============================================================
// ward_news
// =============================================================
const NEWS_ART = {
  fast: '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="na1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2A1830"/><stop offset="1" stop-color="#6E3F86"/></linearGradient></defs><rect width="640" height="360" fill="url(#na1)"/><circle cx="540" cy="60" r="150" fill="#B49BC4" opacity=".18"/><circle cx="80" cy="320" r="120" fill="#A98BC0" opacity=".22"/><path d="M0 210 H200 l26-50 30 100 30-140 34 170 26-80 H640" fill="none" stroke="#D8B98A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><circle cx="470" cy="190" r="54" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="6"/><path d="M470 160v32l22 14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M452 124h36" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>',
  befast: '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="na2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A3568"/><stop offset="1" stop-color="#6E3F86"/></linearGradient></defs><rect width="640" height="360" fill="url(#na2)"/><circle cx="120" cy="70" r="130" fill="#fff" opacity=".08"/><circle cx="560" cy="310" r="150" fill="#D8B98A" opacity=".16"/><g font-family="Prompt, sans-serif" font-weight="700" font-size="86" fill="#fff" text-anchor="middle"><text x="110" y="215" opacity=".95">B</text><text x="195" y="215" opacity=".95">E</text><text x="280" y="215" opacity=".95">F</text><text x="365" y="215" opacity=".95">A</text><text x="445" y="215" opacity=".95">S</text><text x="530" y="215" fill="#FDE68A">T</text></g><path d="M80 260 H560" stroke="#fff" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/></svg>',
  innovation: '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="na3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3B2244"/><stop offset="1" stop-color="#7B5E8E"/></linearGradient></defs><rect width="640" height="360" fill="url(#na3)"/><g stroke="#fff" stroke-opacity=".12"><path d="M0 60H640M0 120H640M0 180H640M0 240H640M0 300H640M80 0V360M160 0V360M240 0V360M320 0V360M400 0V360M480 0V360M560 0V360"/></g><rect x="250" y="50" width="140" height="260" rx="26" fill="#0B1533" stroke="#D8B98A" stroke-width="4"/><rect x="266" y="78" width="108" height="200" rx="8" fill="#492B54"/><text x="320" y="130" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="600" font-size="22" fill="#fff">CPR LOG</text><path d="M276 180 H300 l8-20 10 40 10-30 6 10 H364" fill="none" stroke="#34D399" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="320" y="240" text-anchor="middle" font-family="Prompt, sans-serif" font-weight="700" font-size="40" fill="#6EE7B7">00:00</text><circle cx="320" cy="294" r="7" fill="#D8B98A"/><rect x="420" y="110" width="120" height="80" rx="18" fill="#06C755"/><text x="480" y="160" text-anchor="middle" font-family="Arial, sans-serif" font-weight="700" font-size="30" fill="#fff">LINE</text></svg>',
};

const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
function thaiDate(v) {
  if (!v) return "";
  let d = null;
  if (typeof v === "object" && typeof v.toDate === "function") d = v.toDate();
  else if (typeof v === "object" && v.seconds) d = new Date(v.seconds * 1000);
  else d = new Date(v);
  if (!d || isNaN(d.getTime())) return String(v);
  return `${d.getDate()} ${TH_MONTHS[d.getMonth()]} ${d.getFullYear() + 543}`;
}

function renderNews(items) {
  $("newsGrid").innerHTML = items.slice(0, 9).map((n, i) => {
    const art = n.imageUrl
      ? `<img src="${esc(n.imageUrl)}" alt="${esc(n.title)}" loading="lazy" />`
      : (NEWS_ART[n.art] || NEWS_ART[["fast", "befast", "innovation"][i % 3]]);
    const link = n.linkUrl ? `<a class="news-link" href="${esc(n.linkUrl)}" target="_blank" rel="noopener">อ่านรายละเอียด →</a>` : "";
    return `<article class="news-card">
      <div class="news-cover">${art}<span class="news-cat">${esc(n.category || "ข่าวกิจกรรม")}</span></div>
      <div class="news-body">
        <div class="news-date"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>${esc(thaiDate(n.date))}</div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.summary || "")}</p>
        ${link}
      </div>
    </article>`;
  }).join("");
}

// =============================================================
// BEFAST
// =============================================================
const BEFAST_TH = { B: "การทรงตัวผิดปกติ", E: "การมองเห็นผิดปกติ", F: "ใบหน้าเบี้ยว", A: "แขนขาอ่อนแรง", S: "พูดผิดปกติ", T: "เวลาเป็นสิ่งสำคัญ" };
const befastSelected = new Set();
function setupBefast() {
  const alertBox = $("befastAlert");
  const hint = $("befastHint");
  document.querySelectorAll(".befast-card").forEach((card) => {
    card.addEventListener("click", () => {
      const k = card.dataset.key;
      if (befastSelected.has(k)) befastSelected.delete(k); else befastSelected.add(k);
      card.setAttribute("aria-pressed", befastSelected.has(k) ? "true" : "false");
      if (befastSelected.size) {
        const keys = ["B", "E", "F", "A", "S", "T"].filter((x) => befastSelected.has(x));
        $("befastFound").textContent = "อาการที่เลือก: " + keys.map((x) => `${x} · ${BEFAST_TH[x]}`).join("  |  ");
        alertBox.hidden = false;
        hint.textContent = "แตะการ์ดซ้ำเพื่อยกเลิกการเลือก · แม้พบอาการเพียงข้อเดียว ให้รีบโทร 1669";
      } else {
        alertBox.hidden = true;
        hint.textContent = "ยังไม่ได้เลือกอาการ · หากพบอาการผิดปกติแม้เพียงข้อเดียว ให้รีบโทร 1669";
      }
    });
  });
}

// =============================================================
// Mobile nav
// =============================================================
function setupNav() {
  const toggle = $("navToggle");
  const links = $("navLinks");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  links.addEventListener("click", (e) => {
    if (e.target.closest("a")) { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  });
}


// =============================================================
// Popup ถวายอาลัย (เปิดครั้งเดียวต่อหนึ่ง session · ปิด/เปิดได้จาก ward_config.tributePopupEnabled)
// =============================================================
const TRIBUTE_SESSION_KEY = "tributePopupSeen";
let tributeEnabled = true;
let tributeConfigReady = false;
let tributeShown = false;

function tributeSeen() {
  try { return sessionStorage.getItem(TRIBUTE_SESSION_KEY) === "1"; } catch (e) { return false; }
}
function markTributeSeen() {
  try { sessionStorage.setItem(TRIBUTE_SESSION_KEY, "1"); } catch (e) { /* ignore */ }
}
function openTribute() {
  const modal = $("tributeModal");
  if (!modal || tributeShown) return;
  tributeShown = true;
  modal.hidden = false;
  document.body.classList.add("tribute-open");
  const btn = modal.querySelector(".tribute-enter");
  if (btn) setTimeout(() => btn.focus({ preventScroll: true }), 50);
}
function closeTribute() {
  const modal = $("tributeModal");
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("tribute-open");
  markTributeSeen();
}
function maybeShowTribute() {
  if (!tributeConfigReady || tributeShown) return;
  if (!tributeEnabled || tributeSeen()) return;
  openTribute();
}
function setupTribute() {
  const modal = $("tributeModal");
  if (!modal) return;
  modal.querySelectorAll("[data-tribute-close]").forEach((el) => el.addEventListener("click", closeTribute));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeTribute(); });
  // ถ้า Firestore ไม่ตอบภายใน 4 วินาที ให้ใช้ค่าเริ่มต้น (เปิด)
  setTimeout(() => { if (!tributeConfigReady) { tributeConfigReady = true; maybeShowTribute(); } }, 4000);
}

// =============================================================
// เริ่มต้น + ฟัง Firestore แบบเรียลไทม์
// =============================================================
function init() {
  renderConfig({});
  renderKpi(null);
  renderStaff(sampleStaff());
  renderNews(SAMPLE_NEWS);
  setupStaffControls();
  setupTribute();
  setupBefast();
  setupNav();

  let db;
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn("[StrokeUnit] เริ่มต้น Firebase ไม่สำเร็จ ใช้ข้อมูลตัวอย่างแทน", err);
    ["config", "kpi", "staff", "news"].forEach((k) => setSource(k, "sample"));
    return;
  }

  const opts = { includeMetadataChanges: false };
  const onErr = (key, fallback) => (err) => {
    console.warn(`[StrokeUnit] อ่าน ${key} ไม่สำเร็จ ใช้ข้อมูลตัวอย่างแทน:`, err && err.code ? err.code : err);
    fallback();
    setSource(key, "sample");
  };

  onSnapshot(doc(db, "ward_config", "main"), opts, (snap) => {
    if (snap.exists()) { renderConfig(snap.data()); setSource("config", "live"); }
    else { renderConfig({}); setSource("config", "sample"); }
    tributeEnabled = snap.exists() ? snap.data().tributePopupEnabled !== false : true;
    tributeConfigReady = true;
    maybeShowTribute();
  }, onErr("config", () => { renderConfig({}); tributeConfigReady = true; maybeShowTribute(); }));

  onSnapshot(doc(db, "ward_kpi", "current"), opts, (snap) => {
    if (snap.exists()) { renderKpi(snap.data()); setSource("kpi", "live"); }
    else { renderKpi(null); setSource("kpi", "sample"); }
  }, onErr("kpi", () => renderKpi(null)));

  onSnapshot(collection(db, "ward_staff"), opts, (snap) => {
    if (!snap.empty) {
      const list = snap.docs.map((d, i) => { const x = d.data(); return { ...x, name: x.name || x.displayName || "-", role: normalizeRole(x.role || x.roleCode), order: x.order ?? i }; })
        .filter((x) => x.active !== false);
      renderStaff(mergeRosterStaff(list));
      setSource("staff", "live");
    } else { renderStaff(sampleStaff()); setSource("staff", "sample"); }
  }, onErr("staff", () => renderStaff(sampleStaff())));

  onSnapshot(collection(db, "ward_news"), opts, (snap) => {
    if (!snap.empty) {
      const items = snap.docs.map((d) => d.data()).filter((x) => x.published !== false)
        .sort((a, b) => (num(b.date?.seconds, new Date(b.date || 0).getTime() / 1000)) - (num(a.date?.seconds, new Date(a.date || 0).getTime() / 1000)));
      renderNews(items);
      setSource("news", "live");
    } else { renderNews(SAMPLE_NEWS); setSource("news", "sample"); }
  }, onErr("news", () => renderNews(SAMPLE_NEWS)));

  // กันกรณีออฟไลน์แล้ว Firestore ไม่ตอบกลับ: หลัง 10 วินาทีให้แสดงสถานะข้อมูลตัวอย่าง
  setTimeout(() => {
    Object.keys(sourceState).forEach((k) => { if (sourceState[k] === "pending") setSource(k, "sample"); });
  }, 10000);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();


// =============================================================
// DIP copyright certificate lightbox (Stroke Code Blue · ว1.014578)
// =============================================================
(function setupDipCertificate() {
  const modal = document.getElementById("dipModal");
  if (!modal) return;
  let lastFocus = null;
  const open = (e) => {
    lastFocus = (e && e.currentTarget) || document.activeElement;
    modal.hidden = false;
    document.body.classList.add("dip-open");
    const closeBtn = modal.querySelector(".dip-modal-close");
    if (closeBtn) setTimeout(() => closeBtn.focus({ preventScroll: true }), 30);
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("dip-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };
  document.querySelectorAll("#dipOpen, [data-dip-open]").forEach((el) => el.addEventListener("click", open));
  modal.querySelectorAll("[data-dip-close]").forEach((el) => el.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
})();
// ดึงรูปพื้นหลัง Hero และโลโก้ 3 วงกลมจาก Firestore (Firebase Modular v11)
(function loadHeroImages() {
  if (typeof db === 'undefined') return;
  const heroDocRef = doc(db, 'siteSettings', 'hero');

  onSnapshot(heroDocRef, (snap) => {
    if (!snap.exists()) return;
    const data = snap.data();

    const bgEl = document.getElementById('heroDynamicBg');
    if (bgEl && data.bgUrl) {
      bgEl.src = data.bgUrl;
      bgEl.style.display = 'block';
    }

    [1, 2, 3].forEach((i) => {
      const logoEl = document.getElementById('heroLogo' + i);
      const url = data['logo' + i + 'Url'];
      if (logoEl && url) {
        logoEl.src = url;
        logoEl.style.display = 'block';
      } else if (logoEl && logoEl.dataset.defaultLogo === '1') {
        // ไม่มีโลโก้จากหลังบ้าน → ใช้โลโก้กระจกเงาเริ่มต้นในหน้าเว็บ
        logoEl.style.display = 'block';
      } else if (logoEl) {
        logoEl.style.display = 'none';
      }
    });
  });
})();
// ==================== พยากรณ์อากาศ อ.เมืองบุรีรัมย์ (Open-Meteo) ====================
(function initBuriramWeather() {
  const CACHE_KEY = 'brh_wx_cache_v3';
  const TTL_MS = 20 * 60 * 1000;

  const codeMap = {
    0: ['☀️', 'แจ่มใส'],
    1: ['🌤️', 'เมฆเล็กน้อย'],
    2: ['⛅', 'เมฆบางส่วน'],
    3: ['☁️', 'เมฆมาก'],
    45: ['🌫️', 'มีหมอก'],
    48: ['🌫️', 'หมอกแข็ง'],
    51: ['🌦️', 'ละอองฝน'],
    61: ['🌦️', 'ฝนเล็กน้อย'],
    63: ['🌧️', 'ฝนปานกลาง'],
    65: ['🌧️', 'ฝนหนัก'],
    80: ['🌦️', 'ฝนซู่'],
    81: ['🌧️', 'ฝนซู่ปานกลาง'],
    95: ['⛈️', 'ฝนฟ้าคะนอง']
  };

  function getEls() {
    return {
      elIcon: document.getElementById('wxIcon'),
      elTemp: document.getElementById('wxTemp'),
      elLabel: document.getElementById('wxLabel')
    };
  }

  function render(data) {
    const { elIcon, elTemp, elLabel } = getEls();
    if (!elIcon || !elTemp || !elLabel) return;
    const [icon, desc] = codeMap[data.code] || ['🌡️', 'แปรปรวน'];
    elIcon.textContent = icon;
    elTemp.textContent = `${Math.round(data.temp)}°C`;
    elLabel.textContent = `บุรีรัมย์ · ${desc}`;
  }

  async function run() {
    const { elIcon, elTemp, elLabel } = getEls();
    if (!elIcon || !elTemp || !elLabel) return;

    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (cached && Date.now() - cached.ts < TTL_MS) {
        render(cached.data);
        return;
      }

      const url =
        'https://api.open-meteo.com/v1/forecast' +
        '?latitude=14.993&longitude=103.103' +
        '&current=temperature_2m,weather_code' +
        '&timezone=Asia%2FBangkok';

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      const payload = {
        temp: json.current.temperature_2m,
        code: json.current.weather_code
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: payload }));
      render(payload);
    } catch (err) {
      console.warn('Weather load failed:', err);
      const { elLabel } = getEls(); if (elLabel) elLabel.textContent = 'บุรีรัมย์';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
})();
