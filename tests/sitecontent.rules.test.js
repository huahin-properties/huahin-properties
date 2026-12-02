"use strict";
// siteContent: hero / area photos must be readable by the public site and writable by the owner.
// Run: npx firebase-tools emulators:exec --only firestore --project demo-sc "npx mocha tests/sitecontent.rules.test.js --timeout 30000"
const { initializeTestEnvironment, assertFails, assertSucceeds } = require("@firebase/rules-unit-testing");
const fs = require("fs");
const OWNER_UID = "n7TZKSBscPXE1kRU8WzYpsqJh2g2";
let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: "demo-sc", firestore: { rules: fs.readFileSync("firestore.rules", "utf8") } });
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await db.collection("siteContent").doc("hero").set({ photoUrl: "https://x/y.webp" });
    await db.collection("siteContent").doc("projectDashboard").set({ secret: 1 });
  });
});
after(async () => { await env.cleanup(); });

describe("siteContent", () => {
  it("public can read the hero doc", async () => { await assertSucceeds(env.unauthenticatedContext().firestore().collection("siteContent").doc("hero").get()); });
  it("whole-collection LIST is refused (why the site reads documents one by one)", async () => { await assertFails(env.unauthenticatedContext().firestore().collection("siteContent").get()); });
  it("public can read each area doc", async () => { for (const id of ["area-hua-hin", "area-pranburi", "area-cha-am"]) await assertSucceeds(env.unauthenticatedContext().firestore().collection("siteContent").doc(id).get()); });
  it("owner can write hero", async () => { await assertSucceeds(env.authenticatedContext(OWNER_UID).firestore().collection("siteContent").doc("hero").set({ photoUrl: "z" })); });
  it("public cannot read projectDashboard", async () => { await assertFails(env.unauthenticatedContext().firestore().collection("siteContent").doc("projectDashboard").get()); });
});
