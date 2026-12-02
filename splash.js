// splash.js — branded loading cover. The pages are assembled in the browser, so for a moment the raw page skeleton
// (empty boxes, unstyled links) is visible. This puts the logo on a clean cream screen over it and fades it away
// once the page has real content (or after 7 s at the latest, so it can never get stuck).
(function () {
  if (document.getElementById("hh-splash")) return;
  var PUBLIC = /(^|\/)(index\.html|Home\.dc\.html|Search(%20| )Results\.dc\.html|Property(%20| )Details\.dc\.html|About\.dc\.html|Contact\.dc\.html|Sell\.dc\.html|Agent(%20| )Profile\.dc\.html|Collection(%20| )View\.dc\.html|Owner(%20| )Submission\.dc\.html|Advertise\.dc\.html)?$/i;
  if (!PUBLIC.test(window.location.pathname || "/")) return;
  if (/[?&]nosplash=1(&|$)/.test(window.location.search)) return;
  try { if (/(^|\/)(index\.html)?$/i.test(window.location.pathname || "/")) throw 0; // loaded late (page already has real content): nothing to hide
    if (document.body) { var pre = (document.body.innerText || "").replace(/\s+/g, " ").trim(); if (pre.length > 150 && pre.indexOf("{{") < 0) return; }
  } catch (e) {}
  var ENTRY = /(^|\/)(index\.html)?$/i.test(window.location.pathname || "/");
  var root = document.documentElement;
  var st = document.createElement("style");
  st.textContent =
    "#hh-splash{position:fixed;inset:0;z-index:2147483640;background:#f8f1e8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;transition:opacity .35s ease}" +
    "#hh-splash.out{opacity:0;pointer-events:none}" +
    "#hh-splash img{width:88px;height:88px;object-fit:contain;border-radius:50%;box-shadow:0 6px 22px rgba(60,30,20,.18);background:#fff}" +
    "#hh-splash .n{font-family:'Playfair Display',Georgia,serif;font-size:22px;color:#4a1a22;letter-spacing:.01em}" +
    "#hh-splash .bar{width:120px;height:3px;border-radius:3px;background:rgba(122,31,43,.15);overflow:hidden;margin-top:6px}" +
    "#hh-splash .bar i{display:block;width:40%;height:100%;background:#7a1f2b;border-radius:3px;animation:hhs 1.1s ease-in-out infinite}" +
    "@keyframes hhs{0%{transform:translateX(-100%)}100%{transform:translateX(300%)}}";
  var d = document.createElement("div");
  d.id = "hh-splash";
  d.innerHTML = '<img src="logo.png" alt="" /><div class="n">huahin . properties</div><div class="bar"><i></i></div>';
  root.appendChild(st);
  root.appendChild(d);
  // Keep the cover exactly on the screen the visitor sees. While the page is still being assembled its layout can be wider
  // than the phone, which made a plain "inset:0" cover (and the logo in it) sit off-centre to the lower right.
  var prevOverflow = root.style.overflowX;
  root.style.overflowX = "hidden";
  function fit() {
    try {
      var vv = window.visualViewport;
      var w = vv ? vv.width : window.innerWidth, h = vv ? vv.height : window.innerHeight;
      var x = vv ? vv.offsetLeft : 0, y = vv ? vv.offsetTop : 0;
      d.style.inset = "auto";
      d.style.left = x + "px"; d.style.top = y + "px"; d.style.width = w + "px"; d.style.height = h + "px";
    } catch (e) {}
  }
  fit();
  var raf = 0;
  (function loop() { fit(); raf = requestAnimationFrame(loop); })();
  var t0 = Date.now(), done = false;
  function realText() {
    var b = document.body; if (!b) return 0;
    var txt = (b.innerText || "");
    var own = d.innerText || "";
    txt = txt.replace(own, "");
    if (txt.indexOf("{{") >= 0) return 0;
    return txt.replace(/\s+/g, " ").trim().length;
  }
  function finish() {
    if (done) return; done = true;
    d.classList.add("out");
    setTimeout(function () { try { cancelAnimationFrame(raf); root.style.overflowX = prevOverflow; d.remove(); st.remove(); } catch (e) {} }, 450);
  }
  var timer = setInterval(function () {
    var ms = Date.now() - t0;
    var ready = ENTRY ? !!window.__hhDataReady : realText() > 150;       // entry page: wait for the real render, not just any text
    if ((ms > 500 && ready) || ms > 7000) { clearInterval(timer); setTimeout(finish, ms > 7000 ? 0 : 150); }
  }, 120);
  window.addEventListener("pagehide", function () { clearInterval(timer); });
})();
