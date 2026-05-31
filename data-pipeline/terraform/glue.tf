# Upload the Glue ETL script to S3 before creating the job.
# etag forces re-upload whenever the script file changes.
resource "aws_s3_object" "glue_script" {
  bucket = aws_s3_bucket.data_lake.bucket
  key    = "scripts/etl_job.py"
  source = "${path.module}/../src/glue/etl_job.py"
  etag   = filemd5("${path.module}/../src/glue/etl_job.py")

  tags = {
    Name = "glue-etl-script"
    env  = local.env
  }
}

# ── Glue ETL Job ──────────────────────────────────────────────────────────────

resource "aws_glue_job" "etl" {
  name         = "${local.env}-${local.org}-${var.glue-job-name}"
  role_arn     = aws_iam_role.glue_exec.arn
  glue_version = "4.0"
  worker_type  = var.glue-worker-type
  max_retries  = 1
  timeout      = 60

  number_of_workers = var.glue-num-workers

  command {
    name            = "glueetl"
    script_location = "s3://${aws_s3_bucket.data_lake.bucket}/scripts/etl_job.py"
    python_version  = "3"
  }

  default_arguments = {
    "--job-language"                     = "python"
    "--TempDir"                          = "s3://${aws_s3_bucket.data_lake.bucket}/tmp/"
    "--enable-metrics"                   = "true"
    "--enable-continuous-cloudwatch-log" = "true"
    "--RAW_PATH"                         = "s3://${aws_s3_bucket.data_lake.bucket}/${var.raw-prefix}/"
    "--PROCESSED_PATH"                   = "s3://${aws_s3_bucket.data_lake.bucket}/${var.processed-prefix}/"
  }

  depends_on = [aws_s3_object.glue_script]

  tags = {
    Name = "${local.env}-${local.org}-${var.glue-job-name}"
    env  = local.env
  }
}
