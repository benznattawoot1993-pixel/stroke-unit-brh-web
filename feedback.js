// =============================================================
// กล่องประเมินความพึงพอใจ & ข้อเสนอแนะ — Stroke Unit BRH
// ส่งความคิดเห็น → ward_feedback (approved: false รอผู้ดูแลอนุมัติ)
// สรุปผลสาธารณะ ← ward_config/feedback_summary (เฉพาะยอดรวม + ข้อความที่อนุมัติแล้ว ไม่มีชื่อผู้ส่ง)
// Firebase JS SDK 11.6.0 modular — ใช้แอปเดียวกับ app.js
// =============================================================
import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getFirestore, doc, collection, addDoc, onSnapshot, serverTimestamp,
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDlRwxUHcXJkpYlJyjN4VXQ3Y1-Jj9zBEM",
  authDomain: "cpr-46b94.firebaseapp.com",
  projectId: "cpr-46b94",
  storageBucket: "cpr-46b94.firebasestorage.app",
  messagingSenderId: "397665714288",
  appId: "1:397665714288:web:fc7d5fb177d5829af634b5",
  measurementId: "G-YPNQYW6ZLF",
};

const CATEGORIES = ["ความพึงพอใจเว็บไซต์", "การดูแลของหอผู้ป่วย", "ข้อเสนอแนะ / ติชม"];
const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let db = null;
try {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (_) {
  db = null;
}

function setupForm() {
  const form = $("fbForm");
  if (!form) return;
  const err = $("fbError");
  const showError = (msg) => { err.textContent = msg; err.hidden = !msg; };

  form.querySelectorAll(".fb-pill").forEach((p) => {
    p.addEventListener("click", () => {
      form.querySelectorAll('.fb-pill[data-group="' + p.dataset.group + '"]').forEach((o) => {
        o.classList.remove("is-on");
        o.setAttribute("aria-checked", "false");
      });
      p.classList.add("is-on");
      p.setAttribute("aria-checked", "true");
    });
  });

  const labels = { 1: "ควรปรับปรุง", 2: "พอใช้", 3: "ดี", 4: "ดีมาก", 5: "ประทับใจมาก ✨" };
  const stars = Array.from(form.querySelectorAll(".fb-star"));
  const lab = $("fbStarLabel");
  let rating = 0;
  const paint = (v, preview) => {
    stars.forEach((s) => s.classList.toggle("is-on", Number(s.dataset.v) <= v));
    if (!preview) {
      if (v) { lab.classList.remove("is-empty"); lab.innerHTML = "<b>" + v + "</b><span>" + labels[v] + "</span>"; }
      else { lab.classList.add("is-empty"); lab.innerHTML = "<span>แตะดาวเพื่อให้คะแนน</span>"; }
    }
  };
  stars.forEach((s) => {
    s.addEventListener("click", () => { rating = Number(s.dataset.v); paint(rating); showError(""); });
    s.addEventListener("mouseenter", () => paint(Number(s.dataset.v), true));
  });
  $("fbStars").addEventListener("mouseleave", () => paint(rating));

  const selected = (group) => {
    const el = form.querySelector('.fb-pill.is-on[data-group="' + group + '"]');
    return el ? el.textContent.trim() : "";
  };

  const btn = $("fbSubmit");
  const thanks = $("fbThanks");
  let sending = false;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (sending) return;
    const message = $("fbMessage").value.trim();
    const senderName = $("fbName").value.trim().slice(0, 60);
    if (!(rating >= 1 && rating <= 5)) { showError("กรุณาแตะดาวเพื่อให้คะแนนความพึงพอใจก่อนส่งครับ"); return; }
    if (!message) { showError("กรุณาพิมพ์ความคิดเห็นหรือข้อเสนอแนะก่อนส่งครับ"); $("fbMessage").focus(); return; }
    if (!db) { showError("ยังเชื่อมต่อระบบบันทึกไม่ได้ กรุณาลองใหม่อีกครั้งภายหลังครับ"); return; }
    showError("");
    sending = true;
    btn.disabled = true;
    btn.classList.add("is-busy");
    try {
      await addDoc(collection(db, "ward_feedback"), {
        role: selected("role") || "ผู้ป่วย / ญาติ",
        category: selected("cat") || "ความพึงพอใจเว็บไซต์",
        rating: Math.round(rating),
        message: message.slice(0, 800),
        senderName,
        approved: false,
        createdAt: serverTimestamp(),
      });
      thanks.hidden = false;
    } catch (ex) {
      const code = ex && ex.code ? String(ex.code) : "";
      if (code.includes("permission-denied")) {
        showError("ยังส่งความคิดเห็นไม่ได้ในขณะนี้ เนื่องจากระบบรับความคิดเห็นยังไม่เปิดใช้งาน กรุณาแจ้งผู้ดูแลเว็บไซต์ครับ");
      } else {
        showError("ส่งความคิดเห็นไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้งครับ");
      }
    } finally {
      sending = false;
      btn.disabled = false;
      btn.classList.remove("is-busy");
    }
  });

  $("fbAgain").addEventListener("click", () => {
    thanks.hidden = true;
    form.reset();
    rating = 0;
    paint(0);
    showError("");
  });
}

function starRow(avg) {
  let html = "";
  for (let i = 1; i <= 5; i++) {
    if (avg >= i - 0.25) html += "<span>★</span>";
    else if (avg >= i - 0.75) html += '<span class="half">★</span>';
    else html += '<span class="off">★</span>';
  }
  return html;
}

function renderSummary(data) {
  const empty = $("fbEmpty");
  const box = $("fbSummaryData");
  const wall = $("fbWallCard");
  if (!empty || !box || !wall) return;
  const count = data && Number(data.count) > 0 ? Number(data.count) : 0;
  if (!count) {
    empty.hidden = false;
    box.hidden = true;
    wall.hidden = true;
    return;
  }
  const avg = Math.max(0, Math.min(5, Number(data.avg) || 0));
  empty.hidden = true;
  box.hidden = false;
  $("fbAvg").textContent = avg.toFixed(1);
  $("fbCount").textContent = count.toLocaleString("th-TH");
  $("fbAvgStars").innerHTML = starRow(avg);
  $("fbAvgStars").setAttribute("aria-label", avg.toFixed(1) + " จาก 5 ดาว");

  const by = data.byCategory && typeof data.byCategory === "object" ? data.byCategory : {};
  const rows = CATEGORIES.map((c) => {
    const x = by[c];
    const n = x && typeof x === "object" ? Number(x.count) || 0 : 0;
    const a = x && typeof x === "object" ? Number(x.avg) || 0 : Number(x) || 0;
    return { c, n, a };
  }).filter((r) => r.n > 0);
  $("fbBars").innerHTML = rows.map((r) =>
    '<div class="fb-bar"><span class="fb-bar-name">' + esc(r.c) + '</span><span class="fb-bar-track"><i style="width:' +
    Math.round((Math.max(0, Math.min(5, r.a)) / 5) * 100) + '%"></i></span><b>' + r.a.toFixed(1) + "</b></div>"
  ).join("");
  $("fbBars").hidden = rows.length === 0;

  const items = Array.isArray(data.approvedItems) ? data.approvedItems.filter((x) => x && x.message).slice(0, 12) : [];
  if (!items.length) { wall.hidden = true; return; }
  wall.hidden = false;
  $("fbQuotes").innerHTML = items.map((x) => {
    const r = Math.max(0, Math.min(5, Math.round(Number(x.rating) || 0)));
    const role = String(x.role || "ผู้เข้าชม");
    return '<li class="fb-quote"><div class="fb-quote-top"><span class="fb-avatar">' + esc(role.charAt(0)) + "</span><div><b>" +
      esc(role) + "</b><small>" + esc(x.category || "") + '</small></div><span class="fb-quote-stars">' +
      "★".repeat(r) + (r < 5 ? "<i>" + "★".repeat(5 - r) + "</i>" : "") + "</span></div><p>“" + esc(x.message) + "”</p></li>";
  }).join("");
}

function listenSummary() {
  if (!$("fbSummaryCard")) return;
  renderSummary(null);
  if (!db) return;
  try {
    onSnapshot(doc(db, "ward_config", "feedback_summary"), (snap) => {
      renderSummary(snap.exists() ? snap.data() : null);
    }, () => {
      // ยังไม่มีเอกสาร หรือกฎยังไม่เปิดให้อ่าน → แสดงสถานะว่างอย่างสุภาพ
      renderSummary(null);
    });
  } catch (_) {
    renderSummary(null);
  }
}

function boot() { setupForm(); listenSummary(); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
