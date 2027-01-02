 /* คลังเอกสารและแบบประเมินประจำวอร์ด (#documents) — Stroke Unit BRH
   ข้อมูลจริงเก็บใน Firestore: ward_config/ward_documents  (ฟิลด์ items: array ของเอกสาร)
   ไฟล์จริงอยู่บน Google Drive (ลิงก์แชร์ "ทุกคนที่มีลิงก์") หรือ URL ไฟล์ https:// โดยตรง */
import { getApps, getApp, initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM",
  authDomain: "cpr-46b94.firebaseapp.com",
  projectId: "cpr-46b94",
  storageBucket: "cpr-46b94.firebasestorage.app",
  messagingSenderId: "397665714288",
  appId: "1:397665714288:web:fc7d5fb177d5829af634b5",
  measurementId: "G-YPNQYW6ZLF",
};
const OWNER_KEY = "stroke_unit_owner_trusted_v1";
const CATS = [
  ["cpg", "แนวทางปฏิบัติ (CPG / Protocol)", "แนวทางปฏิบัติ (CPG)"],
  ["assess", "แบบประเมินทางการพยาบาล", "แบบประเมิน"],
  ["form", "แบบฟอร์ม / โน้ตประจำวอร์ด", "แบบฟอร์ม / โน้ตวอร์ด"],
  ["edu", "สุขศึกษาและคู่มือ", "สุขศึกษาและคู่มือ"],
];
const TYPES = ["PDF", "DOCX", "XLSX", "Google Drive", "รูปภาพ"];

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const REF = doc(db, "ward_config", "ward_documents");

let items = [];
/* เอกสารตัวอย่างที่แนบมากับเว็บไซต์ (ไฟล์อยู่ใน assets/docs/) — แสดงคู่กับรายการจาก Firestore */
const BUILTIN_DOCS = [
  {
    id: "builtin-wi-nso-06",
    builtin: true,
    title: "แนวทางปฏิบัติ Sepsis In Hospital",
    category: "cpg",
    fileType: "PDF",
    revisionDate: "ครั้งที่ 1 · ต.ค. 2569",
    url: "assets/docs/wi-nso-06-sepsis-in-hospital.pdf",
    pdfUrl: "assets/docs/wi-nso-06-sepsis-in-hospital.pdf",
    docxUrl: "assets/docs/wi-nso-06-sepsis-in-hospital.docx",
    description: "รหัสเอกสาร WI - NSO – 06 · วิธีการปฏิบัติ (Work instruction) กลุ่มภารกิจด้านการพยาบาล โรงพยาบาลบุรีรัมย์ จัดทำโดยคณะกรรมการพัฒนาคุณภาพการพยาบาล QA · แนวทางประเมิน Early warning signs Sepsis ด้วย SOS Score และ SIRS การตามแพทย์เมื่อพบ sign infection และ 1 Hour Bundle พร้อมภาคผนวกตาราง SOS Score การบริหารยา Norepinephrine/Epinephrine และแบบประเมินการปฏิบัติตามแนวทาง",
    meta: "PDF 15 หน้า · 1.0 MB · ไฟล์ต้นฉบับ .docx 956 KB",
    updatedAt: 0,
  },
];
const allDocs = () => BUILTIN_DOCS.concat(items.filter((d) => !BUILTIN_DOCS.some((b) => b.id === d.id)));
let loaded = false;
let loadError = "";
let authUser = null;
let filter = "all";
let query = "";
let editId = null;

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isOwner = () => { try { return localStorage.getItem(OWNER_KEY) === "1"; } catch (_) { return false; } };
const canManage = () => !!authUser || isOwner();
const catInfo = (id) => CATS.find((c) => c[0] === id) || CATS[0];
const W3D_LABELS = [
  "Order doctor sheet",
  "ใบเซต intervention",
  "ใบบันทึกการพยาบาลผู้ป่วยวิกฤต",
  "ใบบันทึก neuro sign",
  "ใบแสดงความยินยอมรับการตรวจการรักษาและทำหัตถการ",
  "ใบแสดงความยินยอมรับการตรวจการติดเชื้อ anti-HIV",
  "ใบยินยอมตรวจเฉพาะทาง",
  "ใบบันทึกการผ่าตัด",
  "ใบบันทึกการเตรียมผ่าตัด",
  "ใบ consult anesthetist",
  "แบบประเมิน Braden score และบันทึกข้อมูลการเกิดแผลกดทับ",
  "ใบพลิกตะแคงตัว",
  "ใบ mass score",
  "ใบประเมิน WAB bundle",
  "ใบประเมิน WAB daily goal sheet",
  "ใบประเมิน weaning protocol",
  "ใบรายงานเหตุการณ์ใบแจ้งผู้ป่วยหาย"
];

function w3dExtractDriveId(url = "") {
  const m = String(url).match(/\/d\/([a-zA-Z0-9_-]+)/) || String(url).match(/[?&]id=([a-zA-Z0-9_-]+)/);
  return m ? m[1] : "";
}

function w3dNormalizeDriveUrl(url = "", mode = "view") {
  const id = w3dExtractDriveId(url);
  if (!id) return url || "";
  return mode === "download"
    ? `https://drive.google.com/uc?export=download&id=${id}`
    : `https://drive.google.com/file/d/${id}/preview`;
}

function w3dMatchDrawerIndex(doc) {
  const n = Number(doc?.drawerIndex);
  if (Number.isInteger(n) && n >= 1 && n <= W3D_LABELS.length) return n - 1;
  const hay = `${doc?.title || ""} ${doc?.description || ""}`.toLowerCase();
  const found = W3D_LABELS.findIndex((lbl) => hay.includes(lbl.toLowerCase().slice(0, 12)));
  return found >= 0 ? found : -1;
}

function renderWardCabinet3D(docsList = [], activeDrawerIdx = 0) {
  const leftCol = document.getElementById("w3dLeftCol");
  const rightCol = document.getElementById("w3dRightCol");
  const panelTitle = document.getElementById("w3dActiveTitle");
  const panelBody = document.getElementById("w3dActiveBody");
  if (!leftCol || !rightCol || !panelTitle || !panelBody) return;

  const grouped = W3D_LABELS.map((label, idx) => ({ idx, label, docs: [] }));
  docsList.forEach((d) => {
    const slot = w3dMatchDrawerIndex(d);
    if (slot >= 0 && grouped[slot]) grouped[slot].docs.push(d);
  });

  leftCol.innerHTML = "";
  rightCol.innerHTML = "";

  grouped.forEach((slot) => {
    const side = slot.idx % 2 === 0 ? "left" : "right";
    const el = document.createElement("div");
    el.className = "w3d-drawer" + (slot.idx === activeDrawerIdx ? " is-open" : "");
    const handleCls = side === "left" ? "w3d-handle-vintage" : "w3d-handle-dark";
    el.innerHTML =
      '<span class="' + handleCls + '"></span>' +
      '<span class="w3d-tag">' + (slot.idx + 1) + ". " + esc(slot.label) + " (" + slot.docs.length + ")</span>";
    el.onclick = () => renderWardCabinet3D(docsList, slot.idx);
    (side === "left" ? leftCol : rightCol).appendChild(el);
  });

  const current = grouped[activeDrawerIdx] || grouped[0];
  panelTitle.textContent = (current.idx + 1) + ". " + current.label;
  if (!current.docs.length) {
    panelBody.innerHTML = '<div style="margin-top:8px;font-size:0.84rem;color:var(--w3d-muted);">ยังไม่มีเอกสารที่ผูกกับช่องนี้</div>';
    return;
  }
  panelBody.innerHTML = current.docs.map((d) => {
    const viewHref = w3dNormalizeDriveUrl(d.pdfUrl || d.url || "", "view");
    const dlHref = w3dNormalizeDriveUrl(d.docxUrl || d.url || "", "download");
    const viewBtn = viewHref
      ? '<a class="w3d-link w3d-link--view" href="' + esc(viewHref) + '" target="_blank" rel="noopener">เปิดอ่าน</a>'
      : "";
    const dlBtn = dlHref
      ? '<a class="w3d-link w3d-link--dl" href="' + esc(dlHref) + '" target="_blank" rel="noopener">ดาวน์โหลด</a>'
      : "";
    return (
      '<div class="w3d-doc-card">' +
        '<div style="font-weight:700;">' + esc(d.title || "เอกสาร") + "</div>" +
        '<div class="w3d-actions">' + viewBtn + dlBtn + "</div>" +
      "</div>"
    );
  }).join("");
}

/* ---------- Google Drive / URL helpers ---------- */
function driveId(url) {
  const s = String(url || "").trim();
  if (!/(^|\/\/|\.)(drive|docs)\.google\.com\//i.test(s)) return "";
  let m = s.match(/\/d\/([a-zA-Z0-9_-]{10,})/);
  if (m) return m[1];
  m = s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/);
  if (m) return m[1];
  return "";
}
function normalizeUrl(raw) {
  let s = String(raw || "").trim();
  if (!s) return "";
 if (!/^https?:\/\//i.test(s)) s = "https://" + s.replace(/^\/+/, "");
  return s;
}
function linksFor(url) {
  const id = driveId(url);
  if (id) return { view: "https://drive.google.com/file/d/" + id + "/view", download: "https://drive.google.com/uc?export=download&id=" + id, drive: true };
  const raw = String(url || "").trim();
  if (raw && !/^https?:\/\//i.test(raw) && !raw.startsWith("//")) return { view: raw, download: raw, drive: false, local: true };
  const s = normalizeUrl(url);
  return { view: s, download: s, drive: false };
}
function safeHttp(u) { const s = String(u || ""); return /^https?:\/\//i.test(s) || /^(assets\/|\.\/|\/)/.test(s); }

/* ---------- UI skeleton ---------- */
const EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>';
const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';

const sec = document.getElementById("documents");
if (sec) {
  sec.innerHTML = '<div class="doc-wrap">' +
    '<div class="doc-head"><div>' +
      '<span class="doc-badge"><i></i>เอกสารมาตรฐาน · ดาวน์โหลดใช้งานได้ทันที</span>' +
      '<h2>คลังเอกสารและแบบประเมิน<span class="doc-h2b">ประจำวอร์ด</span></h2>' +
      '<p class="doc-lead">รวมแนวทางปฏิบัติ แบบประเมินทางการพยาบาล แบบฟอร์ม และสื่อสุขศึกษาของหอผู้ป่วยโรคหลอดเลือดสมอง เปิดดูหรือดาวน์โหลดไปใช้ได้ทันที</p>' +
      '<span class="doc-goldbar"></span>' +
    '</div><div class="doc-admin-actions" id="docAdminActions" hidden><span class="doc-admin-chip">โหมด Admin / เจ้าของระบบ</span>' +
      '<button type="button" class="doc-add" data-doc-add>' + PLUS + 'เพิ่มเอกสารใหม่</button></div></div>' +
    '<div class="doc-toolbar"><div class="doc-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>' +
      '<input type="search" id="docSearch" placeholder="ค้นหาชื่อเอกสาร เช่น Stroke in-hospital, NIHSS..." aria-label="ค้นหาเอกสาร"></div>' +
      '<div class="doc-count" id="docCount"></div></div>' +
    '<div class="doc-pills" role="tablist" id="docPills"></div>' +
    '<p class="doc-status" id="docStatus" role="status"></p>' +
   '<div id="rcStage" class="rc-stage" hidden></div>' +
   '<div id="docBody"></div>' +
    '<div class="doc-foot-hint"><span><b>สำหรับเจ้าหน้าที่:</b> เปิดดูบนมือถือหรือ iPad ได้ทันที และดาวน์โหลดไปพิมพ์ใช้ในวอร์ดได้</span><span>เพิ่ม / แก้ไข / ลบเอกสาร ได้เฉพาะ Admin</span></div>' +
  '</div>';

  const ov = document.createElement("div");
  ov.className = "doc-overlay"; ov.id = "docOverlay";
  ov.innerHTML = '<div class="doc-modal" role="dialog" aria-modal="true" aria-labelledby="docModalTitle">' +
    '<div class="doc-modal-head"><span class="doc-modal-kicker">ADMIN · คลังเอกสารประจำวอร์ด</span><h3 id="docModalTitle">เพิ่มเอกสารใหม่</h3>' +
      '<p>กรอกชื่อ เลือกหมวด วางลิงก์ Google Drive หรือลิงก์ไฟล์ แล้วกดบันทึก</p>' +
      '<button type="button" class="doc-close" aria-label="ปิด">×</button></div>' +
    '<form class="doc-form" id="docForm" novalidate>' +
      '<div class="doc-field full"><label for="docFTitle">ชื่อเอกสาร <em>*</em></label><input type="text" id="docFTitle" maxlength="160" placeholder="เช่น แนวทางปฏิบัติ Stroke in-hospital (Fast Track)"></div>' +
      '<div class="doc-field"><label for="docFCat">หมวดหมู่ <em>*</em></label><select id="docFCat">' + CATS.map((c) => '<option value="' + c[0] + '">' + esc(c[1]) + '</option>').join("") + '</select></div>' +
      '<div class="doc-field"><label for="docFType">ประเภทไฟล์</label><select id="docFType">' + TYPES.map((t) => '<option>' + esc(t) + '</option>').join("") + '</select></div>' +
      '<div class="doc-field full"><label for="docFRev">วันที่ปรับปรุงเอกสาร <span class="doc-src-note">(ไม่บังคับ)</span></label><input type="text" id="docFRev" maxlength="60" placeholder="เช่น ธ.ค. 2569"></div>' +
      '<div class="doc-field full"><label for="docFUrl">ลิงก์ Google Drive หรือลิงก์ไฟล์ <em>*</em></label><input type="text" id="docFUrl" inputmode="url" placeholder="https://drive.google.com/file/d/... หรือ https://...pdf">' +
        '<span class="doc-hint">ตั้งค่าแชร์ Google Drive เป็น "ทุกคนที่มีลิงก์" ก่อนวางลิงก์ · ระบบจะสร้างปุ่มเปิดดูและดาวน์โหลดให้อัตโนมัติ</span>' +
        '<span class="doc-hint" id="docUrlPreview"></span></div>' +
      '<div class="doc-field full"><label for="docFDesc">คำอธิบายสั้น ๆ</label><textarea id="docFDesc" maxlength="400" placeholder="อธิบายสั้น ๆ ว่าเอกสารนี้ใช้เมื่อไหร่"></textarea></div>' +
      '<div class="doc-modal-msg" id="docMsg" hidden></div>' +
      '<div class="doc-modal-foot"><span class="who"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#C99A45" stroke-width="1.9"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg><span id="docWho">บันทึกได้เฉพาะ Admin</span></span>' +
        '<div class="btns"><button type="button" class="cancel" id="docCancel">ยกเลิก</button><button type="submit" class="save" id="docSave">บันทึกเอกสาร</button></div></div>' +
    '</form></div>';
  document.body.appendChild(ov);

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const t = document.createElement("div");
    t.className = "doc-toast"; t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function sorted() {
    return allDocs().slice().sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0));
  }

  function renderPills() {
    const all = [["all", "ทั้งหมด"]].concat(CATS.map((c) => [c[0], c[1]]));
    $("docPills").innerHTML = all.map(([id, label]) => {
      const n = id === "all" ? allDocs().length : allDocs().filter((d) => d.category === id).length;
      return '<button type="button" class="doc-pill' + (filter === id ? " is-active" : "") + '" data-cat="' + id + '">' + esc(label) + '<span>' + n + '</span></button>';
    }).join("");
  }

  function card(d) {
    const c = catInfo(d.category);
    const L = linksFor(d.url);
    const type = d.fileType || (L.drive ? "Google Drive" : "PDF");
    const ok = safeHttp(L.view);
    const manage = canManage() && !d.builtin;
    return '<article class="doc-card" data-id="' + esc(d.id) + '">' +
      '<div class="doc-card-top"><div class="doc-file' + (/DOCX|XLSX/.test(type) ? " docx" : "") + '"><span>' + esc(type === "Google Drive" ? "DRIVE" : type === "รูปภาพ" ? "IMG" : type) + '</span></div>' +
        (d.revisionDate ? '<span class="doc-slot" style="border-style:solid">ปรับปรุง ' + esc(d.revisionDate) + '</span>' : '') + '</div>' +
      '<div class="doc-tags"><span class="doc-tag">' + esc(c[2]) + '</span><span class="doc-tag type">' + esc(type) + '</span></div>' +
      '<h3>' + esc(d.title) + '</h3><p class="doc-desc">' + esc(d.description || "") + '</p>' +
      (d.meta ? '<p class="doc-meta" style="margin:-4px 0 10px;font-size:.86rem;color:#6B5B7B">' + esc(d.meta) + '</p>' : '') +
      (manage ? '<div class="doc-tools"><button type="button" class="doc-tool" data-doc-edit="' + esc(d.id) + '">แก้ไข</button><button type="button" class="doc-tool del" data-doc-del="' + esc(d.id) + '">ลบ</button></div>' : '') +
      '<div class="doc-actions">' + (d.pdfUrl && d.docxUrl
        ? '<a class="doc-btn primary" href="' + esc(d.pdfUrl) + '" target="_blank" rel="noopener">' + EYE + 'เปิดอ่าน (PDF)</a>' +
          '<a class="doc-btn ghost" href="' + esc(d.docxUrl) + '" download="' + esc(d.docxUrl.split("/").pop()) + '">' + DL + 'ดาวน์โหลด (.docx)</a>'
        : '<a class="doc-btn primary" ' + (ok ? 'href="' + esc(L.view) + '" target="_blank" rel="noopener"' : 'aria-disabled="true"') + '>' + EYE + 'เปิดดู PDF</a>' +
          '<a class="doc-btn ghost" ' + (ok ? 'href="' + esc(L.download) + '" target="_blank" rel="noopener"' : 'aria-disabled="true"') + '>' + DL + 'ดาวน์โหลด</a>') +
      '</div></article>';
  }

  function emptyState() {
    const manage = canManage();
    return '<div class="doc-empty">' +
      '<div class="doc-file"><span>PDF</span></div>' +
      '<h3>ยังไม่มีเอกสารในคลัง</h3>' +
      '<p>แนวทางปฏิบัติของหอผู้ป่วย เช่น Stroke in-hospital, แบบประเมินทางการพยาบาล (NIHSS, Swallowing Screen) และแบบฟอร์ม / โน้ตประจำวอร์ด จะแสดงที่นี่ทันทีเมื่อ Admin เพิ่มเอกสารเข้ามา</p>' +
      '<div class="doc-empty-cats">' + CATS.map((c) => '<span class="doc-tag">' + esc(c[1]) + '</span>').join("") + '</div>' +
      (manage ? '<button type="button" class="doc-add" data-doc-add>' + PLUS + 'เพิ่มเอกสารใหม่</button>' : '') +
    '</div>';
  }

  /* ---------- realistic ward cabinets ---------- */
  let cabinet = null;
  let lastCabinetAuth = null;
  function cabinetAuthKey() {
    const key = String(canManage());
    const changed = lastCabinetAuth !== key;
    lastCabinetAuth = key;
    return changed;
  }
  function render() {
    const manage = canManage();
    $("docAdminActions").hidden = !manage;
    renderPills();
    $("docStatus").textContent = loadError;
    const body = $("docBody");
    if (!loaded && !loadError) { body.innerHTML = '<div class="doc-noresult">กำลังโหลดรายการเอกสาร…</div>'; $("docCount").textContent = ""; return; }
    $("docCount").innerHTML = 'ทั้งหมด <b>' + allDocs().length + '</b> เอกสาร';
    if (!allDocs().length) { body.innerHTML = emptyState(); return; }
    const q = query.trim().toLowerCase();
    const list = sorted().filter((d) => (filter === "all" || d.category === filter) && (!q || (String(d.title) + " " + String(d.description || "")).toLowerCase().includes(q)));
    body.innerHTML = list.length ? '<div class="doc-grid">' + list.map(card).join("") + '</div>' : '<div class="doc-noresult">ไม่พบเอกสารที่ตรงกับคำค้นหาหรือหมวดที่เลือก</div>';
    if (cabinet) cabinet.update(allDocs(), cabinetAuthKey());
  }

  /* ---------- modal ---------- */
  function msg(text, info) {
    const m = $("docMsg");
    if (!text) { m.hidden = true; m.innerHTML = ""; return; }
    m.hidden = false; m.className = "doc-modal-msg" + (info ? " info" : ""); m.innerHTML = text;
  }
  function openModal(id) {
    editId = id || null;
    const d = id ? items.find((x) => x.id === id) : null;
    $("docModalTitle").textContent = d ? "แก้ไขเอกสาร" : "เพิ่มเอกสารใหม่";
    $("docFTitle").value = d ? d.title || "" : "";
    $("docFCat").value = d ? d.category || "cpg" : "cpg";
    $("docFType").value = d && TYPES.includes(d.fileType) ? d.fileType : "PDF";
    $("docFRev").value = d ? d.revisionDate || "" : "";
    $("docFUrl").value = d ? d.url || "" : "";
    $("docFDesc").value = d ? d.description || "" : "";
    $("docSave").textContent = d ? "บันทึกการแก้ไข" : "บันทึกเอกสาร";
    $("docWho").textContent = authUser ? "เข้าสู่ระบบ Admin แล้ว · บันทึกได้" : "ต้องเข้าสู่ระบบ Admin ก่อนบันทึก";
    msg(authUser ? "" : 'การบันทึกต้องเข้าสู่ระบบ Admin ด้วยบัญชีผู้ดูแลก่อน · <a href="/admin" target="_blank" rel="noopener">เข้าสู่ระบบ Admin</a> แล้วกลับมากดบันทึกอีกครั้ง', true);
    urlPreview();
    ov.classList.add("open");
    setTimeout(() => $("docFTitle").focus(), 50);
  }
  function closeModal() { ov.classList.remove("open"); }
  function urlPreview() {
    const v = $("docFUrl").value.trim();
    const el = $("docUrlPreview");
    if (!v) { el.textContent = ""; return; }
    const id = driveId(v);
    el.textContent = id ? "✓ ตรวจพบลิงก์ Google Drive · ปุ่มเปิดดูจะเปิดหน้าดูไฟล์ และปุ่มดาวน์โหลดจะดาวน์โหลดไฟล์โดยตรง" : (safeHttp(normalizeUrl(v)) ? "ลิงก์ไฟล์โดยตรง · ปุ่มเปิดดูและดาวน์โหลดจะใช้ลิงก์นี้" : "");
  }

  async function persist(next) {
    await setDoc(REF, { items: next, updatedAt: serverTimestamp() }, { merge: true });
  }

  async function onSubmit(e) {
    e.preventDefault();
    const title = $("docFTitle").value.trim();
    const url = normalizeUrl($("docFUrl").value);
    if (!title) { msg("กรุณากรอกชื่อเอกสาร"); $("docFTitle").focus(); return; }
    if (!url || !safeHttp(url)) { msg("กรุณาวางลิงก์ Google Drive หรือลิงก์ไฟล์ที่ขึ้นต้นด้วย https://"); $("docFUrl").focus(); return; }
    if (!authUser) {
      msg('ยังบันทึกไม่ได้ เพราะยังไม่ได้เข้าสู่ระบบ Admin · <a href="/admin" target="_blank" rel="noopener">กดเข้าสู่ระบบ Admin</a> ด้วยบัญชีผู้ดูแล แล้วกลับมาหน้านี้และกดบันทึกอีกครั้ง');
      return;
    }
    const now = Date.now();
    const data = {
      title: title.slice(0, 160),
      category: $("docFCat").value,
      fileType: $("docFType").value,
      revisionDate: $("docFRev").value.trim().slice(0, 60),
      url: url.slice(0, 1000),
      description: $("docFDesc").value.trim().slice(0, 400),
      updatedAt: now,
    };
    let next;
    if (editId) next = items.map((d) => (d.id === editId ? { ...d, ...data } : d));
    else next = items.concat([{ ...data, id: "d" + now.toString(36) + Math.random().toString(36).slice(2, 7), createdAt: now }]);
    $("docSave").disabled = true;
    try {
      await persist(next);
      items = next;
      closeModal();
      render();
      toast(editId ? "บันทึกการแก้ไขแล้ว" : "เพิ่มเอกสารแล้ว");
    } catch (err) {
      const code = String((err && err.code) || "");
      if (code.includes("permission-denied")) msg("บันทึกไม่สำเร็จ: กฎความปลอดภัย Firestore ยังไม่อนุญาตให้เขียน ward_config/ward_documents");
      else msg("บันทึกไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่");
    } finally {
      $("docSave").disabled = false;
    }
  }

  async function onDelete(id) {
    const d = items.find((x) => x.id === id);
    if (!d) return;
    if (!authUser) { openModal(id); msg('การลบต้องเข้าสู่ระบบ Admin ก่อน · <a href="/admin" target="_blank" rel="noopener">กดเข้าสู่ระบบ Admin</a>', true); return; }
    if (!confirm('ลบเอกสาร "' + d.title + '" ออกจากคลังหรือไม่?')) return;
    try {
      const next = items.filter((x) => x.id !== id);
      await persist(next);
      items = next; render(); toast("ลบเอกสารแล้ว");
    } catch (err) {
      toast(String((err && err.code) || "").includes("permission-denied") ? "ลบไม่สำเร็จ: ไม่มีสิทธิ์เขียนข้อมูล" : "ลบไม่สำเร็จ");
    }
  }

  import("./documents-cabinet.js?v=20270102-real1").then(({ mountDocumentsCabinet }) => {
    const stage = document.getElementById("rcStage");
    if (!stage) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "./documents-cabinet.css?v=20270102-real1";
    link.onload = () => {
      cabinet = mountDocumentsCabinet(stage, { renderCard: (d) => card(d) });
      stage.hidden = false;
      cabinet.update(allDocs(), true);
      lastCabinetAuth = String(canManage());
    };
    link.onerror = () => console.error("ไม่สามารถโหลดรูปแบบตู้เอกสารได้");
    document.head.appendChild(link);
  }).catch((err) => console.error("ไม่สามารถโหลดตู้เอกสารได้", err));

  /* ---------- events ---------- */
  sec.addEventListener("click", (e) => {
    const add = e.target.closest("[data-doc-add]");
    if (add) { openModal(null); return; }
    const pill = e.target.closest(".doc-pill");
    if (pill) { filter = pill.dataset.cat; render(); return; }
    const ed = e.target.closest("[data-doc-edit]");
    if (ed) { openModal(ed.dataset.docEdit); return; }
    const dl = e.target.closest("[data-doc-del]");
    if (dl) { onDelete(dl.dataset.docDel); }
  });
  $("docSearch").addEventListener("input", (e) => { query = e.target.value; render(); });
  ov.querySelector(".doc-close").addEventListener("click", closeModal);
  $("docCancel").addEventListener("click", closeModal);
  ov.addEventListener("click", (e) => { if (e.target === ov) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ov.classList.contains("open")) closeModal(); });
  $("docForm").addEventListener("submit", onSubmit);
  $("docFUrl").addEventListener("input", urlPreview);

  /* ---------- data ---------- */
  function applySnap(snap) {
    loaded = true; loadError = "";
    const data = snap.exists() ? snap.data() : {};
    items = Array.isArray(data.items) ? data.items.filter((d) => d && d.title && d.url) : [];
    render();
  }
  onSnapshot(REF, applySnap, async (err) => {
    try { applySnap(await getDoc(REF)); }
    catch (e2) { loaded = true; loadError = "ยังโหลดรายการเอกสารไม่ได้ในขณะนี้ กรุณารีเฟรชหน้าอีกครั้ง"; render(); }
  });
  onAuthStateChanged(auth, (u) => { authUser = u || null; render(); });
  window.addEventListener("storage", render);
  window.addEventListener("focus", render);
  [500, 1500, 3500].forEach((ms) => setTimeout(render, ms));
  render();
}
