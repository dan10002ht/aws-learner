#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/env.sh"

load_app
TEMPLATE="$STATE_DIR/cdk.out/$STACK.template.json"
update_input_key sample

unsigned="$(curl -q -sS --max-time 15 -o /dev/null -w '%{http_code}' "$URL/samples/M-014")"
printf 'Unsigned GET %s\n' "$unsigned"
[[ "$unsigned" == 403 ]]

baseline="$(signed_call -o "$STATE_DIR/baseline.json" -w '%{http_code}' "$URL/samples/M-001")"
printf 'Signed GET M-001 %s\n' "$baseline"
[[ "$baseline" == 200 ]]
jq -e '.sampleId == "M-001"' "$STATE_DIR/baseline.json" > /dev/null

submit M-014
printf '%s\n' "$RUN" > "$STATE_DIR/broken-run"
HISTORY="$STATE_DIR/broken-history.json"
trace_execution
jq -e '
  any(.events[]; ((.executionStartedEventDetails.input // "null") | fromjson) == {sample: "M-014"})
  and any(.events[]; .executionFailedEventDetails.error == "BadInput")
  and (all(.events[]; .stateEnteredEventDetails.name != "Write"))
' "$HISTORY" > /dev/null

missing="$(signed_call -o /dev/null -w '%{http_code}' "$URL/samples/M-014")"
printf 'Signed GET %s\n' "$missing"
[[ "$missing" == 404 ]]
