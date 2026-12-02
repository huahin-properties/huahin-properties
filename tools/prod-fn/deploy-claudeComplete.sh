#!/usr/bin/env bash
# PRODUCTION hotfix — redeploys ONLY the claudeComplete function (AI Quick Add's AI drafting) to the production project.
# Why: it called model claude-sonnet-4-5, which Anthropic retired on 2026-11-30 (AI Quick Add shows "model ... was not found"), and Node 20 is decommissioned on Google Cloud.
# Run it in the owner's Codespace terminal (the black screen):   bash tools/prod-fn/deploy-claudeComplete.sh
# Deploys exactly ONE function (claudeComplete) to huahin-properties-5f1b5. Nothing else (no rules, no website, no other function). Needs you to type DEPLOY-PROD.
set -euo pipefail
PROJECT="huahin-properties-5f1b5"
FB="npx --yes firebase-tools@15.32.1"
say() { printf '\n== %s\n' "$*"; }
die() { printf '\nSTOP: %s\n' "$*" >&2; exit 1; }
[[ -f functions/index.js && -f firebase.json ]] || die "run this from the repo folder (files are missing)."
grep -q '"node": "22"' functions/package.json || die "functions/package.json is not on Node 22 — wrong branch? Nothing was deployed."
grep -q 'model: "claude-sonnet-5-5"' functions/index.js || die "the new model name is not in functions/index.js — wrong branch? Nothing was deployed."
BRANCH="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo '?')"
say "1/3 Check login (project: $PROJECT, branch: $BRANCH)"
if ! $FB projects:list >/dev/null 2>&1; then
  echo "Not logged in. Open the link that appears, sign in with the Google account that owns the project, then paste the code back here."
  $FB login --no-localhost
fi
$FB projects:list --json | node -e 'const fs=require("fs");const p=process.argv[1];const j=JSON.parse(fs.readFileSync(0,"utf8"));const a=Array.isArray(j.result)?j.result:j.result&&j.result.projects;if(!Array.isArray(a)||!a.some(x=>(x.projectId||x.id)===p))process.exit(1)' "$PROJECT" || die "this login can not see project $PROJECT. Nothing was deployed."
say "2/3 What will happen"
cat <<EOF
  Project  : $PROJECT  (PRODUCTION — the live website's back end)
  Deploys  : 1 function: claudeComplete  (new AI model claude-sonnet-5-5, runtime Node 22)
  Never    : other functions, Firestore rules, Storage rules, website files
  If wrong : re-run with the previous commit, or tell Claude
EOF
ANS="${DEPLOY_CONFIRM:-}"
if [[ -z "$ANS" ]]; then read -r -p "Type DEPLOY-PROD and press Enter to continue (anything else stops): " ANS; fi
[[ "$ANS" == "DEPLOY-PROD" ]] || die "not confirmed — nothing was deployed."
say "3/3 Deploy claudeComplete to $PROJECT"
( cd functions && npm install --omit=dev --no-audit --no-fund >/dev/null 2>&1 ) || die "could not install the libraries."
$FB deploy --only functions:default:claudeComplete --project "$PROJECT" --force
say "DONE — claudeComplete was redeployed. Now open AI Quick Add and press 'ให้ AI ร่างประกาศ' again. Tell Claude what happened."
