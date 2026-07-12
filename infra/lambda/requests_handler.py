"""POST /requests

源内のAIアプリAPI仕様（非同期）の初期リクエストを受け付け、
隠密エージェントのワーカーLambdaを非同期起動して即座に202を返す。
"""

from __future__ import annotations

import json
import os
import uuid
from typing import Any

import boto3

from common import STATUS_PENDING, now_iso, table

WORKER_FUNCTION_NAME = os.environ["WORKER_FUNCTION_NAME"]

_lambda_client = boto3.client("lambda")


def _response(status_code: int, body: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    try:
        body = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return _response(400, {"outputs": "リクエストボディがJSONとして不正です。"})

    inputs = body.get("inputs")
    if not isinstance(inputs, dict):
        return _response(400, {"outputs": "inputs キーが必要です。"})

    target_url = inputs.get("target_url")
    goal = inputs.get("goal")
    if not target_url or not goal:
        return _response(
            400, {"outputs": "inputs.target_url と inputs.goal は必須です。"}
        )

    request_id = str(uuid.uuid4())
    created_at = now_iso()

    table().put_item(
        Item={
            "request_id": request_id,
            "status": STATUS_PENDING,
            "progress": "リクエストを受け付けました",
            "created_at": created_at,
            "updated_at": created_at,
        }
    )

    _lambda_client.invoke(
        FunctionName=WORKER_FUNCTION_NAME,
        InvocationType="Event",
        Payload=json.dumps(
            {"request_id": request_id, "inputs": inputs}, ensure_ascii=False
        ).encode("utf-8"),
    )

    return _response(
        202,
        {
            "outputs": "リクエストを受け付けました",
            "request_id": request_id,
            "status": STATUS_PENDING,
            "status_url": f"/status/{request_id}",
        },
    )
