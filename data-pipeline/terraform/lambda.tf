data "archive_file" "lambda_zip" {
  type        = "zip"
  source_file = "${path.module}/../src/lambda/handler.py"
  output_path = "${path.module}/../src/lambda/handler.zip"
}

# ── CloudWatch Log Group (pre-created to control retention) ───────────────────

resource "aws_cloudwatch_log_group" "lambda_logs" {
  name              = "/aws/lambda/${local.env}-${local.org}-${var.lambda-function-name}"
  retention_in_days = var.log-retention-days

  tags = {
    Name = "/aws/lambda/${local.env}-${local.org}-${var.lambda-function-name}"
    env  = local.env
  }
}

# ── Lambda Function ────────────────────────────────────────────────────────────

resource "aws_lambda_function" "data_fetcher" {
  function_name    = "${local.env}-${local.org}-${var.lambda-function-name}"
  runtime          = "python3.11"
  handler          = "handler.lambda_handler"
  role             = aws_iam_role.lambda_exec.arn
  filename         = data.archive_file.lambda_zip.output_path
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256
  timeout          = var.lambda-timeout
  memory_size      = var.lambda-memory

  environment {
    variables = {
      API_URL   = var.api-url
      S3_BUCKET = aws_s3_bucket.data_lake.bucket
    }
  }

  depends_on = [aws_cloudwatch_log_group.lambda_logs]

  tags = {
    Name = "${local.env}-${local.org}-${var.lambda-function-name}"
    env  = local.env
  }
}

# ── EventBridge Hourly Schedule ───────────────────────────────────────────────

resource "aws_cloudwatch_event_rule" "hourly_trigger" {
  name                = "${local.env}-${local.org}-${var.eventbridge-rule-name}"
  schedule_expression = "rate(1 hour)"
  description         = "Triggers the data-fetcher Lambda every hour"

  tags = {
    Name = "${local.env}-${local.org}-${var.eventbridge-rule-name}"
    env  = local.env
  }
}

resource "aws_cloudwatch_event_target" "lambda_target" {
  rule      = aws_cloudwatch_event_rule.hourly_trigger.name
  target_id = "DataFetcherLambda"
  arn       = aws_lambda_function.data_fetcher.arn
}

resource "aws_lambda_permission" "allow_eventbridge" {
  statement_id  = "AllowEventBridgeInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.data_fetcher.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.hourly_trigger.arn
}
