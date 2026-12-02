// functions/contact-capture.js
//
// Pure helpers for the Unified Contact Store (docs/UNIFIED-CONTACT-STORE-DESIGN.md, step 2).
// No I/O here — validation and document-shape only, so they can be unit-tested without Firebase.
"use strict";

const INTENTS = ["BUY", "RENT", "SELL", "RENT_OUT", "SPECIFIC_PROPERTY", "GENERAL"];
const CHANNELS = ["welcome_chat", "chat_panel", "contact_form", "property_form", "owner_submission", "appointment", "line", "phone"];

function clean(v, max) {
  if (typeof v !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

// Returns { ok: true, value } or { ok: false, code }.
function normalizeContactInput(data) {
  const d = data && typeof data === "object" ? data : {};
  const name = clean(d.name, 120);
  let phone = clean(d.phone, 40).replace(/[^\d+]/g, "");
  const digits = phone.replace(/\D/g, "");
  if (phone && (digits.length < 8 || digits.length > 15)) return { ok: false, code: "bad_phone" };
  if (!phone) phone = "";
  const email = clean(d.email, 160).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, code: "bad_email" };
  const lineId = clean(d.lineId, 60).replace(/^@+/, "@");
  if (lineId && !/^@?[\w.\-]{2,59}$/.test(lineId)) return { ok: false, code: "bad_line" };
  let whatsapp = clean(d.whatsapp, 40).replace(/[^\d+]/g, "");
  const wd = whatsapp.replace(/\D/g, "");
  if (whatsapp && (wd.length < 8 || wd.length > 15)) return { ok: false, code: "bad_whatsapp" };
  if (!phone && !email && !lineId && !whatsapp) return { ok: false, code: "no_contact" };
  if (d.consent !== true) return { ok: false, code: "no_consent" };
  const intent = INTENTS.includes(d.intent) ? d.intent : "";
  const channel = CHANNELS.includes(d.channel) ? d.channel : "welcome_chat";
  const note = clean(d.note, 1200);   // the customer's own requirements, as collected in the chat (editable by them)
  const preferredChannel = ["phone", "line", "whatsapp", "email"].includes(d.preferredChannel) ? d.preferredChannel : "";
  const lang = clean(d.lang, 8);
  return { ok: true, value: { name, phone, email, lineId, whatsapp, preferredChannel, lang, intent, channel, note } };
}

// One readable string for the existing `contact` field (kept for backward compatibility).
function contactSummary(v) {
  return [v.phone, v.lineId && "LINE " + v.lineId, v.whatsapp && "WhatsApp " + v.whatsapp, v.email].filter(Boolean).join(" · ");
}

module.exports = { INTENTS, CHANNELS, normalizeContactInput, contactSummary };
