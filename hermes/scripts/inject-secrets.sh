#!/usr/bin/env bash
# inject-secrets.sh
# Creates all K8s secrets required by Hermes from environment variables.
# Every secret uses --dry-run=client -o yaml | kubectl apply -f - so it is
# idempotent (safe to run on every deploy, updates existing secrets in place).
#
# Required env vars (all must be set and non-empty):
#   JWT_SECRET, MAIL_USERNAME, MAIL_PASSWORD,
#   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
#   MYSQL_DATABASE, MYSQL_USER, MYSQL_PASSWORD, MYSQL_ROOT_PASSWORD,
#   REDIS_PASSWORD

set -euo pipefail

# ── helpers ──────────────────────────────────────────────────────────────────

log()  { echo "[inject-secrets] $*"; }
ok()   { echo "[inject-secrets] ✓ $*"; }
fail() { echo "[inject-secrets] ✗ ERROR: $*" >&2; exit 1; }

# assert_set VAR_NAME — exits if the variable is unset or empty
assert_set() {
  local name="$1"
  local value="${!name:-}"
  if [[ -z "$value" ]]; then
    fail "Required env var '$name' is unset or empty. Aborting."
  fi
  log "  $name = [SET, length=${#value}]"
}

apply_secret() {
  local resource_yaml="$1"
  echo "$resource_yaml" | kubectl apply -f -
}

# ── pre-flight checks ─────────────────────────────────────────────────────────

log "========================================"
log "  Hermes secret injection starting"
log "========================================"
log ""

log "--- Checking required environment variables ---"
assert_set JWT_SECRET
assert_set MAIL_USERNAME
assert_set MAIL_PASSWORD
assert_set GOOGLE_CLIENT_ID
assert_set GOOGLE_CLIENT_SECRET
assert_set MYSQL_DATABASE
assert_set MYSQL_USER
assert_set MYSQL_PASSWORD
assert_set MYSQL_ROOT_PASSWORD
assert_set REDIS_PASSWORD
log ""

log "--- Checking kubectl connectivity ---"
if ! kubectl cluster-info --request-timeout=15s > /dev/null 2>&1; then
  fail "Cannot reach cluster. Check KUBECONFIG_BASE64 secret and VM firewall (port 6443 must be open to the runner)."
fi
ok "Cluster reachable"
log ""

log "--- Verifying namespaces exist ---"
for ns in hermes monitoring; do
  if kubectl get namespace "$ns" > /dev/null 2>&1; then
    ok "Namespace '$ns' exists"
  else
    log "  Namespace '$ns' not found — creating..."
    kubectl create namespace "$ns" --dry-run=client -o yaml | kubectl apply -f -
    ok "Namespace '$ns' created"
  fi
done
log ""

# ── hermes namespace secrets ──────────────────────────────────────────────────

log "--- Creating secret: hermes-app-secrets (namespace: hermes) ---"
kubectl create secret generic hermes-app-secrets \
  --namespace=hermes \
  --from-literal=JWT_SECRET="${JWT_SECRET}" \
  --from-literal=MAIL_USERNAME="${MAIL_USERNAME}" \
  --from-literal=MAIL_PASSWORD="${MAIL_PASSWORD}" \
  --from-literal=GOOGLE_CLIENT_ID="${GOOGLE_CLIENT_ID}" \
  --from-literal=GOOGLE_CLIENT_SECRET="${GOOGLE_CLIENT_SECRET}" \
  --dry-run=client -o yaml | kubectl apply -f -
ok "hermes-app-secrets applied"

log "--- Creating secret: mysql-secrets (namespace: hermes) ---"
kubectl create secret generic mysql-secrets \
  --namespace=hermes \
  --from-literal=MYSQL_DATABASE="${MYSQL_DATABASE}" \
  --from-literal=MYSQL_USER="${MYSQL_USER}" \
  --from-literal=MYSQL_PASSWORD="${MYSQL_PASSWORD}" \
  --from-literal=MYSQL_ROOT_PASSWORD="${MYSQL_ROOT_PASSWORD}" \
  --dry-run=client -o yaml | kubectl apply -f -
ok "mysql-secrets applied"

log "--- Creating secret: redis-secrets (namespace: hermes) ---"
kubectl create secret generic redis-secrets \
  --namespace=hermes \
  --from-literal=REDIS_PASSWORD="${REDIS_PASSWORD}" \
  --dry-run=client -o yaml | kubectl apply -f -
ok "redis-secrets applied"

# ── monitoring namespace secrets ──────────────────────────────────────────────

log "--- Creating secret: grafana-secrets (namespace: monitoring) ---"
if [[ -z "${GRAFANA_ADMIN_USER:-}" ]] || [[ -z "${GRAFANA_ADMIN_PASSWORD:-}" ]]; then
  log "  GRAFANA_ADMIN_USER/PASSWORD not set — skipping grafana-secrets"
else
  kubectl create secret generic grafana-secrets \
    --namespace=monitoring \
    --from-literal=GF_SECURITY_ADMIN_USER="${GRAFANA_ADMIN_USER}" \
    --from-literal=GF_SECURITY_ADMIN_PASSWORD="${GRAFANA_ADMIN_PASSWORD}" \
    --dry-run=client -o yaml | kubectl apply -f -
  ok "grafana-secrets applied"
fi

log "--- Creating secret: monitoring-basic-auth (namespace: monitoring) ---"
if [[ -z "${PROMETHEUS_BASIC_AUTH_USER:-}" ]] || [[ -z "${PROMETHEUS_BASIC_AUTH_PASSWORD:-}" ]]; then
  log "  PROMETHEUS_BASIC_AUTH_USER/PASSWORD not set — skipping monitoring-basic-auth"
else
  if ! command -v htpasswd &>/dev/null; then
    fail "'htpasswd' not found. Install apache2-utils before running this script."
  fi
  HTPASSWD_HASH=$(htpasswd -nb "${PROMETHEUS_BASIC_AUTH_USER}" "${PROMETHEUS_BASIC_AUTH_PASSWORD}")
  log "  htpasswd hash generated (length=${#HTPASSWD_HASH})"
  kubectl create secret generic monitoring-basic-auth \
    --namespace=monitoring \
    --from-literal=auth="${HTPASSWD_HASH}" \
    --dry-run=client -o yaml | kubectl apply -f -
  ok "monitoring-basic-auth applied"
fi

# ── verification ──────────────────────────────────────────────────────────────

log ""
log "--- Listing secrets in hermes namespace ---"
kubectl get secrets -n hermes

log ""
log "--- Listing secrets in monitoring namespace ---"
kubectl get secrets -n monitoring

log ""
log "========================================"
ok "All secrets injected successfully"
log "========================================"