#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"

load_lab
if read_stack 2>"$STATE_DIR/describe.err"; then
  status="$(jq -er '.Stacks[0].StackStatus' "$STACK_JSON")"
  if [[ "$status" != DELETE_IN_PROGRESS ]]; then
    case "$status" in
      *_IN_PROGRESS)
        printf 'Wait for the stack operation to finish: %s\n' "$status" >&2
        exit 1
        ;;
      *_COMPLETE)
        flow="$(jq -r '.Stacks[0].Outputs[]? | select(.OutputKey == "FlowArn") | .OutputValue' "$STACK_JSON")"
        mapping="$(jq -r '.Stacks[0].Outputs[]? | select(.OutputKey == "MappingId") | .OutputValue' "$STACK_JSON")"
        if [[ -n "$mapping" ]]; then
          aws lambda update-event-source-mapping --uuid "$mapping" --no-enabled > /dev/null
          for ((attempt = 0; attempt < 30; attempt++)); do
            phase="$(aws lambda get-event-source-mapping --uuid "$mapping" --query State --output text)"
            if [[ "$phase" == Disabled ]]; then break; fi
            sleep 2
          done
          [[ "$phase" == Disabled ]]
        fi
        if [[ -n "$flow" ]]; then
          aws stepfunctions list-executions --state-machine-arn "$flow" --status-filter RUNNING \
            --output json > "$STATE_DIR/running.json"
          while IFS= read -r arn; do
            if ! aws stepfunctions stop-execution --execution-arn "$arn" --error LabCleanup >/dev/null; then
              phase="$(aws stepfunctions describe-execution --execution-arn "$arn" --query status --output text)"
              [[ "$phase" != RUNNING ]]
            fi
          done < <(jq -r '.executions[].executionArn' "$STATE_DIR/running.json")
        fi
        ;;
    esac
    aws cloudformation delete-stack --stack-name "$STACK"
  fi
  aws cloudformation wait stack-delete-complete --stack-name "$STACK"
elif ! grep -Fq "Stack with id $STACK does not exist" "$STATE_DIR/describe.err"; then
  cat "$STATE_DIR/describe.err" >&2
  exit 1
fi
rm -rf -- "$STATE_DIR"
printf 'Deleted stack %s and local lab state.\n' "$STACK"
