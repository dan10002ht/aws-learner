#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"

ACCOUNT=$(aws sts get-caller-identity --query Account --output text)
echo "Using AWS sandbox account $ACCOUNT"
ZONE_ID=$(aws route53 list-hosted-zones-by-name --dns-name "$ZONE" --output json |
  jq -er --arg zone "$ZONE." '[.HostedZones[] |
    select(.Name == $zone and .Config.PrivateZone == false).Id] |
    if length == 1 then .[0] | split("/")[-1] else error("expected one public hosted zone") end')
CIDR="$(curl -4fsS --max-time 10 https://checkip.amazonaws.com)/32"
OWNER=$(gh api user --jq .login)
STACK="hub34-$(date +%s)-$RANDOM"
DOMAIN="$STACK.$ZONE"
REPO="$OWNER/$STACK"
OIDC="arn:aws:iam::$ACCOUNT:oidc-provider/token.actions.githubusercontent.com"
OWN_OIDC=no
REPO_CREATED=no

mkdir -p -- "$(dirname "$STATE_DIR")"
mkdir -m 700 -- "$STATE_DIR" || {
  echo "Lab state already exists. Run cleanup.sh before setting up another lab." >&2
  exit 1
}
save_state
echo "State: $STATE_FILE"

gh repo create "$REPO" --private
REPO_CREATED=yes
save_state
SUBJECT=$(gh api "repos/$REPO" --jq \
  '"repo:\(.owner.login)@\(.owner.id)/\(.name)@\(.id):ref:refs/heads/main"')

if [[ $(aws iam list-open-id-connect-providers \
    --query "OpenIDConnectProviderList[?Arn=='$OIDC'].Arn | [0]" --output text) == None ]]; then
  aws iam create-open-id-connect-provider --url https://token.actions.githubusercontent.com \
    --client-id-list sts.amazonaws.com >/dev/null
  OWN_OIDC=yes
  save_state
else
  aws iam get-open-id-connect-provider --open-id-connect-provider-arn "$OIDC" --output json |
    jq -e '.ClientIDList | index("sts.amazonaws.com") != null' >/dev/null
fi

mkdir -p "$WORK/.github/workflows"
cp "$LAB_DIR"/app/{app.py,requirements.txt,Dockerfile,query.sql} "$WORK/"
cp "$LAB_DIR/.github/workflows/release.yml" "$WORK/.github/workflows/"
git -C "$WORK" init -b main
git -C "$WORK" config --local credential.helper ''
git -C "$WORK" config --local --add credential.helper '!gh auth git-credential'
git -C "$WORK" remote add origin "https://github.com/$REPO.git"
git -C "$WORK" add app.py requirements.txt Dockerfile query.sql .github/workflows/release.yml
git -C "$WORK" commit -m baseline

(cd "$LAB_DIR/infra" &&
  npm ci &&
  CDK_OUT="$STATE_DIR/cdk.out" node app.cjs "$STACK" "$ZONE" "$ZONE_ID" "$CIDR" "$SUBJECT" "$OIDC")
aws cloudformation deploy --stack-name "$STACK" \
  --template-file "$STATE_DIR/cdk.out/$STACK.template.json" --capabilities CAPABILITY_NAMED_IAM
aws iam wait role-exists --role-name "$STACK-deploy"
sleep 10
gh variable set ACCOUNT -R "$REPO" --body "$ACCOUNT"
echo "Lab URL: https://$DOMAIN"
