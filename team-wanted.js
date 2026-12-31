/* team-wanted.js — "ลูกค้ากำลังหา": ข้อความจากเจ้าของถึงทีมงานทุกคน
 * เก็บที่ siteContent/teamWanted → { items: [ { id, text, priority, fee, at, active } ], updatedAt }
 * siteContent อ่านได้สาธารณะ → ห้ามใส่ชื่อ/เบอร์/อีเมลลูกค้าในข้อความ (หน้าเจ้าของมีคำเตือน)
 * priority: "normal" | "urgent" | "critical"
 */
(function () {
  var PRI = {
    normal:   { id: "normal",   label: "ปกติ",     badge: "🔎 ลูกค้ากำลังหา",   bg: "oklch(96% 0.025 250)", border: "oklch(75% 0.08 250)", color: "oklch(35% 0.1 250)", rank: 3 },
    urgent:   { id: "urgent",   label: "ด่วน",     badge: "⚡ ด่วน",            bg: "oklch(96% 0.05 75)",   border: "oklch(70% 0.14 65)",  color: "oklch(42% 0.12 55)", rank: 2 },
    critical: { id: "critical", label: "ด่วนมาก", badge: "🔥 ด่วนมาก",         bg: "oklch(95% 0.045 25)",  border: "oklch(58% 0.19 27)",  color: "oklch(42% 0.17 27)", rank: 1 }
  };
  function norm(list) {
    return (Array.isArray(list) ? list : []).map(function (x) {
      x = x || {};
      var o = { id: String(x.id || ""), zone: String(x.zone || "").slice(0, 120), ptype: String(x.ptype || "").slice(0, 60), beds: String(x.beds || "").slice(0, 30), budget: String(x.budget || "").slice(0, 60), note: String(x.note || x.text || "").slice(0, 2500), priority: PRI[x.priority] ? x.priority : "normal", fee: Math.max(0, Math.round(Number(x.fee) || 0)), at: Number(x.at) || 0, active: x.active !== false };
      o.text = [o.ptype, o.zone, o.beds ? o.beds + " ห้องนอน" : "", o.budget ? "งบ " + o.budget : "", o.note].filter(Boolean).join(" · ");
      return o;
    }).filter(function (x) { return x.id && (x.zone || x.ptype || x.beds || x.budget || x.note); });
  }
  async function load(fb) {
    try { var d = await fb.fetchDocById("siteContent", "teamWanted"); return { ok: true, items: norm(d && d.items) }; }
    catch (e) { console.warn("teamWanted load failed:", e); return { ok: false, items: [] }; }
  }
  async function save(fb, items) { await fb.setDoc("siteContent", "teamWanted", { items: norm(items), updatedAt: Date.now() }); }
  function sorted(items) {
    return norm(items).filter(function (x) { return x.active; }).sort(function (a, b) { return PRI[a.priority].rank - PRI[b.priority].rank || b.at - a.at; });
  }
  var KEY = "hh_wanted_seen";
  function seen() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function markSeen(items) { try { localStorage.setItem(KEY, JSON.stringify(norm(items).map(function (x) { return x.id; }).slice(-200))); } catch (e) {} }
  function unseenCount(items) { var s = seen(); return sorted(items).filter(function (x) { return s.indexOf(x.id) < 0; }).length; }
  window.HH_WANTED = { PRI: PRI, norm: norm, load: load, save: save, sorted: sorted, seen: seen, markSeen: markSeen, unseenCount: unseenCount };
})();
