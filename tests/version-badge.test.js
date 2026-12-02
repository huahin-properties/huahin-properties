"use strict";
// Version badge: every page (not component) loads version-badge.js from its <helmet>, and VERSION has the vYYYY.MM.DD-N form.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
describe("version badge", () => {
  it("VERSION has the form vYYYY.MM.DD-N and the file hides itself with ?nover=1", () => {
    const t = fs.readFileSync(path.join(root, "version-badge.js"), "utf8");
    assert.ok(/var VERSION = "v\d{4}\.\d{2}\.\d{2}-\d+";/.test(t));
    assert.ok(/nover=1/.test(t));
  });
  it("every page loads it from <helmet> (components are skipped)", () => {
    const files = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
    const comps = new Set();
    for (const f of files) for (const m of fs.readFileSync(path.join(root, f), "utf8").matchAll(/<dc-import\s+name="([^"]+)"/g)) comps.add(m[1] + ".dc.html");
    const missing = files.filter((f) => { const t = fs.readFileSync(path.join(root, f), "utf8"); return !comps.has(f) && t.includes("<helmet>") && t.includes('<script src="./support.js"></script>') && !t.includes('<helmet>\n  <script src="./version-badge.js"></script>'); });
    assert.deepStrictEqual(missing, []);
  });
});
