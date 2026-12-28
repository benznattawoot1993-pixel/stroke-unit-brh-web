/* สติกเกอร์น้องสโตรกี้ — save PNG / share to LINE / golden glow on tap */
(function () {
  "use strict";
  var root = document.getElementById("stickers");
  if (!root) return;

  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "nstk-toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 2600);
  }

  function fetchBlob(url) {
    return fetch(url, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.blob();
    });
  }

  function saveBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  root.addEventListener("click", function (e) {
    var saveBtn = e.target.closest("[data-stk-save]");
    var shareBtn = e.target.closest("[data-stk-share]");
    if (saveBtn) {
      var card = saveBtn.closest(".nstk-card");
      var url = card.getAttribute("data-file");
      var name = card.getAttribute("data-name");
      saveBtn.disabled = true;
      fetchBlob(url).then(function (b) {
        saveBlob(b, name);
        toast("บันทึกสติกเกอร์แล้ว ✨");
      }).catch(function () {
        window.open(url, "_blank", "noopener");
      }).then(function () { saveBtn.disabled = false; });
      return;
    }
    if (shareBtn) {
      var c = shareBtn.closest(".nstk-card");
      var u = c.getAttribute("data-file");
      var n = c.getAttribute("data-name");
      var label = c.getAttribute("data-label");
      shareBtn.disabled = true;
      fetchBlob(u).then(function (b) {
        var file = new File([b], n, { type: "image/png" });
        if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
          return navigator.share({ files: [file], title: "สติกเกอร์น้องสโตรกี้ · " + label }).catch(function (err) {
            if (err && err.name === "AbortError") return;
            saveBlob(b, n);
            toast("บันทึกรูปแล้ว เปิด LINE แล้วเลือกรูปส่งได้เลย");
          });
        }
        saveBlob(b, n);
        toast("เครื่องนี้แชร์ตรงไม่ได้ บันทึกรูปให้แล้ว เปิด LINE แล้วเลือกรูปส่งได้เลย");
      }).catch(function () {
        window.open(u, "_blank", "noopener");
      }).then(function () { shareBtn.disabled = false; });
    }
  });

  // Touch / tap: light up the golden underglow (iPad & phones have no hover)
  var lit = null;
  function setLit(card) {
    if (lit && lit !== card) lit.classList.remove("is-lit");
    lit = card;
    if (card) card.classList.add("is-lit");
  }
  root.addEventListener("pointerdown", function (e) {
    var fig = e.target.closest(".nstk-fig");
    if (fig) { setLit(fig.closest(".nstk-card")); return; }
    if (!e.target.closest(".nstk-card")) setLit(null);
  });
  document.addEventListener("pointerdown", function (e) {
    if (!root.contains(e.target)) setLit(null);
  });
})();
