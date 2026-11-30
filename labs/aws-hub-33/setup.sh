#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"

if [[ -e "$STATE_DIR" ]]; then
  printf 'Run cleanup.sh before creating a new lab. Existing state: %s\n' "$STATE_DIR" >&2
  exit 1
fi
use_sandbox
(
  cd "$LAB_DIR/infra"
  npm ci --no-audit --no-fund
)
umask 077
mkdir "$STATE_DIR"
STACK="hub33-$(date -u +%m%d%H%M)-$RANDOM"
jq -n --arg profile "$LAB_PROFILE" --arg region "$LAB_REGION" \
  --arg account "$LAB_ACCOUNT" --arg stack "$STACK" \
  '{profile: $profile, region: $region, account: $account, stack: $stack}' > "$STATE_FILE"
printf 'Lab state: %s\n' "$STATE_FILE"

(
  cd "$LAB_DIR/infra"
  LAB_STACK="$STACK" npx --no-install cdk synth --output "$STATE_DIR/cdk.out" --quiet
)
TEMPLATE="$STATE_DIR/cdk.out/$STACK.template.json"
update_input_key sampleId

read_stack
URL="$(output Url)"
printf 'API %s\n' "$URL"
submit M-001

for ((attempt = 0; attempt < 30; attempt++)); do
  code="$(signed_call -o "$STATE_DIR/baseline.json" -w '%{http_code}' "$URL/samples/M-001")"
  if [[ "$code" == 200 ]] && jq -e '.sampleId == "M-001"' "$STATE_DIR/baseline.json" > /dev/null; then
    printf 'Baseline M-001: GET 200\n'
    exit 0
  fi
  sleep 3
done
printf 'Baseline M-001 did not appear. Inspect execution %s\n' "$RUN" >&2
exit 1
