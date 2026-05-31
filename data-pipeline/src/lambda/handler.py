import json
import logging
import os
import urllib.error
import urllib.request
from datetime import datetime, timezone

import boto3

logger = logging.getLogger()
logger.setLevel(logging.INFO)


def lambda_handler(event, context):
    api_url = os.environ["API_URL"]
    s3_bucket = os.environ["S3_BUCKET"]

    now = datetime.now(timezone.utc)
    s3_key = (
        f"raw/"
        f"year={now.year}/"
        f"month={now.month:02d}/"
        f"day={now.day:02d}/"
        f"hour={now.hour:02d}/"
        f"{now.strftime('%Y%m%dT%H%M%SZ')}.json"
    )

    try:
        req = urllib.request.Request(
            api_url,
            headers={"Accept": "application/json", "User-Agent": "aws-lambda-data-fetcher/1.0"},
        )
        with urllib.request.urlopen(req, timeout=30) as response:
            raw_body = response.read().decode("utf-8")
    except urllib.error.URLError as exc:
        logger.error("API request failed: %s", exc)
        raise

    try:
        parsed = json.loads(raw_body)
    except json.JSONDecodeError:
        parsed = raw_body

    payload = {
        "fetched_at": now.isoformat(),
        "api_url": api_url,
        "data": parsed,
    }

    s3 = boto3.client("s3")
    s3.put_object(
        Bucket=s3_bucket,
        Key=s3_key,
        Body=json.dumps(payload, ensure_ascii=False),
        ContentType="application/json",
    )

    logger.info("Stored %d records → s3://%s/%s", len(parsed) if isinstance(parsed, list) else 1, s3_bucket, s3_key)
    return {"statusCode": 200, "body": json.dumps({"s3_key": s3_key})}
