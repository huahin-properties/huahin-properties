// Builds one static, fully crawlable SEO page per live house (house/<slug>.html) + sitemap-houses.xml.
// Reads Firestore through its public REST API (properties / propertyPhotos are public-read; NO secrets needed).
// Run by .github/workflows/build-houses.yml every ~15 minutes, or by hand: node tools/build-houses.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, AREA_TH, AREA_EN, DISTRICT_TH, PROVINCE_TH, PROVINCE_EN, TYPE_TH, TYPE_EN, txt, isPublicLive, houseSlug, housePath, houseUrl } from "../house-seo.mjs";

const FEATURES = (await import("../data.js")).FEATURES || {};
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROJECT = "huahin-properties-5f1b5";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

const val = (v) => {
  if (!v) return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return Date.parse(v.timestampValue);
  if ("mapValue" in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, val(x)]));
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(val);
  return null;
};
async function listAll(coll, mask) {
  const out = []; let token = "";
  do {
    const q = new URLSearchParams({ pageSize: "300" });
    if (token) q.set("pageToken", token);
    let url = `${BASE}/${coll}?${q}`;
    (mask || []).forEach((m) => { url += "&mask.fieldPaths=" + encodeURIComponent(m); });
    const r = await fetch(url);
    if (!r.ok) throw new Error(coll + " HTTP " + r.status);
    const j = await r.json();
    (j.documents || []).forEach((d) => out.push({ id: d.name.split("/").pop(), ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, x]) => [k, val(x)])) }));
    token = j.nextPageToken || "";
  } while (token);
  return out;
}

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ภาษา: คนที่เลือกภาษาอื่นไว้ที่หน้าแรก (hh_lang) จะถูกพาไปหน้ารายละเอียดแบบหลายภาษาของเว็บ — Google ไม่มีค่านี้จึงเห็นหน้าไทยเหมือนเดิม
const langRedirect = (target) => `<script>try{var l=localStorage.getItem("hh_lang");if(l&&/^(en|ru|zh|de|no|fr|it)$/.test(l))location.replace(${JSON.stringify(target)})}catch(e){}</script>`;
const LANG_OPTS = [["th","ไทย"],["en","English"],["ru","Русский"],["zh","中文"],["de","Deutsch"],["no","Norsk"],["fr","Français"],["it","Italiano"]];
const langPicker = (target) => `<select aria-label="Language" style="float:right;background:#fff;color:#7a1c29;border:0;border-radius:6px;padding:4px 6px;font-size:14px" onchange="try{localStorage.setItem('hh_lang',this.value)}catch(e){}if(this.value==='th'){location.reload()}else{location.href=${esc(JSON.stringify(target))}}">${LANG_OPTS.map(([c, n]) => `<option value="${c}"${c === "th" ? " selected" : ""}>${n}</option>`).join("")}</select>`;
const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s; };
const priceTh = (p) => { const n = Number(p.price) || 0; if (!n) return "สอบถามราคา"; if (p.status === "rent") return "฿" + n.toLocaleString("en-US") + "/เดือน"; return n >= 1e6 ? (Math.round(n / 1e5) / 10) + " ล้านบาท" : "฿" + n.toLocaleString("en-US"); };

function buildPage(p, photos) {
  const rent = p.status === "rent";
  const typeTh = TYPE_TH[p.type] || txt(p.type, "th") || "บ้าน";
  const typeEn = TYPE_EN[p.type] || txt(p.type, "en") || "property";
  const areaTh = AREA_TH[p.area] || "หัวหิน", areaEn = AREA_EN[p.area] || "Hua Hin";
  const zone = txt(p.zone, "th");
  const areaKey = p.area || "hua-hin";
  const provTh = PROVINCE_TH[areaKey] || "ประจวบคีรีขันธ์", provEn = PROVINCE_EN[areaKey] || "Prachuap Khiri Khan";
  const locTh = [zone, "อ." + (DISTRICT_TH[areaKey] || areaTh), "จ." + provTh].filter(Boolean).join(" ");
  const beds = Number(p.bedrooms) || 0, baths = Number(p.bathrooms) || 0;
  const code = p.publicPropertyCode || p.id;
  const own = String(p.id).indexOf("own-") === 0;
  const nameTh = txt(p.title, "th") || [typeTh, areaTh, beds ? beds + " ห้องนอน" : "", rent ? "ให้เช่า" : "ขาย"].filter(Boolean).join(" ");
  const nameEn = txt(p.title, "en");
  const titleTag = [clip(nameTh, 46), "อ." + (DISTRICT_TH[areaKey] || areaTh) + " จ." + provTh, priceTh(p), "รหัส " + code].join(" | ") + " | huahin.properties";
  const desc = txt(p.fullDesc, "th") || txt(p.shortDesc, "th") || (p.description && String(p.description)) || "";
  const descEn = txt(p.fullDesc, "en") || txt(p.shortDesc, "en");
  const metaDesc = clip((txt(p.shortDesc, "th") || desc || (typeTh + (zone ? " " + zone : "") + " " + areaTh)) + " — " + [locTh, beds ? beds + " ห้องนอน" : "", baths ? baths + " ห้องน้ำ" : "", priceTh(p)].filter(Boolean).join(" · "), 158);
  const url = houseUrl(p);
  const labelOf = (i) => { const ph = (p.photos || [])[i]; const l = ph && ph.label ? String(ph.label).replace(/\{\{CODE\}\}/g, p.id) : ""; return /^Photo \d+$/i.test(l) ? "" : l; };
  const imgs = photos.slice(0, 14).map((ph, k) => ({ url: ph.url, alt: labelOf(ph.index) || ([typeTh, locTh, beds ? beds + " ห้องนอน" : "", "รูปที่ " + (k + 1)].filter(Boolean).join(" ")) }));
  const og = imgs[0] ? imgs[0].url : SITE + "/icon-512.png";
  const facts = [
    ["ประเภท", typeTh], zone ? ["ซอย / โซน", zone] : null, ["อำเภอ", DISTRICT_TH[areaKey] || areaTh], ["จังหวัด", provTh], ["ราคา", priceTh(p)],
    beds ? ["ห้องนอน", beds] : null, baths ? ["ห้องน้ำ", baths] : null,
    Number(p.landSize) ? ["เนื้อที่ดิน", p.landSize + " ตร.วา"] : null, Number(p.livingArea) ? ["พื้นที่ใช้สอย", p.livingArea + " ตร.ม."] : null,
    Number(p.parking) ? ["ที่จอดรถ", p.parking + " คัน"] : null,
    p.pool ? ["สระว่ายน้ำ", "มี"] : null,
    p.furnished && p.furnished !== "none" ? ["เฟอร์นิเจอร์", ({ full: "ตกแต่งครบ พร้อมอยู่", partial: "บางส่วน", furnished: "พร้อมเฟอร์นิเจอร์" })[p.furnished] || String(p.furnished)] : null,
    p.condition ? ["สภาพ", ({ new: "บ้านใหม่ (มือ 1)", resale: "บ้านมือสอง" })[p.condition] || String(p.condition)] : null,
    p.ownership ? ["กรรมสิทธิ์", String(p.ownership)] : null,
    Number(p.distanceBeach) ? ["ระยะถึงทะเล", p.distanceBeach + " กม."] : null, Number(p.distanceTown) ? ["ระยะถึงตัวเมือง", p.distanceTown + " กม."] : null,
    ["รหัสประกาศ", code],
  ].filter(Boolean);
  const feats = (Array.isArray(p.features) ? p.features.filter((x) => typeof x === "string") : []).map((k) => (FEATURES[k] && (FEATURES[k].th || FEATURES[k].en)) || k);
  const ld = [{
    "@context": "https://schema.org", "@type": "RealEstateListing", name: nameTh, url, description: metaDesc, image: imgs.map((x) => x.url),
    datePosted: p.publishedAt ? new Date(p.publishedAt).toISOString().slice(0, 10) : undefined,
    offers: Number(p.price) ? { "@type": "Offer", price: Number(p.price), priceCurrency: "THB", availability: "https://schema.org/InStock", businessFunction: rent ? "https://purl.org/goodrelations/v1#LeaseOut" : "https://purl.org/goodrelations/v1#Sell" } : undefined,
    about: { "@type": p.type === "land" ? "Place" : "SingleFamilyResidence", address: { "@type": "PostalAddress", streetAddress: zone || undefined, addressLocality: areaEn, addressRegion: provEn, addressCountry: "TH" }, numberOfRooms: beds || undefined, numberOfBedrooms: beds || undefined, numberOfBathroomsTotal: baths || undefined, floorSize: Number(p.livingArea) ? { "@type": "QuantitativeValue", value: Number(p.livingArea), unitCode: "MTK" } : undefined, amenityFeature: feats.map((f) => ({ "@type": "LocationFeatureSpecification", name: f, value: true })) },
    provider: { "@type": "RealEstateAgent", name: "huahin.properties", url: SITE },
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "หน้าแรก", item: SITE + "/" },
      { "@type": "ListItem", position: 2, name: areaTh, item: SITE + "/Search%20Results.dc.html?area=" + (p.area || "hua-hin") },
      { "@type": "ListItem", position: 3, name: nameTh, item: url },
    ],
  }];
  const app = `${SITE}/Property%20Details.dc.html?id=${encodeURIComponent(p.id)}`;
  return `<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titleTag)}</title>
<meta name="description" content="${esc(metaDesc)}">
<link rel="canonical" href="${esc(url)}">
<link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<meta name="robots" content="index, follow, max-image-preview:large">
${langRedirect("/Property%20Details.dc.html?id=" + encodeURIComponent(p.id))}
<meta property="og:type" content="website"><meta property="og:site_name" content="huahin.properties">
<meta property="og:title" content="${esc(clip(nameTh + " | " + priceTh(p), 90))}"><meta property="og:description" content="${esc(metaDesc)}">
<meta property="og:url" content="${esc(url)}"><meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
${p.seo && p.seo.keywords ? `<meta name="keywords" content="${esc(p.seo.keywords)}">\n` : ""}<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>body{margin:0;background:#fbf6ef;color:#2a1c1c;font-family:Sarabun,system-ui,sans-serif;line-height:1.6}header{background:#7a1c29;padding:12px 20px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:18px}main{max-width:900px;margin:0 auto;padding:18px 16px 40px}nav.bc{font-size:13px;color:#6a5a58;margin-bottom:10px}nav.bc a{color:#7a1c29}h1{font-size:26px;line-height:1.3;margin:6px 0 4px;color:#7a1c29}.price{font-size:24px;font-weight:700;margin:4px 0 14px}.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin:14px 0}.gal img{width:100%;height:200px;object-fit:cover;border-radius:10px;background:#efe6dc}.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin:14px 0}.facts div{background:#fff;border-radius:8px;padding:9px 12px;font-size:14px}.facts b{display:block;font-size:12px;color:#6a5a58;font-weight:600}.btn{display:inline-block;background:#7a1c29;color:#fff;text-decoration:none;border-radius:8px;padding:11px 20px;font-weight:600;margin:6px 8px 6px 0}.btn.o{background:#fff;color:#7a1c29;border:1px solid #7a1c29}ul.f{columns:2;padding-left:18px}</style>
</head>
<body>
<header><a href="/">huahin . properties</a>${langPicker("/Property%20Details.dc.html?id=" + encodeURIComponent(p.id))}</header>
<main>
<nav class="bc"><a href="/">หน้าแรก</a> › ${esc("จ." + provTh)} › <a href="/Search%20Results.dc.html?area=${esc(p.area || "hua-hin")}">${esc(areaTh)}</a> › ${esc(typeTh)}</nav>
<h1>${esc(nameTh)}</h1>
${nameEn && nameEn !== nameTh ? `<div style="color:#6a5a58;font-size:14px">${esc(nameEn)}</div>` : ""}
<div style="color:#6a5a58;font-size:14px">📍 ${esc(locTh)}</div>
<div class="price">${esc(priceTh(p))}</div>
<div class="gal">${imgs.map((x, k) => `<img src="${esc(x.url)}" alt="${esc(x.alt)}" loading="${k < 2 ? "eager" : "lazy"}" decoding="async">`).join("")}</div>
<div class="facts">${facts.map(([k, v]) => `<div><b>${esc(k)}</b>${esc(v)}</div>`).join("")}</div>
${desc ? `<h2>รายละเอียด${esc(typeTh)} ${esc(areaTh)}</h2><p>${esc(desc).replace(/\n+/g, "<br>")}</p>` : ""}
${descEn ? `<h2>${esc(typeEn)} for ${rent ? "rent" : "sale"} in ${esc(areaEn)}</h2><p lang="en">${esc(descEn).replace(/\n+/g, "<br>")}</p>` : ""}
${feats.length ? `<h2>องค์ประกอบและจุดเด่นของบ้าน</h2><ul class="f">${feats.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
<p><a class="btn" href="${esc(app)}">ดูรายละเอียดเต็ม / แผนที่ / ติดต่อสอบถาม</a><a class="btn o" href="${SITE}/Contact.dc.html">ติดต่อเรา</a><a class="btn o" href="${SITE}/Search%20Results.dc.html?area=${esc(p.area || "hua-hin")}">ดูบ้านอื่นใน${esc(areaTh)}</a></p>
</main>
</body>
</html>
`;
}


// ---- Landing hubs: area / area+bedrooms / area+type / soi. These capture long-tail searches such as "บ้าน 3 ห้องนอน หัวหิน" or "บ้านซอยหัวหิน 88".
function hubPage(h, items) {
  const url = SITE + "/area/" + h.slug + ".html";
  const list = items.map((x) => ({ p: x.p, name: x.name, url: houseUrl(x.p), img: (x.photos[0] || {}).url || "", price: priceTh(x.p), meta: x.meta }));
  const metaDesc = clip(`${h.h1} รวม ${items.length} รายการ พร้อมรูป ราคา และที่ตั้ง อัปเดตล่าสุดจาก huahin.properties`, 158);
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: h.h1, url, description: metaDesc }, { "@context": "https://schema.org", "@type": "ItemList", itemListElement: list.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: x.url, name: x.name })) }];
  return `<!DOCTYPE html>
<html lang="th"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(h.h1)} (${items.length} รายการ) | huahin.properties</title><meta name="description" content="${esc(metaDesc)}">
<link rel="canonical" href="${esc(url)}"><link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png"><meta name="robots" content="index, follow">${langRedirect("/Search%20Results.dc.html")}
<meta property="og:title" content="${esc(h.h1)}"><meta property="og:description" content="${esc(metaDesc)}"><meta property="og:url" content="${esc(url)}">${list[0] && list[0].img ? `<meta property="og:image" content="${esc(list[0].img)}">` : ""}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>body{margin:0;background:#fbf6ef;color:#2a1c1c;font-family:Sarabun,system-ui,sans-serif;line-height:1.6}header{background:#7a1c29;padding:12px 20px}header a{color:#fff;text-decoration:none;font-weight:700;font-size:18px}main{max-width:960px;margin:0 auto;padding:18px 16px 40px}h1{font-size:26px;color:#7a1c29;margin:6px 0}.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px;margin-top:16px}.c{background:#fff;border-radius:10px;overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 2px 10px rgba(90,20,30,.1)}.c img{width:100%;height:170px;object-fit:cover;background:#efe6dc;display:block}.c div{padding:10px 12px}.c b{display:block;margin-bottom:4px}</style></head>
<body><header><a href="/">huahin . properties</a>${langPicker("/Search%20Results.dc.html")}</header><main>
<nav style="font-size:13px;color:#6a5a58"><a href="/" style="color:#7a1c29">หน้าแรก</a> › ${esc(h.h1)}</nav>
<h1>${esc(h.h1)}</h1><p>${esc(h.intro)}</p>
<div class="g">${list.map((x) => `<a class="c" href="${esc(x.url)}">${x.img ? `<img src="${esc(x.img)}" alt="${esc(x.name)}" loading="lazy" decoding="async">` : ""}<div><b>${esc(clip(x.name, 70))}</b>${esc(x.price)}<br><small>${esc(x.meta)}</small></div></a>`).join("")}</div>
</main></body></html>
`;
}

(async () => {
  const props = await listAll("properties");
  const photoDocs = await listAll("propertyPhotos", ["propertyId", "index", "dataUrl"]);
  const byProp = {};
  photoDocs.forEach((d) => { if (d.propertyId && typeof d.dataUrl === "string" && d.dataUrl.startsWith("https://")) (byProp[d.propertyId] = byProp[d.propertyId] || []).push({ index: Number(d.index) || 0, url: d.dataUrl }); });
  Object.values(byProp).forEach((a) => a.sort((x, y) => x.index - y.index));
  const live = props.filter(isPublicLive);
  const dir = path.join(ROOT, "house");
  fs.mkdirSync(dir, { recursive: true });
  const keep = new Set();
  const urls = [];
  for (const p of live) {
    const rel = housePath(p); keep.add(path.basename(rel));
    fs.writeFileSync(path.join(ROOT, rel), buildPage(p, byProp[p.id] || []));
    urls.push({ loc: houseUrl(p), last: new Date(p.approvedAt || p.publishedAt || p.updatedAt || Date.now()).toISOString().slice(0, 10) });
  }
  // remove pages of houses that are no longer live (sold / deleted / expired / unapproved)
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".html") && !keep.has(f)) fs.unlinkSync(path.join(dir, f));
  // ---- hubs
  const items = live.map((p) => {
    const areaKey = p.area || "hua-hin";
    const name = txt(p.title, "th") || [TYPE_TH[p.type] || "บ้าน", AREA_TH[areaKey] || "หัวหิน", Number(p.bedrooms) ? p.bedrooms + " ห้องนอน" : "", p.status === "rent" ? "ให้เช่า" : "ขาย"].filter(Boolean).join(" ");
    const meta = [txt(p.zone, "th"), Number(p.bedrooms) ? p.bedrooms + " ห้องนอน" : "", Number(p.bathrooms) ? p.bathrooms + " ห้องน้ำ" : ""].filter(Boolean).join(" · ");
    return { p, name, meta, photos: byProp[p.id] || [], areaKey };
  });
  const hubs = {};
  const add = (slug, h1, intro, it, min) => { (hubs[slug] = hubs[slug] || { slug, h1, intro, min, items: [] }).items.push(it); (it.hubs = it.hubs || []).push(slug); };
  for (const it of items) {
    const a = it.areaKey, at = AREA_TH[a] || "หัวหิน", ae = AREA_EN[a] || "Hua Hin", pt = PROVINCE_TH[a] || "";
    const aslug = ae.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const rent = it.p.status === "rent";
    it.hubs = it.hubs || [];
    add(`${aslug}-${rent ? "for-rent" : "for-sale"}`, `${rent ? "บ้านให้เช่า" : "บ้านขาย"}${at} จ.${pt}`, `รวมบ้าน ${at} อ.${DISTRICT_TH[a] || at} จ.${pt} ที่ ${rent ? "ให้เช่า" : "ขาย"} ทั้งพูลวิลล่า บ้านเดี่ยว คอนโด และที่ดิน พร้อมรูป ราคา และทำเล`, it, 1);
    const beds = Number(it.p.bedrooms) || 0;
    if (beds) add(`${aslug}-${beds}-bedroom-${rent ? "for-rent" : "for-sale"}`, `${rent ? "บ้านเช่า" : "บ้านขาย"} ${beds} ห้องนอน ${at}`, `บ้าน ${beds} ห้องนอนใน${at} จ.${pt} คัดจากประกาศล่าสุด`, it, 2);
    const tt = TYPE_TH[it.p.type];
    if (tt) add(`${aslug}-${(TYPE_EN[it.p.type] || "property").replace(/[^a-z0-9]+/g, "-")}-${rent ? "for-rent" : "for-sale"}`, `${tt}${rent ? "ให้เช่า" : "ขาย"} ${at}`, `${tt}ใน${at} จ.${pt} ที่ ${rent ? "ให้เช่า" : "ขาย"} พร้อมรูปและราคา`, it, 2);
    const zoneEn = txt(it.p.zone, "en").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    if (zoneEn && txt(it.p.zone, "th")) add(`${aslug}-${zoneEn}`, `บ้าน${txt(it.p.zone, "th")} ${at}`, `บ้านที่อยู่ ${txt(it.p.zone, "th")} ${at} จ.${pt}`, it, 2);
  }
  const adir = path.join(ROOT, "area");
  fs.mkdirSync(adir, { recursive: true });
  const hkeep = new Set();
  for (const h of Object.values(hubs)) {
    if (h.items.length < h.min) continue;
    hkeep.add(h.slug + ".html");
    fs.writeFileSync(path.join(adir, h.slug + ".html"), hubPage(h, h.items));
    urls.push({ loc: SITE + "/area/" + h.slug + ".html", last: new Date().toISOString().slice(0, 10) });
  }
  for (const f of fs.readdirSync(adir)) if (f.endsWith(".html") && !hkeep.has(f)) fs.unlinkSync(path.join(adir, f));
  // internal links: every house page links to the hubs it belongs to (only hubs that exist)
  for (const it of items) {
    const links = (it.hubs || []).filter((s) => hubs[s] && hubs[s].items.length >= hubs[s].min).map((s) => `<a class="btn o" href="/area/${s}.html">${esc(hubs[s].h1)}</a>`);
    if (!links.length) continue;
    const fp = path.join(ROOT, housePath(it.p));
    fs.writeFileSync(fp, fs.readFileSync(fp, "utf8").replace("</main>", `<h2>ดูบ้านที่คล้ายกัน</h2><p>${links.join("")}</p>\n</main>`));
  }
  const sm = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.last}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`).join("\n") + `\n</urlset>\n`;
  fs.writeFileSync(path.join(ROOT, "sitemap-houses.xml"), sm);
  console.log("houses built:", live.length, "of", props.length);
})().catch((e) => { console.error("build-houses failed:", e); process.exit(1); });
