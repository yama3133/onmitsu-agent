"""GET /status/{request_id}

源内のAIアプリAPI仕様（非同期）のステータス確認エンドポイント。
"""

from __future__ import annotations

import base64
import json
from typing import Any

from common import (
    STATUS_COMPLETED,
    STATUS_ERROR,
    BUCKET_NAME,
    s3_client,
    table,
)


def _response(status_code: int, body: dict[str, Any]) -> dict[str, Any]:
    return {
        "statusCode": status_code,
        "headers": {"Content-Type": "application/json"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def handler(event: dict[str, Any], context: Any) -> dict[str, Any]:
    request_id = (event.get("pathParameters") or {}).get("request_id")
    if not request_id:
        return _response(400, {"outputs": "request_id が指定されていません。"})

    item = table().get_item(Key={"request_id": request_id}).get("Item")
    if not item:
        return _response(404, {"outputs": "指定されたrequest_idが見つかりません。"})

    status = item["status"]
    base = {
        "request_id": request_id,
        "status": status,
        "created_at": item.get("created_at"),
        "updated_at": item.get("updated_at"),
    }

    if status == STATUS_ERROR:
        base["error"] = {
            "message": item.get("error_message", "An error occurred during processing."),
            "details": item.get("error_details", ""),
        }
        return _response(200, base)

    if status != STATUS_COMPLETED:
        base["progress"] = item.get("progress", "")
        return _response(200, base)

    s3 = s3_client()
    report_obj = s3.get_object(Bucket=BUCKET_NAME, Key=item["s3_report_key"])
    outputs_text = report_obj["Body"].read().decode("utf-8")

    artifacts = []
    for entry in item.get("artifact_keys", []):
        obj = s3.get_object(Bucket=BUCKET_NAME, Key=entry["key"])
        artifacts.append(
            {
                "display_name": entry["display_name"],
                "contents": base64.b64encode(obj["Body"].read()).decode("ascii"),
            }
        )

    base["progress"] = item.get("progress", "処理が完了しました。")
    base["outputs"] = outputs_text
    base["artifacts"] = artifacts
    return _response(200, base)
