"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { normalizeContactInput, contactSummary } = require("../functions/contact-capture");

test("accepts phone + consent, normalises", () => {
  const r = normalizeContactInput({ name: "  สมชาย \n ใจดี ", phone: "081-234 5678", consent: true, intent: "SELL" });
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.value.name, "สมชาย ใจดี");
  assert.strictEqual(r.value.phone, "0812345678");
  assert.strictEqual(r.value.intent, "SELL");
  assert.strictEqual(r.value.channel, "welcome_chat");
});
test("requires consent", () => {
  assert.strictEqual(normalizeContactInput({ phone: "0812345678" }).code, "no_consent");
  assert.strictEqual(normalizeContactInput({ phone: "0812345678", consent: "yes" }).code, "no_consent");
});
test("requires at least one contact method", () => {
  assert.strictEqual(normalizeContactInput({ name: "x", consent: true }).code, "no_contact");
});
test("rejects bad phone / email / line", () => {
  assert.strictEqual(normalizeContactInput({ phone: "123", consent: true }).code, "bad_phone");
  assert.strictEqual(normalizeContactInput({ email: "nope", consent: true }).code, "bad_email");
  assert.strictEqual(normalizeContactInput({ lineId: "a b!", consent: true }).code, "bad_line");
});
test("unknown intent/channel are dropped or defaulted, never passed through", () => {
  const r = normalizeContactInput({ email: "A@B.co", consent: true, intent: "HACK", channel: "evil" });
  assert.strictEqual(r.value.intent, "");
  assert.strictEqual(r.value.channel, "welcome_chat");
  assert.strictEqual(r.value.email, "a@b.co");
});
test("caps long text and strips control chars", () => {
  const r = normalizeContactInput({ phone: "0812345678", consent: true, note: "a\u0000b".repeat(1000) });
  assert.ok(r.value.note.length <= 1200);
  assert.ok(!/\u0000/.test(r.value.note));
});
test("non-object input is safe", () => {
  assert.strictEqual(normalizeContactInput(null).ok, false);
  assert.strictEqual(normalizeContactInput("x").ok, false);
});
test("contactSummary", () => {
  assert.strictEqual(contactSummary({ phone: "0812345678", lineId: "@abc", email: "" }), "0812345678 · LINE @abc");
});

test("whatsapp counts as a contact method and is validated", () => {
  const ok = normalizeContactInput({ whatsapp: "+66 81 234 5678", preferredChannel: "whatsapp", consent: true });
  assert.strictEqual(ok.ok, true);
  assert.strictEqual(ok.value.whatsapp, "+66812345678");
  assert.strictEqual(ok.value.preferredChannel, "whatsapp");
  assert.strictEqual(normalizeContactInput({ whatsapp: "12", consent: true }).code, "bad_whatsapp");
  assert.strictEqual(normalizeContactInput({ phone: "0812345678", preferredChannel: "pigeon", consent: true }).value.preferredChannel, "");
});
