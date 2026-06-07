resource "google_compute_instance" "vm1" {
  name         = "hermes-vm1"
  machine_type = var.vm1_machine_type
  zone         = var.zone

  tags = ["hermes-vm", "hermes-vm1"]

  boot_disk {
    initialize_params {
      image = var.vm_image
      size  = var.vm1_disk_size_gb
      type  = "pd-balanced"
    }
  }

  network_interface {
    network    = google_compute_network.hermes_vpc.id
    subnetwork = google_compute_subnetwork.hermes_subnet.id

    access_config {
      nat_ip = google_compute_address.vm1_ip.address
    }
  }

  metadata = {
    ssh-keys               = "${var.ssh_user}:${var.ssh_public_key}"
    block-project-ssh-keys = "true"
    github-org             = var.github_org
  }

  metadata_startup_script = <<-EOF
    #!/bin/bash
    set -e
    apt-get update -qq
    apt-get install -y curl git
  EOF

  service_account {
    scopes = [
      "https://www.googleapis.com/auth/logging.write",
      "https://www.googleapis.com/auth/monitoring.write"
    ]
  }

  scheduling {
    on_host_maintenance = "MIGRATE"
    automatic_restart   = true
  }

  allow_stopping_for_update = true
}

resource "google_compute_instance" "vm2" {
  name         = "hermes-vm2"
  machine_type = var.vm2_machine_type
  zone         = var.zone

  tags = ["hermes-vm", "hermes-vm2"]

  boot_disk {
    initialize_params {
      image = var.vm_image
      size  = var.vm2_disk_size_gb
      type  = "pd-balanced"
    }
  }

  network_interface {
    network    = google_compute_network.hermes_vpc.id
    subnetwork = google_compute_subnetwork.hermes_subnet.id

    access_config {
      nat_ip = google_compute_address.vm2_ip.address
    }
  }

  metadata = {
    ssh-keys               = "${var.ssh_user}:${var.ssh_public_key}"
    block-project-ssh-keys = "true"
    github-org             = var.github_org
  }

  metadata_startup_script = <<-EOF
    #!/bin/bash
    set -e
    apt-get update -qq
    apt-get install -y curl git
  EOF

  service_account {
    scopes = [
      "https://www.googleapis.com/auth/logging.write",
      "https://www.googleapis.com/auth/monitoring.write"
    ]
  }

  scheduling {
    on_host_maintenance = "MIGRATE"
    automatic_restart   = true
  }

  allow_stopping_for_update = true
}