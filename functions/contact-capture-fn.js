// functions/contact-capture-fn.js — the captureContact callable, in its own module so a TEST project
// (which has none of the production secrets) can deploy it alone. See docs/UNIFIED-CONTACT-STORE-DESIGN.md.
"use strict";
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");
const { normalizeContactInput, contactSummary } = require("./contact-capture");
if (!admin.apps.length) admin.initializeApp();
const RECEPTION_STAGES = ["general", "advisory", "qualified"];

// ── captureContact — Unified Contact Store, step 2 (docs/UNIFIED-CONTACT-STORE-DESIGN.md) ──
// The ONE write path for a visitor's contact details. Stores them on the visitor's
// Reception conversation (conversations/reception__{uid}) — the same record the AI chat
// already uses — so every channel ends up in one place. Clients cannot write
// `conversations` directly (firestore.rules: create:false), hence this callable.
// Requires sign-in (anonymous visitors are signed in anonymously by the site) and
// explicit consent. Does NOT create any `leads` document (BLUEPRINT 26.14.4).
exports.captureContact = onCall(
  { region: "asia-southeast1", timeoutSeconds: 30, memory: "256MiB" },
  async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Sign-in required.");
    const visitorId = request.auth.uid;
    const parsed = normalizeContactInput(request.data);
    if (!parsed.ok) throw new HttpsError("invalid-argument", parsed.code);
    const v = parsed.value;
    const db = admin.firestore();
    const convRef = db.collection("conversations").doc("reception__" + visitorId);
    const now = admin.firestore.FieldValue.serverTimestamp();
    const snap = await convRef.get();
    const prev = snap.exists ? snap.data() : null;
    // Cheap abuse guard: one update per 5 seconds per visitor.
    const lastMs = prev && prev.contactInfoUpdatedMs ? Number(prev.contactInfoUpdatedMs) : 0;
    if (Date.now() - lastMs < 5000) throw new HttpsError("resource-exhausted", "slow_down");
    const contactInfo = { name: v.name, phone: v.phone, email: v.email, lineId: v.lineId, whatsapp: v.whatsapp, preferredChannel: v.preferredChannel, lang: v.lang };
    const patch = {
      kind: "reception",
      contactInfo,
      contactInfoUpdatedAt: now,
      contactInfoUpdatedMs: Date.now(),
      contact: contactSummary(v),
      channel: (prev && prev.channel) || v.channel,
      followUp: (prev && prev.followUp) || { status: "new", nextAction: "", nextActionAt: null, assignedTo: "" },
      lastCustomerActivityAt: now, updatedAt: now,
    };
    if (v.name) patch.customerName = v.name;
    if (v.intent && !(prev && prev.primaryIntent && prev.primaryIntent !== "OTHER")) patch.primaryIntent = v.intent;
    if (v.note) {
      patch.contactNote = v.note;
      // The customer's reviewed requirements are the best summary we have for a visitor who never reached a Case.
      if (!(prev && prev.requirementsSummary)) patch.requirementsSummary = v.note.slice(0, 500);
    }
    // Giving contact details is a commercial signal: never leave it below "advisory".
    const rank = (x) => RECEPTION_STAGES.indexOf(x);
    const prevStage = prev && prev.conversationStage ? prev.conversationStage : "general";
    patch.conversationStage = rank(prevStage) < rank("advisory") ? "advisory" : prevStage;
    if (!snap.exists) {
      Object.assign(patch, {
        ownerId: "reception", ownerLabel: "huahin.properties",
        visitorId, visitorLabel: "ผู้เยี่ยมชม " + String(visitorId).slice(-4),
        secondaryIntents: [], requirementsSummary: patch.requirementsSummary || "", propertyBasics: {},
        propertyRefs: [], collectionIds: [], linkedCaseIds: [],
        status: "ai_handling", unreadByOwner: true,
        stageEnteredAt: now, qualifiedAt: null,
        lastMessage: "", lastMessageAt: now, createdAt: now,
      });
    } else {
      patch.unreadByOwner = true;
    }
    await convRef.set(patch, { merge: true });
    return { ok: true, conversationId: "reception__" + visitorId };
  }
);
