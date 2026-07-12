"""ローカル動作確認用CLI。

例:
    python cli.py --url http://localhost:3110 \\
        --persona busy_parent \\
        --goal "子育て応援臨時給付金の申請を完了する" \\
        --model-id <実在するBedrockモデルID>
"""

from __future__ import annotations

import argparse
from pathlib import Path

from onmitsu.agent import PERSONAS, run_investigation


def main() -> None:
    parser = argparse.ArgumentParser(description="隠密: AI覆面調査員エージェント")
    parser.add_argument("--url", required=True)
    parser.add_argument("--persona", choices=list(PERSONAS.keys()), default="busy_parent")
    parser.add_argument("--goal", required=True)
    parser.add_argument("--output", default="./onmitsu_output")
    parser.add_argument("--headful", action="store_true")
    parser.add_argument("--model-id", required=True)
    parser.add_argument("--region", default="us-east-1")
    args = parser.parse_args()

    result = run_investigation(
        target_url=args.url,
        goal=args.goal,
        output_dir=args.output,
        persona_key=args.persona,
        use_agentcore_browser=False,
        region=args.region,
        model_id=args.model_id,
        headless=not args.headful,
    )

    report_path = Path(args.output) / "report.md"
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(result["report_markdown"], encoding="utf-8")
    print(f"レポートを書き出しました: {report_path}")
    print(f"検出件数: {len(result['findings'])}")


if __name__ == "__main__":
    main()
