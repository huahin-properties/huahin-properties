// VERSION BADGE — a tiny label in the bottom-left corner of every page, so the owner can see at a glance that a new build has arrived
// (the text changes with every update). It is a development aid: set SHOW to false (or add ?nover=1 to the address) to hide it.
// Do NOT edit VERSION by hand — run `node tools/bump-version.js` before every push that changes the site.
(function () {
  var VERSION = "v2026.12.02-3";
  var SHOW = true;
  try { window.HH_VERSION = VERSION; } catch (e) {}
  try { if (/[?&]nover=1(&|$)/.test(window.location.search)) SHOW = false; } catch (e) {}
  if (!SHOW) return;
  function add() {
    try {
      if (document.getElementById("hh-version-badge") || !document.body) return;
      var d = document.createElement("div");
      d.id = "hh-version-badge";
      d.setAttribute("aria-hidden", "true");
      d.textContent = VERSION;
      d.style.cssText = "position:fixed;left:6px;bottom:4px;z-index:2147483600;font:10px/1.3 ui-monospace,Menlo,Consolas,monospace;color:rgba(30,30,30,.7);background:rgba(255,255,255,.6);padding:1px 6px;border-radius:6px;pointer-events:none;user-select:none;-webkit-user-select:none;";
      var st = document.createElement("style");
      st.textContent = "@media print{#hh-version-badge{display:none!important}}";
      document.head.appendChild(st);
      document.body.appendChild(d);
    } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
  // The pages are rendered by a runtime that may replace the document body after load: keep the badge there.
  try { new MutationObserver(function () { if (!document.getElementById("hh-version-badge")) add(); }).observe(document.documentElement, { childList: true, subtree: false }); } catch (e) {}
})();
