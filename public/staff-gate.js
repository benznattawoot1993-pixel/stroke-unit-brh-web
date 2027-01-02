/* โหมดเจ้าหน้าที่ PIN + ขอสิทธิ์ — Stroke Unit BRH */
(function () {
  "use strict";
  if (window.__staffGateLoaded) return;
  window.__staffGateLoaded = true;

  (function injectStyles() {
    if (document.getElementById("sgRosterStyles")) return;
    var st = document.createElement("style");
    st.id = "sgRosterStyles";
    st.textContent =
      ".sg-roster-hint{margin:0 0 14px;padding:10px 12px;border-radius:14px;background:#ecfdf3;border:1px solid #86efac;color:#14532d;line-height:1.55;font-size:14.5px}" +
      ".sg-tabs-3 button{font-size:13.5px;padding:9px 6px}" +
      ".sg-submit-roster{background:linear-gradient(120deg,#166534,#15803d)}" +
      ".sg-bar .sg-welcome{color:#15803d;font-weight:700}" +
      ".sg-welcome-toast{width:min(1280px,calc(100% - 28px));margin:10px auto 0;padding:12px 16px;border-radius:14px;background:#dcfce7;border:1px solid #86efac;color:#14532d;font-weight:700;font-family:'Prompt','Sarabun',sans-serif;transition:opacity .6s}" +
      ".sg-welcome-toast.sg-fade{opacity:.85}" +
      "@media (max-width:480px){.sg-tabs-3{flex-wrap:wrap}.sg-tabs-3 button{flex:1 1 30%;font-size:12.5px}}";
    (document.head || document.documentElement).appendChild(st);
  })();

  var API = "https://script.google.com/macros/s/AKfycbxaoMmeczPodUVdAGEVd0kReSUFE8LICZ166QBne9RhNW14EJVYBDWggZ-AKv2iXYkH/exec";
  var ADMIN_PIN = "014578";
  var IDLE_MS = 30 * 60 * 1000;
  var STAFF_VIEWS = { "number-book": "สมุดนัมเบอร์", "assignment-map": "ผังพยาบาลประจำล็อก L1–L7" };
  var ROSTER = [
    "นายณัฐวุฒิ รังกลิ่น", "น.ส.วิไลพร คำจันทร์วงศ์", "นางสุธีรญา พันธุ์ธนาวัฒน์", "น.ส.เอื้ออารีย์ ศรีมุม",
    "นางชุติมาพร คำมณี", "น.ส.ลัดดาวัลย์ มูลมะณี", "น.ส.ชนนิกานต์ แก้วเรือง", "น.ส.ชุติมา พระโสภา",
    "น.ส.ปรียา แปลงดี", "น.ส.ณัฐอร นาสมบัติ", "น.ส.เกตุวดี สุวรรณพิงคา", "นายธรรมนาถ จรดรัมย์",
    "น.ส.นุชฎา ยมไธสง", "น.ส.สุพัตรา กระแสจันทร์", "น.ส.สุภัทรา หอมหวล", "นายภานุมาส ประสานรัมย์",
    "น.ส.ดาราวดี นิธิมงคล", "น.ส.ศิริญญา จันทร์บุบผา", "น.ส.อรณิชา ดวงเกิด", "น.ส.เบญจวรรณ จินันทูยา",
    "นายโยธารักษ์ ปรือปรัง", "น.ส.สร้อยสุดา เจริญคุณ", "น.ส.สินินนาถ พงษ์บรรเทา", "น.ส.รัชฎาภรณ์ สิมสาร",
    "น.ส.ณัฐมล โพธินาแค", "น.ส.พรสินี เการัมย์", "น.ส.ศรุตา ดีล้ำ", "น.ส.หรรษา ทรงศรี",
    "น.ส.ปนัดดา บุญมั่น", "น.ส.กุสุมา ล้อมไธสง", "น.ส.ปนัดดา เกียงเดิน", "น.ส.กชกร อ่อนอ้ว",
    "น.ส.กันติยา วระเชษฐ", "น.ส.หยดน้ำ ภูมิไธสง", "น.ส.นันติญา อัฐแป", "น.ส.วิชุดา กองทอง",
    "น.ส.ปวันรัตน์ มะลิลา", "น.ส.ปราณี แชกรัมย์", "น.ส.พรรณิภา พวงจันทร์", "นายประทีป ทัศนะ",
    "นายรัตนนคร พิมพ์เสนา", "น.ส.กนกวรรณ นาครินทร์", "น.ส.โยธิยา วงเวียน", "น.ส.สุกัญญา ศรีสง่า",
    // เพิ่มรายชื่อจากตารางเวร ม.ค. 2570 ที่ยังไม่มีในรายการ (ผู้ช่วยพยาบาล / พนักงานช่วยเหลือคนไข้)
    "นางสุขเกษม ชัยกระสัง", "น.ส.นงเยาว์ อรัญ", "น.ส.อรัญญา สมบัติ", "น.ส.กาญจนา เสนารินทร์",
    "น.ส.จุฑารัตน์ ภูมิกาศ", "น.ส.สุนันธิณี โคตุลามา", "น.ส.วารุณี เพ็ญสุริยะ", "น.ส.จิตรวิภา ด่านนอก"
  ];

  /* ---------- ตารางเวรจริง มกราคม 2570 (49 คน: RN / PN / NA) ----------
     ตรงกับ JAN_RAW ใน nurse-roster.js — ใช้ตรวจชื่อในเครื่องทันที ไม่ต้องรอเครือข่าย */
  var WARD_ROSTER_49 = [
    ["น.ส.วิไลพร คำจันทร์วงศ์", "RN"], ["นางสุธีรญา พันธุ์ธนาวัฒน์", "RN"], ["น.ส.เอื้ออารีย์ ศรีมุม", "RN"],
    ["นางชุติมาพร คำมณี", "RN"], ["น.ส.ลัดดาวัลย์ มูลมะณี", "RN"], ["น.ส.ชนนิกานต์ แก้วเรือง", "RN"],
    ["น.ส.ชุติมา พระโสภา", "RN"], ["น.ส.ปรียา แปลงดี", "RN"], ["น.ส.ณัฐอร นาสมบัติ", "RN"],
    ["น.ส.เกตุวดี สุวรรณพิงคา", "RN"], ["นายธรรมนาถ จรดรัมย์", "RN"], ["นายณัฐวุฒิ รังกลิ่น", "RN"],
    ["น.ส.นุชฎา ยมไธสง", "RN"], ["น.ส.สุพัตรา กระแสจันทร์", "RN"], ["น.ส.สุภัทรา หอมหวล", "RN"],
    ["นายภานุมาส ประสานรัมย์", "RN"], ["น.ส.ดาราวดี นิธิมงคล", "RN"], ["น.ส.ศิริญญา จันทร์บุบผา", "RN"],
    ["น.ส.อรณิชา ดวงเกิด", "RN"], ["น.ส.เบญจวรรณ จินันทูยา", "RN"], ["นายโยธารักษ์ ปรือปรัง", "RN"],
    ["น.ส.สร้อยสุดา เจริญคุณ", "RN"], ["น.ส.สินินนาถ พงษ์บรรเทา", "RN"], ["น.ส.รัชฎาภรณ์ สิมสาร", "RN"],
    ["น.ส.ณัฐมล โพธินาแค", "RN"], ["น.ส.พรสินี เการัมย์", "RN"], ["น.ส.ศรุตา ดีล้ำ", "RN"],
    ["น.ส.หรรษา ทรงศรี", "RN"], ["น.ส.ปนัดดา บุญมั่น", "RN"], ["น.ส.กุสุมา ล้อมไธสง", "RN"],
    ["น.ส.ปนัดดา เกียงเดิน", "RN"], ["น.ส.กชกร อ่อนอ้ว", "RN"], ["น.ส.กันติยา วระเชษฐ", "RN"],
    ["น.ส.หยดน้ำ ภูมิไธสง", "RN"], ["น.ส.นันติญา อัฐแป", "RN"], ["น.ส.วิชุดา กองทอง", "RN"],
    ["นางสุขเกษม ชัยกระสัง", "PN"], ["น.ส.นงเยาว์ อรัญ", "PN"], ["น.ส.ปราณี แชกรัมย์", "PN"],
    ["น.ส.อรัญญา สมบัติ", "PN"], ["น.ส.กาญจนา เสนารินทร์", "PN"], ["น.ส.จุฑารัตน์ ภูมิกาศ", "PN"],
    ["น.ส.สุนันธิณี โคตุลามา", "PN"], ["น.ส.พรรณิภา พวงจันทร์", "PN"],
    ["น.ส.กนกวรรณ นาครินทร์", "NA"], ["น.ส.วารุณี เพ็ญสุริยะ", "NA"], ["นายประทีป ทัศนะ", "NA"],
    ["นายรัตนนคร พิมพ์เสนา", "NA"], ["น.ส.จิตรวิภา ด่านนอก", "NA"]
  ].map(function (r) { return { name: r[0], group: r[1] }; });
  var GROUP_LABEL = { RN: "พยาบาลวิชาชีพ", PN: "ผู้ช่วยพยาบาล", NA: "พนักงานช่วยเหลือคนไข้" };
  var ROSTER_SESSION_KEY = "stroke_unit_staff_roster_v1";

  var OWNER_KEY = "stroke_unit_owner_trusted_v1";
  // SHA-256 ของโทเคนลิงก์ส่วนตัวของเจ้าของระบบ (เก็บเฉพาะค่าแฮช ไม่เก็บโทเคนจริง)
  var OWNER_LINK_HASH = "172935f5e8ed474c82f1ac08f3b1cffb4e485868b9294e50a71c5cd6c82835c2";
  var OWNER_NAME = "นายณัฐวุฒิ รังกลิ่น";
  var session = null; // memory only (except trusted owner device, see OWNER_KEY)
  var idleTimer = null;
  var lastStaffView = null;
  var tab = "roster";
  var numberBookTab = "login";

  function canAccess(id) {
    if (!session) return false;
    if (id !== "number-book") return true;
    if (session.roster) return false;
    return session.pinVerified === true || (session.admin === true && session.trustedOwner === true);
  }
  var rosterDraft = "";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function sha256Hex(text) {
    var data = new TextEncoder().encode(String(text));
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
    });
  }


  function normalizeName(s) {
    var n = String(s == null ? "" : s);
    try { n = n.normalize("NFC"); } catch (_) {}
    n = n.replace(/[\u200B-\u200D\uFEFF]/g, "");
    n = n.replace(/[\u00A0\t\r\n]+/g, " ").replace(/\s+/g, " ").trim();
    var prefixes = ["นางสาว", "น\.\s?ส\.\s?", "นส\.", "นาย", "นาง", "พ\.\s?ว\.", "น\.\s?พ\.", "พ\.\s?ญ\."];
    var changed = true;
    while (changed) {
      changed = false;
      for (var i = 0; i < prefixes.length; i++) {
        var re = new RegExp("^" + prefixes[i] + "\s*");
        if (re.test(n)) { n = n.replace(re, "").trim(); changed = true; break; }
      }
    }
    return n.replace(/\s+/g, " ").trim();
  }

  function matchWardRoster(input) {
    var n = normalizeName(input);
    if (!n) return { status: "empty" };
    var parts = n.split(" ");
    var compact = n.replace(/\s+/g, "");
    var full = WARD_ROSTER_49.filter(function (p) {
      var pn = normalizeName(p.name);
      return pn === n || pn.replace(/\s+/g, "") === compact;
    });
    if (full.length === 1) return { status: "ok", person: full[0] };
    if (parts.length === 1) {
      var first = WARD_ROSTER_49.filter(function (p) { return normalizeName(p.name).split(" ")[0] === n; });
      if (first.length === 1) return { status: "ok", person: first[0] };
      if (first.length > 1) return { status: "ambiguous", matches: first };
    }
    return { status: "notfound" };
  }

  function saveRosterSession() {
    if (!session || !session.roster) return;
    try {
      sessionStorage.setItem(ROSTER_SESSION_KEY, JSON.stringify({ name: session.name, role: session.role || "", group: session.group || "", lastActive: session.lastActive }));
    } catch (_) {}
  }

  function clearRosterSession() {
    try { sessionStorage.removeItem(ROSTER_SESSION_KEY); } catch (_) {}
  }

  function restoreRosterSession() {
    if (session) return;
    try {
      var raw = sessionStorage.getItem(ROSTER_SESSION_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || !data.name) return;
      var still = WARD_ROSTER_49.filter(function (p) { return p.name === data.name; })[0];
      if (!still) { clearRosterSession(); return; }
      if (Date.now() - (data.lastActive || 0) > IDLE_MS) { clearRosterSession(); return; }
      session = { name: still.name, role: GROUP_LABEL[still.group] || "", group: still.group, admin: false, roster: true, lastActive: Date.now(), welcome: "" };
    } catch (_) { clearRosterSession(); }
  }

  function currentView() {
    return document.body.getAttribute("data-sb-view") || (location.hash || "").replace(/^#/, "") || "home";
  }

  function isStaffView(view) {
    return view === "number-book" || view === "assignment-map";
  }

  function isTrustedOwnerStored() {
    try { return localStorage.getItem(OWNER_KEY) === "1"; } catch (_) { return false; }
  }

  function restoreTrustedOwner() {
    if (session || !isTrustedOwnerStored()) return;
    session = { name: OWNER_NAME, admin: true, trustedOwner: true, lastActive: Date.now() };
  }

  function isOwnerLoginName(name) {
    var n = String(name || "").replace(/\s+/g, " ").trim();
    return n === "" || n === OWNER_NAME || n === "คุณณัฐวุฒิ" || n === "ณัฐวุฒิ รังกลิ่น" || n === "เจ้าหน้าที่";
  }

  function touch() {
    if (!session) return;
    session.lastActive = Date.now();
    clearTimeout(idleTimer);
    if (session.trustedOwner) return; // เครื่องเจ้าของระบบ: ไม่มีหมดเวลา 30 นาที
    idleTimer = setTimeout(function () { logout("หมดเวลาใช้งาน 30 นาที กรุณาใส่ PIN อีกครั้ง"); }, IDLE_MS);
    saveRosterSession();
  }

  function logout(reason, manual) {
    if (manual && session && session.trustedOwner) {
      try { localStorage.removeItem(OWNER_KEY); } catch (_) {}
    }
    session = null;
    clearRosterSession();
    clearTimeout(idleTimer);
    closeAdmin();
    if (!manual) restoreTrustedOwner();
    renderGates(reason || "");
  }

  function sectionOf(id) { return document.getElementById(id); }

  function ensureGate(id) {
    var sec = sectionOf(id);
    if (!sec) return null;
    var gate = sec.querySelector(":scope > .sg-gate");
    if (!gate) {
      gate = document.createElement("div");
      gate.className = "sg-gate";
      gate.setAttribute("data-sg-for", id);
      sec.insertBefore(gate, sec.firstChild);
    }
    return gate;
  }

  function setContentHidden(id, hidden) {
    var sec = sectionOf(id);
    if (!sec) return;
    sec.classList.toggle("sg-locked", hidden);
    var bar = sec.querySelector(":scope > .sg-bar");
    if (id === "number-book") {
      document.body.classList.toggle("sg-nb-locked", hidden);
      Array.prototype.forEach.call(sec.children, function (child) {
        if (!child.classList.contains("sg-gate")) child.inert = hidden;
      });
      if (hidden) {
        var modal = document.getElementById("nrModalHost");
        if (modal) modal.innerHTML = "";
        document.documentElement.classList.remove("nr-lock");
        sec.querySelectorAll(":scope > .sg-welcome-toast").forEach(function (el) { el.remove(); });
        document.querySelectorAll(".nb-toast").forEach(function (el) { el.remove(); });
        if (window.StrokeNurseRoster && window.StrokeNurseRoster.lock) window.StrokeNurseRoster.lock();
      }
    }
    if (session && !hidden) {
      if (!bar) {
        bar = document.createElement("div");
        bar.className = "sg-bar";
        sec.insertBefore(bar, sec.firstChild.nextSibling);
      }
      bar.innerHTML = '<span class="sg-note">' + (session.trustedOwner
          ? "เข้าสู่ระบบอัตโนมัติ (เครื่องเจ้าของระบบ): " + esc(OWNER_NAME) + " · Admin"
          : session.roster
            ? '<span class="sg-welcome">' + esc(session.welcome || ("ยืนยันสิทธิ์สำเร็จ — ยินดีต้อนรับ " + session.name)) + '</span>' + (session.role ? ' <span class="sg-role">· ' + esc(session.role) + "</span>" : "")
            : "เข้าสู่ระบบแล้ว: " + esc(session.name) + (session.admin ? " · Admin" : "")) + '</span>' +
        (session.admin ? '<button type="button" data-sg="admin">จัดการสิทธิ์เจ้าหน้าที่ (Admin)</button>' : "") +
        (session.admin && id === "number-book" ? '<a class="sg-roster-admin-link" href="roster-admin.html">📅 จัดการตารางเวรรายเดือน</a>' : "") +
        '<button type="button" data-sg="logout">ออกจากโหมดเจ้าหน้าที่</button>';
      bar.hidden = false;
    } else if (bar) {
      bar.hidden = true;
    }
  }

  function gateHtml(sectionId, message) {
    var options = ROSTER.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + "</option>"; }).join("");
    var pinOnly = sectionId === "number-book";
    var activeTab = pinOnly ? (numberBookTab === "request" ? "request" : "login") : tab;
    var rosterTab = !pinOnly && activeTab === "roster";
    var login = activeTab === "login";
    return '<div class="sg-kicker">STROKE UNIT · STAFF ONLY</div>' +
      "<h2>โหมดเจ้าหน้าที่</h2>" +
      '<p class="sg-lead">ส่วนนี้สำหรับเจ้าหน้าที่หอผู้ป่วยโรคหลอดเลือดสมองเท่านั้น (' + esc(STAFF_VIEWS[sectionId] || "") + ') หน้าอื่นของเว็บไซต์เปิดดูได้ตามปกติ</p>' +
      (pinOnly
        ? '<p class="sg-lead">เข้าสู่ระบบด้วยชื่อและ PIN ของคุณ หากยังไม่มีสิทธิ์ กรุณากด “ขอสิทธิ์เข้าใช้งาน” และตั้ง PIN 6 หลัก จากนั้นรอคุณณัฐวุฒิอนุมัติ</p><div class="sg-tabs">'
        : '<p class="sg-roster-hint"><b>เจ้าหน้าที่ที่มีรายชื่อในตารางเวรของวอร์ด (49 คน)</b> พิมพ์ชื่อ-นามสกุลเพื่อเข้าใช้งานได้ทันที ไม่ต้องรอ Admin อนุมัติ</p>' +
      '<div class="sg-tabs sg-tabs-3">' +
        '<button type="button" class="' + (rosterTab ? "active" : "") + '" data-sg="tab" data-tab="roster">เข้าด้วยชื่อในตารางเวร</button>') +
        '<button type="button" class="' + (login ? "active" : "") + '" data-sg="tab" data-tab="login">เข้าสู่ระบบด้วย PIN</button>' +
        '<button type="button" class="' + (activeTab === "request" ? "active" : "") + '" data-sg="tab" data-tab="request">ขอสิทธิ์เข้าใช้งาน</button>' +
      "</div>" +
      (rosterTab
        ? '<form data-sg="roster-form" data-section="' + sectionId + '">' +
            '<label class="sg-field">ชื่อ-นามสกุล (ตามตารางเวร)<input name="rosterName" type="text" autocomplete="name" placeholder="พิมพ์ชื่อ-นามสกุล" value="' + esc(rosterDraft) + '" required></label>' +
            '<button class="sg-submit sg-submit-roster" type="submit">ตรวจสอบชื่อและเข้าใช้งาน</button>' +
          "</form>" +
          '<p class="sg-note">ใส่คำนำหน้าหรือไม่ใส่ก็ได้ เช่น น.ส. / นาย / นาง · ถ้ามีชื่อซ้ำในตารางเวร กรุณาพิมพ์นามสกุลด้วย</p>'
        : login
        ? '<form data-sg="login-form" data-section="' + sectionId + '">' +
            '<label class="sg-field">ชื่อ / รหัสพนักงาน<select name="name"><option value="">เลือกชื่อเจ้าหน้าที่</option>' + options + '<option value="__other">พิมพ์ชื่อเอง</option></select></label>' +
            '<label class="sg-field">หรือพิมพ์ชื่อ<input name="nameText" type="text" autocomplete="username" placeholder="ชื่อ–นามสกุล หรือรหัสพนักงาน"></label>' +
            '<label class="sg-field">PIN 6 หลัก<input class="sg-pin" name="pin" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" autocomplete="one-time-code" placeholder="••••••" required></label>' +
            '<button class="sg-submit" type="submit">เข้าสู่ระบบ</button>' +
          "</form>" +
          '<p class="sg-note">ต้องใส่ PIN ทุกครั้งที่เปิดหน้าใหม่ และระบบจะออกจากโหมดนี้อัตโนมัติเมื่อไม่ได้ใช้งาน 30 นาที</p>'
        : '<form data-sg="request-form">' +
            '<label class="sg-field">ชื่อ–นามสกุล<input name="fullName" type="text" required placeholder="ชื่อ–นามสกุล"></label>' +
            '<label class="sg-field">ตำแหน่ง<select name="position" required><option value="พยาบาลวิชาชีพ">พยาบาลวิชาชีพ</option><option value="ผู้ช่วยพยาบาล">ผู้ช่วยพยาบาล</option><option value="พนักงานช่วยเหลือคนไข้">พนักงานช่วยเหลือคนไข้</option><option value="อื่นๆ">อื่นๆ</option></select></label>' +
            '<label class="sg-field">ตั้ง PIN 6 หลัก<input class="sg-pin" name="pin" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required placeholder="••••••"></label>' +
            '<button class="sg-submit" type="submit">ส่งคำขอสิทธิ์</button>' +
          "</form>" +
          '<p class="sg-note">ส่งคำขอแล้วรอคุณณัฐวุฒิอนุมัติสิทธิ์ ก่อนจึงจะเข้าด้วย PIN ได้</p>') +
      '<p class="sg-msg' + (message && /ไม่|ผิด|หมด|รอ|ยัง|ซ้ำ/.test(message) ? " err" : "") + '" data-sg-msg>' + esc(message || "") + "</p>";
  }

  var numberBookWasOpen = false;
  function renderGates(message) {
    var numberBookOpen = canAccess("number-book");
    var newlyOpened = numberBookOpen && !numberBookWasOpen;
    numberBookWasOpen = numberBookOpen;
    Object.keys(STAFF_VIEWS).forEach(function (id) {
      var gate = ensureGate(id);
      if (!gate) return;
      if (canAccess(id)) {
        gate.hidden = true;
        gate.innerHTML = "";
        setContentHidden(id, false);
      } else {
        gate.hidden = false;
        gate.innerHTML = gateHtml(id, message || "");
        setContentHidden(id, true);
      }
    });
    if (newlyOpened) {
      if (window.StrokeNumberBook && window.StrokeNumberBook.render) window.StrokeNumberBook.render();
      else if (window.StrokeNurseRoster) window.StrokeNurseRoster.sync();
    }
  }

  function apiGet(params) {
    var q = Object.keys(params).map(function (k) { return encodeURIComponent(k) + "=" + encodeURIComponent(params[k]); }).join("&");
    return fetch(API + "?" + q + "&_=" + Date.now(), { cache: "no-store" }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  function isStaffApi(data) {
    return data && (data.staffApi === true || data.action || typeof data.approved === "boolean" || Array.isArray(data.requests) || Array.isArray(data.logs));
  }

  function login(name, pin, sectionId) {
    pin = String(pin || "").replace(/\D/g, "");
    if (!/^\d{6}$/.test(pin)) return Promise.resolve({ ok: false, message: "กรุณาใส่ PIN 6 หลัก" });
    return sha256Hex(pin).then(function (pinHash) {
      return apiGet({ action: "staff_login", name: name || "", pinHash: pinHash, section: STAFF_VIEWS[sectionId] || sectionId }).then(function (data) {
        if (isStaffApi(data) && data.ok && data.approved) {
          return { ok: true, name: data.name || name || "เจ้าหน้าที่", requestedName: name || "", admin: !!data.admin, note: "" };
        }
        if (isStaffApi(data) && data.ok === false) {
          if (pin === ADMIN_PIN) return { ok: true, name: name || "คุณณัฐวุฒิ", requestedName: name || "", admin: true, note: "" };
          return { ok: false, message: data.message || "PIN ไม่ถูกต้อง หรือยังไม่ได้รับอนุมัติ" };
        }
        if (pin === ADMIN_PIN) {
          return { ok: true, name: name || "คุณณัฐวุฒิ", requestedName: name || "", admin: true, note: "โหมด Admin พร้อมใช้งาน (กรุณาอัปเดตโค้ดบอทใน Google Apps Script เพื่อเปิดรับคำขอสิทธิ์จากเจ้าหน้าที่)" };
        }
        return { ok: false, message: "ยังเข้าสู่ระบบเจ้าหน้าที่ไม่ได้ กรุณาอัปเดตโค้ดบอทใน Google Apps Script หรือใช้ PIN ของผู้ดูแล" };
      }).catch(function () {
        if (pin === ADMIN_PIN) {
          return { ok: true, name: name || "คุณณัฐวุฒิ", requestedName: name || "", admin: true, note: "โหมด Admin พร้อมใช้งาน (กรุณาอัปเดตโค้ดบอทใน Google Apps Script เพื่อเปิดรับคำขอสิทธิ์จากเจ้าหน้าที่)" };
        }
        return { ok: false, message: "เชื่อมระบบสิทธิ์ไม่สำเร็จ กรุณาลองใหม่" };
      });
    });
  }

  function requestAccess(fullName, position, pin) {
    pin = String(pin || "").replace(/\D/g, "");
    if (!fullName) return Promise.resolve({ ok: false, message: "กรุณากรอกชื่อ–นามสกุล" });
    if (!/^\d{6}$/.test(pin)) return Promise.resolve({ ok: false, message: "กรุณาตั้ง PIN 6 หลัก" });
    return sha256Hex(pin).then(function (pinHash) {
      return apiGet({ action: "request_access", fullName: fullName, position: position || "", pinHash: pinHash }).then(function (data) {
        if (isStaffApi(data) && data.ok) return { ok: true, message: "ส่งคำขอแล้ว รอคุณณัฐวุฒิอนุมัติสิทธิ์ครับ" };
        if (isStaffApi(data) && data.message) return { ok: false, message: data.message };
        return { ok: false, message: "ยังส่งคำขอไม่ได้ กรุณาอัปเดตโค้ดบอทใน Google Apps Script เพื่อเปิดรับคำขอสิทธิ์จากเจ้าหน้าที่" };
      }).catch(function () {
        return { ok: false, message: "ส่งคำขอไม่สำเร็จ กรุณาลองใหม่" };
      });
    });
  }

  function unlock(result, sectionId) {
    session = { name: result.name, admin: !!result.admin, pinVerified: true, lastActive: Date.now(), note: result.note || "", pinAdmin: !!result.admin };
    if (session.admin && (isOwnerLoginName(result.name) || isOwnerLoginName(result.requestedName))) {
      try { localStorage.setItem(OWNER_KEY, "1"); } catch (_) {}
      session.trustedOwner = true;
      session.name = OWNER_NAME;
    }
    touch();
    renderGates(result.note || "");
    if (result.note) {
      var gate = ensureGate(sectionId);
      var sec = sectionOf(sectionId);
      if (sec) {
        var note = sec.querySelector(".sg-admin-note");
        if (!note) {
          note = document.createElement("p");
          note.className = "sg-note sg-admin-note";
          note.style.width = "min(1280px, calc(100% - 28px))";
          note.style.margin = "8px auto";
          sec.insertBefore(note, sec.children[1] || null);
        }
        note.textContent = result.note;
        note.hidden = false;
      }
    }
  }


  function unlockByRoster(person, sectionId) {
    if (sectionId !== "assignment-map") return;
    session = {
      name: person.name,
      role: GROUP_LABEL[person.group] || "",
      group: person.group,
      admin: false,
      roster: true,
      lastActive: Date.now(),
      welcome: "ยืนยันสิทธิ์สำเร็จ — ยินดีต้อนรับ " + person.name
    };
    rosterDraft = "";
    touch();
    saveRosterSession();
    renderGates("");
    showWelcome(sectionId);
  }

  function showWelcome(sectionId) {
    if (!session || !session.roster) return;
    ["assignment-map"].forEach(function (id) {
      var sec = sectionOf(id);
      if (!sec) return;
      var old = sec.querySelector(":scope > .sg-welcome-toast");
      if (old) old.remove();
      var t = document.createElement("div");
      t.className = "sg-welcome-toast";
      t.setAttribute("role", "status");
      t.textContent = session.welcome || ("ยืนยันสิทธิ์สำเร็จ — ยินดีต้อนรับ " + session.name);
      var bar = sec.querySelector(":scope > .sg-bar");
      if (bar && bar.nextSibling) sec.insertBefore(t, bar.nextSibling);
      else if (bar) sec.appendChild(t);
      else sec.insertBefore(t, sec.firstChild);
      setTimeout(function () { if (t.parentNode) t.classList.add("sg-fade"); }, 6000);
    });
  }

  function closeAdmin() {
    var el = document.getElementById("sgAdmin");
    if (el) el.remove();
  }

  function openAdmin() {
    if (!session || !session.admin) return;
    closeAdmin();
    var wrap = document.createElement("div");
    wrap.className = "sg-admin";
    wrap.id = "sgAdmin";
    wrap.innerHTML = '<div class="sg-drawer" role="dialog" aria-label="จัดการสิทธิ์เจ้าหน้าที่"><button type="button" class="sg-close" data-sg="close-admin" aria-label="ปิด">×</button><h3>จัดการสิทธิ์เจ้าหน้าที่ (Admin)</h3><p class="sg-note">อนุมัติหรือระงับสิทธิ์ได้ในครั้งเดียว และดูประวัติการเข้าดูล่าสุด</p><div data-sg-admin-body>กำลังโหลด...</div></div>';
    document.body.appendChild(wrap);
    loadAdmin();
  }

  function loadAdmin() {
    var body = document.querySelector("[data-sg-admin-body]");
    if (!body) return;
    sha256Hex(ADMIN_PIN).then(function () { return null; });
    var pinHashPromise = session && session.adminHash ? Promise.resolve(session.adminHash) : sha256Hex(ADMIN_PIN);
    pinHashPromise.then(function (adminHash) {
      return Promise.all([
        apiGet({ action: "list_access", adminPinHash: adminHash }),
        apiGet({ action: "access_log", adminPinHash: adminHash })
      ]);
    }).then(function (pair) {
      var list = pair[0];
      var logs = pair[1];
      if (!isStaffApi(list)) {
        body.innerHTML = '<p class="sg-note">โหมด Admin พร้อมใช้งาน (กรุณาอัปเดตโค้ดบอทใน Google Apps Script เพื่อเปิดรับคำขอสิทธิ์จากเจ้าหน้าที่)</p>';
        return;
      }
      var reqs = Array.isArray(list.requests) ? list.requests : [];
      var logItems = logs && Array.isArray(logs.logs) ? logs.logs : [];
      var html = "<h4>คำขอสิทธิ์</h4>";
      if (!reqs.length) html += '<p class="sg-note">ยังไม่มีคำขอสิทธิ์</p>';
      reqs.forEach(function (r) {
        html += '<div class="sg-row"><b>' + esc(r.fullName || r.name || "") + '</b><span>' + esc(r.position || "") + '</span> <span class="sg-status">' + esc(r.status || "") + '</span><div class="sg-actions">' +
          '<button type="button" class="sg-ok" data-sg="approve" data-id="' + esc(r.id || r.fullName || "") + '">อนุมัติ</button>' +
          '<button type="button" class="sg-no" data-sg="revoke" data-id="' + esc(r.id || r.fullName || "") + '">ระงับสิทธิ์</button>' +
          "</div></div>";
      });
      html += "<h4>ประวัติการเข้าดู (AccessLog)</h4>";
      if (!logItems.length) html += '<p class="sg-note">ยังไม่มีประวัติ</p>';
      logItems.slice(0, 40).forEach(function (r) {
        html += '<div class="sg-row"><b>' + esc(r.name || "") + "</b><span>" + esc(r.when || r.timestamp || "") + " · " + esc(r.section || "") + "</span></div>";
      });
      body.innerHTML = html;
    }).catch(function () {
      body.innerHTML = '<p class="sg-note">โหมด Admin พร้อมใช้งาน (กรุณาอัปเดตโค้ดบอทใน Google Apps Script เพื่อเปิดรับคำขอสิทธิ์จากเจ้าหน้าที่)</p>';
    });
  }

  function adminAction(action, id) {
    sha256Hex(ADMIN_PIN).then(function (adminHash) {
      return apiGet({ action: action, id: id, adminPinHash: adminHash });
    }).then(function () { loadAdmin(); }).catch(function () { loadAdmin(); });
  }

  function nameFromForm(form) {
    var sel = form.querySelector('[name="name"]');
    var txt = form.querySelector('[name="nameText"]');
    var typed = txt ? txt.value.trim() : "";
    if (typed) return typed;
    if (sel && sel.value && sel.value !== "__other") return sel.value;
    return "";
  }

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-sg]");
    if (!btn) return;
    var act = btn.getAttribute("data-sg");
    if (act === "tab") {
      var tabGate = btn.closest(".sg-gate");
      if (tabGate && tabGate.getAttribute("data-sg-for") === "number-book") {
        numberBookTab = btn.getAttribute("data-tab") === "request" ? "request" : "login";
      } else {
        tab = btn.getAttribute("data-tab") || "login";
      }
      renderGates("");
    } else if (act === "logout") {
      logout("", true);
    } else if (act === "admin") {
      openAdmin();
    } else if (act === "close-admin") {
      closeAdmin();
    } else if (act === "approve") {
      adminAction("approve_access", btn.getAttribute("data-id"));
    } else if (act === "revoke") {
      adminAction("revoke_access", btn.getAttribute("data-id"));
    }
    if (ev.target.id === "sgAdmin") closeAdmin();
  });

  document.addEventListener("submit", function (ev) {
    var form = ev.target;
    if (!form || !form.getAttribute) return;
    var kind = form.getAttribute("data-sg");
    if (kind !== "login-form" && kind !== "request-form" && kind !== "roster-form") return;
    ev.preventDefault();
    var msg = form.parentNode.querySelector("[data-sg-msg]");
    if (kind === "roster-form") {
      var rosterGate = form.closest(".sg-gate");
      var assignmentSection = sectionOf("assignment-map");
      if (!rosterGate || !assignmentSection || rosterGate.parentNode !== assignmentSection || form.getAttribute("data-section") !== "assignment-map") {
        if (msg) { msg.textContent = "กรุณาเข้าสู่ระบบด้วย PIN หรือขอสิทธิ์เข้าใช้งาน"; msg.classList.add("err"); }
        return;
      }
      var input = form.querySelector('[name="rosterName"]');
      var typed = input ? input.value : "";
      rosterDraft = typed;
      var m = matchWardRoster(typed);
      if (m.status === "ok") {
        unlockByRoster(m.person, form.getAttribute("data-section"));
        return;
      }
      var text = m.status === "empty" ? "กรุณาพิมพ์ชื่อ-นามสกุลตามตารางเวรครับ"
        : m.status === "ambiguous" ? "พบชื่อซ้ำในตารางเวร กรุณาพิมพ์นามสกุลด้วยครับ"
        : "ไม่พบรายชื่อในตารางเวรปัจจุบัน — สามารถกรอก PIN เจ้าหน้าที่ หรือส่งคำขอสิทธิ์ให้ Admin ตรวจสอบได้ครับ";
      if (msg) { msg.textContent = text; msg.classList.add("err"); }
      if (input) input.focus();
      return;
    }
    if (kind === "login-form") {
      var sectionId = form.getAttribute("data-section");
      var pin = (form.querySelector('[name="pin"]') || {}).value || "";
      var name = nameFromForm(form);
      if (msg) msg.textContent = "กำลังตรวจสอบสิทธิ์...";
      login(name, pin, sectionId).then(function (res) {
        if (res.ok) unlock(res, sectionId);
        else if (msg) { msg.textContent = res.message; msg.classList.add("err"); }
      });
    } else {
      var fullName = (form.querySelector('[name="fullName"]') || {}).value || "";
      var position = (form.querySelector('[name="position"]') || {}).value || "";
      var pin2 = (form.querySelector('[name="pin"]') || {}).value || "";
      if (msg) msg.textContent = "กำลังส่งคำขอ...";
      requestAccess(fullName.trim(), position, pin2).then(function (res) {
        if (msg) { msg.textContent = res.message; msg.classList.toggle("err", !res.ok); }
      });
    }
  });

  ["click", "keydown", "touchstart", "mousemove"].forEach(function (evt) {
    document.addEventListener(evt, function () { if (session && isStaffView(currentView())) touch(); }, { passive: true });
  });

  function onViewMaybeChanged() {
    var view = currentView();
    if (isStaffView(view)) {
      if (lastStaffView && lastStaffView !== view && session) {
        // switching between staff sections keeps the in-memory session
      }
      lastStaffView = view;
      renderGates("");
      return;
    }
    if (lastStaffView && session) logout("");
    lastStaffView = null;
  }

  restoreTrustedOwner();
  restoreRosterSession();

  // ลิงก์ส่วนตัวของเจ้าของระบบ: ?owner=<token> -> ตรวจ SHA-256 แล้วจำเครื่องนี้ไว้
  function readOwnerParam() {
    try {
      var params = new URLSearchParams(location.search);
      return params.has("owner") ? (params.get("owner") || "") : null;
    } catch (_) { return null; }
  }

  function stripOwnerParam() {
    try {
      var params = new URLSearchParams(location.search);
      if (!params.has("owner")) return;
      params.delete("owner");
      var qs = params.toString();
      var cleanUrl = location.pathname + (qs ? "?" + qs : "") + (location.hash || "");
      history.replaceState(null, "", cleanUrl);
    } catch (_) {}
  }

  function applyOwnerLink(rawToken) {
    if (!rawToken || !window.crypto || !crypto.subtle) return Promise.resolve(false);
    return sha256Hex(rawToken).then(function (hash) {
      if (hash !== OWNER_LINK_HASH) return false;
      try { localStorage.setItem(OWNER_KEY, "1"); } catch (_) {}
      session = { name: OWNER_NAME, admin: true, trustedOwner: true, lastActive: Date.now() };
      return true;
    }).catch(function () { return false; });
  }

  var pendingOwnerToken = readOwnerParam();
  if (pendingOwnerToken !== null) {
    // ซ่อนเนื้อหาส่วนเจ้าหน้าที่ไว้ก่อนระหว่างตรวจโทเคน กันเนื้อหาหรือหน้า PIN กะพริบ
    ["number-book", "assignment-map"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) sec.classList.add("sg-locked");
    });
  }

  function watch() {
    var obs = new MutationObserver(function () { onViewMaybeChanged(); });
    obs.observe(document.body, { attributes: true, attributeFilter: ["data-sb-view"] });
    window.addEventListener("hashchange", function () { setTimeout(onViewMaybeChanged, 0); });
    renderGates("");
    onViewMaybeChanged();
  }

  function startGate() {
    if (pendingOwnerToken === null) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
      else watch();
      return;
    }
    // มี ?owner= : รอผลตรวจโทเคนก่อนแสดงหน้าล็อกใด ๆ แล้วลบพารามิเตอร์ออกจากแถบที่อยู่ทันที
    applyOwnerLink(pendingOwnerToken).then(function () {
      stripOwnerParam();
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watch);
      else watch();
    });
  }
  startGate();

  window.StrokeStaffGate = {
    isUnlocked: function (sectionId) { return sectionId ? canAccess(sectionId) : !!session; },
    currentUser: function () { return canAccess("number-book") ? { name: session.name || "", admin: !!session.admin } : null; },
    logout: logout,
    wardRoster: function () { return WARD_ROSTER_49.map(function (p) { return { name: p.name, group: p.group }; }); },
    matchWardRoster: matchWardRoster
  };
})();
