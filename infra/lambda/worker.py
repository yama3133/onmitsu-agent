"""隠密エージェントのワーカーLambda（非同期起動）。

requests_handlerから InvocationType='Event' で起動される。
AgentCore Runtime を同期呼び出しし、完了したらレポートとスクリーンショットを
S3に保存、DynamoDBのジョブ状態をCOMPLETED/ERRORに更新する。
"""

from __future__ import annotations

import base64
import json
import os
from typing import Any

import boto3

from common import (
    BUCKET_NAME,
    STATUS_COMPLETED,
    STATUS_ERROR,
    STATUS_IN_PROGRESS,
    now_iso,
    s3_client,
    table,
)

AGENT_RUNTIME_ARN = os.environ["AGENT_RUNTIME_ARN"]
AGENTCORE_REGION = os.environ.get("AGENTCORE_REGION", "us-east-1")

_agentcore = boto3.client("bedrock-agentcore", region_name=AGENTCORE_REGION)


def _update(request_id: str, **fields: Any) -> None:
    expr_names = {f"#{k}": k for k in fields}
    expr_values = {f":{k}": v for k, v in fields.items()}
    table().update_item(
        Key={"request_id": request_id},
        UpdateExpression="SET " + ", ".join(f"#{k} = :{k}" for k in fields),
        ExpressionAttributeNames=expr_names,
        ExpressionAttributeValues=expr_values,
    )


def handler(event: dict[str, Any], context: Any) -> None:
    request_id = event["request_id"]
    inputs = event["inputs"]

    _update(
        request_id,
        status=STATUS_IN_PROGRESS,
        progress="隠密エージェントが調査を実行しています",
        updated_at=now_iso(),
    )

    try:
        payload = json.dumps({"inputs": inputs}, ensure_ascii=False).encode("utf-8")
        response = _agentcore.invoke_agent_runtime(
            agentRuntimeArn=AGENT_RUNTIME_ARN,
            runtimeSessionId=request_id,
            contentType="application/json",
            accept="application/json",
            payload=payload,
        )
        result = json.loads(response["response"].read())

        outputs_text = result.get("outputs", "")
        artifacts = result.get("artifacts", [])

        s3 = s3_client()
        s3.put_object(
            Bucket=BUCKET_NAME,
            Key=f"{request_id}/report.md",
            Body=outputs_text.encode("utf-8"),
            ContentType="text/markdown; charset=utf-8",
        )

        artifact_keys = []
        for artifact in artifacts:
            display_name = artifact["display_name"]
            key = f"{request_id}/{display_name}"
            s3.put_object(
                Bucket=BUCKET_NAME,
                Key=key,
                Body=base64.b64decode(artifact["contents"]),
                ContentType="image/png",
            )
            artifact_keys.append({"key": key, "display_name": display_name})

        _update(
            request_id,
            status=STATUS_COMPLETED,
            progress="処理が完了しました",
            updated_at=now_iso(),
            s3_report_key=f"{request_id}/report.md",
            artifact_keys=artifact_keys,
        )
    except Exception as exc:  # noqa: BLE001 - ワーカー最終防衛ライン
        _update(
            request_id,
            status=STATUS_ERROR,
            updated_at=now_iso(),
            error_message="An error occurred during processing.",
            error_details=str(exc)[:1000],
        )
