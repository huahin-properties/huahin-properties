/* team-invite.js — ลิงก์เชิญสมัครทีมงาน (ใช้ได้ 24 ชั่วโมง · 1 ลิงก์ = 1 คน)
 *
 * เก็บเฉพาะ "ค่าแฮช" ของลิงก์ใน siteContent/teamInvites (เอกสารนี้อ่านได้สาธารณะ
 * จึงไม่เก็บตัวลิงก์จริง — ใครเปิดอ่านก็เดาลิงก์ไม่ได้)
 *   { invites: [ { h, note, roles:[roleId], createdAt, expiresAt } ], updatedAt }
 * "ใช้แล้ว" = มี listers/{uid} ที่เก็บ inviteHash ตรงกัน (หน้าสมัครเขียนให้ตอนสมัคร)
 *
 * ข้อจำกัด: เป็นการกั้นที่หน้าจอ (ไม่ได้แก้กฎความปลอดภัย) คนที่เรียกระบบตรง ๆ ยังข้ามได้
 *
 * ใช้: HH_INVITE.open(lang) = ป๊อปอัพ (แอดมิน = สร้าง/แชร์ลิงก์ · คนทั่วไป = ข้อความต้องมีลิงก์เชิญ)
 */
(function (root) {
  "use strict";
  var DOC = "teamInvites", HOURS = 24;

  var T = {
    th: { label: "สมัครทีมงาน", locked: "ต้องได้รับลิงก์เชิญเท่านั้น", sub: "การสมัครทีมงานเปิดเฉพาะผู้ที่ได้รับลิงก์เชิญจากบริษัท หากสนใจร่วมงาน ติดต่อเราได้เลย", contact: "ติดต่อเรา", close: "ปิด" },
    en: { label: "Join our team", locked: "By invitation only", sub: "Team sign-up is open only to people who received an invitation link from the company. If you are interested, please contact us.", contact: "Contact us", close: "Close" },
    zh: { label: "加入团队", locked: "仅限受邀者", sub: "团队注册仅向收到公司邀请链接的人开放。如有兴趣，请联系我们。", contact: "联系我们", close: "关闭" },
    ru: { label: "Вступить в команду", locked: "Только по приглашению", sub: "Регистрация в команде доступна только по пригласительной ссылке от компании. Если вам интересно, свяжитесь с нами.", contact: "Связаться с нами", close: "Закрыть" },
    de: { label: "Team beitreten", locked: "Nur mit Einladung", sub: "Die Team-Anmeldung ist nur mit einem Einladungslink des Unternehmens möglich. Bei Interesse kontaktieren Sie uns bitte.", contact: "Kontakt", close: "Schließen" },
    no: { label: "Bli med i teamet", locked: "Kun med invitasjon", sub: "Teamregistrering er kun åpen for dem som har fått en invitasjonslenke fra selskapet. Ta kontakt hvis du er interessert.", contact: "Kontakt oss", close: "Lukk" },
    fr: { label: "Rejoindre l'équipe", locked: "Sur invitation uniquement", sub: "L'inscription à l'équipe est réservée aux personnes ayant reçu un lien d'invitation de l'entreprise. Si cela vous intéresse, contactez-nous.", contact: "Nous contacter", close: "Fermer" },
    it: { label: "Unisciti al team", locked: "Solo su invito", sub: "L'iscrizione al team è aperta solo a chi ha ricevuto un link di invito dall'azienda. Se sei interessato, contattaci.", contact: "Contattaci", close: "Chiudi" }
  };
  function text(lang) { return T[lang] || T.th; }

  // ── ตัวช่วยเข้ารหัส/สุ่ม ──────────────────────────────────────────────
  function sha256hex(str) {
    var data = new TextEncoder().encode(str);
    return crypto.subtle.digest("SHA-256", data).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }
  function newToken() {
    var A = "abcdefghjkmnpqrstuvwxyz23456789", out = "", a = new Uint8Array(18);
    crypto.getRandomValues(a);
    for (var i = 0; i < a.length; i++) out += A[a[i] % A.length];
    return out;
  }

  // ── อ่าน/ตรวจ/สร้าง ──────────────────────────────────────────────────────
  function load(fb) {
    return fb.fetchDocById("siteContent", DOC).then(function (d) {
      return { invites: (d && Array.isArray(d.invites)) ? d.invites : [], ok: true };
    }).catch(function () { return { invites: [], ok: false }; });
  }
  function usedHashes(fb) {
    return fb.fetchCollection("listers").then(function (ls) {
      var s = {}; (ls || []).forEach(function (l) { if (l && l.inviteHash) s[l.inviteHash] = true; }); return s;
    }).catch(function () { return null; });
  }
  // → { ok, reason: none|unknown|expired|used|error, invite, hash }
  function check(token, fb) {
    token = String(token || "").trim();
    if (!token) return Promise.resolve({ ok: false, reason: "none" });
    return sha256hex(token).then(function (h) {
      return Promise.all([load(fb), usedHashes(fb)]).then(function (r) {
        if (!r[0].ok || !r[1]) return { ok: false, reason: "error", hash: h };
        var inv = r[0].invites.filter(function (i) { return i.h === h; })[0];
        if (!inv) return { ok: false, reason: "unknown", hash: h };
        if (Date.now() > (inv.expiresAt || 0)) return { ok: false, reason: "expired", hash: h };
        if (r[1][h]) return { ok: false, reason: "used", hash: h };
        return { ok: true, invite: inv, hash: h };
      });
    });
  }
  function reasonText(reason) {
    return ({
      none: "ต้องได้รับลิงก์เชิญเท่านั้น",
      unknown: "ลิงก์เชิญนี้ไม่ถูกต้อง — ขอลิงก์ใหม่จากบริษัท",
      expired: "ลิงก์เชิญหมดอายุแล้ว (ใช้ได้ 24 ชั่วโมง) — ขอลิงก์ใหม่จากบริษัท",
      used: "ลิงก์เชิญนี้ถูกใช้สมัครไปแล้ว (1 ลิงก์ = 1 คน) — ขอลิงก์ใหม่จากบริษัท",
      error: "ตรวจลิงก์เชิญไม่สำเร็จ ลองรีเฟรชหน้านี้อีกครั้ง"
    })[reason] || "ต้องได้รับลิงก์เชิญเท่านั้น";
  }
  function create(fb, opts) {
    return load(fb).then(function (cur) {
      if (!cur.ok) throw new Error("อ่านรายการลิงก์เดิมไม่สำเร็จ — ลองใหม่ (กันข้อมูลเดิมถูกทับ)");
      var token = newToken(), now = Date.now();
      return sha256hex(token).then(function (h) {
        // ทิ้งลิงก์ที่หมดอายุเกิน 7 วันแล้ว
        var keep = cur.invites.filter(function (i) { return (i.expiresAt || 0) > now - 7 * 864e5; });
        keep.push({ h: h, note: String(opts.note || "").trim().slice(0, 60), roles: (opts.roles || []).slice(), createdAt: now, expiresAt: now + HOURS * 36e5 });
        return fb.setDoc("siteContent", DOC, { invites: keep, updatedAt: now }).then(function () { return token; });
      });
    });
  }
  function revoke(fb, hash) {
    return load(fb).then(function (cur) {
      if (!cur.ok) throw new Error("อ่านรายการไม่สำเร็จ");
      return fb.setDoc("siteContent", DOC, { invites: cur.invites.filter(function (i) { return i.h !== hash; }), updatedAt: Date.now() });
    });
  }
  function linkFor(token) {
    var base = root.location.href.split("#")[0].split("?")[0];
    base = base.replace(/[^\/]*$/, "");
    return base + "Agent%20Signup.dc.html?invite=" + encodeURIComponent(token);
  }

  // ── ป๊อปอัพ ──────────────────────────────────────────────────────────────
  function el(tag, css, txt) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (txt != null) e.textContent = txt; return e; }
  var BTN = "border:none; border-radius:8px; padding:10px 16px; font-size:14px; font-weight:600; cursor:pointer; font-family:inherit;";
  function fmt(ts) { var d = new Date(ts); return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear() + " " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }

  function shell() {
    var old = document.getElementById("hh-invite-modal"); if (old) old.remove();
    var back = el("div", "position:fixed; inset:0; background:rgba(20,12,6,0.55); z-index:99999; display:flex; align-items:center; justify-content:center; padding:16px; font-family:'Work Sans',sans-serif;");
    back.id = "hh-invite-modal";
    var box = el("div", "background:white; border-radius:14px; max-width:460px; width:100%; max-height:88vh; overflow-y:auto; padding:22px 22px 18px; box-shadow:0 24px 60px rgba(0,0,0,0.3); color:#2a211a;");
    back.appendChild(box);
    back.addEventListener("click", function (e) { if (e.target === back) back.remove(); });
    document.body.appendChild(back);
    return { back: back, box: box };
  }

  function openPublic(lang) {
    var t = text(lang), s = shell();
    s.box.appendChild(el("div", "font-size:34px; text-align:center; margin-bottom:6px;", "🔒"));
    s.box.appendChild(el("div", "font-size:19px; font-weight:700; text-align:center; margin-bottom:8px;", t.locked));
    s.box.appendChild(el("div", "font-size:14px; line-height:1.6; text-align:center; color:#5a4a3e; margin-bottom:16px;", t.sub));
    var row = el("div", "display:flex; gap:10px; justify-content:center; flex-wrap:wrap;");
    var a = el("a", BTN + " background:#7a1f2b; color:white; text-decoration:none; display:inline-block;", t.contact); a.href = "Contact.dc.html"; a.textContent = "\uD83D\uDCAC " + t.contact;
    var c = el("div", BTN + " background:#eee6dc; color:#2a211a;", t.close); c.onclick = function () { s.back.remove(); };
    row.appendChild(a); row.appendChild(c); s.box.appendChild(row);
  }

  function ensureTeam() {
    if (root.HH_TEAM) return Promise.resolve();
    return new Promise(function (res) { var sc = document.createElement("script"); sc.src = "./team-roles.js"; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); });
  }

  function openAdmin(fb, lang) {
    var s = shell(), box = s.box;
    var mine = el("a", BTN + " background:#2a211a; color:white; text-decoration:none; display:block; text-align:center; margin-bottom:14px;", "\uD83D\uDC64 เข้าห้องทำงานของฉัน (HPT-001)");
    mine.href = "Lister Dashboard.dc.html";
    box.appendChild(mine);
    box.appendChild(el("div", "font-size:18px; font-weight:700; margin-bottom:4px;", "🎟 ลิงก์เชิญสมัครทีมงาน"));
    box.appendChild(el("div", "font-size:12.5px; color:#6b5a4c; margin-bottom:14px; line-height:1.5;", "1 ลิงก์ = 1 คน ใช้ได้ 24 ชั่วโมง สมัครสำเร็จแล้วลิงก์ตายทันที ถ้าจะเชิญอีกคนให้สร้างลิงก์ใหม่"));
    var note = el("input", "width:100%; box-sizing:border-box; border:1px solid #d9cfc3; border-radius:8px; padding:10px 12px; font-size:14px; margin-bottom:10px; font-family:inherit;");
    note.placeholder = "ชื่อผู้ถูกเชิญ / หมายเหตุ (เช่น เชิญคุณสมชาย)";
    box.appendChild(note);
    var rolesWrap = el("div", "display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;");
    box.appendChild(el("div", "font-size:12px; color:#6b5a4c; margin-bottom:6px;", "ตำแหน่งที่ให้ตั้งแต่สมัคร (ไม่ติ๊กก็ได้):"));
    box.appendChild(el("div", "font-size:12.5px; color:#3a2a22; background:#f6f1ea; border-radius:8px; padding:8px 10px; margin-bottom:8px; line-height:1.55;", "ไม่ติ๊ก = เข้ามาเป็นทีมงานของหัวหินพร็อพเพอร์ตี้ทีม ได้รหัส HPT ทันที ยังไม่มีตำแหน่ง ไปอนุมัติตำแหน่งทีหลังได้ที่เมนู \"ทีมงานของเรา\""));
    box.appendChild(rolesWrap);
    var chosen = {};
    ensureTeam().then(function () {
      if (!root.HH_TEAM) return;
      return root.HH_TEAM.load(fb).then(function (t) {
        (t.roles || []).forEach(function (r) {
          var chip = el("span", "font-size:13px; padding:5px 11px; border-radius:100px; cursor:pointer; user-select:none; border:1.5px solid #d9cfc3; background:white;", "⬜ " + r.icon + " " + r.short);
          chip.onclick = function () { chosen[r.id] = !chosen[r.id]; chip.textContent = (chosen[r.id] ? "✅ " : "⬜ ") + r.icon + " " + r.short; chip.style.background = chosen[r.id] ? "#eef7ee" : "white"; chip.style.borderColor = chosen[r.id] ? "#6aa56a" : "#d9cfc3"; };
          rolesWrap.appendChild(chip);
        });
      });
    });
    var err = el("div", "font-size:13px; color:#b3261e; margin-bottom:8px; display:none;");
    var mk = el("div", BTN + " background:#7a1f2b; color:white; text-align:center; margin-bottom:12px;", "➕ สร้างลิงก์เชิญใหม่");
    var out = el("div", "display:none; background:#f6f1ea; border-radius:10px; padding:12px; margin-bottom:12px;");
    box.appendChild(err); box.appendChild(mk); box.appendChild(out);
    var listBox = el("div", "border-top:1px solid #eadfd2; padding-top:12px;");
    box.appendChild(listBox);
    var close = el("div", BTN + " background:#eee6dc; color:#2a211a; text-align:center; margin-top:12px;", "ปิด"); close.onclick = function () { s.back.remove(); };
    box.appendChild(close);

    function renderList() {
      listBox.textContent = "";
      listBox.appendChild(el("div", "font-size:13px; font-weight:700; margin-bottom:6px;", "ลิงก์ที่สร้างไว้"));
      Promise.all([load(fb), usedHashes(fb)]).then(function (r) {
        var now = Date.now(), items = r[0].invites.slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
        if (!r[0].ok) { listBox.appendChild(el("div", "font-size:12.5px; color:#b3261e;", "อ่านรายการไม่สำเร็จ")); return; }
        if (!items.length) { listBox.appendChild(el("div", "font-size:12.5px; color:#8a7a6c;", "ยังไม่มี")); return; }
        items.forEach(function (i) {
          var used = r[1] && r[1][i.h], exp = now > i.expiresAt;
          var st = used ? "✅ ใช้แล้ว" : exp ? "⌛ หมดอายุ" : "🟢 รอผู้สมัคร (ถึง " + fmt(i.expiresAt) + ")";
          var row = el("div", "display:flex; align-items:center; gap:8px; padding:7px 0; border-bottom:1px solid #f1e9de; font-size:13px;");
          var info = el("div", "flex:1; min-width:0;"); info.appendChild(el("div", "font-weight:600; overflow-wrap:anywhere;", i.note || "(ไม่มีหมายเหตุ)")); info.appendChild(el("div", "font-size:12px; color:#6b5a4c;", st));
          row.appendChild(info);
          if (!used) { var x = el("span", "font-size:12px; color:#b3261e; cursor:pointer; padding:4px 6px;", "🗑 ยกเลิก"); x.onclick = function () { revoke(fb, i.h).then(renderList).catch(function (e) { err.textContent = e.message; err.style.display = "block"; }); }; row.appendChild(x); }
          listBox.appendChild(row);
        });
      });
    }
    renderList();

    mk.onclick = function () {
      err.style.display = "none"; mk.style.opacity = "0.6";
      var roles = Object.keys(chosen).filter(function (k) { return chosen[k]; });
      create(fb, { note: note.value, roles: roles }).then(function (token) {
        mk.style.opacity = "1"; note.value = "";
        var url = linkFor(token), msg = "คุณได้รับเชิญเข้าร่วมทีมงาน huahin.properties — สมัครที่ลิงก์นี้ (ใช้ได้ 24 ชั่วโมง ใช้ได้ 1 คน)\n" + url;
        out.style.display = "block"; out.textContent = "";
        out.appendChild(el("div", "font-size:12.5px; font-weight:700; margin-bottom:6px;", "ลิงก์เชิญ (แสดงครั้งเดียว — คัดลอกหรือแชร์ตอนนี้เลย)"));
        var inp = el("input", "width:100%; box-sizing:border-box; border:1px solid #d9cfc3; border-radius:8px; padding:9px 10px; font-size:12.5px; margin-bottom:8px; font-family:inherit;"); inp.value = url; inp.readOnly = true; inp.onfocus = function () { inp.select(); };
        out.appendChild(inp);
        var r = el("div", "display:flex; gap:8px; flex-wrap:wrap;");
        var cp = el("div", BTN + " background:#2a211a; color:white;", "📋 คัดลอก");
        cp.onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(msg) : Promise.reject()).then(function () { cp.textContent = "✅ คัดลอกแล้ว"; }).catch(function () { inp.select(); cp.textContent = "กดค้างที่ช่องแล้วคัดลอก"; }); };
        var sh = el("div", BTN + " background:#06C755; color:white;", "💬 แชร์ / LINE");
        sh.onclick = function () { if (navigator.share) { navigator.share({ text: msg }).catch(function () {}); } else { root.open("https://line.me/R/msg/text/?" + encodeURIComponent(msg), "_blank"); } };
        r.appendChild(cp); r.appendChild(sh); out.appendChild(r);
        renderList();
      }).catch(function (e) { mk.style.opacity = "1"; err.textContent = (e && e.message) || "สร้างลิงก์ไม่สำเร็จ — มีเฉพาะบัญชีเจ้าของระบบที่สร้างลิงก์ได้"; err.style.display = "block"; });
    };
  }

  function open(lang) {
    import("./firebase-client.js").then(function (fb) {
      var ready = fb.onAdminAuthReady ? fb.onAdminAuthReady() : Promise.resolve();
      return Promise.resolve(ready).then(function () { return fb.fetchAdminRole(); }).then(function (role) {
        // โหมด "ดูแบบคนทั่วไป" (ปุ่มลอยของแอดมิน) ต้องเห็นเหมือนคนนอกจริง ๆ
        var previewing = false;
        try { var vm = localStorage.getItem("hh_visitor_preview"); previewing = (vm === "1" || vm === "member"); } catch (e) {}
        if (role === "owner" && !previewing) openAdmin(fb, lang); else openPublic(lang);
      });
    }).catch(function () { openPublic(lang); });
  }

  var api = { open: open, check: check, create: create, revoke: revoke, load: load, text: text, reasonText: reasonText, linkFor: linkFor, sha256hex: sha256hex, HOURS: HOURS };
  root.HH_INVITE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
