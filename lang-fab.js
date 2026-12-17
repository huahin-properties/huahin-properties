// lang-fab.js — the ONE floating language flag (top-right) shown on every public page. Loaded by version-badge.js.
// Picking a language saves it in localStorage "hh_lang" (the value every page already reads) and reloads the page,
// so the whole site switches to that language everywhere. The old per-page switchers were removed.
(function () {
  var PAGES = /(^|\/)(index\.html|Home\.dc\.html|Search(%20| )Results\.dc\.html|Property(%20| )Details\.dc\.html|About\.dc\.html|Contact\.dc\.html|Sell\.dc\.html|Agent(%20| )Profile\.dc\.html|Agent(%20| )Signup\.dc\.html|Collection(%20| )View\.dc\.html|Owner(%20| )Submission\.dc\.html|Advertise\.dc\.html|SEO(%20| )Landing(%20| )Pages\.dc\.html|customer-space\.html|resources\.html)?$/i;
  var path = window.location.pathname || "/";
  if (!PAGES.test(path)) return;
  if (/[?&]nolang=1(&|$)/.test(window.location.search)) return;
  var LANGS = [
    ["th", "ไทย", "linear-gradient(180deg,#A51931 20%,#F4F5F8 20% 35%,#2D2A4A 35% 65%,#F4F5F8 65% 80%,#A51931 80%)"],
    ["en", "English", "repeating-linear-gradient(180deg,#B22234 0 12.5%, #fff 12.5% 25%)"],
    ["ru", "Русский", "linear-gradient(180deg,#fff 0 33%,#0039A6 33% 66%,#D52B1E 66% 100%)"],
    ["zh", "中文", "#DE2910"],
    ["de", "Deutsch", "linear-gradient(180deg,#000 0 33%,#DD0000 33% 66%,#FFCE00 66% 100%)"],
    ["no", "Norsk", "linear-gradient(180deg,#EF2B2D 0 40%,#fff 40% 50%,#002868 50% 60%,#fff 60% 70%,#EF2B2D 70% 100%)"],
    ["fr", "Français", "linear-gradient(90deg,#0055A4 0 33%,#fff 33% 66%,#EF4135 66% 100%)"],
    ["it", "Italiano", "linear-gradient(90deg,#008C45 0 33%,#fff 33% 66%,#CD212A 66% 100%)"]
  ];
  function cur() { try { return localStorage.getItem("hh_lang") || "th"; } catch (e) { return "th"; } }
  function flag(bg, w, h) { return '<span style="display:inline-block;width:' + w + 'px;height:' + h + 'px;border-radius:2px;background:' + bg + ';box-shadow:0 0 0 1px rgba(0,0,0,.12);flex-shrink:0;"></span>'; }
  function build() {
    if (document.getElementById("hh-lang-fab") || !document.body) return;
    if (document.querySelector('[aria-label="Language"]')) return;   // page already has its own flag button (Home New, Project Detail)
    var c = cur(), cd = LANGS.filter(function (l) { return l[0] === c; })[0] || LANGS[0];
    var st = document.createElement("style");
    st.textContent =
      "div:has(>[data-mnav]){justify-content:flex-start!important;gap:6px!important}[data-mnav]{order:-1;margin-right:4px}" +
      "#hh-lang-fab{position:fixed;top:calc(23px + env(safe-area-inset-top,0px));right:12px;z-index:2147483000;font-family:'Work Sans',system-ui,sans-serif}" +
            "#hh-lang-fab .b{display:flex;align-items:center;gap:6px;height:32px;padding:0 9px;border-radius:100px;background:#fff;border:1px solid rgba(0,0,0,.14);box-shadow:0 3px 10px rgba(0,0,0,.18);cursor:pointer}" +
      "#hh-lang-fab .m{position:absolute;right:0;top:38px;min-width:160px;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.25);overflow:hidden;display:none}" +
      "#hh-lang-fab.open .m{display:block}" +
      "#hh-lang-fab .i{display:flex;align-items:center;gap:10px;padding:11px 14px;font-size:14px;color:#2a2420;cursor:pointer}" +
      "#hh-lang-fab .i:hover,#hh-lang-fab .i.on{background:#f4ece4}" +
      "@media print{#hh-lang-fab{display:none!important}}";
    document.head.appendChild(st);
    var d = document.createElement("div");
    d.id = "hh-lang-fab";
    d.innerHTML = '<div class="b" role="button" aria-label="Language" aria-haspopup="listbox">' + flag(cd[2], 22, 15) + '<span style="font-size:10px;color:#6b5f55;">▾</span></div><div class="m" role="listbox">' +
      LANGS.map(function (l) { return '<div class="i' + (l[0] === c ? " on" : "") + '" role="option" data-l="' + l[0] + '">' + flag(l[2], 24, 16) + "<span>" + l[1] + "</span></div>"; }).join("") + "</div>";
    d.addEventListener("click", function (e) {
      var item = e.target.closest ? e.target.closest(".i") : null;
      if (item) {
        var l = item.getAttribute("data-l");
        if (l !== cur()) { try { localStorage.setItem("hh_lang", l); } catch (x) {} try { window.dispatchEvent(new CustomEvent("langchange", { detail: l })); } catch (x) {} window.location.reload(); }
        else d.classList.remove("open");
        return;
      }
      d.classList.toggle("open");
    });
    document.addEventListener("click", function (e) { if (!d.contains(e.target)) d.classList.remove("open"); });
    document.body.appendChild(d);
    // When the language changes WITHOUT a reload (e.g. the chat detects the language the customer writes in), follow it:
    // show the new flag and mark the current language in the list.
    window.addEventListener("langchange", function () {
      var c2 = cur(), cd2 = LANGS.filter(function (l) { return l[0] === c2; })[0] || LANGS[0];
      var b = d.querySelector(".b");
      if (b) b.innerHTML = flag(cd2[2], 22, 15) + '<span style="font-size:10px;color:#6b5f55;">▾</span>';
      Array.prototype.forEach.call(d.querySelectorAll(".i"), function (it) { it.classList.toggle("on", it.getAttribute("data-l") === c2); });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
