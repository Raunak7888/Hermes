#!/usr/bin/env bash
# Full deployment script for Hermes on GCP/k3s
# Prerequisites: terraform applied, ansible run, kubectl configured
# Usage: VM1_IP=34.xx.xx.xx GITHUB_ORG=yourusername ./scripts/deploy.sh
set -euo pipefail

: "${VM1_IP:?VM1_IP env var is required}"
: "${GITHUB_ORG:?GITHUB_ORG env var is required}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
K8S_DIR="${SCRIPT_DIR}/../k8s"
TMP_DIR=$(mktemp -d)

echo "==> VM1 IP: ${VM1_IP}"
echo "==> GitHub Org: ${GITHUB_ORG}"
echo "==> nip.io frontend: https://${VM1_IP}.nip.io"
echo "==> nip.io api:      https://api.${VM1_IP}.nip.io"
echo "==> nip.io grafana:  https://grafana.${VM1_IP}.nip.io"

cleanup() { rm -rf "$TMP_DIR"; }
trap cleanup EXIT

echo "==> Copying manifests to temp dir for substitution"
cp -r "${K8S_DIR}/." "${TMP_DIR}/"

echo "==> Substituting NIP_IO_IP -> ${VM1_IP}"
find "${TMP_DIR}" -type f \( -name "*.yaml" -o -name "*.yml" \) -exec \
  sed -i "s/NIP_IO_IP/${VM1_IP}/g" {} \;

echo "==> Substituting GITHUB_ORG_PLACEHOLDER -> ${GITHUB_ORG}"
find "${TMP_DIR}" -type f \( -name "*.yaml" -o -name "*.yml" \) -exec \
  sed -i "s/GITHUB_ORG_PLACEHOLDER/${GITHUB_ORG}/g" {} \;

echo "==> Injecting secrets"
"${SCRIPT_DIR}/inject-secrets.sh"

echo "==> Applying namespaces"
kubectl apply -f "${TMP_DIR}/namespaces.yaml"

echo "==> Applying PVCs"
kubectl apply -f "${TMP_DIR}/persistent-volume-claims.yaml"

echo "==> Applying configmaps"
kubectl apply -f "${TMP_DIR}/configmaps.yaml"

echo "==> Applying nginx ingress controller"
kubectl apply -f "${TMP_DIR}/nginx-ingress-controller.yaml"

echo "==> Waiting for nginx ingress to be ready"
kubectl wait --for=condition=ready pod \
  -l app.kubernetes.io/name=ingress-nginx \
  -n ingress-nginx --timeout=180s

echo "==> Applying cert-manager issuers"
kubectl apply -f "${TMP_DIR}/cert-manager.yaml"

echo "==> Deploying MySQL"
kubectl apply -f "${TMP_DIR}/mysql-deployment.yaml"
kubectl rollout status deployment/mysql -n hermes --timeout=300s

echo "==> Deploying Redis"
kubectl apply -f "${TMP_DIR}/redis-deployment.yaml"
kubectl rollout status deployment/redis -n hermes --timeout=180s

echo "==> Deploying Backend"
kubectl apply -f "${TMP_DIR}/backend-deployment.yaml"
kubectl rollout status deployment/backend -n hermes --timeout=300s

echo "==> Deploying Frontend"
kubectl apply -f "${TMP_DIR}/frontend-deployment.yaml"
kubectl rollout status deployment/frontend -n hermes --timeout=180s

echo "==> Applying ingress"
kubectl apply -f "${TMP_DIR}/ingress.yaml"

echo "==> Deploying Prometheus"
kubectl apply -f "${TMP_DIR}/prometheus-deployment.yaml"
kubectl rollout status deployment/prometheus -n monitoring --timeout=180s

echo "==> Deploying Grafana"
kubectl apply -f "${TMP_DIR}/grafana-deployment.yaml"
kubectl rollout status deployment/grafana -n monitoring --timeout=180s

echo "==> Deploying Prometheus Adapter"
kubectl apply -f "${TMP_DIR}/prometheus-adapter.yaml"
kubectl rollout status deployment/prometheus-adapter -n monitoring --timeout=180s

echo "==> Applying HPA"
kubectl apply -f "${TMP_DIR}/hpa.yaml"

echo ""
echo "=========================================="
echo "  DEPLOYMENT COMPLETE"
echo "=========================================="
echo "  Frontend:   https://${VM1_IP}.nip.io"
echo "  API:        https://api.${VM1_IP}.nip.io"
echo "  Grafana:    https://grafana.${VM1_IP}.nip.io"
echo "  Prometheus: https://prometheus.${VM1_IP}.nip.io"
echo ""
echo "  NOTE: SSL cert issuance takes 2-5 minutes."
echo "  Check: kubectl get certificate -n hermes"
echo "=========================================="