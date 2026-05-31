locals {
  org         = "medium"
  env         = var.env
  bucket_name = "${local.env}-${local.org}-${var.data-bucket-name}"
}

data "aws_caller_identity" "current" {}

# ── S3 Data Lake Bucket ────────────────────────────────────────────────────────

resource "aws_s3_bucket" "data_lake" {
  bucket = local.bucket_name

  tags = {
    Name = local.bucket_name
    env  = local.env
  }
}

resource "aws_s3_bucket_versioning" "data_lake" {
  bucket = aws_s3_bucket.data_lake.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "data_lake" {
  bucket = aws_s3_bucket.data_lake.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "data_lake" {
  bucket = aws_s3_bucket.data_lake.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "data_lake" {
  bucket = aws_s3_bucket.data_lake.id

  rule {
    id     = "raw-expiry"
    status = "Enabled"

    filter {
      prefix = "${var.raw-prefix}/"
    }

    expiration {
      days = 90
    }
  }

  rule {
    id     = "processed-tiering"
    status = "Enabled"

    filter {
      prefix = "${var.processed-prefix}/"
    }

    transition {
      days          = 30
      storage_class = "STANDARD_IA"
    }

    expiration {
      days = 365
    }
  }
}
