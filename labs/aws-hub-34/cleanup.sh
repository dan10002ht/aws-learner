#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
load_state

if [[ "$REPO_CREATED" == yes ]]; then
  runs=$(gh run list -R "$REPO" --json databaseId,status \
    --jq '.[] | select(.status != "completed").databaseId')
  for run in $runs; do
    gh run cancel "$run" -R "$REPO" || :
    gh run watch "$run" -R "$REPO"
  done
fi

if aws cloudformation describe-stacks --stack-name "$STACK" >/dev/null 2>"$STATE_DIR/stack.error"; then
  cluster=$(aws ecs describe-clusters --clusters "$STACK" --output json)
  if jq -e '.clusters[] | select(.status == "ACTIVE")' <<<"$cluster" >/dev/null; then
    tasks=$(aws ecs list-tasks --cluster "$STACK" --started-by hub34-expand \
      --query taskArns --output text)
    for task in $tasks; do
      aws ecs stop-task --cluster "$STACK" --task "$task" >/dev/null
      aws ecs wait tasks-stopped --cluster "$STACK" --tasks "$task"
    done
  fi
  aws cloudformation delete-stack --stack-name "$STACK"
  aws cloudformation wait stack-delete-complete --stack-name "$STACK"
elif ! grep -q 'does not exist' "$STATE_DIR/stack.error"; then
  cat "$STATE_DIR/stack.error" >&2
  exit 1
fi

records=$(aws route53 list-resource-record-sets --hosted-zone-id "$ZONE_ID" \
  --query "ResourceRecordSets[?Type=='CNAME' && ends_with(Name,'.$DOMAIN.')]" --output json)
if jq -e 'length > 0' <<<"$records" >/dev/null; then
  jq '{Changes:map({Action:"DELETE",ResourceRecordSet:.})}' <<<"$records" > "$STATE_DIR/cname.json"
  aws route53 change-resource-record-sets --hosted-zone-id "$ZONE_ID" \
    --change-batch "file://$STATE_DIR/cname.json"
fi

revisions() {
  aws ecs list-task-definitions --family-prefix "$STACK" --status "$1" \
    --query taskDefinitionArns --output text
}
active=$(revisions ACTIVE)
for revision in $active; do
  aws ecs deregister-task-definition --task-definition "$revision" >/dev/null
done
inactive=$(revisions INACTIVE)
for revision in $inactive; do
  aws ecs delete-task-definitions --task-definitions "$revision" >/dev/null
done

if [[ "$OWN_OIDC" == yes ]]; then
  aws iam delete-open-id-connect-provider --open-id-connect-provider-arn "$OIDC"
  OWN_OIDC=no
  save_state
fi
if [[ "$REPO_CREATED" == yes ]]; then
  gh repo delete "$REPO" --yes
  REPO_CREATED=no
  save_state
fi
rm -r -- "$STATE_DIR"
