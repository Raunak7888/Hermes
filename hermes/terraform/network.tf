resource "google_compute_network" "hermes_vpc" {
  name                    = var.network_name
  auto_create_subnetworks = false
  routing_mode            = "REGIONAL"
}

resource "google_compute_subnetwork" "hermes_subnet" {
  name          = "hermes-subnet"
  ip_cidr_range = var.subnet_cidr
  region        = var.region
  network       = google_compute_network.hermes_vpc.id

  private_ip_google_access = true
}

resource "google_compute_address" "vm1_ip" {
  name   = "hermes-vm1-ip"
  region = var.region
}

resource "google_compute_address" "vm2_ip" {
  name   = "hermes-vm2-ip"
  region = var.region
}

resource "google_compute_router" "hermes_router" {
  name    = "hermes-router"
  region  = var.region
  network = google_compute_network.hermes_vpc.id
}

resource "google_compute_router_nat" "hermes_nat" {
  name                               = "hermes-nat"
  router                             = google_compute_router.hermes_router.name
  region                             = var.region
  nat_ip_allocate_option             = "AUTO_ONLY"
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"
}