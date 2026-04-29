resource "random_integer" "suffix" {
  min = 1000
  max = 9999
}

# ── Lambda Execution Role ──────────────────────────────────────────────────────

resource "aws_iam_role" "lambda_exec" {
  name = "${local.env}-${local.org}-${var.lambda-role-name}-${random_integer.suffix.result}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = {
    Name = "${local.env}-${local.org}-${var.lambda-role-name}"
    env  = local.env
  }
}

resource "aws_iam_role_policy" "lambda_policy" {
  name = "${local.env}-${local.org}-lambda-policy"
  role = aws_iam_role.lambda_exec.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "S3RawWrite"
        Effect   = "Allow"
        Action   = ["s3:PutObject"]
        Resource = "${aws_s3_bucket.data_lake.arn}/${var.raw-prefix}/*"
      },
      {
        Sid    = "CloudWatchLogs"
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:${var.aws-region}:${data.aws_caller_identity.current.account_id}:log-group:/aws/lambda/${local.env}-${local.org}-${var.lambda-function-name}:*"
      }
    ]
  })
}

# ── Glue Execution Role ────────────────────────────────────────────────────────

resource "aws_iam_role" "glue_exec" {
  name = "${local.env}-${local.org}-${var.glue-role-name}-${random_integer.suffix.result}"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "glue.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })

  tags = {
    Name = "${local.env}-${local.org}-${var.glue-role-name}"
    env  = local.env
  }
}

resource "aws_iam_role_policy" "glue_policy" {
  name = "${local.env}-${local.org}-glue-policy"
  role = aws_iam_role.glue_exec.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid    = "S3RawRead"
        Effect = "Allow"
        Action = ["s3:GetObject", "s3:ListBucket"]
        Resource = [
          aws_s3_bucket.data_lake.arn,
          "${aws_s3_bucket.data_lake.arn}/${var.raw-prefix}/*",
          "${aws_s3_bucket.data_lake.arn}/scripts/*"
        ]
      },
      {
        Sid    = "S3ProcessedWrite"
        Effect = "Allow"
        Action = ["s3:PutObject", "s3:DeleteObject"]
        Resource = [
          "${aws_s3_bucket.data_lake.arn}/${var.processed-prefix}/*",
          "${aws_s3_bucket.data_lake.arn}/tmp/*"
        ]
      },
      {
        Sid    = "GlueSelfService"
        Effect = "Allow"
        Action = [
          "glue:GetJob",
          "glue:GetJobRun",
          "glue:GetJobRuns",
          "glue:StartJobRun"
        ]
        Resource = "arn:aws:glue:${var.aws-region}:${data.aws_caller_identity.current.account_id}:job/${local.env}-${local.org}-${var.glue-job-name}"
      },
      {
        Sid    = "CloudWatchLogs"
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "arn:aws:logs:${var.aws-region}:${data.aws_caller_identity.current.account_id}:log-group:/aws-glue/jobs/*"
      }
    ]
  })
}
