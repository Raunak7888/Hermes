# Hermes

A production-grade, end-to-end encrypted real-time chat application built with Spring Boot, React, and deployed on Kubernetes (k3s) on Google Cloud Platform.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Production Deployment](#production-deployment)
- [Infrastructure](#infrastructure)
- [CI/CD](#cicd)
- [Security](#security)
- [API Reference](#api-reference)
- [Monitoring](#monitoring)

---

## Overview

Hermes is a full-stack real-time messaging platform supporting private and group chats with end-to-end encryption, OAuth2 authentication, file sharing, and live presence indicators. The entire stack is containerised and deployed via Kubernetes with full infrastructure-as-code tooling.

---

## Architecture

```mermaid
graph TB
    subgraph Client
        FE[React Frontend<br/>Vite + TypeScript]
    end

    subgraph GCP VM1
        NGINX[NGINX Ingress]
        PROM[Prometheus]
        GRAF[Grafana]
    end

    subgraph GCP VM2
        BE[Spring Boot Backend]
        MYSQL[(MySQL)]
        REDIS[(Redis)]
    end

    subgraph External
        GOOGLE[Google OAuth2]
        SMTP[SMTP / Email]
    end

    FE -->|HTTPS / WSS| NGINX
    NGINX -->|Proxy| BE
    BE -->|JPA| MYSQL
    BE -->|Cache / Pub-Sub| REDIS
    BE -->|OAuth2| GOOGLE
    BE -->|Email OTP| SMTP
    PROM -->|Scrape /actuator| BE
    GRAF -->|Query| PROM
```

### Kubernetes Cluster Layout

```mermaid
graph LR
    subgraph k3s Cluster
        subgraph hermes namespace
            FD[frontend Deployment]
            BD[backend Deployment]
            MD[mysql StatefulSet]
            RD[redis StatefulSet]
        end
        subgraph monitoring namespace
            PR[prometheus Deployment]
            GR[grafana Deployment]
        end
        ING[Traefik Ingress]
        CM[cert-manager]
    end
    ING --> FD
    ING --> BD
    CM -->|TLS certs| ING
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Zustand, CSS Modules + Tailwind |
| Backend | Spring Boot 3, Spring Security, Spring WebSocket (STOMP) |
| Database | MySQL 8 (via Flyway migrations) |
| Cache / Pub-Sub | Redis |
| Auth | JWT, Google OAuth2, Email OTP |
| Encryption | WebCrypto API — ECDH P-256 + AES-GCM |
| Containerisation | Docker (multi-stage, non-root) |
| Orchestration | Kubernetes (k3s), Helm |
| Infrastructure | Terraform (GCP VMs, VPC, firewall), Ansible |
| Ingress / TLS | Traefik + cert-manager (Let's Encrypt) |
| Monitoring | Prometheus + Grafana |
| CI/CD | GitHub Actions |

---

## Features

- Real-time private and group messaging via WebSocket (STOMP over SockJS)
- End-to-end encryption — ECDH P-256 key exchange, AES-GCM message encryption, Redis-backed public key storage
- Google OAuth2 and email/password authentication with OTP verification
- JWT-based session management with refresh token support
- File and image sharing with Redis image caching
- Live presence and typing indicators
- Rate limiting per user via Redis
- Horizontal Pod Autoscaler (HPA) for backend scaling
- Nightly MySQL backup CronJob
- Prometheus metrics + Grafana dashboards
- NetworkPolicies with default-deny posture
- Automated secret injection and deployment scripts

---

## Project Structure

```
hermes/
├── backend/                  # Spring Boot application
│   └── src/main/java/com/chatapp/auth/
│       ├── Auth/             # Authentication (JWT, OAuth2, Email OTP)
│       ├── chatapp/          # Chat logic (WebSocket, E2EE, files, groups)
│       ├── model/            # JPA entities
│       └── repository/       # Spring Data repositories
│
├── hermes-chat/              # React frontend (Vite + TypeScript)
│   └── src/
│       ├── features/         # auth, chat, groups, messages, settings
│       ├── stores/           # Zustand stores (auth, chat, e2ee, socket, …)
│       ├── services/         # API client, socket, auth, file, group services
│       ├── sections/         # Landing page sections
│       └── ui/               # Shared UI component library
│
├── frontend/                 # NGINX Dockerfile and config
│
├── k8s/                      # Kubernetes manifests
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   ├── mysql-deployment.yaml
│   ├── redis-deployment.yaml
│   ├── ingress.yaml
│   ├── network-policies.yaml
│   ├── hpa.yaml
│   ├── configmaps.yaml
│   ├── secrets.yaml
│   └── …
│
├── terraform/                # GCP infrastructure (VMs, VPC, firewall)
├── ansible/                  # Playbooks: bootstrap, k3s, monitoring, security
└── scripts/                  # deploy.sh, inject-secrets.sh, secrets.sh
```

---

## Prerequisites

- Docker and Docker Compose
- Node.js 20+ and npm
- Java 21+ and Maven
- `kubectl` (or use the Docker-mounted `bitnami/kubectl:1.29.3` workaround)
- Terraform 1.6+
- Ansible 2.15+
- A GCP project with billing enabled
- A GCP service account key with Compute Admin permissions
- A Google OAuth2 client ID and secret

---

## Local Development

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/hermes.git
cd hermes/hermes
```

### 2. Configure environment

Copy and fill in the dev properties:

```bash
cp backend/src/main/resources/application-dev.properties.example \
   backend/src/main/resources/application-dev.properties
```

Key values to set:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/hermes
spring.datasource.username=hermes
spring.datasource.password=<password>
spring.data.redis.host=localhost
spring.security.oauth2.client.registration.google.client-id=<google-client-id>
spring.security.oauth2.client.registration.google.client-secret=<google-client-secret>
jwt.secret=<64-char-hex>
```

### 3. Start backing services

```bash
docker run -d --name mysql -p 3306:3306 \
  -e MYSQL_DATABASE=hermes \
  -e MYSQL_USER=hermes \
  -e MYSQL_PASSWORD=<password> \
  -e MYSQL_ROOT_PASSWORD=<root-password> \
  mysql:8

docker run -d --name redis -p 6379:6379 redis:7-alpine
```

### 4. Run the backend

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

Backend starts at `http://localhost:8080`.

### 5. Run the frontend

```bash
cd hermes-chat
npm install
npm run dev
```

Frontend starts at `http://localhost:5173`.

---

## Production Deployment

### 1. Provision infrastructure with Terraform

```bash
cd terraform
terraform init
terraform apply -var="project_id=<gcp-project>" \
                -var="region=asia-south1" \
                -var="zone=asia-south1-a"
```

This creates two GCP VMs, a VPC, and firewall rules. VM IPs are written to `terraform output`.

### 2. Bootstrap VMs with Ansible

```bash
cd ../ansible
# Update inventory/hosts.yml with the Terraform output IPs
ansible-playbook playbooks/bootstrap.yml
ansible-playbook playbooks/kubernetes.yml   # Installs k3s on both VMs
ansible-playbook playbooks/monitoring.yml   # Prometheus + Grafana
ansible-playbook playbooks/security.yml     # Hardening
```

### 3. Inject secrets

```bash
cd ../scripts
./inject-secrets.sh   # Populates k8s/secrets.yaml from environment variables
```

Required environment variables:

```bash
export MYSQL_ROOT_PASSWORD=...
export MYSQL_PASSWORD=...
export JWT_SECRET=...
export GOOGLE_CLIENT_ID=...
export GOOGLE_CLIENT_SECRET=...
export SMTP_USERNAME=...
export SMTP_PASSWORD=...
export GCS_BUCKET=...
export GCS_KEY_JSON_B64=...    # base64-encoded service account key
```

### 4. Apply Kubernetes manifests

Using Docker-mounted kubectl (if kubectl is unavailable locally):

```bash
export KUBECONFIG_B64=$(base64 -w0 ~/.kube/config)

docker run --rm bitnami/kubectl:1.29.3 \
  sh -c "echo $KUBECONFIG_B64 | base64 -d > /tmp/kube.conf && \
         kubectl --kubeconfig /tmp/kube.conf apply -f -" \
  < k8s/namespaces.yaml

# Apply all manifests in order
for f in namespaces configmaps secrets \
          persistent-volume-claims \
          mysql-deployment redis-deployment \
          backend-deployment frontend-deployment \
          prometheus-deployment grafana-deployment \
          ingress network-policies hpa cert-manager; do
  cat k8s/${f}.yaml | docker run --rm -i bitnami/kubectl:1.29.3 \
    sh -c "echo $KUBECONFIG_B64 | base64 -d > /tmp/kube.conf && \
           kubectl --kubeconfig /tmp/kube.conf apply -f -"
done
```

### 5. One-command deployment (after first-time setup)

```bash
cd scripts
./deploy.sh
```

`deploy.sh` builds Docker images with immutable SHA tags, pushes to the registry, and rolls out the Kubernetes Deployments.

---

## Infrastructure

### Terraform resources (`terraform/`)

| File | Resources |
|---|---|
| `providers.tf` | GCP provider |
| `network.tf` | VPC, subnet |
| `firewall.tf` | Allow HTTP/HTTPS/SSH/k3s API |
| `compute.tf` | VM1 (frontend/monitoring), VM2 (backend/data) |
| `variables.tf` | project_id, region, zone, machine_type |
| `outputs.tf` | VM1 IP, VM2 IP |

### Ansible playbooks (`ansible/playbooks/`)

| Playbook | Purpose |
|---|---|
| `bootstrap.yml` | System packages, Docker, swap |
| `kubernetes.yml` | k3s server on VM1, k3s agent on VM2 |
| `deploy-k8s.yml` | Apply manifests, wait for rollout |
| `monitoring.yml` | Prometheus + Grafana |
| `security.yml` | UFW, fail2ban, kernel hardening |

---

## CI/CD

The GitHub Actions workflow (`.github-example/workflows/ci.yml`) runs on every push to `main`:

```mermaid
flowchart LR
    A[Push to main] --> B[Run tests<br/>mvn test]
    B --> C[Trivy security scan<br/>image + IaC]
    C --> D[Build & push Docker images<br/>SHA-tagged]
    D --> E[kubectl rollout<br/>backend + frontend]
    E --> F[Smoke test<br/>health endpoint]
```

To activate, copy the example workflow:

```bash
cp -r .github-example .github
```

Then set the following GitHub repository secrets:

| Secret | Description |
|---|---|
| `GCP_SA_KEY` | Base64-encoded service account key |
| `KUBECONFIG` | Base64-encoded kubeconfig |
| `DOCKER_USERNAME` | Docker Hub username |
| `DOCKER_PASSWORD` | Docker Hub token |
| `JWT_SECRET` | 64-char hex secret |
| `GOOGLE_CLIENT_ID` | OAuth2 client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth2 client secret |
| `MYSQL_PASSWORD` | Database password |

---

## Security

### Authentication flow

```mermaid
sequenceDiagram
    participant C as Client
    participant B as Backend
    participant G as Google OAuth2

    C->>B: POST /auth/signup (email + password)
    B-->>C: 200 — OTP sent to email
    C->>B: POST /auth/verify (OTP)
    B-->>C: JWT access token

    C->>G: Redirect to Google consent
    G-->>B: Callback with code
    B->>G: Exchange code for profile
    B-->>C: JWT access token (Set-Cookie)
```

### Hardening applied

- HTTPS enforced via Traefik + Let's Encrypt; HTTP redirected with Traefik Middleware CRD
- Kubernetes NetworkPolicies — default-deny, explicit allow-list per workload
- Backend endpoints `/actuator/**` and non-WebSocket `/chat/**` blocked at ingress
- Rate limiting via Redis (per-user sliding window)
- Docker images: multi-stage build, non-root user, minimal base image
- Trivy scanning in CI for both images and IaC manifests
- Secrets managed via Kubernetes Secrets (not ConfigMaps); `.gitignore` covers kubeconfig and key files

### E2EE key exchange flow

```mermaid
sequenceDiagram
    participant A as Alice (client)
    participant S as Server (Redis)
    participant B as Bob (client)

    A->>S: POST /keys/public (ECDH P-256 public key)
    B->>S: POST /keys/public (ECDH P-256 public key)
    A->>S: GET /keys/public/{bobId}
    A->>A: Derive shared secret (ECDH)
    A->>B: AES-GCM encrypted message (WebSocket)
    B->>S: GET /keys/public/{aliceId}
    B->>B: Derive shared secret → decrypt
```

---

## API Reference

Base URL (production): `https://<VM1-IP>.nip.io`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register with email + password |
| POST | `/auth/verify` | Verify email OTP |
| POST | `/auth/login` | Login, returns JWT |
| POST | `/auth/forgot-password` | Send password-reset OTP |
| POST | `/auth/reset-password` | Reset password with OTP |
| GET | `/oauth2/authorization/google` | Initiate Google OAuth2 |

### Chat & Messaging

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/messages/{userId}` | Fetch message history |
| GET | `/api/groups` | List user's groups |
| POST | `/api/groups` | Create a group |
| GET | `/api/groups/{groupId}/messages` | Group message history |
| POST | `/api/files/upload` | Upload a file |
| GET | `/api/users/search` | Search users |

### WebSocket (STOMP)

Connect to `wss://<host>/ws` with JWT in the `Authorization` header or handshake parameter.

| Destination | Direction | Description |
|---|---|---|
| `/app/chat.send` | Client → Server | Send private message |
| `/app/chat.group` | Client → Server | Send group message |
| `/user/queue/messages` | Server → Client | Incoming private message |
| `/topic/group/{groupId}` | Server → Client | Incoming group message |
| `/user/queue/status` | Server → Client | Presence updates |

### Key Exchange

| Method | Endpoint | Description |
|---|---|---|
| POST | `/keys/public` | Publish ECDH public key |
| GET | `/keys/public/{userId}` | Retrieve a user's public key |

---

## Monitoring

Prometheus scrapes the Spring Boot `/actuator/prometheus` endpoint. Grafana is pre-configured with a dashboard covering:

- JVM heap and GC metrics
- HTTP request rate and latency (p50/p95/p99)
- WebSocket active connections
- Redis hit/miss ratio
- MySQL connection pool usage
- HPA replica count over time

Access Grafana at `http://<VM1-IP>:3000` (default credentials set via Ansible vars in `ansible/group_vars/all.yml`).

---

## License

MIT