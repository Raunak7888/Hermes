variable "project_id" {
  description = "GCP project ID"
  type        = string
}

variable "region" {
  description = "GCP region"
  type        = string
  default     = "us-central1"
}

variable "zone" {
  description = "GCP zone"
  type        = string
  default     = "us-central1-a"
}

variable "vm1_machine_type" {
  description = "Machine type for VM1 (frontend/ingress/monitoring)"
  type        = string
  default     = "e2-small"
}

variable "vm2_machine_type" {
  description = "Machine type for VM2 (backend/databases)"
  type        = string
  default     = "e2-small"
}

variable "vm_image" {
  description = "OS image for VMs"
  type        = string
  default     = "ubuntu-os-cloud/ubuntu-2404-lts-amd64"
}

variable "vm1_disk_size_gb" {
  description = "Boot disk size for VM1 in GB"
  type        = number
  default     = 30
}

variable "vm2_disk_size_gb" {
  description = "Boot disk size for VM2 in GB"
  type        = number
  default     = 40
}

variable "ssh_public_key" {
  description = "SSH public key for VM access"
  type        = string
}

variable "ssh_user" {
  description = "SSH user for VM access"
  type        = string
  default     = "hermes"
}

variable "network_name" {
  description = "VPC network name"
  type        = string
  default     = "hermes-vpc"
}

variable "subnet_cidr" {
  description = "Subnet CIDR range"
  type        = string
  default     = "10.10.0.0/24"
}

variable "github_org" {
  description = "GitHub organization or username for GHCR image paths"
  type        = string
}