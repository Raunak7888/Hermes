output "vm1_external_ip" {
  description = "External IP of VM1 (frontend/monitoring/ingress)"
  value       = google_compute_address.vm1_ip.address
}

output "vm2_external_ip" {
  description = "External IP of VM2 (backend/databases)"
  value       = google_compute_address.vm2_ip.address
}

output "vm1_internal_ip" {
  description = "Internal IP of VM1"
  value       = google_compute_instance.vm1.network_interface[0].network_ip
}

output "vm2_internal_ip" {
  description = "Internal IP of VM2"
  value       = google_compute_instance.vm2.network_interface[0].network_ip
}

output "network_name" {
  description = "VPC network name"
  value       = google_compute_network.hermes_vpc.name
}

output "frontend_url" {
  description = "Frontend nip.io HTTPS URL"
  value       = "https://${google_compute_address.vm1_ip.address}.nip.io"
}

output "api_url" {
  description = "Backend API nip.io HTTPS URL"
  value       = "https://api.${google_compute_address.vm1_ip.address}.nip.io"
}

output "grafana_url" {
  description = "Grafana nip.io HTTPS URL"
  value       = "https://grafana.${google_compute_address.vm1_ip.address}.nip.io"
}

output "prometheus_url" {
  description = "Prometheus nip.io HTTPS URL"
  value       = "https://prometheus.${google_compute_address.vm1_ip.address}.nip.io"
}

output "github_org" {
  description = "GitHub org used for GHCR image paths"
  value       = var.github_org
}