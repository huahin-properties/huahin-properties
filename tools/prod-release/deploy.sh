#!/usr/bin/env bash
# PRODUCTION release 1 — ONE run deploys exactly two things to huahin-properties-5f1b5:
#   (1) the claudeComplete function  (AI Quick Add drafting: new model + tool_choice fallback, Node 22)
#   (2) the Firestore RULES          (owners / tenants contact details readable by the admin team only)
# Nothing else: no other function, no storage rules, no website. Run in the owner's Codespace terminal (black screen):
#   bash tools/prod-release/deploy.sh
set -euo pipefail
PROJECT="huahin-properties-5f1b5"
FB="npx --yes firebase-tools@15.32.1"
say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }
[[ -f functions/index.js && -f firestore.rules && -f firebase.json ]] || die "run this from the repo folder (files are missing)."
grep -q '"node": "22"' functions/package.json || die "functions/package.json is not on Node 22 — wrong branch? Nothing was deployed."
grep -q 'model: "claude-sonnet-5-5"' functions/index.js || die "new AI model name missing in functions/index.js — wrong branch? Nothing was deployed."
grep -q 'tool_choice: { type: "auto" }' functions/index.js || die "tool_choice fallback missing — wrong branch? Nothing was deployed."
grep -q 'match /owners/{id} { allow read: if isAdmin()' firestore.rules || die "owners privacy rule missing in firestore.rules — wrong branch? Nothing was deployed."
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?')"
say "1/3 Check login (project: $PROJECT, branch: $BRANCH)"
if ! $FB projects:list >/dev/null 2>&1; then
  echo "Not logged in. Open the link that appears, sign in with the Google account that owns the project, then paste the code back here."
  $FB login --no-localhost
fi
$FB projects:list --json | node -e 'const fs=require("fs");const p=process.argv[1];const j=JSON.parse(fs.readFileSync(0,"utf8"));const a=Array.isArray(j.result)?j.result:j.result&&j.result.projects;if(!Array.isArray(a)||!a.some(x=>(x.projectId||x.id)===p))process.exit(1)' "$PROJECT" || die "this login can not see project $PROJECT. Nothing was deployed."
say "2/3 What will happen"
cat <<EOF
  Project : $PROJECT  (PRODUCTION — the live website's back end)
  Deploys : (1) function claudeComplete   (2) Firestore rules
  Effect  : AI Quick Add drafting works again; owner/tenant contact details become admin-team-only
  Never   : other functions, storage rules, website files
EOF
ANS="${DEPLOY_CONFIRM:-}"
if [[ -z "$ANS" ]]; then read -r -p "Type DEPLOY-PROD and press Enter to continue (anything else stops): " ANS; fi
[[ "$ANS" == "DEPLOY-PROD" ]] || die "not confirmed — nothing was deployed."
say "3/3 Deploy"
( cd functions && npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 ) || die "could not install the libraries."
$FB deploy --only functions:default:claudeComplete,firestore:rules --project "$PROJECT" --force
say "DONE — claudeComplete + Firestore rules deployed. Tell Claude."
