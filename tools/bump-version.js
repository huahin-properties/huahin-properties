#!/usr/bin/env node
// Bumps the version label shown by version-badge.js: vYYYY.MM.DD-N (N counts up within a day, restarts at 1 on a new day; Bangkok date).
// Run it before every push that changes the site:   node tools/bump-version.js
"use strict";
const fs = require("fs");
const path = require("path");
const file = path.join(__dirname, "..", "version-badge.js");
const src = fs.readFileSync(file, "utf8");
const m = src.match(/var VERSION = "v(\d{4})\.(\d{2})\.(\d{2})-(\d+)";/);
if (!m) { console.error("STOP: VERSION line not found in version-badge.js"); process.exit(1); }
const th = new Date(Date.now() + 7 * 3600 * 1000);
const today = th.getUTCFullYear() + "." + String(th.getUTCMonth() + 1).padStart(2, "0") + "." + String(th.getUTCDate()).padStart(2, "0");
const prev = m[1] + "." + m[2] + "." + m[3];
const next = "v" + today + "-" + (prev === today ? Number(m[4]) + 1 : 1);
let out = src.replace(m[0], 'var VERSION = "' + next + '";');
const b = out.match(/var BUILD = (\d+);/);
if (b) out = out.replace(b[0], "var BUILD = " + (Number(b[1]) + 1) + ";");
fs.writeFileSync(file, out);
console.log(next);
