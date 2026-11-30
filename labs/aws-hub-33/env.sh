#!/usr/bin/env bash
set +x
set -euo pipefail

LAB_PROFILE="sandbox"
LAB_REGION="us-east-1"
LAB_ACCOUNT="123456789012"

LAB_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATE_DIR="$LAB_DIR/.lab"
STATE_FILE="$STATE_DIR/env.json"

use_sandbox() {
  unset AWS_DEFAULT_PROFILE AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_SECURITY_TOKEN
  export AWS_PROFILE="$LAB_PROFILE" AWS_REGION="$LAB_REGION" AWS_DEFAULT_REGION="$LAB_REGION"
  export AWS_PAGER="" AWS_EC2_METADATA_DISABLED=true
  local actual
  actual="$(aws sts get-caller-identity --query Account --output text)"
  if [[ "$actual" != "$LAB_ACCOUNT" ]]; then
    printf 'Expected sandbox account %s, got %s\n' "$LAB_ACCOUNT" "$actual" >&2
    return 1
  fi
  printf 'Sandbox %s / %s\n' "$actual" "$LAB_REGION"
}

load_lab() {
  if [[ ! -f "$STATE_FILE" ]]; then
    printf 'Lab state is missing: %s\n' "$STATE_FILE" >&2
    return 1
  fi
  LAB_PROFILE="$(jq -er .profile "$STATE_FILE")"
  LAB_REGION="$(jq -er .region "$STATE_FILE")"
  LAB_ACCOUNT="$(jq -er .account "$STATE_FILE")"
  STACK="$(jq -er '.stack | select(test("^hub33-[0-9]+-[0-9]+$"))' "$STATE_FILE")"
  use_sandbox
}

output() {
  local key="$1"
  jq -er --arg key "$key" '.Stacks[0].Outputs[] | select(.OutputKey == $key) | .OutputValue' "$STACK_JSON"
}

read_stack() {
  STACK_JSON="$STATE_DIR/stack.json"
  aws cloudformation describe-stacks --stack-name "$STACK" --output json > "$STACK_JSON"
}

load_app() {
  load_lab
  read_stack
  URL="$(output Url)"
  FLOW="$(output FlowArn)"
}

update_input_key() {
  local key="$1"
  aws cloudformation deploy --stack-name "$STACK" \
    --template-file "$TEMPLATE" --capabilities CAPABILITY_IAM \
    --parameter-overrides "InputKey=$key" --no-fail-on-empty-changeset
  aws lambda wait function-updated --function-name "$STACK-producer"
}

signed_call() {
  aws configure export-credentials --profile "$AWS_PROFILE" --format process |
    jq -er '"user = " + ((.AccessKeyId + ":" + .SecretAccessKey) | @json),
      (select(.SessionToken) | "header = " + (("x-amz-security-token: " + .SessionToken) | @json))' |
    curl -q -sS --max-time 15 --proto '=https' \
      --aws-sigv4 "aws:amz:$AWS_REGION:execute-api" --config - "$@"
}

submit() {
  local sample_id="$1" code body
  body="$(jq -nc --arg id "$sample_id" '{sampleId:$id}')"
  code="$(signed_call --output "$STATE_DIR/post.json" -w '%{http_code}' "$URL/samples" \
    -H 'content-type: application/json' --data "$body")"
  printf 'POST %s\n' "$code"
  [[ "$code" == 202 ]]
  RUN="$(jq -er .executionArn "$STATE_DIR/post.json")"
  printf 'Execution %s\n' "$RUN"
}

trace_execution() {
  local status attempt
  for ((attempt = 0; attempt < 30; attempt++)); do
    status="$(aws stepfunctions describe-execution --execution-arn "$RUN" --query status --output text)"
    if [[ "$status" != RUNNING ]]; then
      aws stepfunctions get-execution-history --execution-arn "$RUN" \
        --output json > "$HISTORY"
      jq -r '.events[] | [
        .type, .executionStartedEventDetails.input, .stateEnteredEventDetails.name,
        .executionFailedEventDetails.error
      ] | map(select(. != null)) | @tsv' "$HISTORY"
      return
    fi
    sleep 3
  done
  printf 'Execution did not finish in time: %s\n' "$RUN" >&2
  return 1
}
