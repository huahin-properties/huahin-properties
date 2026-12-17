// Shared by "Home New.dc.html" (public home page) and "Home Projects.dc.html" (admin editor).
// The saved list lives in the existing Firestore doc siteContent/homeProjects (public read, owner write),
// so no security-rule change is needed. If that doc does not exist yet, the two original projects below are shown.
// Language order: th, en, ru, zh, de, no, fr, it
export const DEFAULTS = {"c1Badge": ["เหลือ 1 หลังสุดท้าย! • แปลง M36", "LAST 1 UNIT REMAINING! • Final home, plot M36", "ОСТАЛСЯ 1 ДОМ! • Последний дом, участок M36", "仅剩 1 套！• M36 地块最后一栋", "NUR NOCH 1 EINHEIT! • Letztes Haus, Parzelle M36", "SISTE ENHET! • Siste bolig, tomt M36", "DERNIÈRE VILLA ! • Dernier lot M36", "ULTIMA UNITÀ! • Ultima casa, lotto M36"], "c1Specs": ["3 ห้องนอน • 3 ห้องน้ำ • สระว่ายน้ำส่วนตัว • ตกแต่งครบ • พร้อมเข้าอยู่", "3 Bedrooms • 3 Bathrooms • Private Pool • Fully Furnished • Ready to Move In", "3 спальни • 3 ванные • Собственный бассейн • С мебелью • Готов к заселению", "3 卧室 • 3 卫浴 • 私人泳池 • 全套家具 • 可立即入住", "3 Schlafzimmer • 3 Bäder • Privatpool • Voll möbliert • Sofort bezugsfertig", "3 soverom • 3 bad • Privat basseng • Møblert • Innflyttingsklar", "3 chambres • 3 salles de bain • Piscine privée • Meublée • Prête à habiter", "3 camere • 3 bagni • Piscina privata • Arredata • Pronta da abitare"], "c1Price": ["สอบถามราคาพิเศษ แปลง M36", "Ask for the special price, plot M36", "Спросите специальную цену, участок M36", "M36 地块特价请咨询", "Sonderpreis auf Anfrage, Parzelle M36", "Spør om spesialpris, tomt M36", "Prix spécial sur demande, lot M36", "Prezzo speciale su richiesta, lotto M36"], "c2Badge": ["ขายเฉพาะผ่านเราอย่างเป็นทางการ • เปิดจองอย่างเป็นทางการ", "OFFICIAL EXCLUSIVE SALES • Now open for booking", "ОФИЦИАЛЬНЫЕ ПРОДАЖИ • Открыто бронирование", "官方独家销售 • 正式开放预订", "OFFIZIELLER EXKLUSIVVERKAUF • Buchung geöffnet", "OFFISIELT EKSKLUSIVT SALG • Booking åpen", "VENTE EXCLUSIVE OFFICIELLE • Réservations ouvertes", "VENDITA ESCLUSIVA UFFICIALE • Prenotazioni aperte"], "c2Specs": ["พูลวิลล่าหรูทันสมัย • ทำเลทองซอยหัวหิน 88 • เปิดจองก่อนใคร", "Modern Luxury Pool Villas • Prime Location Soi 88 Area • Pre-Sales Booking", "Современные роскошные виллы с бассейном • Лучшее место, район Сой 88 • Предпродажа", "现代奢华泳池别墅 • 88 巷黄金地段 • 预售预订", "Moderne Luxus-Poolvillen • Top-Lage Soi 88 • Vorverkauf", "Moderne luksus poolvillaer • Toppbeliggenhet Soi 88 • Forhåndssalg", "Villas de luxe modernes avec piscine • Emplacement idéal Soi 88 • Prévente", "Ville di lusso moderne con piscina • Posizione top Soi 88 • Prevendita"]};

export const DEFAULT_PROJECTS = [
  { id: "coco", key: "coco", name: "COCO LUXURY HUA HIN 88", photoUrl: "", photoDefault: "home-new/proj-coco.jpg", href: "Search%20Results.dc.html?q=M36", visible: true,
    alt: "Coco Luxury Hua Hin 88 — 3-bedroom private pool villa, plot M36, Hua Hin" },
  { id: "pyne", key: "pyne", name: "THE PYNE+ HUA HIN", photoUrl: "", photoDefault: "home-new/proj-pyne.jpg", href: "Search%20Results.dc.html?q=Pyne", visible: true,
    alt: "The Pyne+ Hua Hin — modern luxury pool villas, Soi 88 area, Hua Hin" },
];
const FIELD_KEYS = { coco: { badge: "c1Badge", specs: "c1Specs", price: "c1Price" }, pyne: { badge: "c2Badge", specs: "c2Specs", price: "" } };

// default text of a project field in one language (index i), "" if none
export function defaultText(p, field, i) {
  const k = p.key && FIELD_KEYS[p.key] && FIELD_KEYS[p.key][field];
  return k && DEFAULTS[k] ? DEFAULTS[k][i] : "";
}

// Merge the saved list (or defaults) → list the admin page edits. Texts left as "" mean "use the built-in translation".
export function loadList(doc) {
  const saved = doc && Array.isArray(doc.list) ? doc.list : null;
  return (saved || DEFAULT_PROJECTS).map((p) => ({ ...p }));
}

// Text to show for language index i.
const LG = ["th", "en", "ru", "zh", "de", "no", "fr", "it"];
const hasThai = (x) => /[\u0E00-\u0E7F]/.test(x || "");
function pick(p, field, i) {
  const th = p[field + "Th"], en = p[field + "En"];
  const tr = p[field + "I18n"]; // AI translation made once when the admin saved (see Home Projects page)
  const d = (j) => defaultText(p, field, j);
  const t = tr && tr[LG[i]];
  if (th && !en) {   // single-box text (any language, auto-translated at save time): the translation for this language wins, then the typed text
    if (t) return t;
    if (i === 0) return th;
    if (i === 1) return hasThai(th) ? (d(1) || th) : th;
    return hasThai(th) ? (d(i) || th) : th;
  }
  if (i === 0) { if (th && (hasThai(th) || !t)) return th; if (th && t) return t; return d(0) || t || en || ""; }   // older two-box data: never show English typed in the Thai box if a Thai translation exists
  if (i === 1) { if (en && (!hasThai(en) || !t)) return en; if (en && t) return t; return d(1) || t || th || ""; } // never show Thai typed in the English box if an English translation exists
  if (t) return t;
  return en || d(i) || th || "";
}

export const FIELDS = ["badge", "specs", "price", "concept", "highlights", "location", "tagline", "booking"];

// Everything the detail page needs for one project in language index i (or null if the id is unknown)
export function buildDetail(doc, id, i) {
  const p = loadList(doc).find((x) => x.id === id && x.visible !== false);
  if (!p) return null;
  const list = (t) => (t || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  return {
    id: p.id, name: p.name || "", img: p.photoUrl || p.photoDefault || "logo.png", alt: p.alt || ((p.name || "") + " — Hua Hin"),
    badge: pick(p, "badge", i), specs: pick(p, "specs", i), price: pick(p, "price", i), concept: pick(p, "concept", i), tagline: pick(p, "tagline", i), booking: pick(p, "booking", i), masterPlan: p.masterPlanUrl || "", masterPlanAt: p.masterPlanAt || 0, logo: p.logoUrl || "",
    hero: p.heroUrl || p.photoUrl || p.photoDefault || "logo.png",
    units: Array.isArray(p.units) ? p.units.filter((u) => u && (u.code || u.type)) : [],
    highlights: list(pick(p, "highlights", i)), location: pick(p, "location", i), mapUrl: p.mapUrl || "", href: p.href || "",
    gallery: Array.isArray(p.gallery) ? p.gallery.filter(Boolean) : [],
    docs: Array.isArray(p.docs) ? p.docs.filter((x) => x && x.url) : [],
  };
}

export function buildProjects(doc, i) {
  return loadList(doc).filter((p) => p.visible !== false).map((p) => ({
    id: p.id, name: p.name || "", img: p.photoUrl || p.photoDefault || "logo.png",
    alt: p.alt || ((p.name || "") + " — Hua Hin"), badge: pick(p, "badge", i), specs: pick(p, "specs", i), price: pick(p, "price", i),
    detailHref: "Project%20Detail.dc.html?id=" + encodeURIComponent(p.id),
  }));
}
