variable "aws-region" {
  description = "AWS region where resources will be deployed"
  type        = string
}

variable "env" {
  description = "Environment name (e.g. dev, staging, prod)"
  type        = string
}

variable "cluster-name" {
  description = "Base name for the EKS cluster (will be prefixed with env and org)"
  type        = string
}

variable "vpc-cidr-block" {
  description = "CIDR block for the VPC"
  type        = string
}

variable "vpc-name" {
  description = "Base name for the VPC"
  type        = string
}

variable "igw-name" {
  description = "Base name for the Internet Gateway"
  type        = string
}

variable "pub-subnet-count" {
  description = "Number of public subnets to create"
  type        = number
}

variable "pub-cidr-block" {
  description = "List of CIDR blocks for public subnets"
  type        = list(string)
}

variable "pub-availability-zone" {
  description = "List of availability zones for public subnets"
  type        = list(string)
}

variable "pub-sub-name" {
  description = "Base name for public subnets"
  type        = string
}

variable "pri-subnet-count" {
  description = "Number of private subnets to create"
  type        = number
}

variable "pri-cidr-block" {
  description = "List of CIDR blocks for private subnets"
  type        = list(string)
}

variable "pri-availability-zone" {
  description = "List of availability zones for private subnets"
  type        = list(string)
}

variable "pri-sub-name" {
  description = "Base name for private subnets"
  type        = string
}

variable "public-rt-name" {
  description = "Base name for the public route table"
  type        = string
}

variable "private-rt-name" {
  description = "Base name for the private route table"
  type        = string
}

variable "eip-name" {
  description = "Base name for the Elastic IP used by the NAT Gateway"
  type        = string
}

variable "ngw-name" {
  description = "Base name for the NAT Gateway"
  type        = string
}

variable "eks-sg" {
  description = "Name for the EKS cluster security group"
  type        = string
}


# EKS
variable "is-eks-cluster-enabled" {
  description = "Whether to create the EKS cluster"
  type        = bool
}

variable "cluster-version" {
  description = "Kubernetes version for the EKS cluster"
  type        = string
}

variable "endpoint-private-access" {
  description = "Whether the EKS API server endpoint has private access enabled"
  type        = bool
}

variable "endpoint-public-access" {
  description = "Whether the EKS API server endpoint has public access enabled"
  type        = bool
}

variable "ondemand_instance_types" {
  description = "List of EC2 instance types for the on-demand node group"
  type        = list(string)
  default     = ["t3a.medium"]
}

variable "spot_instance_types" {
  description = "List of EC2 instance types for the spot node group"
  type        = list(string)
}

variable "desired_capacity_on_demand" {
  description = "Desired number of on-demand nodes"
  type        = number
}

variable "min_capacity_on_demand" {
  description = "Minimum number of on-demand nodes"
  type        = number
}

variable "max_capacity_on_demand" {
  description = "Maximum number of on-demand nodes"
  type        = number
}

variable "desired_capacity_spot" {
  description = "Desired number of spot nodes"
  type        = number
}

variable "min_capacity_spot" {
  description = "Minimum number of spot nodes"
  type        = number
}

variable "max_capacity_spot" {
  description = "Maximum number of spot nodes"
  type        = number
}

variable "addons" {
  description = "List of EKS add-ons to install, each with a name and version"
  type = list(object({
    name    = string
    version = string
  }))
}

# ArgoCD Application
variable "argocd_project_name" {
  description = "Name of the ArgoCD AppProject to create"
  type        = string
  default     = "default"
}

variable "argocd_app_name" {
  description = "Name of the ArgoCD Application"
  type        = string
}

variable "argocd_repo_url" {
  description = "Git repository URL that ArgoCD will track"
  type        = string
}

variable "argocd_repo_path" {
  description = "Path within the git repository containing the Kubernetes manifests or Helm chart"
  type        = string
}

variable "argocd_target_revision" {
  description = "Git branch, tag, or commit SHA to track (e.g. HEAD, main, v1.0.0)"
  type        = string
  default     = "HEAD"
}

variable "argocd_app_namespace" {
  description = "Kubernetes namespace where the application will be deployed"
  type        = string
  default     = "default"
}
