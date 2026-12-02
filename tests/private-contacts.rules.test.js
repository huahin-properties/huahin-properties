"use strict";
// Privacy phase 0: owners / tenants hold contact details and must be readable ONLY by the admin team.
// Run: npx firebase-tools emulators:exec --only firestore --project demo-priv "npx mocha tests/private-contacts.rules.test.js --timeout 30000"
const { initializeTestEnvironment, assertFails, assertSucceeds } = require("@firebase/rules-unit-testing");
const fs = require("fs");
const OWNER_UID = "n7TZKSBscPXE1kRU8WzYpsqJh2g2";   // hardcoded owner in firestore.rules
const STAFF_UID = "staff-uid-1";
let env;

before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-priv", firestore: { rules: fs.readFileSync("firestore.rules", "utf8") } });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("owners").doc("OWN-001").set({ name: "เจ้าของ ทดสอบ", phone: "0812345678", email: "o@test.co", line: "@o" });
    await db.collection("tenants").doc("TEN-001").set({ name: "ผู้เช่า ทดสอบ", phone: "0899999999" });
    await db.collection("adminUsers").doc(STAFF_UID).set({ role: "staff", email: "staff@test.co" });
  });
});
after(async () => { await env.cleanup(); });

for (const col of ["owners", "tenants"]) {
  const id = col === "owners" ? "OWN-001" : "TEN-001";
  describe(col + " (contact details)", () => {
    it("public (not signed in) cannot read", async () => { await assertFails(env.unauthenticatedContext().firestore().collection(col).doc(id).get()); });
    it("public cannot list", async () => { await assertFails(env.unauthenticatedContext().firestore().collection(col).get()); });
    it("anonymous visitor (signed in anonymously) cannot read", async () => { await assertFails(env.authenticatedContext("anon-visitor").firestore().collection(col).doc(id).get()); });
    it("ordinary signed-in lister cannot read", async () => { await assertFails(env.authenticatedContext("lister-1", { email: "l@test.co" }).firestore().collection(col).doc(id).get()); });
    it("owner can read", async () => { await assertSucceeds(env.authenticatedContext(OWNER_UID).firestore().collection(col).doc(id).get()); });
    it("staff (admin team) can read", async () => { await assertSucceeds(env.authenticatedContext(STAFF_UID).firestore().collection(col).doc(id).get()); });
    it("public cannot write", async () => { await assertFails(env.unauthenticatedContext().firestore().collection(col).doc("X").set({ name: "x" })); });
    it("admin team can write (AI Quick Add still works)", async () => { await assertSucceeds(env.authenticatedContext(STAFF_UID).firestore().collection(col).doc("NEW-1").set({ name: "n" })); });
  });
}
