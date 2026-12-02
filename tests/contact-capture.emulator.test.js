"use strict";
// Needs the Firestore emulator:  npx firebase-tools emulators:exec --only firestore --project demo-cc "node --test tests/contact-capture.emulator.test.js"
const test = require("node:test");
const assert = require("node:assert");
if (!process.env.FIRESTORE_EMULATOR_HOST) { console.log("skipped: no Firestore emulator"); process.exit(0); }
process.env.GCLOUD_PROJECT = "demo-cc";
const admin = require("../functions/node_modules/firebase-admin");
const fns = require("../functions/index.js");
const call = (data, uid) => fns.captureContact.run({ data, auth: uid ? { uid } : null, rawRequest: {} });
const db = () => admin.firestore();

test("unauthenticated is rejected", async () => {
  await assert.rejects(call({ phone: "0812345678", consent: true }, null), (e) => e.code === "unauthenticated");
});
test("no consent is rejected and writes nothing", async () => {
  await assert.rejects(call({ phone: "0812345678" }, "u-noconsent"), (e) => e.code === "invalid-argument");
  assert.strictEqual((await db().collection("conversations").doc("reception__u-noconsent").get()).exists, false);
});
test("creates the reception conversation with structured contact", async () => {
  const r = await call({ name: "สมชาย", phone: "081 234 5678", lineId: "@somchai", intent: "SELL", consent: true, channel: "welcome_chat" }, "u-new");
  assert.strictEqual(r.ok, true);
  const d = (await db().collection("conversations").doc("reception__u-new").get()).data();
  assert.strictEqual(d.kind, "reception");
  assert.strictEqual(d.visitorId, "u-new");
  assert.strictEqual(d.ownerId, "reception");
  assert.deepStrictEqual(d.contactInfo, { name: "สมชาย", phone: "0812345678", email: "", lineId: "@somchai", whatsapp: "", preferredChannel: "", lang: "" });
  assert.strictEqual(d.customerName, "สมชาย");
  assert.strictEqual(d.primaryIntent, "SELL");
  assert.strictEqual(d.conversationStage, "advisory");
  assert.strictEqual(d.followUp.status, "new");
  assert.strictEqual(d.channel, "welcome_chat");
  assert.strictEqual(d.unreadByOwner, true);
});
test("does NOT create any leads document", async () => {
  const s = await db().collection("leads").get();
  assert.strictEqual(s.size, 0);
});
test("existing conversation keeps stage/followUp/intent and is merged, not replaced", async () => {
  await db().collection("conversations").doc("reception__u-old").set({
    kind: "reception", ownerId: "reception", visitorId: "u-old", conversationStage: "qualified", primaryIntent: "BUY",
    followUp: { status: "contacted", nextAction: "โทร", nextActionAt: null, assignedTo: "staff1" }, channel: "chat_panel", requirementsSummary: "พูลวิลล่า",
  });
  await call({ email: "A@B.co", intent: "SELL", consent: true, channel: "contact_form" }, "u-old");
  const d = (await db().collection("conversations").doc("reception__u-old").get()).data();
  assert.strictEqual(d.conversationStage, "qualified");
  assert.strictEqual(d.primaryIntent, "BUY");
  assert.strictEqual(d.followUp.status, "contacted");
  assert.strictEqual(d.channel, "chat_panel");
  assert.strictEqual(d.requirementsSummary, "พูลวิลล่า");
  assert.strictEqual(d.contactInfo.email, "a@b.co");
});
test("rapid second call is rate-limited", async () => {
  await call({ phone: "0899999999", consent: true }, "u-rate");
  await assert.rejects(call({ phone: "0899999998", consent: true }, "u-rate"), (e) => e.code === "resource-exhausted");
});

test("stores whatsapp, preferred channel and the customer's reviewed requirements", async () => {
  const r = await call({ name: "Anna", whatsapp: "+66 81 234 5678", preferredChannel: "whatsapp", lang: "en", note: "Pool villa for rent, 3 bedrooms, Hua Hin, up to 30,000", intent: "RENT", consent: true }, "u-wa");
  assert.strictEqual(r.ok, true);
  const d = (await db().collection("conversations").doc("reception__u-wa").get()).data();
  assert.strictEqual(d.contactInfo.whatsapp, "+66812345678");
  assert.strictEqual(d.contactInfo.preferredChannel, "whatsapp");
  assert.strictEqual(d.contactInfo.lang, "en");
  assert.strictEqual(d.contactNote, "Pool villa for rent, 3 bedrooms, Hua Hin, up to 30,000");
  assert.strictEqual(d.requirementsSummary, "Pool villa for rent, 3 bedrooms, Hua Hin, up to 30,000");
  assert.ok(String(d.contact).includes("WhatsApp"));
});
