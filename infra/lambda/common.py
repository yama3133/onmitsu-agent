from __future__ import annotations

import os
from datetime import datetime, timezone

import boto3

TABLE_NAME = os.environ["TABLE_NAME"]
BUCKET_NAME = os.environ["BUCKET_NAME"]

_dynamodb = boto3.resource("dynamodb")
_s3 = boto3.client("s3")

STATUS_PENDING = "PENDING"
STATUS_IN_PROGRESS = "IN_PROGRESS"
STATUS_COMPLETED = "COMPLETED"
STATUS_ERROR = "ERROR"


def table():
    return _dynamodb.Table(TABLE_NAME)


def s3_client():
    return _s3


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")
