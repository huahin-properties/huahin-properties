// thai-search.js — shared Thai/English fuzzy search + price/quantity parsing.
// Extracted unchanged from Leads.dc.html so the Match page can reuse it (Leads.dc.html still carries its own copy).
export const norm = (v) => String(v || "").normalize("NFC").toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/\u0E4D\u0E32/g, "\u0E33").replace(/[\u0E47-\u0E4C]/g, "").replace(/\s+/g, " ").trim();
// Collect every text/number value of a lead (any field name, nested), so nothing a customer wrote is missed.
export const allText = (o, d) => { if (o === null || o === undefined || d > 4) return []; if (typeof o === "string" || typeof o === "number") return [String(o)]; if (Array.isArray(o)) return o.flatMap((x) => allText(x, d + 1)); if (typeof o === "object") return Object.keys(o).flatMap((k) => allText(o[k], d + 1)); return []; };
// ---- Smart price search: "6 ล้าน" = "หกล้าน" = "6m" = "6,000,000"; nearby prices (±1M, or ±25% when under 3M) also match.
const NW = { "หา": 5, "สี": 4, "ศูนย์": 0, "หนึ่ง": 1, "เอ็ด": 1, "สอง": 2, "ยี่": 2, "สาม": 3, "สี่": 4, "ห้า": 5, "หก": 6, "เจ็ด": 7, "แปด": 8, "เก้า": 9 };
const NWRE = "(?:ศูนย์|หนึ่ง|เอ็ด|สอง|ยี่|สาม|สี่|สี|ห้า|หา|หก|เจ็ด|แปด|เก้า|สิบ|ร้อย)";
export const thInt = (w) => { // Thai number words -> integer (1-99), null if not fully understood
  if (/^[0-9]+(\.[0-9]+)?$/.test(w)) return parseFloat(w);
  let t = 0, cur = null, rest = w;
  const tok = /^(ศูนย์|หนึ่ง|เอ็ด|สอง|ยี่|สาม|สี่|สี|ห้า|หา|หก|เจ็ด|แปด|เก้า|สิบ|ร้อย)/;
  while (rest) { const m = tok.exec(rest); if (!m) return null; rest = rest.slice(m[1].length);
    if (m[1] === "สิบ") { t += (cur === null ? 1 : cur) * 10; cur = null; } else if (m[1] === "ร้อย") { t += (cur === null ? 1 : cur) * 100; cur = null; } else cur = NW[m[1]]; }
  return t + (cur === null ? 0 : cur);
};
const UNIT = { "ล้าน": 1e6, "แสน": 1e5, "หมื่น": 1e4, "พัน": 1e3 };
// Pull every money amount out of a text; returns {list:[baht...], rest:text with those amounts removed}
export const pullAmounts = (text) => {
  let raw = String(text || "").normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g, "");
  raw = raw.replace(/ํา/g, "ำ").replace(/(ห)า(?=\s*(?:ล้าน|แสน|หมื่น|พัน))/g, "ห้า"); // "หา ล้าน" typed without tone mark
  const list = [];
  const re1 = new RegExp("([0-9][0-9,]*(?:\\.[0-9]+)?|" + NWRE + "+)\\s*(ล้าน|แสน|หมื่น|พัน)(ครึ่ง|[0-9]|หนึ่ง|สอง|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า)?", "g");
  let rest = raw.replace(re1, (m, n, u, tail) => { const v = thInt(n.replace(/,/g, "")); if (v === null) return m; let a = v * UNIT[u];
    if (tail) a += (tail === "ครึ่ง" ? 0.5 : (/^[0-9]$/.test(tail) ? +tail / 10 : NW[tail] / 10)) * UNIT[u]; list.push(Math.round(a)); return " "; });
  rest = rest.replace(/([0-9]+(?:\.[0-9]+)?)\s*(?:m\b|mb\b|mil\b|million)/gi, (m, n) => { list.push(Math.round(parseFloat(n) * 1e6)); return " "; });
  rest = rest.replace(/(?<![\w+\-.,])(?:[1-9][0-9]{0,2}(?:,[0-9]{3})+|[1-9][0-9]{4,})(?![\w\-,])/g, (m) => { list.push(parseInt(m.replace(/,/g, ""), 10)); return " "; });
  return { list, rest };
};
// Bedrooms / bathrooms / area: "3 ห้องนอน" = "สามห้องนอน" = "3 bed"; "100 ตารางวา" = "หนึ่งร้อยตารางวา" = "100 ตร.ว."
const QU = [["ห้องนอน", "ห้องนอน|นอน|bed(?:room)?s?"], ["ห้องน้ำ", "ห้องน้ำ|bath(?:room)?s?"], ["ตารางวา", "ตารางวา|ตร\.?\s?ว\.?|wah"], ["ตารางเมตร", "ตารางเมตร|ตร\.?\s?ม\.?|sqm|sq\.?\s?m"], ["ไร่", "ไร่"], ["งาน", "งาน"]];
export const canonQty = (text) => { let t = String(text || "").normalize("NFC").replace(/[\u200B-\u200D\uFEFF]/g, "").replace(/ํา/g, "ำ");
  QU.forEach(([canon, alts]) => { t = t.replace(new RegExp("([0-9][0-9,]*(?:\\.[0-9]+)?|" + NWRE + "+)\\s*(?:" + alts + ")", "gi"), (m, n) => { const v = thInt(n.replace(/,/g, "")); return v === null ? m : " " + v + canon + " "; }); });
  return t; };
export const near = (q, v) => { const tol = q >= 3e6 ? 1e6 : q * 0.25; return Math.abs(v - q) <= tol; };
export const leadAmounts = (l) => { const a = pullAmounts(allText(l, 0).join(" ")).list; if (typeof l.budgetMax === "number" && l.budgetMax > 0) a.push(l.budgetMax); return a; };
// ---- Thai-friendly fuzzy search: (0) exact  (1) same-meaning words Thai/English  (2) similar-sounding spelling  (3) 1-letter typo
export const ALIAS = [
  ["black mountain", "แบล็คเมาน์เทน", "แบล็กเมาน์เทน", "แบล็คเมาเท่น", "แบลคเมาเทน", "บลัคเมาเทน", "แบล็ค", "แบล็ก", "black"],
  ["mountain", "เมาน์เทน", "เมาเท่น", "เมาเทน", "เมาน์เท่น"],
  ["hua hin", "huahin", "หัวหิน"], ["cha am", "cha-am", "chaam", "ชะอำ", "ชะอํา", "ชอำ"],
  ["pranburi", "pran buri", "ปราณบุรี", "ปราณ"], ["khao tao", "khaotao", "เขาเต่า"], ["khao takiab", "takiab", "เขาตะเกียบ", "ตะเกียบ"],
  ["sam roi yot", "สามร้อยยอด"], ["pool villa", "poolvilla", "พูลวิลล่า", "พูลวิลลา", "pool", "วิลล่าสระ"], ["villa", "วิลล่า", "วิลลา"],
  ["swimming pool", "สระว่ายน้ำ", "สระ", "พูล", "private pool"], ["condo", "condominium", "คอนโด", "คอนโดมิเนียม"],
  ["townhome", "townhouse", "ทาวน์โฮม", "ทาวน์เฮ้าส์", "ทาวน์เฮาส์", "ทาวน์เฮ้า"], ["land", "plot", "ที่ดิน", "ที่ดินเปล่า"],
  ["invest", "investment", "ลงทุน", "ลงทุนซื้อ"], ["rent", "rental", "เช่า", "ให้เช่า", "ปล่อยเช่า"], ["buy", "purchase", "ซื้อ", "ซื้ออยู่เอง"],
  ["pre loan", "preloan", "pre-loan", "พรีโลน", "พรีโลนด์", "สินเชื่อ", "loan", "โลน"], ["whatsapp", "whats app", "วอทส์แอป", "วอทแอป", "วอตส์แอป", "วอทสแอป"],
  ["line", "ไลน์", "ไลน"], ["facebook", "fb", "เฟซบุ๊ก", "เฟซบุ๊ค", "เฟสบุ๊ค", "เฟสบุก", "เฟส"], ["furniture", "furnished", "เฟอร์นิเจอร์", "เฟอนิเจอร์", "ตกแต่ง"],
  ["sea view", "seaview", "sea", "beach", "ทะเล", "หาด", "ริมทะเล", "วิวทะเล"], ["pet", "dog", "cat", "สุนัข", "หมา", "แมว", "สัตว์เลี้ยง"],
  ["budget", "งบ", "งบประมาณ"], ["price", "ราคา"], ["thai name", "ในนามคนไทย", "ชื่อคนไทย", "นามคนไทย"], ["foreigner", "foreign", "ต่างชาติ", "ต่างประเทศ", "overseas", "abroad"],
];
export const noSp = (v) => norm(v).replace(/ /g, "");
const ALIAS_N = ALIAS.map((g) => g.map(noSp));
const FOLD_MAP = { "ค": "ก", "ฆ": "ก", "ข": "ก", "ศ": "ส", "ษ": "ส", "ซ": "ส", "ภ": "พ", "ผ": "พ", "ธ": "ท", "ถ": "ท", "ฐ": "ท", "ฑ": "ท", "ฒ": "ท", "ฏ": "ต", "ฎ": "ด", "ฉ": "ช", "ฌ": "ช", "ญ": "ย", "ฬ": "ร", "ล": "ร", "ณ": "น", "ใ": "ไ" };
export const fold = (v) => String(v || "").replace(/[ะัๆ]/g, "").replace(/[ฆขศษซภผธถฐฑฒฏฎฉฌญฬลณใค]/g, (c) => FOLD_MAP[c] || c);
export const approx = (txt, pat, k) => { const m = pat.length; let prev = new Array(m + 1); for (let i = 0; i <= m; i++) prev[i] = i; for (let j = 0; j < txt.length; j++) { const cur = new Array(m + 1); cur[0] = 0; for (let i = 1; i <= m; i++) cur[i] = Math.min(prev[i] + 1, cur[i - 1] + 1, prev[i - 1] + (pat[i - 1] === txt[j] ? 0 : 1)); if (cur[m] <= k) return true; prev = cur; } return false; };
export const hsOf = (text) => { const h = norm(canonQty(text)); const ns = h.replace(/ /g, ""); return { h, ns, fns: fold(ns) }; };
const haystack = (l) => hsOf(allText(l, 0).join(" "));
// returns 0..3 (how close the match is) or 99 (no match)
export const termTier = (t, hs) => {
  const tn = t.replace(/ /g, ""); if (!tn) return 0;
  if (hs.h.indexOf(t) >= 0 || hs.ns.indexOf(tn) >= 0) return 0;
  for (let g = 0; g < ALIAS_N.length; g++) { const G = ALIAS_N[g]; if (G.some((a) => a === tn || (tn.length >= 3 && a.indexOf(tn) === 0)) && G.some((a) => a && hs.ns.indexOf(a) >= 0)) return 1; }
  const ft = fold(tn);
  if (ft.length >= 3 && hs.fns.indexOf(ft) >= 0) return 2;
  for (let g = 0; g < ALIAS_N.length; g++) { const G = ALIAS_N[g].map(fold); if (G.some((a) => a === ft || (ft.length >= 3 && a.indexOf(ft) === 0)) && G.some((a) => a && hs.fns.indexOf(a) >= 0)) return 2; }
  if (ft.length >= (/^[a-z]+$/.test(ft) ? 4 : 5) && approx(hs.fns, ft, 1)) return 3;
  return 99;
};
