#!/usr/bin/env bash
# Sửa hai giá trị này trước khi dựng lab.
AWS_PROFILE=sandbox
ZONE=example.net

LAB_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/aws-hub-34"
STATE_FILE="$STATE_DIR/lab.env"
WORK="$STATE_DIR/repo"
export AWS_PROFILE AWS_REGION=us-east-1 AWS_DEFAULT_REGION=us-east-1 AWS_PAGER=""

load_state() {
  if [[ ! -f "$STATE_FILE" ]]; then
    echo "Run setup.sh first (state: $STATE_FILE)." >&2
    return 1
  fi
  source "$STATE_FILE"
  export AWS_PROFILE
  local current
  current=$(aws sts get-caller-identity --query Account --output text)
  if [[ "$current" != "$ACCOUNT" ]]; then
    echo "Profile $AWS_PROFILE no longer points to sandbox account $ACCOUNT." >&2
    return 1
  fi
}

save_state() {
  local temporary
  temporary=$(mktemp "$STATE_DIR/state.XXXXXX")
  local key
  for key in AWS_PROFILE ACCOUNT STACK DOMAIN ZONE_ID REPO OIDC OWN_OIDC REPO_CREATED; do
    printf '%s=%q\n' "$key" "${!key}"
  done > "$temporary"
  mv -- "$temporary" "$STATE_FILE"
}
