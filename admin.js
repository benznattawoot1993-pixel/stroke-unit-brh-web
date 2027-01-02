// =============================================================
// Stroke Unit BRH — ระบบจัดการเว็บไซต์ (Admin)  /admin
// Firebase JS SDK 11.6.0 (modular) · Auth + Firestore + Storage
// เขียนข้อมูลลง: ward_config/main · ward_kpi/current · ward_staff · ward_news
// ?preview=1 = โหมดตัวอย่างหน้าจอ (อ่านอย่างเดียว ไม่เขียนข้อมูล) สำหรับถ่ายภาพตัวอย่างเท่านั้น
// =============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, GoogleAuthProvider,
  signInWithPopup, signInWithRedirect, getRedirectResult, signOut, setPersistence, browserLocalPersistence,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore, doc, collection, onSnapshot, getDoc, getDocs, setDoc, addDoc, updateDoc, deleteDoc,
  serverTimestamp, writeBatch,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// ---------- Firebase config (โปรเจกต์ cpr-46b94 — ชุดเดียวกับหน้าเว็บหลัก) ----------
const firebaseConfig = {
  apiKey: "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM",
  authDomain: "cpr-46b94.firebaseapp.com",
  projectId: "cpr-46b94",
  storageBucket: "cpr-46b94.firebasestorage.app",
  messagingSenderId: "397665714288",
  appId: "1:397665714288:web:fc7d5fb177d5829af634b5",
  measurementId: "G-YPNQYW6ZLF",
};

const PREVIEW = new URLSearchParams(location.search).get("preview") === "1";
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v, d = 0) => (v !== "" && v !== null && v !== undefined && Number.isFinite(Number(v)) ? Number(v) : d);

let app = null, auth = null, db = null;
let currentUser = null;
let dashboardStarted = false;

// =============================================================
// ข้อมูลตัวอย่าง (ใช้ในโหมด preview และปุ่มนำเข้าข้อมูลตัวอย่าง)
// =============================================================
const THEME_PRESETS = [
  { id: "canva-purple", name: "ม่วง Canva (ผังองค์กร)", note: "ค่าเริ่มต้น", primary: "#492B54", secondary: "#8A759F", accent: "#6E3F86" },
  { id: "clinical-navy", name: "ฟ้า–น้ำเงินราชการ", note: "แบบเดิม", primary: "#1E3A8A", secondary: "#0284C7", accent: "#4F46E5" },
  { id: "royal-violet", name: "ม่วง–ขาวพรีเมียม", note: "หรูหรา นุ่มนวล", primary: "#4C1D95", secondary: "#7C3AED", accent: "#0284C7" },
  { id: "medical-emerald", name: "เขียวการแพทย์–ขาว", note: "สะอาด สงบ", primary: "#065F46", secondary: "#0D9488", accent: "#0284C7" },
  { id: "soft-sky", name: "ฟ้าพาสเทลสดใส", note: "สว่าง เป็นมิตร", primary: "#0369A1", secondary: "#38BDF8", accent: "#6366F1" },
];
const DEFAULT_PRESET = THEME_PRESETS[0];

const SAMPLE_CONFIG = {
  unitName: "Stroke Unit BRH",
  heroBadge: "Smart Stroke Unit · 2566–2570",
  vision: "เป็นองค์กรพยาบาลชั้นเลิศด้านบริการพยาบาลระดับตติยภูมิและเวชศาสตร์การกีฬาในระดับประเทศ",
  coreValue: "SAP nurse P+",
  coreValueSub: "World Standard Nursing",
  youtubeUrl: "",
  announcement: "",
  themePreset: "canva-purple",
  primaryColor: "#492B54",
  secondaryColor: "#8A759F",
  accentColor: "#6E3F86",
  logoUrl: "",
  heroImageUrl: "",
};

const SAMPLE_KPI = {
  doorToCt: 21, doorToCtTarget: 25,
  doorToNeedle: 46, doorToNeedleTarget: 60,
  rtpaRate: 22.4, rtpaTarget: 20,
  admissions: 128, admissionsPeriod: "ปีงบประมาณ 2569",
  satisfaction: 94.6, satisfactionTarget: 90,
  fastTrackRate: 91.2, fastTrackTarget: 85,
  monthly: [
    { month: "ก.ค.", admissions: 18, doorToNeedle: 52 },
    { month: "ส.ค.", admissions: 21, doorToNeedle: 49 },
    { month: "ก.ย.", admissions: 19, doorToNeedle: 51 },
    { month: "ต.ค.", admissions: 23, doorToNeedle: 47 },
    { month: "พ.ย.", admissions: 22, doorToNeedle: 45 },
    { month: "ธ.ค.", admissions: 25, doorToNeedle: 46 },
  ],
};

function sampleStaff() {
  const list = [
    { name: "น.ส.วิไลพร คำจันทร์วงศ์", role: "HN", position: "พยาบาลวิชาชีพชำนาญการพิเศษ", duty: "หัวหน้าหอผู้ป่วย", branch: "hn", order: 1 },
    { name: "นางสุธีรญา พันธุ์ธนาวัฒน์", role: "RN", position: "พยาบาลวิชาชีพชำนาญการพิเศษ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 2 },
    { name: "น.ส.เอื้ออารีย์ ศรีมุม", role: "RN", position: "พยาบาลวิชาชีพชำนาญการ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 3 },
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
    { name: "น.ส.คาราวดี นิธิมงคล", role: "RN", position: "พยาบาลวิชาชีพ", duty: "พยาบาลประจำหอผู้ป่วย", branch: "rn", order: 17 },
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
  { title: "ซ้อมแผน Stroke Fast Track ร่วมกับทีมสหสาขาวิชาชีพ", summary: "ทบทวนขั้นตอนการดูแลผู้ป่วยโรคหลอดเลือดสมองเฉียบพลัน ตั้งแต่แรกรับจนถึงการให้ยาละลายลิ่มเลือด เพื่อลดระยะเวลา Door-to-Needle", category: "พัฒนาคุณภาพ", date: "2026-12-15", art: "fast" },
  { title: "กิจกรรมให้ความรู้ BEFAST แก่ผู้ป่วยและญาติ", summary: "พยาบาลประจำหอผู้ป่วยให้ความรู้สัญญาณเตือนโรคหลอดเลือดสมอง BEFAST และการโทรแจ้ง 1669 ทันทีเมื่อพบอาการ", category: "สุขศึกษา", date: "2026-12-08", art: "befast" },
  { title: "เปิดใช้งานแอป Stroke Code Blue และระบบ LINE OA ประจำหอผู้ป่วย", summary: "นวัตกรรมดิจิทัลช่วยบันทึกการช่วยฟื้นคืนชีพ ตรวจสอบรถ Emergency และแจ้งเตือนงานประจำของทีมอย่างเป็นระบบ", category: "นวัตกรรม", date: "2026-11-28", art: "innovation" },
];

// ภาพตัวอย่างสำหรับโหมด preview เท่านั้น (สร้างจาก SVG ในเครื่อง ไม่ต้องโหลดจากภายนอก)
const svgUrl = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
const PREVIEW_LOGO = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1E3A8A"/><stop offset="1" stop-color="#4F46E5"/></linearGradient></defs><circle cx="100" cy="100" r="96" fill="url(#g)"/><circle cx="100" cy="100" r="86" fill="none" stroke="#7DD3FC" stroke-width="3" stroke-dasharray="4 6"/><path d="M100 44c-22 0-40 17-40 38 0 9 3 17 9 24-1 6-5 11-11 14 8 4 17 3 23-1 3 11 10 19 19 19s16-8 19-19c6 4 15 5 23 1-6-3-10-8-11-14 6-7 9-15 9-24 0-21-18-38-40-38z" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M58 156h22l8-14 11 25 10-18 7 7h26" fill="none" stroke="#7DD3FC" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><text x="100" y="182" text-anchor="middle" font-family="Prompt,Sarabun,sans-serif" font-weight="600" font-size="15" fill="#fff">STROKE UNIT BRH</text></svg>');
const PREVIEW_HERO = svgUrl('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F1F4D"/><stop offset="0.55" stop-color="#1E3A8A"/><stop offset="1" stop-color="#0284C7"/></linearGradient></defs><rect width="1280" height="720" fill="url(#h)"/><circle cx="1080" cy="120" r="260" fill="#38BDF8" opacity=".18"/><circle cx="140" cy="640" r="220" fill="#818CF8" opacity=".22"/><path d="M0 420 H360 l40-70 44 140 46-210 50 260 40-120 H820 l30-30 28 60 26-30 H1280" fill="none" stroke="#7DD3FC" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/><g font-family="Prompt,Sarabun,sans-serif" fill="#fff"><text x="80" y="170" font-size="64" font-weight="700">หอผู้ป่วยโรคหลอดเลือดสมอง</text><text x="80" y="250" font-size="52" font-weight="500" fill="#BAE6FD">โรงพยาบาลบุรีรัมย์</text><text x="80" y="600" font-size="34" fill="#E0F2FE">Smart Stroke Unit · SAP nurse P+</text></g></svg>');

// =============================================================
// UI helpers: toast / busy / confirm
// =============================================================
function toast(msg, kind = "info", ms = 3800) {
  const el = document.createElement("div");
  el.className = "toast " + kind;
  const icon = kind === "ok" ? "✓" : kind === "err" ? "!" : "ℹ";
  el.innerHTML = "<b aria-hidden='true'>" + icon + "</b><span>" + esc(msg) + "</span>";
  $("toasts").appendChild(el);
  setTimeout(() => { el.style.transition = "opacity .3s"; el.style.opacity = "0"; setTimeout(() => el.remove(), 320); }, ms);
}
function busy(on, text = "กำลังบันทึก…") {
  $("busyText").textContent = text;
  $("busy").hidden = !on;
}
function guardWrite() {
  if (PREVIEW) { toast("โหมดตัวอย่าง: ไม่บันทึกข้อมูลลง Firestore", "info"); return false; }
  if (!currentUser) { toast("กรุณาเข้าสู่ระบบก่อนบันทึก", "err"); return false; }
  return true;
}
let confirmResolve = null;
function confirmDialog(title, text, okLabel = "ลบ") {
  $("confirmTitle").textContent = title;
  $("confirmText").textContent = text;
  $("confirmOk").textContent = okLabel;
  $("confirmModal").hidden = false;
  return new Promise((res) => { confirmResolve = res; });
}
function closeConfirm(v) {
  $("confirmModal").hidden = true;
  if (confirmResolve) { confirmResolve(v); confirmResolve = null; }
}
function openModal(id) { $(id).hidden = false; document.body.style.overflow = "hidden"; }
function closeModal(id) { $(id).hidden = true; document.body.style.overflow = ""; }

function firestoreErrorTh(e) {
  const code = e && e.code ? String(e.code) : "";
  if (code.includes("permission-denied")) return "ไม่มีสิทธิ์บันทึกข้อมูล (กฎความปลอดภัย Firestore ไม่อนุญาต) กรุณาตรวจสอบสิทธิ์ผู้ใช้";
  if (code.includes("unavailable")) return "เชื่อมต่อ Firestore ไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่";
  if (code.includes("resource-exhausted") || /longer than|exceeds/i.test(String(e && e.message))) return "ข้อมูลมีขนาดใหญ่เกินกำหนด กรุณาใช้รูปที่เล็กลง";
  return "บันทึกไม่สำเร็จ: " + (e && e.message ? e.message : "ไม่ทราบสาเหตุ");
}

// =============================================================
// Auth
// =============================================================
const AUTH_ERRORS = {
  "auth/invalid-email": "รูปแบบอีเมลไม่ถูกต้อง",
  "auth/user-disabled": "บัญชีนี้ถูกระงับการใช้งาน",
  "auth/user-not-found": "ไม่พบบัญชีนี้ในระบบ",
  "auth/wrong-password": "รหัสผ่านไม่ถูกต้อง",
  "auth/invalid-credential": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "auth/invalid-login-credentials": "อีเมลหรือรหัสผ่านไม่ถูกต้อง",
  "auth/missing-password": "กรุณากรอกรหัสผ่าน",
  "auth/too-many-requests": "ลองเข้าสู่ระบบผิดหลายครั้งเกินไป กรุณารอสักครู่แล้วลองใหม่",
  "auth/network-request-failed": "เชื่อมต่อเครือข่ายไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ต",
  "auth/popup-blocked": "เบราว์เซอร์บล็อกหน้าต่าง Google กรุณาอนุญาตป๊อปอัป หรือใช้อีเมลและรหัสผ่าน",
  "auth/popup-closed-by-user": "ปิดหน้าต่าง Google ก่อนเข้าสู่ระบบเสร็จ",
  "auth/cancelled-popup-request": "มีการเปิดหน้าต่างเข้าสู่ระบบซ้อนกัน กรุณาลองใหม่",
  "auth/operation-not-allowed": "ยังไม่ได้เปิดใช้งานวิธีเข้าสู่ระบบนี้ใน Firebase Authentication",
  "auth/unauthorized-domain": "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Authentication (Authorized domains)",
  "auth/account-exists-with-different-credential": "อีเมลนี้เคยสมัครด้วยวิธีอื่น กรุณาเข้าสู่ระบบด้วยวิธีเดิม",
};
const authErrTh = (e) => AUTH_ERRORS[e && e.code] || ("เข้าสู่ระบบไม่สำเร็จ: " + ((e && e.message) || "ไม่ทราบสาเหตุ"));
function showLoginError(msg) {
  const el = $("loginError");
  el.textContent = msg || "";
  el.hidden = !msg;
}
function showView(name) {
  $("bootView").hidden = name !== "boot";
  $("loginView").hidden = name !== "login";
  $("adminView").hidden = name !== "admin";
}

function setupLogin() {
  $("pwToggle").addEventListener("click", () => {
    const inp = $("loginPassword");
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    $("pwToggle").textContent = show ? "ซ่อน" : "แสดง";
  });
  $("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    showLoginError("");
    const email = $("loginEmail").value.trim();
    const pw = $("loginPassword").value;
    if (!email || !pw) { showLoginError("กรุณากรอกอีเมลและรหัสผ่าน"); return; }
    const btn = $("loginBtn");
    btn.disabled = true; btn.textContent = "กำลังเข้าสู่ระบบ…";
    try {
      await signInWithEmailAndPassword(auth, email, pw);
    } catch (err) {
      showLoginError(authErrTh(err));
    } finally {
      btn.disabled = false; btn.textContent = "เข้าสู่ระบบ";
    }
  });
  $("googleBtn").addEventListener("click", async () => {
    showLoginError("");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const btn = $("googleBtn");
    btn.disabled = true;
    const isAppleTouch = /iPhone|iPad|iPod/i.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    try {
      if (isAppleTouch) {
        await signInWithRedirect(auth, provider);
        return;
      }
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code = err && err.code;
      if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment", "auth/web-storage-unsupported"].includes(code)) {
        try { await signInWithRedirect(auth, provider); return; } catch (e2) { showLoginError(authErrTh(e2)); }
      } else if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        showLoginError(authErrTh(err));
      }
    } finally {
      btn.disabled = false;
    }
  });
  $("signOutBtn").addEventListener("click", async () => {
    if (PREVIEW) { toast("โหมดตัวอย่าง: ปุ่มออกจากระบบจะใช้งานได้เมื่อเข้าสู่ระบบจริง", "info"); return; }
    try { await signOut(auth); toast("ออกจากระบบแล้ว", "ok"); } catch (e) { toast("ออกจากระบบไม่สำเร็จ", "err"); }
  });
}

function renderUser(user) {
  const name = (user && (user.displayName || (user.email || "").split("@")[0])) || "ผู้ดูแลระบบ";
  $("userName").textContent = name;
  $("userEmail").textContent = (user && user.email) || "";
  const av = $("userAvatar");
  if (user && user.photoURL) av.innerHTML = '<img src="' + esc(user.photoURL) + '" alt="" referrerpolicy="no-referrer" />';
  else av.textContent = name.trim().charAt(0) || "ผ";
}

// =============================================================
// Tabs
// =============================================================
function switchTab(tab) {
  document.querySelectorAll(".side-item").forEach((b) => {
    const on = b.dataset.tab === tab;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on ? "true" : "false");
  });
  document.querySelectorAll(".tab-panel").forEach((p) => { p.hidden = p.id !== "tab-" + tab; });
  closeSidebar();
  window.scrollTo({ top: 0, behavior: "auto" });
  try { history.replaceState(null, "", location.pathname + location.search + "#" + tab); } catch (_) {}
}
function closeSidebar() {
  $("sidebar").classList.remove("open");
  $("sideBackdrop").hidden = true;
  $("menuBtn").setAttribute("aria-expanded", "false");
}
function setupTabs() {
  document.querySelectorAll(".side-item").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  $("menuBtn").addEventListener("click", () => {
    const open = !$("sidebar").classList.contains("open");
    $("sidebar").classList.toggle("open", open);
    $("sideBackdrop").hidden = !open;
    $("menuBtn").setAttribute("aria-expanded", open ? "true" : "false");
  });
  $("sideBackdrop").addEventListener("click", closeSidebar);
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.close;
    if (id === "confirmModal") closeConfirm(false); else closeModal(id);
  }));
  document.querySelectorAll(".modal").forEach((m) => m.addEventListener("click", (e) => {
    if (e.target === m) { if (m.id === "confirmModal") closeConfirm(false); else closeModal(m.id); }
  }));
  $("confirmOk").addEventListener("click", () => closeConfirm(true));
  const hash = (location.hash || "").replace("#", "");
  if (["brand", "kpi", "staff", "news", "feedback", "setup"].includes(hash)) switchTab(hash);
}

// =============================================================
// อัปโหลดรูปอัจฉริยะสำหรับ iPad: ย่อ/บีบอัด → Storage → ถ้าไม่ได้ใช้ Data URL
// =============================================================
const IMG_PROFILES = {
  logo: { max: 400, target: 70 * 1024, keepPng: true },
  avatar: { max: 400, target: 70 * 1024, keepPng: false },
  hero: { max: 1280, target: 190 * 1024, keepPng: false },
  news: { max: 1280, target: 190 * 1024, keepPng: false },
};

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve(img); setTimeout(() => URL.revokeObjectURL(url), 5000); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("เปิดไฟล์รูปไม่ได้ ลองใช้ไฟล์ JPG หรือ PNG")); };
    img.src = url;
  });
}
function canvasHasAlpha(ctx, w, h) {
  try {
    const d = ctx.getImageData(0, 0, w, h).data;
    for (let i = 3; i < d.length; i += 16) if (d[i] < 250) return true;
  } catch (_) {}
  return false;
}
const dataUrlBytes = (u) => Math.round((u.length - (u.indexOf(",") + 1)) * 0.75);

async function compressImage(file, kind) {
  const p = IMG_PROFILES[kind] || IMG_PROFILES.news;
  if (!/^image\//.test(file.type) && !/\.(heic|heif|jpe?g|png|webp)$/i.test(file.name || "")) throw new Error("กรุณาเลือกไฟล์รูปภาพ");
  const img = await loadImageFile(file);
  let max = p.max;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, max / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
    const w = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
    const h = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    const alpha = p.keepPng && canvasHasAlpha((ctx.drawImage(img, 0, 0, w, h), ctx), w, h);
    let dataUrl;
    if (alpha) {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      dataUrl = canvas.toDataURL("image/png");
      if (dataUrlBytes(dataUrl) > p.target) {
        // PNG ใหญ่เกินไป → ลอง WebP (ยังเก็บความโปร่งใสได้)
        const webp = canvas.toDataURL("image/webp", 0.9);
        if (webp.startsWith("data:image/webp")) dataUrl = webp;
      }
    } else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      let q = 0.86;
      dataUrl = canvas.toDataURL("image/jpeg", q);
      while (dataUrlBytes(dataUrl) > p.target && q > 0.45) { q -= 0.08; dataUrl = canvas.toDataURL("image/jpeg", q); }
    }
    if (dataUrlBytes(dataUrl) <= p.target || max <= 200) {
      const blob = await (await fetch(dataUrl)).blob();
      return { dataUrl, blob, bytes: dataUrlBytes(dataUrl), w, h };
    }
    max = Math.round(max * 0.8);
  }
  throw new Error("บีบอัดรูปไม่สำเร็จ");
}

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function uploadImage(file, kind, folder) {
  busy(true, "กำลังเตรียมรูปภาพ…");
  let c;
  try {
    c = await compressImage(file, kind);
  } catch (e) {
    busy(false);
    toast(e.message || "อ่านไฟล์รูปไม่ได้", "err");
    return null;
  }
  if (!PREVIEW) {
    try {
      busy(true, "กำลังอัปโหลดรูป…");
      const st = await withTimeout(import("https://www.gstatic.com/firebasejs/11.6.0/firebase-storage.js"), 8000);
      const storage = st.getStorage(app);
      const ext = c.blob.type === "image/png" ? "png" : c.blob.type === "image/webp" ? "webp" : "jpg";
      const base = String(file.name || "image").replace(/\.[^.]+$/, "").replace(/[^\w\-]+/g, "_").slice(0, 40) || "image";
      const path = "ward_uploads/" + folder + "/" + Date.now() + "_" + base + "." + ext;
      const ref = st.ref(storage, path);
      await withTimeout(st.uploadBytes(ref, c.blob, { contentType: c.blob.type, cacheControl: "public,max-age=31536000" }), 15000);
      const url = await withTimeout(st.getDownloadURL(ref), 8000);
      busy(false);
      toast("อัปโหลดรูปขึ้น Firebase Storage สำเร็จ · อย่าลืมกดบันทึก", "ok");
      return url;
    } catch (e) {
      console.info("[admin] Storage ไม่พร้อมใช้งาน → บันทึกรูปแบบย่อลงฐานข้อมูลโดยตรง", e && (e.code || e.message));
    }
  }
  busy(false);
  if (c.bytes > 700 * 1024) { toast("รูปมีขนาดใหญ่เกินไป กรุณาเลือกรูปอื่น", "err"); return null; }
  toast("บันทึกรูปแบบย่อขนาดลงระบบโดยตรง (" + Math.round(c.bytes / 1024) + " KB) · อย่าลืมกดบันทึก", "info", 4600);
  return c.dataUrl;
}

function isUsableImage(url) {
  const s = String(url || "").trim();
  return /^https?:\/\//i.test(s) || /^data:image\//i.test(s);
}

// =============================================================
// TAB 1: แบรนด์และธีมสี
// =============================================================
const brand = { ...SAMPLE_CONFIG };
let brandDirty = false;
function setBrandDirty(v) {
  brandDirty = v;
  $("brandDirty").hidden = !v;
  $("brandDirty2").hidden = !v;
}

function renderPresets() {
  $("presetGrid").innerHTML = THEME_PRESETS.map((p) => '<button type="button" class="preset" role="radio" aria-checked="false" data-preset="' + p.id + '">' +
    '<span class="preset-check" aria-hidden="true">✓</span>' +
    '<span class="preset-swatches"><i style="background:' + p.primary + '"></i><i style="background:' + p.secondary + '"></i><i style="background:' + p.accent + '"></i></span>' +
    '<span><b>' + esc(p.name) + '</b><small>' + esc(p.note) + '</small></span></button>').join("");
  $("presetGrid").addEventListener("click", (e) => {
    const b = e.target.closest(".preset");
    if (!b) return;
    const p = THEME_PRESETS.find((x) => x.id === b.dataset.preset);
    brand.themePreset = p.id;
    brand.primaryColor = p.primary; brand.secondaryColor = p.secondary; brand.accentColor = p.accent;
    syncColorInputs();
    updatePresetSelection();
    setBrandDirty(true);
  });
}
function updatePresetSelection() {
  const match = THEME_PRESETS.find((p) => p.primary.toLowerCase() === brand.primaryColor.toLowerCase() && p.secondary.toLowerCase() === brand.secondaryColor.toLowerCase() && p.accent.toLowerCase() === brand.accentColor.toLowerCase());
  document.querySelectorAll(".preset").forEach((b) => {
    const on = !!match && b.dataset.preset === match.id;
    b.classList.toggle("selected", on);
    b.setAttribute("aria-checked", on ? "true" : "false");
  });
  if (match) brand.themePreset = match.id; else brand.themePreset = "custom";
}
function syncColorInputs() {
  ["primary", "secondary", "accent"].forEach((k) => {
    $(k + "Color").value = brand[k + "Color"];
    $(k + "Hex").textContent = brand[k + "Color"].toUpperCase();
  });
  $("stripBar").style.background = "linear-gradient(90deg," + brand.primaryColor + "," + brand.secondaryColor + "," + brand.accentColor + ")";
  $("stripBtn").style.background = "linear-gradient(100deg," + brand.primaryColor + "," + brand.accentColor + ")";
}

function renderLogoPreview() {
  const url = brand.logoUrl;
  [["logoPrevSquare", "ยังไม่มี<br />โลโก้"], ["logoPrevCircle", "—"]].forEach(([id, empty]) => {
    $(id).innerHTML = url ? '<img src="' + esc(url) + '" alt="ตัวอย่างโลโก้" />' : '<span class="lp-empty">' + empty + "</span>";
  });
  ["topEmblem", "loginEmblem"].forEach((id) => {
    const el = $(id);
    if (!el) return;
    if (!el.dataset.default) el.dataset.default = el.innerHTML;
    el.innerHTML = url ? '<img src="' + esc(url) + '" alt="" />' : el.dataset.default;
  });
  $("logoUrl").value = url && /^https?:/i.test(url) ? url : "";
}
function renderHeroPreview() {
  const url = brand.heroImageUrl;
  $("heroPrevImg").hidden = !url;
  $("heroPrevEmpty").hidden = !!url;
  if (url) $("heroPrevImg").src = url; else $("heroPrevImg").removeAttribute("src");
  $("heroUrl").value = url && /^https?:/i.test(url) ? url : "";
}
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
  } catch (_) {}
  return null;
}
function updateYoutubeNote() {
  const v = $("youtubeUrl").value.trim();
  const n = $("youtubeNote");
  n.classList.remove("bad", "good");
  if (!v) { n.textContent = "รองรับลิงก์ youtube.com, youtu.be และ YouTube Shorts"; return; }
  if (youtubeId(v)) { n.textContent = "✓ ลิงก์ถูกต้อง พร้อมแสดงบนหน้าเว็บ"; n.classList.add("good"); }
  else { n.textContent = "ลิงก์ YouTube ไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง"; n.classList.add("bad"); }
}

const BRAND_TEXT_FIELDS = ["unitName", "heroBadge", "vision", "coreValue", "coreValueSub", "youtubeUrl", "announcement"];
function fillBrandForm(cfg) {
  Object.assign(brand, SAMPLE_CONFIG, cfg || {});
  ["primaryColor", "secondaryColor", "accentColor"].forEach((k, i) => {
    if (!/^#[0-9a-f]{6}$/i.test(brand[k] || "")) brand[k] = [DEFAULT_PRESET.primary, DEFAULT_PRESET.secondary, DEFAULT_PRESET.accent][i];
  });
  if (PREVIEW && !brand.logoUrl) brand.logoUrl = PREVIEW_LOGO;
  if (PREVIEW && !brand.heroImageUrl) brand.heroImageUrl = PREVIEW_HERO;
  BRAND_TEXT_FIELDS.forEach((k) => { $(k).value = brand[k] || ""; });
  renderLogoPreview();
  renderHeroPreview();
  syncColorInputs();
  updatePresetSelection();
  updateYoutubeNote();
  const trib = $("tributePopupEnabled");
  if (trib) trib.checked = brand.tributePopupEnabled !== false;
  setBrandDirty(false);
}

function setupBrand() {
  renderPresets();
  BRAND_TEXT_FIELDS.forEach((k) => $(k).addEventListener("input", () => { brand[k] = $(k).value; setBrandDirty(true); if (k === "youtubeUrl") updateYoutubeNote(); }));
  ["primary", "secondary", "accent"].forEach((k) => $(k + "Color").addEventListener("input", (e) => {
    brand[k + "Color"] = e.target.value.toUpperCase();
    syncColorInputs();
    updatePresetSelection();
    setBrandDirty(true);
  }));
  $("colorReset").addEventListener("click", () => {
    brand.themePreset = DEFAULT_PRESET.id;
    brand.primaryColor = DEFAULT_PRESET.primary; brand.secondaryColor = DEFAULT_PRESET.secondary; brand.accentColor = DEFAULT_PRESET.accent;
    syncColorInputs(); updatePresetSelection(); setBrandDirty(true);
    toast("คืนค่าสีเริ่มต้นแล้ว · กดบันทึกเพื่อเผยแพร่", "info");
  });

  const bindUpload = (fileId, kind, folder, apply) => $(fileId).addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const url = await uploadImage(f, kind, folder);
    if (url) { apply(url); setBrandDirty(true); }
  });
  const tribToggle = $("tributePopupEnabled");
  if (tribToggle) tribToggle.addEventListener("change", () => { brand.tributePopupEnabled = tribToggle.checked; setBrandDirty(true); });

  bindUpload("logoFile", "logo", "logo", (u) => { brand.logoUrl = u; renderLogoPreview(); });
  bindUpload("heroFile", "hero", "hero", (u) => { brand.heroImageUrl = u; renderHeroPreview(); });

  $("logoRemove").addEventListener("click", () => { if (!brand.logoUrl) return; brand.logoUrl = ""; renderLogoPreview(); setBrandDirty(true); toast("ลบโลโก้ออกแล้ว · กดบันทึกเพื่อใช้สัญลักษณ์เดิมของเว็บ", "info"); });
  $("heroRemove").addEventListener("click", () => { if (!brand.heroImageUrl) return; brand.heroImageUrl = ""; renderHeroPreview(); setBrandDirty(true); toast("ลบรูปแบนเนอร์แล้ว · กดบันทึกเพื่อเผยแพร่", "info"); });
  const bindUrl = (inputId, btnId, apply) => $(btnId).addEventListener("click", () => {
    const v = $(inputId).value.trim();
    if (!isUsableImage(v)) { toast("กรุณาวางลิงก์รูปที่ขึ้นต้นด้วย https://", "err"); return; }
    apply(v); setBrandDirty(true); toast("ใช้ลิงก์รูปแล้ว · กดบันทึกเพื่อเผยแพร่", "info");
  });
  bindUrl("logoUrl", "logoUrlApply", (u) => { brand.logoUrl = u; renderLogoPreview(); });
  bindUrl("heroUrl", "heroUrlApply", (u) => { brand.heroImageUrl = u; renderHeroPreview(); });

  const save = async () => {
    if (!guardWrite()) return;
    const yt = $("youtubeUrl").value.trim();
    if (yt && !youtubeId(yt)) { toast("ลิงก์ YouTube ไม่ถูกต้อง กรุณาตรวจสอบก่อนบันทึก", "err"); return; }
    const payload = {
      logoUrl: brand.logoUrl || "",
      heroImageUrl: brand.heroImageUrl || "",
      themePreset: brand.themePreset || "custom",
      primaryColor: brand.primaryColor, secondaryColor: brand.secondaryColor, accentColor: brand.accentColor,
      tributePopupEnabled: brand.tributePopupEnabled !== false,
      updatedAt: serverTimestamp(),
      updatedBy: (currentUser && currentUser.email) || "",
    };
    BRAND_TEXT_FIELDS.forEach((k) => { payload[k] = ($(k).value || "").trim(); });
    busy(true, "กำลังบันทึกแบรนด์และธีมสี…");
    try {
      await setDoc(doc(db, "ward_config", "main"), payload, { merge: true });
      setBrandDirty(false);
      toast("บันทึกแล้ว · หน้าเว็บจริงอัปเดตทันที", "ok");
    } catch (e) { toast(firestoreErrorTh(e), "err", 6000); }
    finally { busy(false); }
  };
  $("brandSave").addEventListener("click", save);
  $("brandSave2").addEventListener("click", save);
}

// =============================================================
// TAB 2: KPI
// =============================================================
let kpiMonthly = [];
let kpiDirty = false;
const setKpiDirty = (v) => { kpiDirty = v; $("kpiDirty").hidden = !v; };
const KPI_NUM_FIELDS = ["doorToCt", "doorToCtTarget", "doorToNeedle", "doorToNeedleTarget", "rtpaRate", "rtpaTarget", "admissions", "satisfaction", "satisfactionTarget", "fastTrackRate", "fastTrackTarget"];

function fillKpiForm(k) {
  const d = { ...SAMPLE_KPI, ...(k || {}) };
  document.querySelectorAll("[data-kpi]").forEach((inp) => { const v = d[inp.dataset.kpi]; inp.value = v === undefined || v === null ? "" : v; });
  kpiMonthly = (Array.isArray(d.monthly) && d.monthly.length ? d.monthly : SAMPLE_KPI.monthly).map((m) => ({ month: m.month || "", admissions: m.admissions ?? "", doorToNeedle: m.doorToNeedle ?? "" }));
  renderMonthTable();
  updateKpiStatus();
  setKpiDirty(false);
}
function kpiVal(key) { const el = document.querySelector('[data-kpi="' + key + '"]'); return el ? el.value : ""; }
function updateKpiStatus() {
  const checks = [
    ["ct", "doorToCt", "doorToCtTarget", 25, true],
    ["dn", "doorToNeedle", "doorToNeedleTarget", 60, true],
    ["rtpa", "rtpaRate", "rtpaTarget", 20, false],
    ["sat", "satisfaction", "satisfactionTarget", 90, false],
    ["ft", "fastTrackRate", "fastTrackTarget", 85, false],
  ];
  checks.forEach(([id, v, t, dt, lower]) => {
    const el = document.querySelector('[data-kf="' + id + '"]');
    const val = num(kpiVal(v)), tg = num(kpiVal(t), dt);
    const pass = lower ? val <= tg : val >= tg;
    el.textContent = pass ? "ผ่านเกณฑ์" : "ต้องติดตาม";
    el.className = "kf-status " + (pass ? "pass" : "watch");
  });
}
function renderMonthTable() {
  $("monthTable").innerHTML = '<div class="mt-row mt-head"><span>#</span><span>เดือน</span><span>ผู้ป่วยรับใหม่ (ราย)</span><span class="mt-dn">Door-to-Needle (นาที)</span><span></span></div>' +
    kpiMonthly.map((m, i) => '<div class="mt-row" data-i="' + i + '"><span class="mt-no">' + (i + 1) + '</span>' +
      '<input type="text" data-m="month" value="' + esc(m.month) + '" placeholder="เช่น ม.ค." />' +
      '<input type="number" step="any" inputmode="decimal" data-m="admissions" value="' + esc(m.admissions) + '" />' +
      '<input type="number" step="any" inputmode="decimal" data-m="doorToNeedle" class="mt-dn" value="' + esc(m.doorToNeedle) + '" />' +
      '<button type="button" class="mt-del" data-del="' + i + '" aria-label="ลบเดือนนี้">✕</button></div>').join("");
}
function setupKpi() {
  document.querySelectorAll("[data-kpi]").forEach((inp) => inp.addEventListener("input", () => { setKpiDirty(true); updateKpiStatus(); }));
  $("monthTable").addEventListener("input", (e) => {
    const row = e.target.closest(".mt-row");
    if (!row || !e.target.dataset.m) return;
    kpiMonthly[Number(row.dataset.i)][e.target.dataset.m] = e.target.value;
    setKpiDirty(true);
  });
  $("monthTable").addEventListener("click", (e) => {
    const b = e.target.closest("[data-del]");
    if (!b) return;
    kpiMonthly.splice(Number(b.dataset.del), 1);
    renderMonthTable(); setKpiDirty(true);
  });
  $("monthAdd").addEventListener("click", () => {
    if (kpiMonthly.length >= 12) { toast("แสดงกราฟได้สูงสุด 12 เดือน", "info"); return; }
    kpiMonthly.push({ month: "", admissions: "", doorToNeedle: "" });
    renderMonthTable(); setKpiDirty(true);
  });
  const save = async () => {
    if (!guardWrite()) return;
    const payload = { updatedAt: serverTimestamp(), updatedBy: (currentUser && currentUser.email) || "" };
    KPI_NUM_FIELDS.forEach((k) => { payload[k] = num(kpiVal(k), SAMPLE_KPI[k]); });
    payload.admissionsPeriod = String(kpiVal("admissionsPeriod") || "").trim();
    payload.monthly = kpiMonthly.filter((m) => String(m.month).trim() || m.admissions !== "" || m.doorToNeedle !== "")
      .map((m) => ({ month: String(m.month).trim(), admissions: num(m.admissions), doorToNeedle: num(m.doorToNeedle) }));
    busy(true, "กำลังบันทึก KPI…");
    try {
      await setDoc(doc(db, "ward_kpi", "current"), payload, { merge: true });
      setKpiDirty(false);
      toast("บันทึก KPI แล้ว · แดชบอร์ดหน้าเว็บอัปเดตทันที", "ok");
    } catch (e) { toast(firestoreErrorTh(e), "err", 6000); }
    finally { busy(false); }
  };
  $("kpiSave").addEventListener("click", save);
  $("kpiSave2").addEventListener("click", save);
}

// =============================================================
// TAB 3: บุคลากร
// =============================================================
const ROLE_TH = { HN: "หัวหน้าหอผู้ป่วย", RN: "พยาบาลวิชาชีพ", PN: "ผู้ช่วยพยาบาล", NA: "พนักงานช่วยเหลือคนไข้" };
const ROLE_ORDER = { HN: 0, RN: 1, PN: 2, NA: 3 };
let staffDocs = [];
let staffRoleFilter = "ALL";
let staffQuery = "";
let staffEditId = null;
let staffPhoto = "";

function normalizeRole(r) {
  const s = String(r || "").trim().toUpperCase();
  if (["HN", "RN", "PN", "NA"].includes(s)) return s;
  if (s.includes("หัวหน้า")) return "HN";
  if (s.includes("ผู้ช่วยพยาบาล")) return "PN";
  if (s.includes("พนักงาน")) return "NA";
  return "RN";
}
function sortedStaff() {
  return [...staffDocs].sort((a, b) => (ROLE_ORDER[a.role] - ROLE_ORDER[b.role]) || (num(a.order, 999) - num(b.order, 999)) || String(a.name).localeCompare(String(b.name), "th"));
}
function renderStaffAdmin() {
  const all = sortedStaff();
  const counts = { HN: 0, RN: 0, PN: 0, NA: 0 };
  all.forEach((s) => { counts[s.role] = (counts[s.role] || 0) + 1; });
  $("staffMini").innerHTML = '<div class="mm total"><b>' + all.length + '</b><span>บุคลากรทั้งหมด (อัตรา)</span></div>' +
    ["HN", "RN", "PN", "NA"].map((r) => '<div class="mm"><b>' + (counts[r] || 0) + '</b><span>' + r + " · " + ROLE_TH[r] + "</span></div>").join("");
  $("sideStaffCount").textContent = all.length ? "รายชื่อ " + all.length + " อัตรา" : "ยังไม่มีรายชื่อใน Firestore";
  const q = staffQuery.trim().toLowerCase();
  const list = all.filter((s) => staffRoleFilter === "ALL" || s.role === staffRoleFilter)
    .filter((s) => !q || [s.name, s.position, s.duty].some((v) => String(v || "").toLowerCase().includes(q)));
  if (!all.length) {
    $("staffList").innerHTML = '<div class="empty">ยังไม่มีรายชื่อบุคลากรใน Firestore · กด “+ เพิ่มบุคลากร” หรือไปที่แท็บ “เครื่องมือเริ่มต้น” เพื่อนำเข้าข้อมูลตัวอย่าง</div>';
    return;
  }
  if (!list.length) { $("staffList").innerHTML = '<div class="empty">ไม่พบบุคลากรที่ตรงกับคำค้นหา</div>'; return; }
  $("staffList").innerHTML = list.map((s, i) => {
    const initial = String(s.name || "").replace(/^(นาย|นางสาว|นาง|น\.ส\.|นพ\.|พญ\.)\s*/, "").charAt(0) || s.role;
    const photo = isUsableImage(s.photoUrl) ? '<img src="' + esc(s.photoUrl) + '" alt="" loading="lazy" />' : esc(initial);
    return '<div class="staff-row' + (s.active === false ? " off" : "") + '">' +
      '<span class="sr-order">' + esc(s.order ?? i + 1) + "</span>" +
      '<span class="sr-avatar ' + s.role + '">' + photo + "</span>" +
      '<span class="sr-name"><b>' + esc(s.name) + "</b><small>" + (s.active === false ? "ซ่อนจากหน้าเว็บ" : esc(ROLE_TH[s.role] || "")) + "</small></span>" +
      '<span class="sr-pos"><span class="role-pill ' + s.role + '">' + s.role + "</span>" + esc(s.position || "") + "</span>" +
      '<span class="sr-duty sr-sub">' + esc(s.duty || "-") + "</span>" +
      '<span class="row-actions"><button class="btn btn-soft" type="button" data-edit="' + esc(s.id) + '">แก้ไข</button><button class="btn btn-danger-soft" type="button" data-del="' + esc(s.id) + '">ลบ</button></span>' +
      "</div>";
  }).join("");
}
function renderStaffPhotoPrev() {
  $("staffPhotoPrev").innerHTML = staffPhoto ? '<img src="' + esc(staffPhoto) + '" alt="" />' : "<span>รูป</span>";
}
function openStaffModal(item) {
  staffEditId = item ? item.id : null;
  $("staffModalTitle").textContent = item ? "แก้ไขข้อมูลบุคลากร" : "เพิ่มบุคลากร";
  $("staffName").value = item ? item.name || "" : "";
  $("staffPosition").value = item ? item.position || "" : "";
  $("staffRole").value = item ? item.role : "RN";
  $("staffDuty").value = item ? item.duty || "" : "";
  $("staffOrder").value = item ? (item.order ?? "") : (staffDocs.length ? Math.max(...staffDocs.map((s) => num(s.order))) + 1 : 1);
  $("staffActive").checked = item ? item.active !== false : true;
  staffPhoto = item && isUsableImage(item.photoUrl) ? item.photoUrl : "";
  renderStaffPhotoPrev();
  openModal("staffModal");
  setTimeout(() => $("staffName").focus(), 50);
}
function branchFor(role, duty) {
  if (role === "HN") return "hn";
  if (/IT|นวัตกรรม/i.test(duty || "")) return "it";
  if (/coordinator|ผู้ประสานงาน/i.test(duty || "")) return "coordinator";
  return role.toLowerCase();
}
function setupStaff() {
  $("staffAdd").addEventListener("click", () => openStaffModal(null));
  $("staffRoleSeg").addEventListener("click", (e) => {
    const b = e.target.closest(".seg-btn");
    if (!b) return;
    staffRoleFilter = b.dataset.role;
    $("staffRoleSeg").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
    renderStaffAdmin();
  });
  $("staffSearch").addEventListener("input", (e) => { staffQuery = e.target.value; renderStaffAdmin(); });
  $("staffList").addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit]");
    const dl = e.target.closest("[data-del]");
    if (ed) { openStaffModal(staffDocs.find((s) => s.id === ed.dataset.edit)); return; }
    if (dl) {
      const s = staffDocs.find((x) => x.id === dl.dataset.del);
      if (!s) return;
      const ok = await confirmDialog("ลบรายชื่อบุคลากร", "ต้องการลบ “" + s.name + "” ออกจากทำเนียบบุคลากรใช่ไหม?");
      if (!ok || !guardWrite()) return;
      busy(true, "กำลังลบ…");
      try { await deleteDoc(doc(db, "ward_staff", s.id)); toast("ลบรายชื่อแล้ว", "ok"); }
      catch (err) { toast(firestoreErrorTh(err), "err", 6000); }
      finally { busy(false); }
    }
  });
  $("staffPhotoFile").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const url = await uploadImage(f, "avatar", "staff");
    if (url) { staffPhoto = url; renderStaffPhotoPrev(); }
  });
  $("staffPhotoRemove").addEventListener("click", () => { staffPhoto = ""; renderStaffPhotoPrev(); });
  $("staffSave").addEventListener("click", async () => {
    const name = $("staffName").value.trim();
    if (!name) { toast("กรุณากรอกชื่อ-สกุล", "err"); return; }
    if (!guardWrite()) return;
    const role = $("staffRole").value;
    const duty = $("staffDuty").value.trim();
    const payload = {
      name, role, position: $("staffPosition").value.trim(), duty,
      branch: branchFor(role, duty),
      order: num($("staffOrder").value, 999),
      active: $("staffActive").checked,
      photoUrl: staffPhoto || "",
      placeholder: false,
      updatedAt: serverTimestamp(),
    };
    busy(true, "กำลังบันทึกบุคลากร…");
    try {
      if (staffEditId && !String(staffEditId).startsWith("preview-")) await setDoc(doc(db, "ward_staff", staffEditId), payload, { merge: true });
      else await addDoc(collection(db, "ward_staff"), { ...payload, createdAt: serverTimestamp() });
      closeModal("staffModal");
      toast("บันทึกข้อมูลบุคลากรแล้ว · หน้าเว็บอัปเดตทันที", "ok");
    } catch (e) { toast(firestoreErrorTh(e), "err", 6000); }
    finally { busy(false); }
  });
}

// =============================================================
// TAB 4: ข่าวกิจกรรม
// =============================================================
let newsDocs = [];
let newsEditId = null;
let newsImg = "";
const TH_MONTHS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
function toDate(v) {
  if (!v) return null;
  let d = null;
  if (typeof v === "object" && typeof v.toDate === "function") d = v.toDate();
  else if (typeof v === "object" && v.seconds) d = new Date(v.seconds * 1000);
  else d = new Date(v);
  return d && !isNaN(d.getTime()) ? d : null;
}
function thaiDate(v) { const d = toDate(v); return d ? d.getDate() + " " + TH_MONTHS[d.getMonth()] + " " + (d.getFullYear() + 543) : ""; }
function dateInputValue(v) {
  const d = toDate(v);
  if (!d) return "";
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function sortedNews() {
  return [...newsDocs].sort((a, b) => ((toDate(b.date) || 0) - (toDate(a.date) || 0)));
}
function renderNewsAdmin() {
  const list = sortedNews();
  $("sideNewsCount").textContent = list.length ? "ข่าวทั้งหมด " + list.length + " ข่าว" : "ข่าวและรูปกิจกรรม";
  if (!list.length) { $("newsList").innerHTML = '<div class="empty" style="grid-column:1/-1">ยังไม่มีข่าวใน Firestore · กด “+ เพิ่มข่าวใหม่” หรือไปที่แท็บ “เครื่องมือเริ่มต้น” เพื่อนำเข้าข่าวตัวอย่าง</div>'; return; }
  $("newsList").innerHTML = list.map((n) => '<article class="news-admin' + (n.published === false ? " off" : "") + '">' +
    '<div class="na-cover">' + (isUsableImage(n.imageUrl) ? '<img src="' + esc(n.imageUrl) + '" alt="" loading="lazy" />' : "<span>ไม่มีรูป · ใช้ภาพประกอบอัตโนมัติ</span>") +
    '<span class="na-cat">' + esc(n.category || "ข่าวกิจกรรม") + "</span>" + (n.published === false ? '<span class="na-draft">ฉบับร่าง</span>' : "") + "</div>" +
    '<div class="na-body"><span class="na-date">' + esc(thaiDate(n.date)) + "</span><h3>" + esc(n.title) + "</h3><p>" + esc(n.summary || "") + "</p></div>" +
    '<div class="na-foot"><button class="btn btn-soft" type="button" data-edit="' + esc(n.id) + '">แก้ไข</button><button class="btn btn-danger-soft" type="button" data-del="' + esc(n.id) + '">ลบ</button></div>' +
    "</article>").join("");
}
function renderNewsImgPrev() {
  $("newsImgPrev").innerHTML = newsImg ? '<img src="' + esc(newsImg) + '" alt="" />' : "<span>รูปกิจกรรม 16:9</span>";
}
function openNewsModal(item) {
  newsEditId = item ? item.id : null;
  $("newsModalTitle").textContent = item ? "แก้ไขข่าว" : "เพิ่มข่าวใหม่";
  $("newsTitle").value = item ? item.title || "" : "";
  $("newsCategory").value = item ? item.category || "" : "";
  $("newsDate").value = item ? dateInputValue(item.date) : dateInputValue(new Date());
  $("newsSummary").value = item ? item.summary || "" : "";
  $("newsLink").value = item ? item.linkUrl || "" : "";
  $("newsPublished").checked = item ? item.published !== false : true;
  newsImg = item && isUsableImage(item.imageUrl) ? item.imageUrl : "";
  renderNewsImgPrev();
  openModal("newsModal");
}
function setupNews() {
  $("newsAdd").addEventListener("click", () => openNewsModal(null));
  $("newsList").addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit]");
    const dl = e.target.closest("[data-del]");
    if (ed) { openNewsModal(newsDocs.find((n) => n.id === ed.dataset.edit)); return; }
    if (dl) {
      const n = newsDocs.find((x) => x.id === dl.dataset.del);
      if (!n) return;
      const ok = await confirmDialog("ลบข่าว", "ต้องการลบข่าว “" + n.title + "” ใช่ไหม?");
      if (!ok || !guardWrite()) return;
      busy(true, "กำลังลบ…");
      try { await deleteDoc(doc(db, "ward_news", n.id)); toast("ลบข่าวแล้ว", "ok"); }
      catch (err) { toast(firestoreErrorTh(err), "err", 6000); }
      finally { busy(false); }
    }
  });
  $("newsImgFile").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f) return;
    const url = await uploadImage(f, "news", "news");
    if (url) { newsImg = url; renderNewsImgPrev(); }
  });
  $("newsImgRemove").addEventListener("click", () => { newsImg = ""; renderNewsImgPrev(); });
  $("newsSave").addEventListener("click", async () => {
    const title = $("newsTitle").value.trim();
    if (!title) { toast("กรุณากรอกหัวข้อข่าว", "err"); return; }
    if (!guardWrite()) return;
    const payload = {
      title,
      category: $("newsCategory").value.trim() || "ข่าวกิจกรรม",
      date: $("newsDate").value || dateInputValue(new Date()),
      summary: $("newsSummary").value.trim(),
      linkUrl: $("newsLink").value.trim(),
      published: $("newsPublished").checked,
      imageUrl: newsImg || "",
      updatedAt: serverTimestamp(),
    };
    busy(true, "กำลังบันทึกข่าว…");
    try {
      if (newsEditId && !String(newsEditId).startsWith("preview-")) await setDoc(doc(db, "ward_news", newsEditId), payload, { merge: true });
      else await addDoc(collection(db, "ward_news"), { ...payload, createdAt: serverTimestamp() });
      closeModal("newsModal");
      toast("บันทึกข่าวแล้ว · หน้าเว็บอัปเดตทันที", "ok");
    } catch (e) { toast(firestoreErrorTh(e), "err", 6000); }
    finally { busy(false); }
  });
}

// =============================================================
// TAB 5: เครื่องมือเริ่มต้น
// =============================================================
const presence = { config: null, kpi: null, staff: null, news: null };
function renderSetupStatus() {
  const rows = [
    ["config", "แบรนด์และธีมสี", "ward_config/main"],
    ["kpi", "แดชบอร์ด KPI", "ward_kpi/current"],
    ["staff", "บุคลากร", "ward_staff"],
    ["news", "ข่าวกิจกรรม", "ward_news"],
  ];
  $("setupStatus").innerHTML = rows.map(([k, label, path]) => {
    const v = presence[k];
    const txt = v === null ? "กำลังตรวจสอบ…" : v ? "✓ มีข้อมูลใน Firestore แล้ว" : "ยังว่าง · ใช้ข้อมูลตัวอย่างบนหน้าเว็บ";
    return '<div class="ss ' + (v ? "ok" : v === false ? "empty-s" : "") + '"><b>' + label + '</b><span>' + txt + '</span><br /><code style="font-size:12px;color:#94A3B8">' + path + "</code></div>";
  }).join("");
}
function setupSeed() {
  renderSetupStatus();
  $("seedBtn").addEventListener("click", async () => {
    if (!guardWrite()) return;
    const ok = await confirmDialog("นำเข้าข้อมูลตัวอย่าง", "ระบบจะสร้างข้อมูลตัวอย่างเฉพาะส่วนที่ยังว่างอยู่ ส่วนที่มีข้อมูลแล้วจะไม่ถูกเขียนทับ", "นำเข้าข้อมูล");
    if (!ok) return;
    busy(true, "กำลังนำเข้าข้อมูลตัวอย่าง…");
    try {
      const done = [];
      const skipped = [];
      const [cfgSnap, kpiSnap, staffSnap, newsSnap] = await Promise.all([
        getDoc(doc(db, "ward_config", "main")),
        getDoc(doc(db, "ward_kpi", "current")),
        getDocs(collection(db, "ward_staff")),
        getDocs(collection(db, "ward_news")),
      ]);
      if (!cfgSnap.exists()) { await setDoc(doc(db, "ward_config", "main"), { ...SAMPLE_CONFIG, seededAt: serverTimestamp() }); done.push("แบรนด์"); } else skipped.push("แบรนด์");
      if (!kpiSnap.exists()) { await setDoc(doc(db, "ward_kpi", "current"), { ...SAMPLE_KPI, seededAt: serverTimestamp() }); done.push("KPI"); } else skipped.push("KPI");
      if (staffSnap.empty) {
        const batch = writeBatch(db);
        sampleStaff().forEach((s, i) => batch.set(doc(collection(db, "ward_staff")), { ...s, photoUrl: "", active: true, seededAt: serverTimestamp(), order: s.order ?? i }));
        await batch.commit();
        done.push("บุคลากร 49 อัตรา");
      } else skipped.push("บุคลากร");
      if (newsSnap.empty) {
        const batch = writeBatch(db);
        SAMPLE_NEWS.forEach((n) => batch.set(doc(collection(db, "ward_news")), { ...n, imageUrl: "", linkUrl: "", published: true, seededAt: serverTimestamp() }));
        await batch.commit();
        done.push("ข่าว 3 ข่าว");
      } else skipped.push("ข่าว");
      toast((done.length ? "นำเข้าแล้ว: " + done.join(", ") : "ไม่มีส่วนที่ว่าง") + (skipped.length ? " · ข้ามส่วนที่มีข้อมูลแล้ว: " + skipped.join(", ") : ""), "ok", 6500);
    } catch (e) { toast(firestoreErrorTh(e), "err", 6500); }
    finally { busy(false); }
  });
}

// =============================================================
// โหลดข้อมูลแบบเรียลไทม์
// =============================================================
function setLive(state, text) {
  $("livePill").dataset.state = state;
  $("livePillText").textContent = text;
}
function startPreviewDashboard() {
  $("previewBanner").hidden = false;
  setLive("preview", "โหมดตัวอย่าง");
  renderUser({ displayName: "ณัฐวุฒิ รังกลิ่น", email: "ผู้ดูแลระบบ (ตัวอย่าง)" });
  fillBrandForm({});
  fillKpiForm(SAMPLE_KPI);
  staffDocs = sampleStaff().map((s, i) => ({ ...s, id: "preview-" + i }));
  newsDocs = SAMPLE_NEWS.map((n, i) => ({ ...n, id: "preview-" + i }));
  renderStaffAdmin();
  renderNewsAdmin();
  presence.config = false; presence.kpi = false; presence.staff = false; presence.news = false;
  renderSetupStatus();
}

function startLiveDashboard() {
  const onErr = (what) => (e) => {
    console.warn("[admin] อ่าน " + what + " ไม่สำเร็จ", e && e.code);
    setLive("error", "อ่านข้อมูลไม่ได้");
    if (e && e.code === "permission-denied") toast("ไม่มีสิทธิ์อ่านข้อมูล " + what + " กรุณาตรวจสอบกฎ Firestore", "err", 6000);
  };
  onSnapshot(doc(db, "ward_config", "main"), (snap) => {
    presence.config = snap.exists(); renderSetupStatus();
    setLive("live", "เชื่อมต่อ Firestore · สด");
    if (!brandDirty) fillBrandForm(snap.exists() ? snap.data() : {});
  }, onErr("ward_config"));
  onSnapshot(doc(db, "ward_kpi", "current"), (snap) => {
    presence.kpi = snap.exists(); renderSetupStatus();
    if (!kpiDirty) fillKpiForm(snap.exists() ? snap.data() : null);
  }, onErr("ward_kpi"));
  onSnapshot(collection(db, "ward_staff"), (snap) => {
    presence.staff = !snap.empty; renderSetupStatus();
    staffDocs = snap.docs.map((d, i) => { const x = d.data(); return { ...x, id: d.id, name: x.name || x.displayName || "-", role: normalizeRole(x.role || x.roleCode), order: x.order ?? i }; });
    renderStaffAdmin();
  }, onErr("ward_staff"));
  onSnapshot(collection(db, "ward_news"), (snap) => {
    presence.news = !snap.empty; renderSetupStatus();
    newsDocs = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
    renderNewsAdmin();
  }, onErr("ward_news"));
  setTimeout(() => { if ($("livePill").dataset.state === "connecting") setLive("error", "ยังเชื่อมต่อ Firestore ไม่ได้"); }, 12000);
}


// =============================================================
// ความคิดเห็น & ความพึงพอใจ (ward_feedback → ward_config/feedback_summary)
// =============================================================
let feedbackDocs = [];
let fbFilter = "ALL";
const FB_CATEGORIES = ["ความพึงพอใจเว็บไซต์", "การดูแลของหอผู้ป่วย", "ข้อเสนอแนะ / ติชม"];
function fbTime(v) {
  const d = toDate(v);
  if (!d) return "เมื่อสักครู่";
  return thaiDate(v) + " · " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") + " น.";
}
function fbMillis(v) { const d = toDate(v); return d ? d.getTime() : Date.now(); }
function buildFeedbackSummary(list) {
  const approved = list.filter((x) => x.approved === true && Number(x.rating) >= 1 && Number(x.rating) <= 5)
    .sort((a, b) => fbMillis(b.createdAt) - fbMillis(a.createdAt));
  const count = approved.length;
  const avg = count ? Math.round((approved.reduce((s, x) => s + Number(x.rating), 0) / count) * 10) / 10 : 0;
  const byCategory = {};
  FB_CATEGORIES.forEach((c) => {
    const arr = approved.filter((x) => x.category === c);
    byCategory[c] = { count: arr.length, avg: arr.length ? Math.round((arr.reduce((s, x) => s + Number(x.rating), 0) / arr.length) * 10) / 10 : 0 };
  });
  const approvedItems = approved.slice(0, 12).map((x) => ({
    role: String(x.role || "ผู้เข้าชม"),
    category: String(x.category || ""),
    rating: Number(x.rating),
    message: String(x.message || "").slice(0, 800),
    createdAt: x.createdAt || null,
  }));
  return { avg, count, byCategory, approvedItems, updatedAt: serverTimestamp() };
}
async function publishFeedbackSummary() {
  const snap = await getDocs(collection(db, "ward_feedback"));
  const list = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
  await setDoc(doc(db, "ward_config", "feedback_summary"), buildFeedbackSummary(list));
}
function renderFeedbackAdmin() {
  const all = [...feedbackDocs].sort((a, b) => fbMillis(b.createdAt) - fbMillis(a.createdAt));
  const approved = all.filter((x) => x.approved === true);
  const pending = all.length - approved.length;
  const avg = approved.length ? (approved.reduce((s, x) => s + (Number(x.rating) || 0), 0) / approved.length).toFixed(1) : "–";
  $("sideFeedbackCount").textContent = pending ? "รอตรวจสอบ " + pending + " ข้อความ" : (all.length ? "ทั้งหมด " + all.length + " ข้อความ" : "ความพึงพอใจ & ข้อเสนอแนะ");
  $("fbAdminMetrics").innerHTML =
    '<div class="mm total"><b>' + all.length + '</b><span>ความคิดเห็นทั้งหมด</span></div>' +
    '<div class="mm"><b>' + pending + '</b><span>รอตรวจสอบ</span></div>' +
    '<div class="mm"><b>' + approved.length + '</b><span>แสดงบนหน้าเว็บ</span></div>' +
    '<div class="mm"><b>' + avg + '</b><span>คะแนนเฉลี่ย (ที่อนุมัติ)</span></div>';
  const list = all.filter((x) => fbFilter === "ALL" || (fbFilter === "PENDING" ? x.approved !== true : x.approved === true));
  if (!list.length) {
    $("fbAdminList").innerHTML = '<div class="empty">' + (all.length ? "ไม่มีข้อความในหมวดนี้" : "ยังไม่มีความคิดเห็นจากหน้าเว็บ") + "</div>";
    return;
  }
  $("fbAdminList").innerHTML = list.map((x) => {
    const r = Math.max(0, Math.min(5, Math.round(Number(x.rating) || 0)));
    const ok = x.approved === true;
    return '<div class="fb-admin-item' + (ok ? "" : " pending") + '">' +
      '<div><div class="fb-admin-meta"><span>' + esc(fbTime(x.createdAt)) + '</span><span class="fb-admin-chip">' + esc(x.role || "-") + '</span><span class="fb-admin-chip">' + esc(x.category || "-") + '</span>' +
      '<span class="fb-admin-stars">' + "★".repeat(r) + (r < 5 ? "<i>" + "★".repeat(5 - r) + "</i>" : "") + "</span>" +
      '<span class="fb-admin-badge ' + (ok ? "ok" : "wait") + '">' + (ok ? "แสดงหน้าเว็บ" : "รอตรวจสอบ") + "</span></div>" +
      '<p class="fb-admin-msg">' + esc(x.message || "") + "</p>" +
      '<div class="fb-admin-name">ผู้ส่ง: ' + esc(x.senderName ? x.senderName : "ไม่ระบุชื่อ") + "</div></div>" +
      '<div class="fb-admin-actions">' +
      (ok ? '<button class="btn btn-soft" type="button" data-fb-hide="' + esc(x.id) + '">ซ่อนจากหน้าเว็บ</button>' : '<button class="btn btn-primary" type="button" data-fb-approve="' + esc(x.id) + '">อนุมัติแสดงหน้าเว็บ</button>') +
      '<button class="btn btn-danger-soft" type="button" data-fb-del="' + esc(x.id) + '">ลบ</button></div></div>';
  }).join("");
}
function setupFeedback() {
  $("fbFilterSeg").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (!b) return;
    fbFilter = b.dataset.filter;
    $("fbFilterSeg").querySelectorAll(".seg-btn").forEach((x) => x.classList.toggle("active", x === b));
    renderFeedbackAdmin();
  });
  $("fbRebuildBtn").addEventListener("click", async () => {
    if (!guardWrite()) return;
    busy(true, "กำลังอัปเดตสรุปผล…");
    try { await publishFeedbackSummary(); toast("อัปเดตสรุปผลความพึงพอใจบนหน้าเว็บแล้ว", "ok"); }
    catch (err) { toast(firestoreErrorTh(err), "err", 6000); }
    finally { busy(false); }
  });
  $("fbAdminList").addEventListener("click", async (e) => {
    const ap = e.target.closest("[data-fb-approve]");
    const hd = e.target.closest("[data-fb-hide]");
    const dl = e.target.closest("[data-fb-del]");
    if (!ap && !hd && !dl) return;
    if (!guardWrite()) return;
    try {
      if (ap) {
        busy(true, "กำลังอนุมัติ…");
        await updateDoc(doc(db, "ward_feedback", ap.dataset.fbApprove), { approved: true });
        await publishFeedbackSummary();
        toast("อนุมัติแล้ว · แสดงบนหน้าเว็บ", "ok");
      } else if (hd) {
        busy(true, "กำลังซ่อน…");
        await updateDoc(doc(db, "ward_feedback", hd.dataset.fbHide), { approved: false });
        await publishFeedbackSummary();
        toast("ซ่อนจากหน้าเว็บแล้ว", "ok");
      } else if (dl) {
        const ok = await confirmDialog("ลบความคิดเห็น", "ต้องการลบความคิดเห็นนี้ใช่ไหม? การลบไม่สามารถย้อนกลับได้");
        if (!ok) return;
        busy(true, "กำลังลบ…");
        await deleteDoc(doc(db, "ward_feedback", dl.dataset.fbDel));
        await publishFeedbackSummary();
        toast("ลบความคิดเห็นแล้ว", "ok");
      }
    } catch (err) { toast(firestoreErrorTh(err), "err", 6000); }
    finally { busy(false); }
  });
}
function startFeedbackLive() {
  onSnapshot(collection(db, "ward_feedback"), (snap) => {
    feedbackDocs = snap.docs.map((d) => ({ ...d.data(), id: d.id }));
    renderFeedbackAdmin();
  }, (e) => {
    feedbackDocs = [];
    renderFeedbackAdmin();
    $("fbAdminList").innerHTML = '<div class="empty">' + (e && e.code === "permission-denied"
      ? "ยังอ่านความคิดเห็นไม่ได้ · กรุณาเปิดสิทธิ์อ่าน ward_feedback ให้ผู้ดูแลในกฎ Firestore"
      : "โหลดความคิดเห็นไม่สำเร็จ") + "</div>";
  });
}

function startDashboard() {
  if (dashboardStarted) return;
  dashboardStarted = true;
  setupTabs();
  setupBrand();
  setupKpi();
  setupStaff();
  setupNews();
  setupSeed();
  setupFeedback();
  if (PREVIEW) { startPreviewDashboard(); renderFeedbackAdmin(); } else { startLiveDashboard(); startFeedbackLive(); }
}

// =============================================================
// เริ่มต้น
// =============================================================
async function main() {
  if (PREVIEW) {
    showView("admin");
    startDashboard();
    return;
  }
  // บังคับใช้โดเมน firebaseapp.com ให้ตรงกับ authDomain (same-origin) เพื่อไม่ให้ iPad/iOS Safari ค้างจอขาวตอน Google Sign-In
  if (location.hostname === "cpr-46b94.web.app") {
    location.replace("https://cpr-46b94.firebaseapp.com" + location.pathname + location.search + location.hash);
    return;
  }
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    showView("login");
    showLoginError("เริ่มระบบไม่สำเร็จ กรุณารีเฟรชหน้าอีกครั้ง");
    return;
  }
  setupLogin();
  try { await setPersistence(auth, browserLocalPersistence); } catch (_) {}
  try { await getRedirectResult(auth); } catch (e) { if (e && e.code) showLoginError(authErrTh(e)); }
  const ALLOWED_ADMIN_EMAILS = ["benznattawoot1993@gmail.com"];
  onAuthStateChanged(auth, (user) => {
    if (user) {
      const email = (user.email || "").trim().toLowerCase();
      if (!ALLOWED_ADMIN_EMAILS.includes(email)) {
        currentUser = null;
        signOut(auth).catch(() => {});
        showView("login");
        showLoginError("บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ (อนุญาตเฉพาะผู้ดูแลที่กำหนดเท่านั้น)");
        return;
      }
      currentUser = user;
      renderUser(user);
      showView("admin");
      startDashboard();
    } else {
      currentUser = null;
      showView("login");
    }
  }, () => { showView("login"); showLoginError("ตรวจสอบการเข้าสู่ระบบไม่สำเร็จ"); });
  // กันกรณี Auth ตอบช้า
  setTimeout(() => { if (!$("bootView").hidden) showView("login"); }, 10000);
}

main();
// จัดการบันทึกรูปภาพ Hero ลง Firestore (Firebase Modular v11)
(function initHeroAdmin() {
  const saveBtn = document.getElementById('saveHeroImagesBtn');
  if (!saveBtn || typeof db === 'undefined') return;

  const bgInput = document.getElementById('adminHeroBg');
  const l1Input = document.getElementById('adminHeroLogo1');
  const l2Input = document.getElementById('adminHeroLogo2');
  const l3Input = document.getElementById('adminHeroLogo3');
  const statusEl = document.getElementById('heroSaveStatus');

  const heroDocRef = doc(db, 'siteSettings', 'hero');

  // โหลดลิงก์เดิมมาแสดงในช่องกรอก
  getDoc(heroDocRef).then((snap) => {
    if (!snap.exists()) return;
    const d = snap.data();
    if (d.bgUrl) bgInput.value = d.bgUrl;
    if (d.logo1Url) l1Input.value = d.logo1Url;
    if (d.logo2Url) l2Input.value = d.logo2Url;
    if (d.logo3Url) l3Input.value = d.logo3Url;
  }).catch((err) => console.error('โหลดรูป Hero ไม่สำเร็จ:', err));

  // กดบันทึก
  saveBtn.addEventListener('click', () => {
    statusEl.style.color = '#492B54';
    statusEl.textContent = 'กำลังบันทึก...';
    setDoc(heroDocRef, {
      bgUrl: bgInput.value.trim(),
      logo1Url: l1Input.value.trim(),
      logo2Url: l2Input.value.trim(),
      logo3Url: l3Input.value.trim(),
      updatedAt: new Date()
    }, { merge: true })
    .then(() => {
      statusEl.style.color = 'green';
      statusEl.textContent = '✅ บันทึกเรียบร้อย!';
      setTimeout(() => { statusEl.textContent = ''; }, 3000);
    })
    .catch((err) => {
      statusEl.style.color = 'red';
      statusEl.textContent = 'เกิดข้อผิดพลาด: ' + err.message;
    });
  });
})();
