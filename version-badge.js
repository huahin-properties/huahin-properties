// PAGE SHELL (loaded by every page from its <helmet>):
//  1) VERSION BADGE — a tiny label in the bottom-left corner, shown ONLY to a verified admin (same check the admin pages use), so the owner can see at a glance
//     that a new build has arrived. Ordinary visitors never see it. Set SHOW to false (or add ?nover=1 to the address) to hide it for everyone.
//     Do NOT edit VERSION by hand — run `node tools/bump-version.js` before every push that changes the site.
//  2) APP LOOK — brand colour for the phone's address/status bar (theme-color) and the "install as an app" manifest, so the site can run full-screen when added to the home screen.
(function () {
  var VERSION = "v2026.12.31-18";
  var BUILD = 177; // running build number, +1 on every bump-version run; admins see it as e.g. "V75" on the new home page
  var SHOW = true;
  var THEME = "#7a1f2b";
  try { window.HH_VERSION = VERSION; window.HH_BUILD = BUILD; } catch (e) {}
  // ทางกู้คืน: เปิดเว็บด้วย ?view=admin (เช่น huahin.properties/?view=admin) = กลับโหมดแอดมินทันที แม้ติดโหมด "คนนอก" อยู่
  try {
    if (/[?&]view=admin(&|$)/.test(window.location.search)) {
      localStorage.setItem("hh_visitor_preview", "0");
      var q = window.location.search.replace(/([?&])view=admin(&|$)/, function (m, p1, p2) { return p2 ? p1 : ""; });
      window.history.replaceState(null, "", window.location.pathname + q + window.location.hash);
    }
  } catch (e) {}
  // SELF-HEAL: a phone can keep serving a stale copy of a page. At load, ask the server (no cache) for the newest build number; if it is newer
  // than the one this page is running, reload ONCE with a new address so the fresh files are used. Runs once per new build per tab (no loops).
  function selfHeal() {
    try {
      var me = document.currentScript && document.currentScript.src ? document.currentScript.src.split("?")[0] : "version-badge.js";
      fetch(me, { cache: "reload" }).then(function (r) { return r.text(); }).then(function (t) {
        var m = /var BUILD = (\d+)/.exec(t); if (!m) return;
        var nb = parseInt(m[1], 10); if (!(nb > BUILD)) return;
        var key = "hh_heal_" + nb; if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1");
        // "reload" also REPLACES the phone's cached copy, so the shared scripts below are fresh on the next load
        var base = me.slice(0, me.lastIndexOf("/") + 1);
        var jobs = ["lang-fab.js", "ui-translate.js", "splash.js", "data.js", "firebase-client.js", "home-projects.js"].map(function (f) { return fetch(base + f, { cache: "reload" }).catch(function () {}); });
        Promise.all(jobs).then(function () { var u = new URL(location.href); u.searchParams.set("_b", String(nb)); location.replace(u.toString()); });
      }).catch(function () {});
    } catch (e) {}
  }
  selfHeal();
  function head(tag, attrs, key) {
    try {
      if (document.head.querySelector(key)) return;
      var el = document.createElement(tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      document.head.appendChild(el);
    } catch (e) {}
  }
  function appLook() {
    head("meta", { name: "theme-color", content: THEME }, 'meta[name="theme-color"]');
    head("link", { rel: "manifest", href: "./manifest.webmanifest" }, 'link[rel="manifest"]');
    head("meta", { name: "mobile-web-app-capable", content: "yes" }, 'meta[name="mobile-web-app-capable"]');
    head("meta", { name: "apple-mobile-web-app-capable", content: "yes" }, 'meta[name="apple-mobile-web-app-capable"]');
    head("link", { rel: "apple-touch-icon", href: "./icon-192.png" }, 'link[rel="apple-touch-icon"]');
  }
  function addBadge() {
    try {
      if (document.getElementById("hh-version-badge") || !document.body) return;
      var d = document.createElement("div");
      d.id = "hh-version-badge";
      d.setAttribute("aria-hidden", "true");
      d.textContent = VERSION;
      d.style.cssText = "position:fixed;left:6px;bottom:4px;z-index:2147483600;font:10px/1.3 ui-monospace,Menlo,Consolas,monospace;color:rgba(30,30,30,.7);background:rgba(255,255,255,.6);padding:1px 6px;border-radius:6px;pointer-events:none;user-select:none;-webkit-user-select:none;";
      var st = document.createElement("style");
      st.textContent = "body:has(.hhw-login) #hh-version-badge{bottom:auto!important;top:calc(4px + env(safe-area-inset-top,0px))!important}@media print{#hh-version-badge{display:none!important}}";
      document.head.appendChild(st);
      document.body.appendChild(d);
    } catch (e) {}
  }
  // ADMIN-ONLY "view as visitor" switch: a floating button on every public page. It stores hh_visitor_preview in this browser and reloads;
  // pages that know about it then hide their admin-only extras (build label, admin login bar...) so the owner sees what outsiders see.
  var PUBLIC_PAGES = /(^|\/)(index\.html|Home\.dc\.html|Home(%20| )New\.dc\.html|Search(%20| )Results\.dc\.html|Property(%20| )Details\.dc\.html|About\.dc\.html|Contact\.dc\.html|Sell\.dc\.html|Agent(%20| )Profile\.dc\.html|Agent(%20| )Signup\.dc\.html|Collection(%20| )View\.dc\.html|Owner(%20| )Submission\.dc\.html|Advertise\.dc\.html|SEO(%20| )Landing(%20| )Pages\.dc\.html|customer-space\.html|resources\.html)?$/i;
  function viewMode() { try { var m = localStorage.getItem("hh_visitor_preview"); return m === "1" ? "visitor" : (m === "member" ? "member" : "admin"); } catch (e) { return "admin"; } }
  function visitorOn() { return viewMode() !== "admin"; }
  function addVisitorToggle() {
    try {
      if (document.getElementById("hh-visitor-toggle") || !document.body) return;
      if (!PUBLIC_PAGES.test(window.location.pathname || "/")) return;
      var on = visitorOn();
      var d = document.createElement("div");
      d.id = "hh-visitor-toggle";
      d.setAttribute("role", "button");
      var mode = viewMode();
      d.textContent = mode === "visitor" ? "\uD83D\uDC41 ดูแบบ: คนนอก (เว็บยังไม่เปิด)" : (mode === "member" ? "\uD83D\uDC41 ดูแบบ: คนทั่วไป (เสมือนเปิดแล้ว)" : "\uD83D\uDC41 ดูแบบ…");
      d.style.cssText = "position:fixed;left:8px;bottom:calc(66px + env(safe-area-inset-bottom,0px));z-index:2147483500;max-width:calc(100vw - 16px);box-sizing:border-box;padding:8px 13px;border-radius:999px;background:#222;color:#fff;border:2px solid #f2c86a;font:600 12px/1.25 'Prompt','Work Sans',system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);cursor:pointer;";
      // Draggable (touch or mouse) so it can be moved off any text it covers; the spot is remembered. A tap without moving switches the mode.
      var pos = null;
      try { pos = JSON.parse(localStorage.getItem("hh_visitor_pos") || "null"); } catch (e) {}
      function place(x, y) {
        var w = d.offsetWidth || 120, h = d.offsetHeight || 34;
        x = Math.max(4, Math.min(window.innerWidth - w - 4, x)); y = Math.max(4, Math.min(window.innerHeight - h - 4, y));
        d.style.left = x + "px"; d.style.top = y + "px"; d.style.bottom = "auto"; d.style.right = "auto";
        return [x, y];
      }
      if (pos && typeof pos[0] === "number") setTimeout(function () { place(pos[0], pos[1]); }, 0);
      d.style.touchAction = "none"; d.style.userSelect = "none"; d.style.webkitUserSelect = "none";
      var sx = 0, sy = 0, ox = 0, oy = 0, moved = false, down = false;
      d.addEventListener("pointerdown", function (e) {
        down = true; moved = false; sx = e.clientX; sy = e.clientY;
        var r = d.getBoundingClientRect(); ox = r.left; oy = r.top;
        try { d.setPointerCapture(e.pointerId); } catch (x) {}
      });
      d.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return;
        moved = true; place(ox + dx, oy + dy);
      });
      d.addEventListener("pointerup", function () {
        if (!down) return; down = false;
        if (moved) { try { var r = d.getBoundingClientRect(); localStorage.setItem("hh_visitor_pos", JSON.stringify([r.left, r.top])); } catch (e) {} return; }
        var ex = document.getElementById("hh-view-menu");
        // กันแตะซ้ำ/คลิกผี: ภายใน 0.7 วิหลังเปิดเมนู ไม่ปิดและไม่เลือกอะไรให้ (มือถือบางรุ่นส่งอีเวนต์ซ้ำทำให้เมนูแวบแล้วหาย)
        if (ex) { if (Date.now() - (window.__hhMenuAt || 0) < 700) return; window.__hhMenuAt = 0; ex.__keep = false; ex.parentNode.removeChild(ex); return; }
        window.__hhMenuAt = Date.now();
        var m = document.createElement("div"); m.id = "hh-view-menu";
        m.style.cssText = "position:fixed;left:8px;right:8px;bottom:calc(112px + env(safe-area-inset-bottom,0px));z-index:2147483550;max-width:340px;background:#fff;color:#222;border:1px solid #c9a84c;border-radius:14px;box-shadow:0 8px 28px rgba(0,0,0,.3);padding:8px;font:14px/1.4 system-ui,sans-serif;";
        var hd = document.createElement("div"); hd.textContent = "ดูเว็บแบบ… (แค่จำลองหน้าจอ ไม่เปลี่ยนสิทธิ์จริง)"; hd.style.cssText = "padding:6px 10px;font-size:12px;color:#777;"; m.appendChild(hd);
        [["admin", "แอดมิน (เต็มระบบที่กำลังพัฒนา)", "0"], ["member", "คนทั่วไป (เสมือนเว็บเปิดแล้ว)", "member"], ["visitor", "คนนอก (ตอนนี้เว็บยังไม่เปิด — ต้องใส่รหัส)", "1"]].forEach(function (o) {
          var r = document.createElement("div"); r.textContent = (o[0] === mode ? "\u2714 " : "\u25CB ") + o[1];
          r.style.cssText = "padding:11px 10px;border-radius:9px;cursor:pointer;" + (o[0] === mode ? "background:#f1ece0;font-weight:700;" : "");
          r.addEventListener("click", function () { if (Date.now() - (window.__hhMenuAt || 0) < 700) return; try { localStorage.setItem("hh_visitor_preview", o[2]); } catch (e) {} window.location.reload(); });
          m.appendChild(r);
        });
        document.body.appendChild(m);
        // ถ้ามีสคริปต์อื่นลบเมนูออกจากหน้าโดยผู้ใช้ยังไม่ได้ปิดเอง ให้ใส่กลับทันที
        m.__keep = true;
        try {
          var mo = new MutationObserver(function () {
            if (!m.__keep) { mo.disconnect(); return; }
            if (!document.body.contains(m)) document.body.appendChild(m);
          });
          mo.observe(document.body, { childList: true });
        } catch (e) {}
      });
      d.addEventListener("pointercancel", function () { down = false; });
      var st = document.createElement("style");
      st.textContent = "@media print{#hh-visitor-toggle{display:none!important}}";
      document.head.appendChild(st);
      document.body.appendChild(d);
    } catch (e) {}
  }
  function adminOnlyBadge() {
    try {
      if (/[?&]nover=1(&|$)/.test(window.location.search)) return;
      // ปุ่ม "ดูแบบ…" ต้องมีเสมอเมื่ออยู่ในโหมดจำลอง (คนนอก/คนทั่วไป) แม้ยังไม่ได้ล็อกอิน — ไม่งั้นกดดูแบบคนนอกแล้วหาทางกลับไม่ได้
      // (โหมดนี้ตั้งได้จากปุ่มของแอดมินเท่านั้น คนทั่วไปไม่มีค่านี้จึงไม่เห็นปุ่ม)
      if (visitorOn()) { addVisitorToggle(); setInterval(function () { if (visitorOn()) addVisitorToggle(); }, 1500); }
      import("./firebase-client.js").then(function (fb) {
        return fb.onAdminAuthReady().then(function () { if (fb.isAdminAuthed()) { if (!visitorOn()) addBadge(); addVisitorToggle(); } });
      }).catch(function () {});
    } catch (e) {}
  }
  function loadUiTranslate() {
    try { ["./ui-translate.js", "./lang-fab.js", "./splash.js"].forEach(function (src) { var sc = document.createElement("script"); sc.src = src; sc.async = true; document.head.appendChild(sc); }); } catch (e) {}
  }
  function start() { appLook(); loadUiTranslate(); if (SHOW) adminOnlyBadge(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
