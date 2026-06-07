#!/usr/bin/env bash
# Usage: source .env && ./scripts/inject-secrets.sh
# Or: JWT_SECRET=xxx MAIL_USERNAME=yyy ... ./scripts/inject-secrets.sh
set -euo pipefail

NAMESPACE_HERMES="hermes"
NAMESPACE_MONITORING="monitoring"

echo "==> Creating namespace $NAMESPACE_HERMES if not exists"
kubectl create namespace "$NAMESPACE_HERMES" --dry-run=client -o yaml | kubectl apply -f -

echo "==> Creating namespace $NAMESPACE_MONITORING if not exists"
kubectl create namespace "$NAMESPACE_MONITORING" --dry-run=client -o yaml | kubectl apply -f -

echo "==> Injecting hermes-backend-secrets"
kubectl create secret generic hermes-backend-secrets \
  --namespace="$NAMESPACE_HERMES" \
  --from-literal=JWT_SECRET="${JWT_SECRET}" \
  --from-literal=MAIL_USERNAME="${MAIL_USERNAME}" \
  --from-literal=MAIL_PASSWORD="${MAIL_PASSWORD}" \
  --from-literal=GOOGLE_CLIENT_ID="${GOOGLE_CLIENT_ID}" \
  --from-literal=GOOGLE_CLIENT_SECRET="${GOOGLE_CLIENT_SECRET}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "==> Injecting hermes-mysql-secrets"
kubectl create secret generic hermes-mysql-secrets \
  --namespace="$NAMESPACE_HERMES" \
  --from-literal=MYSQL_DATABASE="${MYSQL_DATABASE:-hermesdb}" \
  --from-literal=MYSQL_USER="${MYSQL_USER:-hermes_user}" \
  --from-literal=MYSQL_PASSWORD="${MYSQL_PASSWORD}" \
  --from-literal=MYSQL_ROOT_PASSWORD="${MYSQL_ROOT_PASSWORD}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "==> Injecting hermes-redis-secrets"
kubectl create secret generic hermes-redis-secrets \
  --namespace="$NAMESPACE_HERMES" \
  --from-literal=REDIS_PASSWORD="${REDIS_PASSWORD}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "==> Injecting grafana-secrets"
kubectl create secret generic grafana-secrets \
  --namespace="$NAMESPACE_MONITORING" \
  --from-literal=GF_SECURITY_ADMIN_USER="${GRAFANA_ADMIN_USER:-admin}" \
  --from-literal=GF_SECURITY_ADMIN_PASSWORD="${GRAFANA_ADMIN_PASSWORD}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "==> Injecting monitoring-basic-auth"
# Requires htpasswd: apt-get install apache2-utils
HTPASSWD_HASH=$(htpasswd -nb "${PROMETHEUS_BASIC_AUTH_USER:-admin}" "${PROMETHEUS_BASIC_AUTH_PASSWORD}")
kubectl create secret generic monitoring-basic-auth \
  --namespace="$NAMESPACE_MONITORING" \
  --from-literal=auth="${HTPASSWD_HASH}" \
  --dry-run=client -o yaml | kubectl apply -f -

echo "==> All secrets injected successfully"