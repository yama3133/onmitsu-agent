"""AgentCore Runtime エントリポイント。

源内のAIアプリAPI仕様に沿った同期レスポンス形式（outputs / artifacts）を
そのまま返す。実際の源内向け非同期API（POST /requests, GET /status/{id}）は
このRuntimeをバックエンドとして呼び出すLambda側（infra/）で組み立てる。
"""

from __future__ import annotations

import base64
import os
import tempfile
from pathlib import Path
from typing import Any

from bedrock_agentcore.runtime import BedrockAgentCoreApp

from onmitsu.agent import run_investigation

app = BedrockAgentCoreApp()


@app.entrypoint
def invoke(payload: dict[str, Any], context: Any = None) -> dict[str, Any]:
    inputs = payload.get("inputs", payload)
    target_url = inputs["target_url"]
    goal = inputs["goal"]
    persona_key = inputs.get("persona_key")
    persona_text = inputs.get("persona_text")

    with tempfile.TemporaryDirectory() as tmp:
        result = run_investigation(
            target_url=target_url,
            goal=goal,
            output_dir=tmp,
            persona_key=persona_key,
            persona_text=persona_text,
            use_agentcore_browser=os.environ.get("USE_AGENTCORE_BROWSER", "1") == "1",
            region=os.environ.get("BEDROCK_REGION", "us-east-1"),
            model_id=os.environ.get("BEDROCK_MODEL_ID", ""),
        )
        artifacts = [
            {
                "display_name": p.name,
                "contents": base64.b64encode(p.read_bytes()).decode("ascii"),
            }
            for p in sorted(Path(tmp).glob("*.png"))
        ]

    return {
        "outputs": result["report_markdown"],
        "artifacts": artifacts,
        "findings": result["findings"],
    }


if __name__ == "__main__":
    app.run()
