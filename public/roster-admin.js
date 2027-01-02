import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect,
  getRedirectResult, signOut, setPersistence, browserLocalPersistence,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore, doc, getDoc, getDocs, collection, writeBatch, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM",
  authDomain: "cpr-46b94.firebaseapp.com",
  projectId: "cpr-46b94",
  storageBucket: "cpr-46b94.firebasestorage.app",
  messagingSenderId: "397665714288",
  appId: "1:397665714288:web:fc7d5fb177d5829af634b5",
};
const ADMIN_EMAILS = ["benznattawoot1993@gmail.com"];
const OWNER_KEY = "stroke_unit_owner_trusted_v1";
const GEMINI_KEY = "stroke_roster_gemini_key_v1";
const DRAFT_KEY = "stroke_roster_admin_draft_v1";
const TH_MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const TH_DAYS_SHORT = ["อา","จ","อ","พ","พฤ","ศ","ส"];
const CATS = [
  { key: "RN", label: "พยาบาลวิชาชีพ" },
  { key: "PN", label: "ผู้ช่วยพยาบาล" },
  { key: "NA", label: "พนักงานช่วยเหลือคนไข้" },
];
const CODES = [
  ["ช","เวรเช้า"],["บ","เวรบ่าย"],["ด","เวรดึก"],["off","วันหยุด"],["พัก","ลาพัก"],["ปช","ประชุม"],
  ["ชF","Float"],["ช*","Float"],["(ช)","OT เช้า"],["(บ)","OT บ่าย"],["(ด)","OT ดึก"],["ดs","รหัส ดs"],
];
const COMBOS = ["(ช)/บ","ด/บ","(ช)/(บ)","(ด)/(บ)","Rช","Rบ"];

const fbApp = initializeApp(firebaseConfig);
const auth = getAuth(fbApp);
const db = getFirestore(fbApp);

const state = {
  step: "upload",
  month: "2027-02",
  photos: [],
  staff: [],
  grid: [],
  baseline: null,
  baselineRev: 0,
  baselineSource: "",
  unsure: {},
  selected: null,
  compare: false,
  photoPage: 0,
  filter: "all",
  reading: [],
  readPct: 0,
  published: null,
  history: [],
  note: "",
  authUser: null,
  authError: "",
  busy: false,
  message: "",
};

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
function pad(n) { return (n < 10 ? "0" : "") + n; }
function monthTitle(mk) { return TH_MONTHS[Number(mk.slice(5, 7)) - 1] + " " + (Number(mk.slice(0, 4)) + 543); }
function daysInMonth(mk) { return new Date(Date.UTC(Number(mk.slice(0, 4)), Number(mk.slice(5, 7)), 0)).getUTCDate(); }
function dow(mk, d) { return new Date(mk + "-" + pad(d) + "T12:00:00+07:00").getDay(); }
function prevMonth(mk) {
  let y = Number(mk.slice(0, 4)), m = Number(mk.slice(5, 7)) - 1;
  if (m < 1) { m = 12; y--; }
  return y + "-" + pad(m);
}
function thaiDate(d) {
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) return "";
  return dt.getDate() + " " + ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."][dt.getMonth()] + " " + (dt.getFullYear() + 543);
}
function isOwnerDevice() {
  try { return localStorage.getItem(OWNER_KEY) === "1"; } catch (_) { return false; }
}
function parts(c) { return c ? String(c).split("/") : []; }
function base(p) { return p.replace(/^\(|\)$/g, ""); }
function isOt(p) { return /^\(.*\)$/.test(p); }
function shiftOf(p) {
  const b = base(p);
  return b === "ด" ? "night" : b === "ช" ? "morning" : b === "บ" ? "afternoon" : "";
}
function codeClass(c) {
  if (!c) return "c-o";
  const p = parts(c)[0];
  if (isOt(p)) return "c-ot";
  if (p === "ปช") return "c-mt";
  if (p === "ชF" || p === "ช*") return "c-fl";
  if (p === "พัก") return "c-lv";
  const s = shiftOf(p);
  if (s === "night" || p === "ดs") return "c-d";
  if (s === "morning") return "c-m";
  if (s === "afternoon") return "c-a";
  return "c-o";
}
function cells(c) {
  const p = parts(c);
  return '<div class="nr-mstack ' + (p.length > 1 ? "multi" : "") + '">' + p.map((x) => '<span class="nr-mc ' + codeClass(x) + (isOt(x) ? " ot" : "") + '">' + esc(x) + "</span>").join("") + "</div>";
}
function shortName(n) { return String(n || "").replace(/^(น\.ส\.|นาง|นาย|นางสาว)\s*/, "").split(" ")[0]; }
function normName(n) {
  return String(n || "").replace(/^(นางสาว|น\.ส\.|นส\.|นาย|นาง)\s*/, "").replace(/\s+/g, " ").trim();
}

let builtin = null;
async function loadBuiltin() {
  if (builtin) return builtin;
  const txt = await fetch("nurse-roster.js", { cache: "no-store" }).then((r) => r.text());
  const block = txt.split("var JAN_RAW = [")[1].split("var STAFF")[0];
  const rows = [];
  const re = /\["([^"]+)",\s*"(RN|PN|NA)",\s*"([^"]*)"/g;
  let m;
  while ((m = re.exec(block))) rows.push({ name: m[1], cat: m[2], days: m[3].trim().split(/\s+/) });
  builtin = rows;
  return rows;
}

function emptyGrid(nDays) {
  return state.staff.map(() => Array.from({ length: nDays }, () => ""));
}
function fitDays(days, n) {
  const out = (days || []).slice(0, n);
  while (out.length < n) out.push("");
  return out.map((c) => String(c || ""));
}

async function fetchPublished(mk) {
  try {
    const snap = await getDoc(doc(db, "rosters", mk));
    if (!snap.exists()) return null;
    return snap.data();
  } catch (e) {
    return { error: e && e.code ? e.code : "unavailable" };
  }
}
function gridFromDoc(data, nDays) {
  const by = {};
  (data.staff || []).forEach((row) => { if (row && row.name) by[row.name] = row.days || []; });
  return state.staff.map((s) => fitDays(by[s.name] || [], nDays));
}

function diffInfo() {
  const changes = [];
  state.grid.forEach((row, i) => {
    row.forEach((c, d) => {
      if (!state.baseline) return;
      const old = state.baseline[i] ? (state.baseline[i][d] || "") : "";
      if ((c || "") !== (old || "")) changes.push({ i, d, old, now: c || "" });
    });
  });
  const affected = [...new Set(changes.map((c) => c.i))];
  return { changes, affected };
}

function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify({
      month: state.month,
      grid: state.grid,
      unsure: state.unsure,
      note: state.note,
    }));
  } catch (_) {}
}
function loadDraft() {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "null"); } catch (_) { return null; }
}

function toast(msg, err) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.toggle("err", !!err);
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.remove(), 4200);
}

const icons = {
  camera:'<path d="M14.5 5h-5L8 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-4z"/><circle cx="12" cy="13" r="3.5"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-5"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  right:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
  left:'<path d="M19 12H5m6-6-6 6 6 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  spark:'<path d="m12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9 2 2-3 3-2-1-2 2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  send:'<path d="m22 2-7 20-4-9-9-4zM22 2 11 13"/>',
  columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
  restore:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
};
function ic(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[n] + "</svg>"; }

function header() {
  const email = state.authUser ? state.authUser.email : "";
  return '<header class="top"><img src="assets/su-badge-brand.webp" alt=""><div class="brandtxt">Stroke Unit BRH<small>หอผู้ป่วยโรคหลอดเลือดสมอง · รพ.บุรีรัมย์</small></div><div class="sep"></div><a class="back" href="index.html#number-book">' + ic("left") + 'กลับไปที่ตารางเวร</a><div class="grow"></div><div class="admin"><div>ณัฐวุฒิ รังกลิ่น<small>' + (email ? esc(email) : "ผู้ดูแลระบบ") + "</small></div></div></header>";
}
function steps(n) {
  return '<nav class="steps">' + ["อัปโหลด","กำลังอ่าน","ตรวจและแก้","เผยแพร่"].map((t, i) => '<div class="step ' + (i + 1 < n ? "done" : i + 1 === n ? "active" : "") + '"><span class="n">' + (i + 1 < n ? "✓" : i + 1) + "</span>" + t + "</div>").join("") + "</nav>";
}
function heading(title, sub, n) {
  return '<div class="heading"><div><div class="eyebrow">สำหรับผู้ดูแลระบบ</div><h1>' + title + '</h1><div class="sub">' + sub + "</div></div>" + steps(n) + "</div>";
}
function monthOptions() {
  const out = [];
  for (let i = 0; i < 8; i++) {
    let y = 2027, m = 1 + i;
    while (m > 12) { m -= 12; y++; }
    const mk = y + "-" + pad(m);
    out.push('<option value="' + mk + '"' + (mk === state.month ? " selected" : "") + ">" + monthTitle(mk) + "</option>");
  }
  return out.join("");
}
function lockedView() {
  return '<main><section class="card locked-card"><div class="eyebrow">สำหรับผู้ดูแลระบบ</div><h1>จัดการตารางเวรรายเดือน</h1><p>หน้านี้เปิดได้เฉพาะผู้ดูแล นายณัฐวุฒิ รังกลิ่น เท่านั้น</p><p>กรุณาเข้าสู่ระบบด้วย PIN ผู้ดูแลที่หน้าสมุดนัมเบอร์ก่อน แล้วกดปุ่ม “จัดการตารางเวรรายเดือน”</p><p style="margin-top:18px"><a class="btn gold" href="index.html#number-book">ไปที่สมุดนัมเบอร์</a></p></section></main>';
}
function authCard() {
  const u = state.authUser;
  const ok = u && ADMIN_EMAILS.includes(String(u.email || "").toLowerCase());
  return '<section class="card"><h3>บัญชี Google สำหรับเผยแพร่</h3><p class="smallnote" style="margin-top:6px">' +
    (ok ? "เข้าสู่ระบบแล้ว: " + esc(u.email) : u ? "บัญชีนี้ไม่ใช่ผู้ดูแลที่กำหนด" : "ต้องเข้าสู่ระบบด้วย Google ของผู้ดูแลก่อนจึงจะเผยแพร่ได้") +
    "</p>" + (state.authError ? '<p class="smallnote" style="color:#ffd0d0;margin-top:6px">' + esc(state.authError) + "</p>" : "") +
    '<div class="actions" style="margin-top:10px">' + (ok ? '<button class="btn secondary" data-act="signout">ออกจาก Google</button>' : '<button class="btn purple" data-act="signin">เข้าสู่ระบบด้วย Google</button>') + "</div></section>";
}
function uploadView() {
  const key = (() => { try { return localStorage.getItem(GEMINI_KEY) || ""; } catch (_) { return ""; } })();
  return heading("อัปโหลดตารางเวรประจำเดือน", "เพิ่มรูปตารางเวร แล้วให้ระบบช่วยอ่านข้อมูล หรือข้าม AI แล้วแก้ตารางเอง", 1) +
    '<div class="uploadgrid"><section class="card mainupload"><div class="monthrow"><div class="grow"><div class="label">เลือกเดือนของตารางเวร</div><label class="monthselect">' + ic("calendar") + '<select id="monthSel">' + monthOptions() + "</select></label></div><div class=\"exists\">" + ic("info") + "<div>" + esc(state.baselineSource || "กำลังตรวจสอบตารางที่เผยแพร่…") + "</div></div></div>" +
    '<div class="between"><div class="label">รูปตารางเวร</div><span class="muted">เพิ่มได้ 1–3 รูป · รูปเก็บไว้ในเครื่องนี้เท่านั้น</span></div>' +
    '<div class="drop"><div class="uploadicon">' + ic("upload") + '</div><div><h3>ถ่ายรูปหรือเลือกรูปตารางเวร</h3><p>ใช้ไฟล์ JPG, PNG หรือรูปจากกล้อง iPad</p><div class="actions"><button class="btn purple" data-act="camera">' + ic("camera") + 'ถ่ายรูป</button><button class="btn secondary" data-act="library">' + ic("image") + 'เลือกจากคลังรูปภาพ</button></div></div></div>' +
    '<input class="filehide" id="camInput" type="file" accept="image/*" capture="environment">' +
    '<input class="filehide" id="libInput" type="file" accept="image/*" multiple>' +
    '<div class="between" style="margin-top:16px"><div class="label" style="margin:0">รูปที่เลือกแล้ว <span class="muted">' + state.photos.length + ' / 3 รูป</span></div></div>' +
    '<div class="thumbs">' + (state.photos.length ? state.photos.map((p, i) => '<div class="thumb"><img src="' + p.url + '" alt=""><div class="thumbmeta"><div>แผ่น ' + (i + 1) + "<small>" + esc(p.name) + '</small></div><button class="x" data-act="delphoto" data-i="' + i + '" aria-label="ลบรูป">×</button></div></div>').join("") : '<p class="muted">ยังไม่ได้เลือกรูป</p>') + "</div>" +
    '<div class="note" style="margin-top:14px">' + ic("spark") + "<div><b>ระบบจะอ่านรูปด้วย Gemini (ฟรี)</b><div>แปลงรูปเป็นรหัสเวรรายคนและรายวัน ช่องที่อ่านไม่ชัดจะทำเครื่องหมายให้ตรวจทาน</div></div></div>" +
    '<div class="warnbox"><b>ข้อควรรู้ก่อนใช้ Gemini แบบฟรี</b><br>รูปตารางเวรมีชื่อบุคลากร และบริการ Gemini แบบฟรีอาจนำข้อมูลที่ส่งไปใช้ปรับปรุงบริการของ Google รูปจะถูกส่งไปอ่านเท่านั้น ไม่ได้อัปโหลดขึ้นเว็บไซต์ หากไม่ต้องการส่งรูป ให้ข้าม AI แล้วกรอกตารางเอง</div>' +
    '</section><aside class="side"><section class="card"><div class="between"><div class="keyicon">' + ic("key") + '</div><span class="badge ' + (key ? "green" : "amber") + '">' + (key ? "✓ บันทึกคีย์แล้ว" : "ยังไม่มีคีย์") + '</span></div><h2 style="margin-top:13px">คีย์ Gemini</h2><p class="muted" style="margin:7px 0">บันทึกคีย์แบบฟรีไว้ในเบราว์เซอร์นี้เท่านั้น ไม่ส่งขึ้นเซิร์ฟเวอร์ของเว็บไซต์</p><input class="keyinput" id="geminiKey" type="password" autocomplete="off" placeholder="วางคีย์ Gemini ที่นี่" value="' + esc(key) + '"><div class="actions" style="margin-top:10px"><button class="btn secondary" data-act="savekey">บันทึกคีย์</button><button class="btn secondary" data-act="clearkey">ลบคีย์</button></div></section>' +
    '<section class="card"><h2>หรือไม่ใช้ AI</h2><p class="smallnote" style="margin:8px 0 12px">เริ่มจากตารางที่ใช้อยู่หรือตารางว่าง แล้วกรอกเอง หรือคัดลอกตารางเดือนก่อนมาแก้</p><div class="actions" style="flex-direction:column;align-items:stretch"><button class="btn secondary" data-act="manual">ข้าม AI แล้วแก้ตารางเอง</button><button class="btn secondary" data-act="fromprev">เริ่มจากตารางเดือนก่อน</button></div></section>' +
    authCard() +
    "</aside></div>" +
    '<div class="pa-actions"><span class="muted">ไฟล์รูปไม่ถูกอัปโหลดขึ้นเว็บไซต์</span><div class="actions"><button class="btn gold" data-act="read"' + (state.photos.length ? "" : " disabled") + ">" + ic("spark") + "เริ่มอ่านรูปตารางเวร " + ic("right") + "</button></div></div>";
}
function readingView() {
  return heading("กำลังอ่านตารางเวร " + monthTitle(state.month), "Gemini กำลังแปลงรูปเป็นรหัสเวรของบุคลากรรายคนและรายวัน", 2) +
    '<div class="reading"><section class="card readcenter"><span class="badge lav">Gemini · ใช้งานฟรี</span><div class="ring" style="margin-top:22px"><div class="ringinner">' + ic("spark") + "<strong>" + state.readPct + '%</strong><small>ความคืบหน้ารวม</small></div></div><h2>' + esc(state.message || "กำลังอ่านรูป") + '</h2><p>กรุณาเปิดหน้านี้ไว้ระหว่างอ่านรูป</p></section><section class="readpages">' +
    state.reading.map((p, i) => '<div class="card pageitem ' + (p.status === "reading" ? "active" : "") + '"><div class="scan"><img src="' + p.url + '" alt=""></div><div><div class="between"><span class="muted">แผ่นที่ ' + (i + 1) + '</span><span class="badge ' + (p.status === "done" ? "green" : p.status === "error" ? "amber" : "lav") + '">' + esc(p.label) + '</span></div><div class="bar ' + (p.status === "done" ? "finished" : "") + '"><i style="width:' + p.pct + '%"></i></div><div class="muted">' + esc(p.detail || "") + "</div></div></div>").join("") +
    '</section></div><div class="pa-actions"><span class="muted">หากอ่านไม่สำเร็จ สามารถกลับไปแก้ตารางเองได้</span><button class="btn secondary" data-act="cancelread">ยกเลิก แล้วแก้เอง</button></div>';
}

function gridHtml() {
  const n = daysInMonth(state.month);
  const mobile = innerWidth <= 600;
  let h = '<table class="nr-table"><colgroup><col class="namecol">' + Array.from({ length: n }, () => "<col>").join("") + '</colgroup><thead><tr><th class="nm">ชื่อ – สกุล</th>';
  for (let d = 1; d <= n; d++) {
    const w = dow(state.month, d);
    h += '<th class="' + (w === 0 ? "sun" : w === 6 ? "sat" : "") + '"><small>' + TH_DAYS_SHORT[w] + "</small>" + d + "</th>";
  }
  h += "</tr></thead><tbody>";
  CATS.forEach((cat) => {
    const list = state.staff.map((s, i) => ({ s, i })).filter((x) => x.s.cat === cat.key && (state.filter === "all" || state.filter === cat.key));
    if (!list.length) return;
    h += '<tr class="nr-tcat"><th class="nm">' + cat.label + " (" + list.length + ')</th><td colspan="' + n + '"></td></tr>';
    list.forEach((item, j) => {
      const s = item.s, i = item.i;
      h += '<tr><th class="nm"><button type="button"><span>' + (j + 1) + ". " + esc(mobile || state.compare ? shortName(s.name) : s.name) + "</span></button></th>";
      (state.grid[i] || []).forEach((c, d) => {
        let cls = "";
        const key = i + "-" + d;
        if (state.selected && state.selected.i === i && state.selected.d === d) cls = "selected";
        else if (state.unsure[key]) cls = "uncertain";
        else if (state.baseline && ((state.baseline[i] && state.baseline[i][d]) || "") !== (c || "")) cls = "changed";
        h += '<td data-cell="' + key + '" class="' + cls + '">' + cells(c) + (state.unsure[key] && cls !== "selected" ? '<span class="checktag">ตรวจช่องนี้</span>' : "") + "</td>";
      });
      h += "</tr>";
    });
  });
  return h + "</tbody></table>";
}

function pickerHtml() {
  if (!state.selected) return "";
  const i = state.selected.i, d = state.selected.d;
  const cur = (state.grid[i] && state.grid[i][d]) || "";
  const old = state.baseline && state.baseline[i] ? (state.baseline[i][d] || "") : "";
  return '<div class="picker nr-modalhost nb-dark"><div class="between"><div><h3>' + esc(state.staff[i].name) + '</h3><div class="muted">วันที่ ' + (d + 1) + " " + monthTitle(state.month) + '</div></div><button class="x" data-act="closepick">×</button></div>' +
    (state.unsure[i + "-" + d] ? '<div class="between" style="margin-top:9px"><span class="badge amber">ตรวจช่องนี้ · AI อ่านไม่ชัด</span></div>' : "") +
    '<div class="pickcodes">' + CODES.map((pair) => '<button class="pick ' + (pair[0] === cur ? "on" : "") + '" data-act="setcode" data-code="' + esc(pair[0]) + '"><span class="nr-mc ' + codeClass(pair[0]) + '">' + pair[0] + "</span><small>" + pair[1] + "</small></button>").join("") + "</div>" +
    '<div class="picklabel">เวรซ้อนและเวร Refer</div><div class="combos">' + COMBOS.map((c) => '<button data-act="setcode" data-code="' + esc(c) + '">' + c + "</button>").join("") + "</div>" +
    '<div class="pickfoot"><span class="muted">เดิม ' + esc(old || "–") + " → ฉบับใหม่ " + esc(cur || "–") + '</span><div class="actions"><button class="ghost" data-act="revertcell">คืนค่าเดิม</button><button class="btn gold" data-act="closepick">ยืนยันช่องนี้</button></div></div></div>';
}

function reviewView() {
  const diff = diffInfo();
  const unsureN = Object.keys(state.unsure).length;
  const counts = CATS.map((c) => state.staff.filter((s) => s.cat === c.key).length);
  return heading("ตรวจและแก้ตารางเวร · " + monthTitle(state.month), "บุคลากร " + state.staff.length + " คน · แตะช่องเพื่อแก้รหัสเวร", 3) +
    '<div class="reviewtools"><div class="filters"><button class="nr-pill ' + (state.filter === "all" ? "on" : "") + '" data-act="filter" data-f="all">ทั้งหมด ' + state.staff.length + '</button><button class="nr-pill ' + (state.filter === "RN" ? "on" : "") + '" data-act="filter" data-f="RN">พยาบาล ' + counts[0] + '</button><button class="nr-pill ' + (state.filter === "PN" ? "on" : "") + '" data-act="filter" data-f="PN">ผู้ช่วยฯ ' + counts[1] + '</button><button class="nr-pill ' + (state.filter === "NA" ? "on" : "") + '" data-act="filter" data-f="NA">พนง.ช่วย ' + counts[2] + '</button></div><div class="segment"><button class="' + (state.compare ? "" : "on") + '" data-act="onlygrid">เฉพาะตาราง</button><button class="' + (state.compare ? "on" : "") + '" data-act="compare">' + ic("columns") + "ตารางคู่กับรูปต้นฉบับ</button></div></div>" +
    '<div class="reviewalerts"><span class="badge amber">ต้องตรวจ ' + unsureN + ' ช่อง</span><span class="badge cyan">เปลี่ยน ' + diff.changes.length + ' ช่อง</span><span class="muted">' + esc(state.baselineSource) + '</span><div class="grow"></div><span class="legend"><i class="sw a"></i>ตรวจช่องนี้</span><span class="legend"><i class="sw c"></i>เวรที่เปลี่ยนแปลง</span></div>' +
    '<div class="reviewsplit ' + (state.compare ? "compare" : "") + '"><section class="gridpanel nr-modalhost nb-dark"><div class="gridscroll">' + gridHtml() + '</div><div class="gridfoot"><span>แสดงครบ ' + daysInMonth(state.month) + " วัน · เลื่อนเพื่อดูทุกกลุ่ม</span></div></section>" +
    (state.compare ? '<aside class="card original"><div class="between"><h3>รูปต้นฉบับ</h3><span class="muted">' + (state.photos.length ? (state.photoPage + 1) + " / " + state.photos.length : "ไม่มีรูป") + "</span></div>" +
      (state.photos.length ? '<div class="photoarea"><img src="' + state.photos[state.photoPage].url + '" alt="รูปต้นฉบับ"></div><div class="between"><button class="btn secondary" data-act="prevphoto">แผ่นก่อน</button><button class="btn secondary" data-act="nextphoto">แผ่นถัดไป</button></div>' : '<p class="muted">ยังไม่มีรูปต้นฉบับ เพราะเริ่มจากการแก้เอง</p>') +
      "</aside>" : "") +
    "</div>" + pickerHtml() +
    '<div class="pa-actions"><span class="muted">ร่างถูกบันทึกในเครื่องนี้ · ยังไม่แสดงต่อเจ้าหน้าที่</span><div class="actions"><button class="btn secondary" data-act="backupload">กลับไปอัปโหลด</button><button class="btn secondary" data-act="savedraft">บันทึกร่าง</button><button class="btn gold" data-act="topublish">ไปขั้นตอนเผยแพร่ ' + ic("right") + "</button></div></div>";
}

function publishView() {
  const diff = diffInfo();
  const nextRev = (state.baselineRev || 0) + 1;
  const today = thaiDate(new Date());
  const names = diff.affected.map((i) => shortName(state.staff[i].name));
  const signed = state.authUser && ADMIN_EMAILS.includes(String(state.authUser.email || "").toLowerCase());
  return heading("ตรวจและแก้ตารางเวร · " + monthTitle(state.month), "ตรวจสอบก่อนเผยแพร่", 4) +
    '<section class="gridpanel nr-modalhost nb-dark" style="min-height:280px"><div class="gridscroll">' + gridHtml() + "</div></section>" +
    '<div class="overlay"><section class="dialog nr-modalhost nb-dark"><div class="between"><div><h2>เผยแพร่ฉบับแก้ไขครั้งที่ ' + nextRev + " · " + today + '</h2><p class="muted">ตารางเวร' + monthTitle(state.month) + " จะแสดงบนเว็บไซต์หลังเผยแพร่</p></div><button class=\"x\" data-act=\"backreview\">×</button></div>" +
    '<div class="stats3"><div class="stat"><strong>' + diff.changes.length + ' <small>ช่อง</small></strong><small>เวรที่เปลี่ยนแปลง</small></div><div class="stat"><strong>' + diff.affected.length + ' <small>คน</small></strong><small>ผู้ที่มีเวรเปลี่ยน</small></div><div class="stat"><strong>' + state.staff.length + ' <small>คน</small></strong><small>บุคลากรทั้งหมด</small></div></div>' +
    '<h3>สรุปรายการเปลี่ยนแปลง</h3><div class="difflist">' + (diff.changes.slice(0, 8).map((c) => '<div class="diffrow"><span>' + esc(state.staff[c.i].name) + '</span><span class="muted">' + (c.d + 1) + " " + monthTitle(state.month) + '</span><span class="change"><span class="nr-mc ' + codeClass(c.old) + '">' + esc(c.old || "–") + '</span><span>→</span><span class="nr-mc ' + codeClass(c.now) + '">' + esc(c.now || "–") + "</span></span></div>").join("") || '<p class="muted" style="padding:10px">ไม่มีช่องที่เปลี่ยนจากฉบับที่ใช้อยู่</p>') + "</div>" +
    '<p class="muted" style="margin-top:10px"><b>ผู้ที่มีเวรเปลี่ยน:</b> ' + (names.length ? esc(names.join(", ")) : "ไม่มี") + "</p>" +
    '<div style="margin-top:10px"><div class="label">หมายเหตุ (ไม่บังคับ)</div><input class="keyinput" id="pubNote" value="' + esc(state.note) + '" placeholder="เช่น ปรับตามฉบับแก้ไข"></div>' +
    (signed ? "" : '<div class="warnbox" id="authBlock">ยังเผยแพร่ไม่ได้ เพราะยังไม่ได้เข้าสู่ระบบด้วย Google ของผู้ดูแล กรุณาเข้าสู่ระบบก่อน แล้วจึงกดยืนยันเผยแพร่</div>') +
    (state.authError ? '<div class="warnbox">' + esc(state.authError) + "</div>" : "") +
    '<div class="between" style="margin-top:14px"><div class="actions">' + (signed ? "" : '<button class="btn purple" data-act="signin">เข้าสู่ระบบด้วย Google</button>') + '<button class="btn secondary" data-act="backreview">กลับไปตรวจสอบ</button><button class="btn gold" data-act="publish"' + (signed && !state.busy ? "" : " disabled") + ">" + ic("send") + "ยืนยันเผยแพร่</button></div></div></section></div>";
}

function publishedView() {
  const p = state.published || {};
  return heading("เผยแพร่ตารางเวร · " + monthTitle(state.month), "จัดการตารางเวรและย้อนดูฉบับก่อนหน้าได้ที่นี่", 4) +
    '<section class="card publishedhero"><div class="success">' + ic("check") + '</div><div class="grow"><span class="badge green">เผยแพร่แล้ว</span><h2>เผยแพร่ตารางเวรสำเร็จ</h2><p class="muted">ฉบับที่ ' + esc(p.revision || "") + " · " + esc(p.when || "") + "</p></div><a class=\"btn gold\" href=\"index.html#number-book\">ดูตารางเวรบนเว็บไซต์</a></section>" +
    '<div class="publishgrid"><section class="card pad nr-modalhost nb-dark"><div class="between"><h2>ตารางเวรที่ใช้งานอยู่</h2><span class="badge green">ฉบับที่ ' + esc(p.revision || "") + '</span></div><div class="gridpanel"><div class="gridscroll">' + gridHtml() + "</div></div></section>" +
    '<aside class="card historycard"><h2>ประวัติการเผยแพร่</h2>' +
    (state.history.length ? state.history.map((h) => '<div class="historyitem ' + (h.revision === p.revision ? "current" : "") + '"><div class="rev">' + h.revision + '</div><div class="grow"><b>ฉบับที่ ' + h.revision + "</b><small>" + esc(h.when || "") + "</small><small>" + esc(h.note || "") + '</small></div>' + (h.revision === p.revision ? '<button class="restore" disabled>ปัจจุบัน</button>' : '<button class="restore" data-act="restore" data-rev="' + h.revision + '">' + ic("restore") + "กู้คืน</button>") + "</div>").join("") : '<p class="muted" style="margin-top:10px">ยังไม่มีประวัติ หรือยังอ่านประวัติไม่ได้</p>') +
    '<p class="smallnote" style="margin-top:12px">การกู้คืนจะสร้างเป็นฉบับใหม่ และยังเก็บประวัติฉบับก่อนหน้าไว้</p><button class="btn secondary" style="width:100%;margin-top:14px" data-act="backupload">อัปโหลดตารางเวรเดือนอื่น</button></aside></div>';
}

function render() {
  const root = document.getElementById("app");
  if (!isOwnerDevice()) {
    root.innerHTML = lockedView();
    return;
  }
  let body = "";
  if (state.step === "upload") body = uploadView();
  else if (state.step === "reading") body = readingView();
  else if (state.step === "review") body = reviewView();
  else if (state.step === "publish") body = publishView();
  else if (state.step === "published") body = publishedView();
  root.innerHTML = header() + '<main class="' + (state.step === "upload" ? "" : "compact") + '">' + body + "</main>";
}

async function refreshBaseline() {
  const n = daysInMonth(state.month);
  const remote = await fetchPublished(state.month);
  if (remote && !remote.error && remote.staff) {
    state.baseline = gridFromDoc(remote, n);
    state.baselineRev = Number(remote.revision) || 1;
    state.baselineSource = "เดือนนี้มีตารางเผยแพร่แล้ว · ฉบับที่ " + state.baselineRev;
    return;
  }
  if (state.month === "2027-01") {
    state.baseline = state.staff.map((s) => fitDays(s.days, n));
    state.baselineRev = 0;
    state.baselineSource = "ใช้ตารางจริงเดือนมกราคม 2570 ในเว็บไซต์เป็นฉบับตั้งต้น";
    return;
  }
  state.baseline = null;
  state.baselineRev = 0;
  state.baselineSource = remote && remote.error === "permission-denied"
    ? "ยังอ่านตารางที่เผยแพร่ไม่ได้ จนกว่าจะตั้งกฎ Firestore"
    : "เดือนนี้ยังไม่มีตารางที่เผยแพร่";
}

async function startManual(fromPrev) {
  const n = daysInMonth(state.month);
  await refreshBaseline();
  if (fromPrev) {
    const pm = prevMonth(state.month);
    const remote = await fetchPublished(pm);
    let src = null;
    if (remote && !remote.error && remote.staff) src = gridFromDoc(remote, daysInMonth(pm));
    else if (pm === "2027-01") src = state.staff.map((s) => s.days.slice());
    if (!src) {
      toast("ยังไม่มีตารางเดือนก่อนให้คัดลอก จะเริ่มจากตารางว่าง", true);
      state.grid = emptyGrid(n);
    } else {
      state.grid = src.map((row) => fitDays(row, n));
    }
  } else if (state.baseline) {
    state.grid = state.baseline.map((r) => r.slice());
  } else {
    state.grid = emptyGrid(n);
  }
  if (!state.baseline) {
    state.baseline = state.grid.map((r) => r.slice());
    state.baselineSource = fromPrev ? "เทียบกับตารางที่คัดลอกมาตอนเริ่มแก้" : "เทียบกับตารางตอนเริ่มแก้";
  }
  state.unsure = {};
  state.selected = null;
  state.step = "review";
  saveDraft();
  render();
}

function fileToPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name || "รูปตารางเวร", url: reader.result, mime: file.type || "image/jpeg" });
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
async function addFiles(files) {
  const list = [...files].slice(0, Math.max(0, 3 - state.photos.length));
  for (const f of list) state.photos.push(await fileToPhoto(f));
  render();
}

function parseGemini(text) {
  let clean = String(text || "").trim();
  const fence = String.fromCharCode(96, 96, 96);
  if (clean.indexOf(fence) === 0) clean = clean.slice(fence.length).replace(/^json/i, "");
  if (clean.length >= fence.length && clean.lastIndexOf(fence) === clean.length - fence.length) clean = clean.slice(0, -fence.length);
  return JSON.parse(clean.trim());
}
async function callGemini(photo, key) {
  const b64 = String(photo.url).split(",")[1] || "";
  const mime = photo.mime && photo.mime.indexOf("image/") === 0 ? photo.mime : "image/jpeg";
  const names = state.staff.map((s, i) => (i + 1) + ". " + s.name).join("\n");
  const prompt = "อ่านตารางเวรพยาบาลจากรูปนี้ เดือน " + monthTitle(state.month) + " มี " + daysInMonth(state.month) + " วัน\nรายชื่อบุคลากร:\n" + names + "\nตอบเป็น JSON เท่านั้น รูปแบบ {\"staff\":[{\"name\":\"ชื่อตามรายชื่อ\",\"days\":[\"ช\",\"off\"],\"unsure\":[1]}]} โดย days เรียงวันที่ 1 ถึงสิ้นเดือน และ unsure เป็นเลขวันที่ที่อ่านไม่ชัด รหัสที่ใช้ได้: ช บ ด off พัก ปช ชF ช* ดs (ช) (บ) (ด) และเวรซ้อนคั่นด้วย /";
  const models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"];
  let last = "";
  for (const model of models) {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mime, data: b64 } }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0 },
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { last = (data.error && data.error.message) || ("HTTP " + res.status); continue; }
    const partsOut = ((((data.candidates || [])[0] || {}).content || {}).parts) || [];
    const text = partsOut.map((p) => p.text || "").join("");
    return parseGemini(text);
  }
  throw new Error(last || "อ่านรูปไม่สำเร็จ");
}

let cancelRead = false;
async function startRead() {
  const key = (() => { try { return localStorage.getItem(GEMINI_KEY) || ""; } catch (_) { return ""; } })();
  if (!state.photos.length) { toast("กรุณาเลือกรูปก่อน", true); return; }
  if (!key) { toast("กรุณาบันทึกคีย์ Gemini ก่อน หรือกดข้าม AI แล้วแก้ตารางเอง", true); return; }
  cancelRead = false;
  const n = daysInMonth(state.month);
  await refreshBaseline();
  state.grid = state.baseline ? state.baseline.map((r) => r.slice()) : emptyGrid(n);
  state.unsure = {};
  state.reading = state.photos.map((p) => ({ url: p.url, status: "wait", label: "รอคิว", pct: 0, detail: "" }));
  state.readPct = 0;
  state.step = "reading";
  state.message = "กำลังอ่านแผ่นที่ 1 จาก " + state.photos.length;
  render();
  for (let i = 0; i < state.photos.length; i++) {
    if (cancelRead) return;
    state.reading[i].status = "reading";
    state.reading[i].label = "กำลังอ่าน…";
    state.reading[i].pct = 35;
    state.message = "กำลังอ่านแผ่นที่ " + (i + 1) + " จาก " + state.photos.length;
    render();
    try {
      const result = await callGemini(state.photos[i], key);
      const rows = Array.isArray(result) ? result : (result.staff || []);
      rows.forEach((row) => {
        const rn = normName(row.name);
        const idx = state.staff.findIndex((s) => {
          const sn = normName(s.name);
          return sn === rn || (rn && (sn.indexOf(rn) >= 0 || rn.indexOf(sn) >= 0));
        });
        if (idx < 0 || !Array.isArray(row.days)) return;
        state.grid[idx] = fitDays(row.days, n);
        (row.unsure || []).forEach((day) => { state.unsure[idx + "-" + (Number(day) - 1)] = true; });
      });
      state.reading[i].status = "done";
      state.reading[i].label = "อ่านเสร็จแล้ว";
      state.reading[i].pct = 100;
      state.reading[i].detail = "จับคู่ได้ " + rows.length + " รายชื่อ";
    } catch (e) {
      state.reading[i].status = "error";
      state.reading[i].label = "อ่านไม่สำเร็จ";
      state.reading[i].detail = "กรุณาตรวจและแก้เองในหน้าถัดไป";
    }
    state.readPct = Math.round(((i + 1) / state.photos.length) * 100);
    render();
  }
  if (cancelRead) return;
  state.step = "review";
  saveDraft();
  render();
}

function authMessage(e) {
  const code = (e && e.code) || "";
  if (code === "auth/operation-not-allowed") return "ยังไม่ได้เปิดใช้งานการเข้าสู่ระบบด้วย Google ใน Firebase Authentication";
  if (code === "auth/unauthorized-domain") return "โดเมนนี้ยังไม่ได้รับอนุญาตใน Firebase Authentication";
  if (code === "auth/popup-blocked") return "เบราว์เซอร์บล็อกหน้าต่าง Google กรุณาอนุญาตป๊อปอัป";
  if (code === "auth/popup-closed-by-user") return "ปิดหน้าต่าง Google ก่อนเข้าสู่ระบบเสร็จ";
  return "เข้าสู่ระบบ Google ไม่สำเร็จ" + (code ? " (" + code + ")" : "");
}
async function signIn() {
  state.authError = "";
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  try {
    if (apple) await signInWithRedirect(auth, provider);
    else await signInWithPopup(auth, provider);
  } catch (e) {
    state.authError = authMessage(e);
    render();
  }
}

function payload(revision, grid, note, restoredFrom) {
  return {
    month: state.month,
    revision: revision,
    publishedAt: new Date().toISOString(),
    publishedBy: (state.authUser && state.authUser.email) || "",
    note: note || "",
    restoredFrom: restoredFrom || null,
    staff: state.staff.map((s, i) => ({ name: s.name, cat: s.cat, days: grid[i] || [] })),
    updatedAt: serverTimestamp(),
  };
}

async function loadHistory() {
  try {
    const snap = await getDocs(collection(db, "rosters", state.month, "revisions"));
    state.history = snap.docs.map((d) => {
      const x = d.data();
      return { revision: Number(x.revision) || Number(d.id), when: x.publishedAt ? thaiDate(x.publishedAt) : "", note: x.note || "", staff: x.staff || [] };
    }).sort((a, b) => b.revision - a.revision);
  } catch (_) {
    state.history = [];
  }
}

async function publishGrid(grid, note, restoredFrom) {
  const signed = state.authUser && ADMIN_EMAILS.includes(String(state.authUser.email || "").toLowerCase());
  if (!signed) {
    state.authError = "ยังเผยแพร่ไม่ได้ เพราะยังไม่ได้เข้าสู่ระบบด้วย Google ของผู้ดูแล";
    render();
    return;
  }
  state.busy = true;
  try {
    const current = await fetchPublished(state.month);
    if (current && current.error === "permission-denied") throw Object.assign(new Error("permission-denied"), { code: "permission-denied" });
    const rev = (current && !current.error && Number(current.revision) ? Number(current.revision) : 0) + 1;
    const data = payload(rev, grid, note, restoredFrom);
    const batch = writeBatch(db);
    batch.set(doc(db, "rosters", state.month), data);
    batch.set(doc(db, "rosters", state.month, "revisions", String(rev)), data);
    await batch.commit();
    state.grid = grid.map((r) => r.slice());
    state.baseline = grid.map((r) => r.slice());
    state.baselineRev = rev;
    state.published = { revision: rev, when: thaiDate(new Date()) };
    await loadHistory();
    state.step = "published";
    try { localStorage.removeItem(DRAFT_KEY); } catch (_) {}
  } catch (e) {
    const code = e && e.code;
    state.authError = code === "permission-denied"
      ? "ยังบันทึกไม่ได้ เพราะกฎ Firestore ยังไม่อนุญาตให้ผู้ดูแลเขียนข้อมูลตารางเวร กรุณาตั้งกฎตามขั้นตอนที่ได้รับ แล้วลองใหม่"
      : "เผยแพร่ไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่";
  } finally {
    state.busy = false;
    render();
  }
}

document.addEventListener("click", async (ev) => {
  const cell = ev.target.closest("[data-cell]");
  const btn = ev.target.closest("[data-act]");
  if (!btn && cell) {
    const bits = cell.getAttribute("data-cell").split("-").map(Number);
    state.selected = { i: bits[0], d: bits[1] };
    render();
    return;
  }
  if (!btn) return;
  const act = btn.getAttribute("data-act");
  if (act === "camera") document.getElementById("camInput").click();
  else if (act === "library") document.getElementById("libInput").click();
  else if (act === "delphoto") { state.photos.splice(Number(btn.dataset.i), 1); render(); }
  else if (act === "savekey") {
    const v = (document.getElementById("geminiKey") || {}).value || "";
    try { if (v.trim()) localStorage.setItem(GEMINI_KEY, v.trim()); } catch (_) {}
    toast(v.trim() ? "บันทึกคีย์ไว้ในเครื่องนี้แล้ว" : "ยังไม่ได้ใส่คีย์");
    render();
  } else if (act === "clearkey") {
    try { localStorage.removeItem(GEMINI_KEY); } catch (_) {}
    toast("ลบคีย์ออกจากเครื่องนี้แล้ว");
    render();
  } else if (act === "manual") await startManual(false);
  else if (act === "fromprev") await startManual(true);
  else if (act === "read") await startRead();
  else if (act === "cancelread") { cancelRead = true; await startManual(false); }
  else if (act === "filter") { state.filter = btn.dataset.f; render(); }
  else if (act === "compare") { state.compare = true; render(); }
  else if (act === "onlygrid") { state.compare = false; render(); }
  else if (act === "prevphoto") { state.photoPage = Math.max(0, state.photoPage - 1); render(); }
  else if (act === "nextphoto") { state.photoPage = Math.min(Math.max(0, state.photos.length - 1), state.photoPage + 1); render(); }
  else if (act === "closepick") {
    if (state.selected) delete state.unsure[state.selected.i + "-" + state.selected.d];
    state.selected = null; saveDraft(); render();
  } else if (act === "setcode") {
    if (state.selected) {
      state.grid[state.selected.i][state.selected.d] = btn.dataset.code;
      saveDraft();
      render();
    }
  } else if (act === "revertcell") {
    if (state.selected && state.baseline) {
      const i = state.selected.i, d = state.selected.d;
      state.grid[i][d] = (state.baseline[i] && state.baseline[i][d]) || "";
      saveDraft();
      render();
    }
  } else if (act === "backupload") { state.step = "upload"; state.selected = null; render(); }
  else if (act === "savedraft") { saveDraft(); toast("บันทึกร่างในเครื่องนี้แล้ว"); }
  else if (act === "topublish") { state.step = "publish"; state.selected = null; render(); }
  else if (act === "backreview") { state.step = "review"; render(); }
  else if (act === "signin") await signIn();
  else if (act === "signout") { await signOut(auth); }
  else if (act === "publish") {
    const noteEl = document.getElementById("pubNote");
    state.note = noteEl ? noteEl.value : state.note;
    await publishGrid(state.grid, state.note, null);
  } else if (act === "restore") {
    const rev = Number(btn.dataset.rev);
    const item = state.history.find((h) => h.revision === rev);
    if (!item) return;
    const grid = gridFromDoc({ staff: item.staff }, daysInMonth(state.month));
    await publishGrid(grid, "กู้คืนจากฉบับที่ " + rev, rev);
  }
});

document.addEventListener("change", async (ev) => {
  if (ev.target.id === "monthSel") {
    state.month = ev.target.value;
    await refreshBaseline();
    render();
  }
  if (ev.target.id === "camInput" || ev.target.id === "libInput") {
    await addFiles(ev.target.files || []);
    ev.target.value = "";
  }
});

async function boot() {
  state.staff = await loadBuiltin();
  if (!state.staff.length) {
    document.getElementById("app").innerHTML = '<main><section class="card locked-card"><h1>โหลดรายชื่อบุคลากรไม่สำเร็จ</h1></section></main>';
    return;
  }
  try { await setPersistence(auth, browserLocalPersistence); } catch (_) {}
  try { await getRedirectResult(auth); } catch (e) { state.authError = authMessage(e); }
  onAuthStateChanged(auth, (user) => {
    state.authUser = user;
    if (user && !ADMIN_EMAILS.includes(String(user.email || "").toLowerCase())) {
      state.authError = "บัญชีนี้ไม่มีสิทธิ์ผู้ดูแลระบบ";
    }
    render();
  });
  const draft = loadDraft();
  if (draft && draft.month && Array.isArray(draft.grid) && draft.grid.length === state.staff.length) {
    state.month = draft.month;
    state.grid = draft.grid;
    state.unsure = draft.unsure || {};
    state.note = draft.note || "";
  }
  await refreshBaseline();
  render();
}
boot();
