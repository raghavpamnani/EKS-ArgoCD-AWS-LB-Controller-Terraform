variable "aws-region" {
  type        = string
  description = "AWS region where all data-pipeline resources are deployed"
}

variable "env" {
  type        = string
  description = "Environment prefix applied to every resource name (e.g. dev, staging, prod)"
}

variable "data-bucket-name" {
  type        = string
  description = "Base name for the S3 data lake bucket (prefixed with env and org)"
}

variable "lambda-function-name" {
  type        = string
  description = "Base name for the Lambda data-fetcher function"
}

variable "lambda-role-name" {
  type        = string
  description = "Base name for the Lambda IAM execution role"
}

variable "glue-job-name" {
  type        = string
  description = "Base name for the Glue ETL job"
}

variable "glue-role-name" {
  type        = string
  description = "Base name for the Glue IAM execution role"
}

variable "eventbridge-rule-name" {
  type        = string
  description = "Base name for the EventBridge schedule rule that triggers the Lambda"
}

variable "api-url" {
  type        = string
  description = "Full URL of the REST API endpoint to fetch data from"
}

variable "raw-prefix" {
  type        = string
  description = "S3 key prefix for the raw data zone (e.g. raw)"
}

variable "processed-prefix" {
  type        = string
  description = "S3 key prefix for the processed Parquet data zone (e.g. processed)"
}

variable "lambda-timeout" {
  type        = number
  description = "Lambda function timeout in seconds (max 900)"
}

variable "lambda-memory" {
  type        = number
  description = "Lambda function memory allocation in MB"
}

variable "log-retention-days" {
  type        = number
  description = "CloudWatch log group retention period in days"
}

variable "glue-worker-type" {
  type        = string
  description = "Glue worker type — G.1X (4 vCPU, 16 GB) or G.2X (8 vCPU, 32 GB)"
}

variable "glue-num-workers" {
  type        = number
  description = "Number of Glue DPU workers to allocate for the ETL job"
}
