resource "google_compute_firewall" "allow_ssh" {
  name    = "hermes-allow-ssh"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["hermes-vm"]
}

resource "google_compute_firewall" "allow_http_https_vm1" {
  name    = "hermes-allow-http-https-vm1"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
    ports    = ["80", "443"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["hermes-vm1"]
}

resource "google_compute_firewall" "allow_backend_from_vm1" {
  name    = "hermes-allow-backend-vm1-to-vm2"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
    ports    = ["80", "443", "8080"]
  }

  source_tags = ["hermes-vm1"]
  target_tags = ["hermes-vm2"]
}

resource "google_compute_firewall" "allow_k3s_internal" {
  name    = "hermes-allow-k3s-internal"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
    ports    = ["6443", "10250", "10255", "2379", "2380"]
  }

  allow {
    protocol = "udp"
    ports    = ["8472", "51820"]
  }

  source_tags = ["hermes-vm"]
  target_tags = ["hermes-vm"]
}

resource "google_compute_firewall" "allow_k3s_external" {
  name    = "hermes-allow-k3s-external"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
    ports    = ["6443"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["hermes-vm1"]
  description   = "Allow Kubernetes API access from GitHub Actions and operators"
}


resource "google_compute_firewall" "allow_internal" {
  name    = "hermes-allow-internal"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
  }

  allow {
    protocol = "udp"
  }

  allow {
    protocol = "icmp"
  }

  source_ranges = [var.subnet_cidr, "10.42.0.0/16", "10.43.0.0/16"]

}

resource "google_compute_firewall" "deny_redis_external" {
  name      = "hermes-deny-redis-external"
  network   = google_compute_network.hermes_vpc.name
  priority  = 900
  direction = "INGRESS"

  deny {
    protocol = "tcp"
    ports    = ["6379"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["hermes-vm2"]
}

resource "google_compute_firewall" "deny_mysql_external" {
  name      = "hermes-deny-mysql-external"
  network   = google_compute_network.hermes_vpc.name
  priority  = 900
  direction = "INGRESS"

  deny {
    protocol = "tcp"
    ports    = ["3306"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["hermes-vm2"]
}

resource "google_compute_firewall" "allow_health_checks" {
  name    = "hermes-allow-health-checks"
  network = google_compute_network.hermes_vpc.name

  allow {
    protocol = "tcp"
  }

  source_ranges = ["35.191.0.0/16", "130.211.0.0/22"]
  target_tags   = ["hermes-vm"]
}