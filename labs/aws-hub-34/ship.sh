#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
phase=${1:-}
case "$phase" in
  baseline|broken|expand|safe) ;;
  *) echo "Usage: bash ship.sh baseline|broken|expand|safe" >&2; exit 2 ;;
esac
load_state
cd "$WORK"

if [[ "$phase" == broken || "$phase" == safe ]]; then
  printf '%s\n' 'SELECT COALESCE(display_name, label) FROM props WHERE id = 1' > query.sql
  if ! git diff --quiet -- query.sql; then
    git commit -m "Read display_name with fallback" -- query.sql
  fi
elif [[ "$phase" == baseline ]] && ! cmp -s query.sql "$LAB_DIR/app/query.sql"; then
  echo "Run baseline before committing the new query." >&2
  exit 1
fi
git push -u origin main
for attempt in {1..10}; do
  gh workflow view release.yml -R "$REPO" >/dev/null 2>&1 && break
  if [[ "$attempt" == 10 ]]; then
    echo "GitHub did not register release.yml within the wait window." >&2
    exit 1
  fi
  sleep 3
done
run=$(jq -n --arg phase "$phase" '{ref:"main",inputs:{phase:$phase}}' |
  gh api "repos/$REPO/actions/workflows/release.yml/dispatches" --method POST \
    -H 'X-GitHub-Api-Version: 2026-03-10' --input - --jq .workflow_run_id)
gh run watch "$run" -R "$REPO" --exit-status

url="https://$DOMAIN"
release=$(git rev-parse HEAD)
response=$(mktemp "$STATE_DIR/probe.XXXXXX")
headers=$(mktemp "$STATE_DIR/headers.XXXXXX")
trap 'rm -f -- "$response" "$headers"' EXIT
curl -4fsS --retry 4 --max-time 10 "$url/healthz" | jq -e '.ok == true'
status=$(curl -4sS --max-time 10 -D "$headers" -o "$response" -w '%{http_code}' "$url/label")
cat "$headers" "$response"
served=$(awk 'tolower($1) == "x-release:" { sub(/\r$/, "", $2); print $2 }' "$headers")
test "$served" = "$release"
if [[ "$phase" == broken ]]; then
  test "$status" = 500
  aws logs tail "$STACK" --since 5m --filter-pattern '"sqlstate=42703"'
else
  test "$status" = 200
  jq -e '.label == "Lantern"' "$response"
fi
