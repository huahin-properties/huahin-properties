// Shared SEO helpers for house pages. Used by tools/build-houses.mjs (Node) AND by pages in the browser,
// so a house gets exactly the same clean URL everywhere.
export const SITE = "https://huahin.properties";
export const AREA_TH = { "hua-hin": "หัวหิน", pranburi: "ปราณบุรี", "cha-am": "ชะอำ" };
export const AREA_EN = { "hua-hin": "Hua Hin", pranburi: "Pranburi", "cha-am": "Cha-am" };
// District (อำเภอ) and province (จังหวัด) per site area. NOTE: Cha-am district belongs to Phetchaburi province.
export const DISTRICT_TH = { "hua-hin": "หัวหิน", pranburi: "ปราณบุรี", "cha-am": "ชะอำ" };
export const PROVINCE_TH = { "hua-hin": "ประจวบคีรีขันธ์", pranburi: "ประจวบคีรีขันธ์", "cha-am": "เพชรบุรี" };
export const PROVINCE_EN = { "hua-hin": "Prachuap Khiri Khan", pranburi: "Prachuap Khiri Khan", "cha-am": "Phetchaburi" };
export const TYPE_TH = { villa: "พูลวิลล่า", house: "บ้านเดี่ยว", condo: "คอนโด", land: "ที่ดิน", commercial: "อาคารพาณิชย์" };
export const TYPE_EN = { villa: "pool villa", house: "house", condo: "condo", land: "land", commercial: "commercial property" };

export function txt(x, lang) {
  if (!x) return "";
  if (typeof x === "string") return x;
  if (typeof x === "object") return (lang && x[lang]) || x.th || x.en || Object.values(x).filter((v) => typeof v === "string")[0] || "";
  return String(x);
}

// Is this property publicly visible? (same rule as the home page)
export function isPublicLive(p) {
  if (!p || !p.id || p.isDraft) return false;
  if (["sold", "rented", "reserved"].indexOf(p.status) >= 0) return false;
  if (p.listingStatus) return p.listingStatus === "live";
  return p.source !== "owner_submission";
}

function ascii(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

// e.g. pool-villa-hua-hin-3-bedroom-for-sale--HH-80775   (the part after "--" is the property id, used by 404.html to fall back to the app page)
export function houseSlug(p) {
  const area = p.area || "hua-hin";
  const words = [
    TYPE_EN[p.type] ? ascii(TYPE_EN[p.type]) : ascii(txt(p.type, "en")) || "property",
    p.status === "rent" ? "for-rent" : "for-sale",
    ascii(txt(p.zone, "en")),            // soi / zone, when it is written in English
    ascii(AREA_EN[area] || "Hua Hin"),   // district (amphoe)
    ascii(PROVINCE_EN[area] || "Prachuap Khiri Khan"), // province
    Number(p.bedrooms) ? Number(p.bedrooms) + "-bedroom" : "",
  ].filter(Boolean).filter((w, i, a) => a.indexOf(w) === i).join("-");
  return words + "--" + String(p.id).replace(/[^A-Za-z0-9-]/g, "");
}
export function housePath(p) { return "house/" + houseSlug(p) + ".html"; }
export function houseUrl(p) { return SITE + "/" + housePath(p); }
