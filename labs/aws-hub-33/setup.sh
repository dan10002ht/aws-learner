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

for id in ProducerRole FlowRole WorkerRole; do
  role="$(aws cloudformation describe-stack-resource --stack-name "$STACK" \
    --logical-resource-id "$id" --query StackResourceDetail.PhysicalResourceId --output text)"
  aws iam wait role-exists --role-name "$role"
done
sleep 10
read_stack
printf 'API %s\n' "$(output Url)"
