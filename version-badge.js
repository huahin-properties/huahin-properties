// PAGE SHELL (loaded by every page from its <helmet>):
//  1) VERSION BADGE — a tiny label in the bottom-left corner, shown ONLY to a verified admin (same check the admin pages use), so the owner can see at a glance
//     that a new build has arrived. Ordinary visitors never see it. Set SHOW to false (or add ?nover=1 to the address) to hide it for everyone.
//     Do NOT edit VERSION by hand — run `node tools/bump-version.js` before every push that changes the site.
//  2) APP LOOK — brand colour for the phone's address/status bar (theme-color) and the "install as an app" manifest, so the site can run full-screen when added to the home screen.
(function () {
  var VERSION = "v2026.12.17-6";
  var BUILD = 77; // running build number, +1 on every bump-version run; admins see it as e.g. "V75" on the new home page
  var SHOW = true;
  var THEME = "#7a1f2b";
  try { window.HH_VERSION = VERSION; window.HH_BUILD = BUILD; } catch (e) {}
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
  function adminOnlyBadge() {
    try {
      if (/[?&]nover=1(&|$)/.test(window.location.search)) return;
      import("./firebase-client.js").then(function (fb) {
        return fb.onAdminAuthReady().then(function () { if (fb.isAdminAuthed()) addBadge(); });
      }).catch(function () {});
    } catch (e) {}
  }
  function loadUiTranslate() {
    try { ["./ui-translate.js", "./lang-fab.js", "./splash.js"].forEach(function (src) { var sc = document.createElement("script"); sc.src = src; sc.async = true; document.head.appendChild(sc); }); } catch (e) {}
  }
  function start() { appLook(); loadUiTranslate(); if (SHOW) adminOnlyBadge(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
