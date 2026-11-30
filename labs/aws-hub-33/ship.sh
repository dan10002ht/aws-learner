#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"

case "${1:-}" in
  sample|sampleId) key="$1" ;;
  *) printf 'Usage: bash ship.sh <sample|sampleId>\n' >&2; exit 2 ;;
esac

load_app
if [[ ! -s "$STATE_DIR/broken-history.json" ]]; then
  printf 'Run break.sh and inspect the failed execution first.\n' >&2
  exit 1
fi
TEMPLATE="$STATE_DIR/cdk.out/$STACK.template.json"
update_input_key "$key"

submit M-014
HISTORY="$STATE_DIR/fixed-history.json"
trace_execution
jq -e '
  any(.events[]; ((.executionStartedEventDetails.input // "null") | fromjson) == {sampleId: "M-014"})
  and any(.events[]; .stateEnteredEventDetails.name == "Write")
  and any(.events[]; .stateEnteredEventDetails.name == "Publish")
  and any(.events[]; .type == "ExecutionSucceeded")
' "$HISTORY" > /dev/null

for ((attempt = 0; attempt < 30; attempt++)); do
  code="$(signed_call -o "$STATE_DIR/get.json" -w '%{http_code}' "$URL/samples/M-014")"
  printf 'Signed GET %s\n' "$code"
  if [[ "$code" == 200 ]]; then
    cat "$STATE_DIR/get.json"
    printf '\n'
    if jq -e '.sampleId == "M-014" and .audited == true' "$STATE_DIR/get.json" > /dev/null; then
      exit 0
    fi
  fi
  sleep 3
done
printf 'Audit flag did not appear. Worker: %s\n' "$(output WorkerName)" >&2
exit 1
