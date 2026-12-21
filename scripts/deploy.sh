#!/usr/bin/env bash
# Deploys one commit on the VPS. Run it from the repo root ON THE VPS.
#
# The GitHub workflow pipes this file over SSH, so the script that runs is always the one
# from the commit being deployed (it also works the very first time, before the VPS has it):
#
#   ssh vps "cd /srv/app && DEPLOY_SHA=<40-char sha> bash -l -s" < scripts/deploy.sh
#
# Steps, in order. It stops at the first failure, so a broken install, build or migration
# never reaches the running backend:
#   1. take the deploy lock, refuse to run over local edits, check out DEPLOY_SHA
#   2. pnpm install, build the backend, run DB migrations
#   3. restart the backend (pm2)
#   4. rebuild and restart the frontends (docker compose)
#   5. health-check the backend and every frontend
#
# It never runs db:seed or db:reset.
#
# Settings (all optional):
#   DEPLOY_BRANCH     branch the commit must be on                     (default: main)
#   DEPLOY_FRONTENDS  frontends to rebuild, any of: user partner admin franchise staff
#                     default: the DEPLOY_FRONTENDS line in the VPS .env, else all five.
#                     The GitHub workflow passes all five, so it wins over the VPS .env line.
#                     franchise and staff need PORT_<NAME> and VITE_SERVER_URL_<NAME> (a real URL, not
#                     localhost) in the VPS .env. If those are missing the panel is left out, the other
#                     frontends still deploy, and the run ends red (exit 3) with the keys to add.
#
# Everything is inside main() on purpose: bash reads a piped script as it runs, so a command
# that reads stdin (pnpm, docker) would otherwise swallow the rest of the script.
set -Eeuo pipefail

main() {
  local DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
  local PM2_APP="premiumserve-server"
  local STEP="start"
  local PREV_SHA=""

  log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
  die() { printf '\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

  on_error() {
    local code=$?
    printf '\n\033[1;31mDeploy FAILED during: %s (exit %s)\033[0m\n' "$STEP" "$code" >&2
    if [[ -n "$PREV_SHA" ]]; then
      printf 'Last commit that was running: %s\n' "$PREV_SHA" >&2
      printf 'Fix forward, or git revert the bad commit on %s and push: the pipeline redeploys.\n' "$DEPLOY_BRANCH" >&2
      printf 'Database migrations that already ran are NOT undone.\n' >&2
    fi
    exit "$code"
  }
  trap on_error ERR

  # --- input checks -----------------------------------------------------------------------
  : "${DEPLOY_SHA:?DEPLOY_SHA is not set}"
  [[ "$DEPLOY_SHA" =~ ^[0-9a-f]{40}$ ]] || die "DEPLOY_SHA must be a full 40-character commit sha"

  local APP_DIR
  APP_DIR=$(pwd)
  [[ -d .git && -f docker-compose.yml && -f ecosystem.config.cjs ]] \
    || die "run this from the repo root on the VPS (current directory: $APP_DIR)"

  local tool
  for tool in git node pnpm pm2 docker curl flock; do
    command -v "$tool" >/dev/null 2>&1 \
      || die "'$tool' is not in PATH for this SSH session. Install it system-wide, or export its folder in ~/.profile (SSH sessions skip ~/.bashrc)."
  done
  docker compose version >/dev/null 2>&1 || die "the docker compose plugin is not installed"
  [[ -f .env ]] || die ".env is missing in $APP_DIR (cp .env.example .env, then fill it)"
  [[ -f apps/server/.env ]] || die "apps/server/.env is missing in $APP_DIR"

  # --- one deploy at a time ---------------------------------------------------------------
  exec 9>"$APP_DIR/.git/deploy.lock"
  flock -n 9 || die "another deploy is already running on this VPS"

  # Reads KEY from the root .env without sourcing it. Strips a trailing "# comment", quotes and CR.
  env_get() {
    local value
    value=$(grep -E "^$1=" .env | tail -n1 | cut -d= -f2- | tr -d '\r' \
      | sed -E "s/[[:space:]]+#.*$//; s/^\"(.*)\"$/\1/; s/^'(.*)'$/\1/" || true)
    printf '%s' "${value:-${2:-}}"
  }

  # --- 1. check out the commit ------------------------------------------------------------
  STEP="checkout"
  log "Checking out ${DEPLOY_SHA:0:7} on $DEPLOY_BRANCH"
  if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then
    git status --short --untracked-files=no >&2
    die "the VPS checkout has local changes to tracked files. Commit or discard them, then redeploy."
  fi
  PREV_SHA=$(git rev-parse HEAD)
  git fetch --prune origin
  git cat-file -e "${DEPLOY_SHA}^{commit}" 2>/dev/null \
    || die "commit $DEPLOY_SHA is not on origin (was it force-pushed away?)"
  git merge-base --is-ancestor "$DEPLOY_SHA" "origin/$DEPLOY_BRANCH" \
    || die "commit $DEPLOY_SHA is not on origin/$DEPLOY_BRANCH, refusing to deploy it"
  git checkout -q -B "$DEPLOY_BRANCH" "$DEPLOY_SHA"

  # --- 2. install, build, migrate ---------------------------------------------------------
  STEP="pnpm install"
  log "Installing dependencies"
  pnpm install --frozen-lockfile

  STEP="backend build"
  log "Building the backend"
  # Node 22 cannot read tsdown.config.ts natively, so the config is loaded through tsx.
  (cd apps/server && SKIP_ENV_VALIDATION=1 pnpm exec tsdown --config-loader tsx)

  STEP="database migrations"
  log "Running database migrations"
  # Migrations run while the OLD backend is still up, so they must stay compatible with it
  # (add columns/tables first, remove old ones in a later deploy).
  (cd packages/db && pnpm db:migrate)

  # --- 3. backend -------------------------------------------------------------------------
  STEP="backend restart"
  log "Restarting the backend (pm2: $PM2_APP)"
  pm2 startOrRestart ecosystem.config.cjs --only "$PM2_APP" --update-env
  pm2 save

  # --- 4. frontends -----------------------------------------------------------------------
  STEP="frontend build"
  local frontends_raw="${DEPLOY_FRONTENDS:-$(env_get DEPLOY_FRONTENDS "user partner admin franchise staff")}"
  local -a frontends
  read -r -a frontends <<<"$frontends_raw"
  [[ ${#frontends[@]} -gt 0 ]] || die "DEPLOY_FRONTENDS is empty"
  local fe
  for fe in "${frontends[@]}"; do
    case "$fe" in
      user | partner | admin | franchise | staff) ;;
      *) die "unknown frontend '$fe' (allowed: user partner admin franchise staff)" ;;
    esac
  done

  # franchise and staff are built from the "panels" compose profile. Without their own port and API
  # URL in the root .env the container would get a random port or call localhost, so such a panel is
  # left out (never silently: it is listed again at the end and the run fails).
  local -a ready=() left_out=()
  local panel_upper missing panel_url
  for fe in "${frontends[@]}"; do
    case "$fe" in
      franchise | staff)
        panel_upper=${fe^^}
        missing=""
        [[ -n "$(env_get "PORT_$panel_upper")" ]] || missing+=" PORT_$panel_upper"
        panel_url=$(env_get "VITE_SERVER_URL_$panel_upper")
        case "$panel_url" in
          "" | *localhost* | *127.0.0.1*) missing+=" VITE_SERVER_URL_$panel_upper (your API URL for this panel, not localhost)" ;;
        esac
        if [[ -n "$missing" ]]; then
          left_out+=("$fe: add to $APP_DIR/.env:$missing")
          continue
        fi
        ;;
    esac
    ready+=("$fe")
  done
  [[ ${#ready[@]} -gt 0 ]] || die "nothing to build. ${left_out[*]:-}"
  frontends=("${ready[@]}")
  log "Building and starting frontends: ${frontends[*]}"
  # Compose builds first and only then swaps the container, so a failed build changes nothing.
  docker compose --profile full --profile panels up -d --build "${frontends[@]}"

  # --- 5. health checks -------------------------------------------------------------------
  STEP="health check"
  log "Health checks"
  wait_http() {
    local name=$1 url=$2 i
    for i in $(seq 1 30); do
      if curl -fsS -o /dev/null --max-time 5 "$url"; then
        printf '  ok    %-10s %s\n' "$name" "$url"
        return 0
      fi
      sleep 2
    done
    printf '  FAIL  %-10s %s\n' "$name" "$url" >&2
    return 1
  }
  wait_http backend "http://127.0.0.1:$(env_get PORT_SERVER 3000)/"
  for fe in "${frontends[@]}"; do
    local default_port
    case "$fe" in
      user) default_port=3001 ;;
      partner) default_port=3002 ;;
      admin) default_port=3003 ;;
      franchise) default_port=3004 ;;
      staff) default_port=3005 ;;
    esac
    wait_http "$fe" "http://127.0.0.1:$(env_get "PORT_${fe^^}" "$default_port")/"
  done

  # --- done -------------------------------------------------------------------------------
  STEP="cleanup"
  docker image prune -f >/dev/null 2>&1 || true
  log "Deployed ${DEPLOY_SHA:0:7} (was ${PREV_SHA:0:7})"
  git log --oneline --max-count=20 "${PREV_SHA}..${DEPLOY_SHA}" || true

  # The frontends above are live. Fail the run on purpose so a left-out panel is not missed.
  if [[ ${#left_out[@]} -gt 0 ]]; then
    printf '\n\033[1;31mNOT DEPLOYED (the rest of this deploy is live):\033[0m\n' >&2
    local item
    for item in "${left_out[@]}"; do
      printf '  - %s\n' "$item" >&2
    done
    printf 'Edit the root .env on the VPS, then Actions -> CI and deploy -> Run workflow.\n' >&2
    exit 3
  fi
}

# Run with stdin closed so no child can eat the script when it is piped in.
main "$@" </dev/null
exit $?
