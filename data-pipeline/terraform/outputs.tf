output "data_lake_bucket" {
  description = "Name of the S3 data lake bucket"
  value       = aws_s3_bucket.data_lake.bucket
}

output "lambda_function_arn" {
  description = "ARN of the data-fetcher Lambda function"
  value       = aws_lambda_function.data_fetcher.arn
}

output "glue_job_name" {
  description = "Name of the Glue ETL job"
  value       = aws_glue_job.etl.name
}

output "lambda_role_arn" {
  description = "ARN of the Lambda execution IAM role"
  value       = aws_iam_role.lambda_exec.arn
}

output "glue_role_arn" {
  description = "ARN of the Glue execution IAM role"
  value       = aws_iam_role.glue_exec.arn
}
