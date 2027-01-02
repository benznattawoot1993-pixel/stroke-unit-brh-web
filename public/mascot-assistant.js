/* น้องสโตรกี้ ผู้ช่วยบนหน้าเว็บ (Stroke Unit BRH) */
(function () {
  "use strict";
  if (window.__strokeeAssistantLoaded) return;
  window.__strokeeAssistantLoaded = true;

  var OUTFITS = {
    nurse: { src: "assets/mascot/strokee_nurse_gray.webp", active: "assets/mascot/strokee_nurse_color.webp", alt: "น้องสโตรกี้ชุดพยาบาล" },
    reindeer: { src: "assets/mascot/strokee_reindeer.png", alt: "น้องสโตรกี้ชุดเรนเดียร์" }
  };
  var STORE_KEY = "strokeeOutfit";
  var BUBBLE_KEY = "strokeeBubbleClosed";
  var POS_KEY = "strokeeDock";
  var EDGE = 12;
  var DRAG_MIN = 8;
  var IDLE_MS = 3500;
  var BUBBLE_MS = 8000;

  function stored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  function sessionGet(key) { try { return sessionStorage.getItem(key); } catch (e) { return null; } }
  function sessionSet(key, val) { try { sessionStorage.setItem(key, val); } catch (e) {} }

  var outfit = stored(STORE_KEY);
  // แสดงชุดพยาบาลใหม่หนึ่งครั้ง แม้เบราว์เซอร์เคยบันทึกชุดเทศกาลไว้
  if (stored("strokeeOutfitV2") !== "1") {
    outfit = "nurse";
    store(STORE_KEY, outfit);
    store("strokeeOutfitV2", "1");
  }
  if (outfit !== "nurse" && outfit !== "reindeer") outfit = "nurse";

  var ACTIONS = [
    { icon: "📊", cls: "i1", t: "แดชบอร์ด SMART STROKE", d: "ดูยอดผู้ป่วยและตัวชี้วัดล่าสุด", target: "#kpi" },
    { icon: "🗺️", cls: "i2", t: "แผนผังแนะนำหอผู้ป่วย", d: "ดูตำแหน่งเตียงและห้องต่างๆ", target: "#orientation-map" },
    { icon: "👪", cls: "i3", t: "แนวทางเข้าเยี่ยมสำหรับญาติ", d: "เวลาเยี่ยมและข้อควรปฏิบัติ", target: "#orientation-map .su-map-rules", fallback: "#orientation-map" },
    { icon: "🩺", cls: "i4", t: "ประเมินอาการ BEFAST", d: "รู้ทันโรคหลอดเลือดสมอง", target: "#befast" },
    { icon: "💬", cls: "i5", t: "ติดต่อสอบถาม / ขอความช่วยเหลือ", d: "ให้น้องสโตรกี้พาไปช่องทางติดต่อหอผู้ป่วย", target: ".footer", fallback: "#top" }
  ];

  var QUICK = [
    { icon: "📖", t: "สมุดนัมเบอร์ & ตารางเวร", d: "สำหรับเจ้าหน้าที่", href: "#number-book" },
    { icon: "🧑‍⚕️", t: "ผังพยาบาลประจำล็อก L1–L7", d: "สำหรับเจ้าหน้าที่", href: "#assignment-map" },
    { icon: "📞", t: "โทรหอผู้ป่วย", d: "044-615-002<br>ต่อ 8250, 8251", href: "tel:044615002", cls: "call" },
    { icon: "🚑", t: "ฉุกเฉิน 1669", d: "สายด่วนการแพทย์ฉุกเฉิน", href: "tel:1669", cls: "sos" }
  ];

  function build() {
    var root = document.createElement("div");
    root.className = "stk-root";
    root.id = "strokeeAssistant";
    var actionsHtml = ACTIONS.map(function (a, i) {
      return '<button class="stk-act" type="button" data-idx="' + i + '"><span class="stk-ico ' + a.cls + '" aria-hidden="true">' + a.icon + '</span>' +
        '<span><span class="t">' + a.t + '</span><span class="d">' + a.d + '</span></span><span class="stk-chev" aria-hidden="true">›</span></button>';
    }).join("");
    var quickHtml = QUICK.map(function (q) {
      return '<a class="stk-q ' + (q.cls || "") + '" href="' + q.href + '"><span class="qi" aria-hidden="true">' + q.icon + '</span>' +
        '<span><span class="t">' + q.t + '</span><span class="d">' + q.d + '</span></span></a>';
    }).join("");
    root.innerHTML =
      '<div class="stk-float">' +
        '<div class="stk-bubble" role="status"><small>น้องสโตรกี้</small>สวัสดีปีใหม่ค่า<br>มีอะไรให้น้องสโตรกี้ช่วยไหมคะ' +
          '<button class="stk-bubble-close" type="button" aria-label="ปิดข้อความทักทาย">×</button></div>' +
        '<button class="stk-mascot" type="button" aria-label="เปิดผู้ช่วยน้องสโตรกี้ (ลากเพื่อย้ายตำแหน่งได้)" title="แตะเพื่อเปิดเมนู · ลากเพื่อย้ายตำแหน่ง" aria-expanded="false" aria-controls="strokeeCard">' +
          '<span class="stk-shadow" aria-hidden="true"></span>' +
          '<span class="stk-spark s1" aria-hidden="true">✦</span><span class="stk-spark s2" aria-hidden="true">✧</span><span class="stk-spark s3" aria-hidden="true">❄</span>' +
          '<img class="stk-main" alt="น้องสโตรกี้ชุดพยาบาล" decoding="async" draggable="false">' +
          '<img class="stk-color" src="' + OUTFITS.nurse.active + '" alt="" aria-hidden="true" decoding="async" draggable="false">' +
        '</button>' +
      '</div>' +
      '<div class="stk-card" id="strokeeCard" role="dialog" aria-modal="false" aria-labelledby="strokeeCardTitle" hidden>' +
        '<div class="stk-head">' +
          '<span class="stk-snow" style="left:18px;top:12px;width:4px;height:4px"></span>' +
          '<span class="stk-snow" style="left:120px;top:8px;width:3px;height:3px"></span>' +
          '<span class="stk-snow" style="right:48px;top:16px;width:4px;height:4px"></span>' +
          '<span class="stk-snow" style="right:70px;bottom:12px;width:3px;height:3px"></span>' +
          '<div class="stk-avatar"><img alt=""></div>' +
          '<div><div class="stk-name" id="strokeeCardTitle">น้องสโตรกี้</div><div class="stk-role">ผู้ช่วยหอผู้ป่วยโรคหลอดเลือดสมอง</div></div>' +
          '<button class="stk-close" type="button" aria-label="ปิดกล่องผู้ช่วย">×</button>' +
        '</div>' +
        '<div class="stk-card-body">' +
          '<div class="stk-toggle-row"><div class="stk-toggle-label">เลือกชุด</div>' +
            '<div class="stk-toggle" role="group" aria-label="เลือกชุด">' +
              '<button type="button" data-outfit="nurse" aria-pressed="false"><img src="' + OUTFITS.nurse.active + '" alt="">ชุดพยาบาล</button>' +
              '<button type="button" data-outfit="reindeer" aria-pressed="false"><img src="' + OUTFITS.reindeer.src + '" alt="">ชุดเรนเดียร์</button>' +
            '</div></div>' +
          '<div class="stk-actions">' + actionsHtml + '</div>' +
          '<div class="stk-quick">' + quickHtml + '</div>' +
          '<button class="stk-top" type="button">⬆️ กลับขึ้นด้านบน</button>' +
          '<div class="stk-note">💡 ลากน้องสโตรกี้เพื่อย้ายตำแหน่งได้ น้องจะเกาะขอบจอซ้ายหรือขวาให้เอง</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(root);
    return root;
  }

  function init() {
    if (!document.body) return;
    var root = build();
    var floatImg = root.querySelector(".stk-mascot img");
    var avatarImg = root.querySelector(".stk-avatar img");
    var mascotBtn = root.querySelector(".stk-mascot");
    var bubble = root.querySelector(".stk-bubble");
    var card = root.querySelector(".stk-card");
    var closeBtn = root.querySelector(".stk-close");
    var toggleBtns = root.querySelectorAll(".stk-toggle button");

    function applyOutfit(animate) {
      var o = OUTFITS[outfit];
      var swap = function () {
        root.dataset.outfit = outfit;
        floatImg.src = o.src; floatImg.alt = o.alt;
        avatarImg.src = o.active || o.src;
        floatImg.classList.remove("is-swap"); avatarImg.classList.remove("is-swap");
      };
      if (animate) {
        floatImg.classList.add("is-swap"); avatarImg.classList.add("is-swap");
        setTimeout(swap, 220);
      } else swap();
      toggleBtns.forEach(function (b) {
        var on = b.dataset.outfit === outfit;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }
    applyOutfit(false);

    if (sessionGet(BUBBLE_KEY) === "1") bubble.hidden = true;
    root.querySelector(".stk-bubble-close").addEventListener("click", function (e) {
      e.stopPropagation();
      bubble.hidden = true;
      sessionSet(BUBBLE_KEY, "1");
    });

    function openCard() {
      card.hidden = false;
      root.classList.add("is-open");
      mascotBtn.setAttribute("aria-expanded", "true");
      bubble.hidden = true;
      placeCard();
      wake();
      setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, 60);
    }
    function closeCard(focusBack) {
      card.hidden = true;
      root.classList.remove("is-open");
      mascotBtn.setAttribute("aria-expanded", "false");
      if (focusBack) mascotBtn.focus({ preventScroll: true });
      wake();
    }
    var suppressClick = false;
    mascotBtn.addEventListener("click", function (e) {
      if (suppressClick && e.detail !== 0) { suppressClick = false; e.preventDefault(); return; }
      if (card.hidden) openCard(); else closeCard(false);
    });

    /* ---------- ลากย้ายตำแหน่งน้องสโตรกี้แบบ AssistiveTouch (เมาส์ / นิ้ว / ปากกา) ---------- */
    var pos = null;      // ตำแหน่งปัจจุบัน {left, top}
    var dock = null;     // ตำแหน่งที่บันทึก {side, topRatio}
    var idleTimer = 0;
    var drag = null;
    function vw() { return document.documentElement.clientWidth || window.innerWidth; }
    function vh() { return window.innerHeight; }
    function clamp(v, lo, hi) { return Math.max(lo, Math.min(v, Math.max(lo, hi))); }
    function size() { return { w: mascotBtn.offsetWidth || 132, h: mascotBtn.offsetHeight || 156 }; }
    function currentPos() {
      if (pos) return { left: pos.left, top: pos.top };
      var r = root.getBoundingClientRect(), s = size();
      return { left: r.right - s.w, top: r.bottom - s.h };
    }
    function wake() {
      root.classList.remove("is-idle");
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        if (!drag && card.hidden && !mascotBtn.matches(":focus-visible")) root.classList.add("is-idle");
      }, IDLE_MS);
    }
    function setPos(left, top) {
      var s = size();
      pos = { left: clamp(left, EDGE, vw() - s.w - EDGE), top: clamp(top, EDGE, vh() - s.h - EDGE) };
      root.classList.add("is-moved");
      root.style.left = pos.left + "px";
      root.style.top = pos.top + "px";
      placeBubble();
      if (!card.hidden) placeCard();
    }
    function applyDock() {
      if (!dock || root.hidden) return;
      var s = size();
      var range = Math.max(0, vh() - s.h - EDGE * 2);
      setPos(dock.side === "left" ? EDGE : vw() - s.w - EDGE, EDGE + dock.topRatio * range);
    }
    function snap() {
      var s = size();
      var range = Math.max(1, vh() - s.h - EDGE * 2);
      dock = { side: pos.left + s.w / 2 < vw() / 2 ? "left" : "right", topRatio: clamp((pos.top - EDGE) / range, 0, 1) };
      store(POS_KEY, JSON.stringify(dock));
      root.classList.add("is-snapping");
      applyDock();
      setTimeout(function () { root.classList.remove("is-snapping"); }, 320);
    }
    function onLeftSide() {
      if (dock && !drag) return dock.side === "left";
      return pos.left + size().w / 2 < vw() / 2;
    }
    function placeBubble() {
      if (!pos || bubble.hidden) return;
      var s = size(), bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      if (!bw) return;
      var gap = 12;
      var onLeft = onLeftSide();
      var below = pos.top - bh - gap < EDGE;
      var bx = clamp(onLeft ? pos.left : pos.left + s.w - bw, EDGE, vw() - bw - EDGE);
      var by = clamp(below ? pos.top + s.h + gap : pos.top - bh - gap, EDGE, vh() - bh - EDGE);
      bubble.style.left = (bx - pos.left) + "px";
      bubble.style.top = (by - pos.top) + "px";
      bubble.classList.toggle("is-below", below);
      bubble.classList.toggle("is-left", onLeft);
      bubble.style.setProperty("--stk-tail", clamp(pos.left + s.w / 2 - bx - 7, 14, bw - 28) + "px");
    }
    function placeCard() {
      if (!pos) return;
      var s = size(), cw = card.offsetWidth, ch = card.offsetHeight;
      var onLeft = onLeftSide();
      var onTop = pos.top + s.h / 2 < vh() / 2;
      var cx = clamp(onLeft ? pos.left : pos.left + s.w - cw, EDGE, vw() - cw - EDGE);
      var cy = clamp(onTop ? pos.top : pos.top + s.h - ch, EDGE, vh() - ch - EDGE);
      card.style.left = (cx - pos.left) + "px";
      card.style.top = (cy - pos.top) + "px";
      card.style.transformOrigin = (onLeft ? "0%" : "100%") + " " + (onTop ? "0%" : "100%");
    }
    mascotBtn.addEventListener("pointerenter", wake);
    mascotBtn.addEventListener("pointerleave", wake);
    mascotBtn.addEventListener("focus", wake);
    mascotBtn.addEventListener("blur", wake);
    mascotBtn.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (drag) return;
      suppressClick = false;
      root.classList.add("is-pressing");
      wake();
      root.classList.remove("is-snapping");
      var p0 = currentPos();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: p0.left, top: p0.top, moved: false };
      try { mascotBtn.setPointerCapture(e.pointerId); } catch (err) {}
    });
    mascotBtn.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved) {
        if (Math.hypot(dx, dy) < DRAG_MIN) return;
        drag.moved = true;
        root.classList.add("is-dragging");
        bubble.hidden = true;
      }
      e.preventDefault();
      setPos(drag.left + dx, drag.top + dy);
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var moved = drag.moved;
      drag = null;
      root.classList.remove("is-pressing");
      try { mascotBtn.releasePointerCapture(e.pointerId); } catch (err) {}
      wake();
      if (!moved) return;
      root.classList.remove("is-dragging");
      snap();
      if (e.type === "pointerup") {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 400);
      }
    }
    mascotBtn.addEventListener("pointerup", endDrag);
    mascotBtn.addEventListener("pointercancel", endDrag);
    mascotBtn.addEventListener("lostpointercapture", endDrag);
    mascotBtn.addEventListener("dragstart", function (e) { e.preventDefault(); });
    function reclamp() { if (dock && !drag) applyDock(); }
    window.addEventListener("resize", reclamp);
    window.addEventListener("orientationchange", function () { setTimeout(reclamp, 250); });
    new MutationObserver(function () { if (pos) requestAnimationFrame(placeBubble); })
      .observe(document.body, { attributes: true, attributeFilter: ["data-sb-view"] });
    try {
      var saved = JSON.parse(stored(POS_KEY) || "null");
      if (saved && (saved.side === "left" || saved.side === "right") && isFinite(saved.topRatio)) {
        dock = { side: saved.side, topRatio: clamp(Number(saved.topRatio), 0, 1) };
        applyDock();
      }
    } catch (err) {}
    // ฟองคำทักทายหายไปเองหลังแสดงสักครู่
    setTimeout(function () {
      if (bubble.hidden) return;
      bubble.classList.add("is-fading");
      setTimeout(function () { bubble.hidden = true; }, 450);
    }, BUBBLE_MS);
    wake();
    closeBtn.addEventListener("click", function () { closeCard(true); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !card.hidden) closeCard(true);
    });

    toggleBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (b.dataset.outfit === outfit) return;
        outfit = b.dataset.outfit;
        store(STORE_KEY, outfit);
        applyOutfit(true);
      });
    });

    function scrollToTarget(a) {
      var el = document.querySelector(a.target) || (a.fallback && document.querySelector(a.fallback));
      if (!el) return;
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      // เนื้อหาที่โหลดทีหลัง (รูป/ข้อมูล) อาจทำให้ตำแหน่งเลื่อน จึงตรวจซ้ำและปรับให้ตรงหัวข้อ
      [900, 1800, 2800].forEach(function (ms) {
        setTimeout(function () {
          var top = el.getBoundingClientRect().top;
          if (Math.abs(top - 96) > 24 && top > -20) el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }, ms);
      });
    }
    root.querySelectorAll(".stk-act").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var a = ACTIONS[+btn.dataset.idx];
        closeCard(false);
        setTimeout(function () { scrollToTarget(a); }, 80);
      });
    });

    root.querySelectorAll(".stk-q").forEach(function (a) {
      a.addEventListener("click", function () { closeCard(false); });
    });
    root.querySelector(".stk-top").addEventListener("click", function () {
      closeCard(false);
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    document.addEventListener("pointerdown", function (e) {
      if (!card.hidden && !root.contains(e.target)) closeCard(false);
    });

    // ซ่อนน้องชั่วคราวเมื่อมีป๊อปอัปเต็มจอ (ถวายอาลัย / หนังสือลิขสิทธิ์) เปิดอยู่
    function syncModals() {
      var open = Array.prototype.some.call(document.querySelectorAll(".tribute-modal, .dip-modal"), function (m) { return !m.hidden; });
      root.hidden = open;
      if (open && !card.hidden) closeCard(false);
      if (!open) reclamp();
    }
    var hero = document.getElementById("hero");
    function syncHero() {
      if (!hero) return;
      var r = hero.getBoundingClientRect();
      var hv = r.bottom > 120;
      if (root.classList.contains("stk-hero-visible") !== hv) {
        root.classList.toggle("stk-hero-visible", hv);
        if (!hv && pos) placeBubble();
      }
    }
    window.addEventListener("scroll", syncHero, { passive: true });
    window.addEventListener("resize", syncHero);
    syncHero();

    var mo = new MutationObserver(syncModals);
    document.querySelectorAll(".tribute-modal, .dip-modal").forEach(function (m) { mo.observe(m, { attributes: true, attributeFilter: ["hidden"] }); });
    syncModals();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
