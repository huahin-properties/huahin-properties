#!/usr/bin/env bash
# CONTACT-STORE step 2 — deploys ONLY the captureContact function to a TEST Firebase project.
# Run it in the owner's Codespace terminal (the black screen):   bash tools/contact-test/deploy-test.sh [project-id]
# Default project: huahin-chat-test-01. Refuses production and anything not named huahin-chat-test-* / huahin-listing-test-*.
# Puts --project on every Firebase call, never uses .firebaserc (production), asks you to type DEPLOY-TEST first.
# Deploys no other function, no rules, no website, no secret. Production is never touched.
set -euo pipefail
PROJECT="${1:-huahin-chat-test-01}"
PROD="huahin-properties-5f1b5"
FB="npx --yes firebase-tools@15.32.1"
say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }
[[ "$PROJECT" != "$PROD" ]] || die "that is the PRODUCTION project. This script only works on a TEST project."
[[ "$PROJECT" =~ ^huahin-(listing|chat)-test-[a-z0-9]+(-[a-z0-9]+)*$ && ${#PROJECT} -le 30 ]] || die "project id must look like huahin-chat-test-<suffix> (got: $PROJECT)."
[[ -f functions/contact-capture-fn.js && -f functions/contact-capture.js ]] || die "run this from the repo folder on branch claude/unified-contact-design (files are missing)."
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?')"
say "1/4 Check login (project: $PROJECT, branch: $BRANCH)"
if ! $FB projects:list >/dev/null 2>&1; then
  echo "Not logged in. A link will appear: open it in the browser, sign in with the Google account that owns the TEST project, then paste the code back here."
  $FB login --no-localhost
fi
$FB projects:list --json | node -e 'const fs=require("fs");const p=process.argv[1];const j=JSON.parse(fs.readFileSync(0,"utf8"));const a=Array.isArray(j.result)?j.result:j.result&&j.result.projects;if(!Array.isArray(a)||!a.some(x=>(x.projectId||x.id)===p))process.exit(1)' "$PROJECT" || die "this login can not see project $PROJECT. Nothing was deployed."
say "2/4 What will happen"
cat <<EOF
  Project  : $PROJECT  (TEST)
  Deploys  : 1 function, captureContact, region asia-southeast1
  Never    : production, rules, website, other functions, secrets, AI key
EOF
ANS="${DEPLOY_CONFIRM:-}"
if [[ -z "$ANS" ]]; then read -r -p "Type DEPLOY-TEST and press Enter to continue (anything else stops): " ANS; fi
[[ "$ANS" == "DEPLOY-TEST" ]] || die "not confirmed — nothing was deployed."
say "3/4 Build a tiny functions folder (only this one function, no secrets)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/fn"
cp functions/contact-capture-fn.js functions/contact-capture.js "$WORK/fn/"
cat > "$WORK/fn/index.js" <<'JS'
exports.captureContact = require("./contact-capture-fn").captureContact;
JS
cat > "$WORK/fn/package.json" <<'JSON'
{ "name": "fn", "engines": { "node": "22" }, "main": "index.js", "private": true,
  "dependencies": { "firebase-functions": "^5.0.0", "firebase-admin": "^12.0.0" } }
JSON
cat > "$WORK/firebase.json" <<'JSON'
{ "functions": { "source": "fn", "codebase": "contact-test" } }
JSON
( cd "$WORK/fn" && npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 ) || die "could not install libraries."
say "4/4 Deploy captureContact to $PROJECT"
( cd "$WORK" && $FB deploy --only functions:contact-test --project "$PROJECT" --config firebase.json --force )
say "DONE — captureContact is on the TEST project $PROJECT. Tell Claude: deployed."
