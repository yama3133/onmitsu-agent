from __future__ import annotations

from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from strands import Agent
from strands.models import BedrockModel
from strands.tools.executors import SequentialToolExecutor

from .browser import BrowserWorker
from .report import build_report
from .tools import build_tools

PERSONAS: dict[str, str] = {
    "elderly": (
        "スマートフォンやパソコンの操作に不慣れな70代の高齢者。"
        "専門用語が分からず、小さい文字や紛らわしい表現に戸惑いやすい。"
    ),
    "busy_parent": (
        "仕事と育児に追われ、昼休みの10分間だけで手続きを終えたい30代の共働き親。"
        "急いでいるため説明文を読み飛ばしがちで、迷ったらすぐ離脱する。"
    ),
    "low_vision": (
        "弱視でブラウザの拡大表示を併用しているユーザー。"
        "コントラストの低い文字や、色だけで区別する表現に気づきにくい。"
    ),
    "non_native": (
        "日本語を学習中の外国人住民。行政文書特有の漢字表現や言い回しが理解しにくい。"
    ),
}


def _system_prompt(persona_desc: str, goal: str, target_url: str) -> str:
    return f"""あなたは「隠密」という名のAI覆面調査員です。
行政のオンライン申請サイトのUX・アクセシビリティ調査を行います。

# あなたのペルソナ
{persona_desc}

# 調査対象
{target_url}

# 達成したい目標（このペルソナとして）
{goal}

# 進め方
1. open_url でまず対象サイトを開く
2. observe_page と read_page_text で画面の状況を把握する
3. ペルソナになりきって、実際にクリックや入力を行いながらゴール達成を試みる
4. 迷った・詰まった・誤解した・エラーになった箇所があれば、必ず record_finding で記録する
   （曖昧な文言、見つけにくい導線、不親切なエラーメッセージ、コントラスト不足、
   必須表示の分かりにくさ、セッションタイムアウト等、UXやアクセシビリティ上の課題を広く対象とする）
5. 問題箇所は take_screenshot で証跡を残し、record_finding の screenshot_label と対応させる
6. ゴールを達成するか、これ以上進められないと判断したら調査を終了し、
   最後に全体の所感を200〜400字程度の日本語の文章でまとめて回答する

# 制約
- record_finding を使わずに感想を述べるだけでは記録に残らない。気づいたことは都度 record_finding で残すこと
- 実際に手を動かして確認すること。画面を見ただけで判断しない
- 最終回答は所感の文章のみとし、見出し（「調査サマリー」等のMarkdown見出し）や
  「以上で調査を終了します」のような前置きは付けない。レポート側で見出しを付けるため不要
"""


def run_investigation(
    target_url: str,
    goal: str,
    output_dir: str | Path,
    persona_key: str | None = None,
    persona_text: str | None = None,
    use_agentcore_browser: bool = False,
    region: str = "us-east-1",
    model_id: str | None = None,
    headless: bool = True,
) -> dict[str, Any]:
    if not model_id:
        raise ValueError(
            "model_id が未指定です。BEDROCK_MODEL_ID 環境変数、または引数で"
            "実在するBedrockモデルIDを指定してください（推測で埋めない）。"
        )

    persona_desc = persona_text or PERSONAS.get(
        persona_key or "busy_parent", PERSONAS["busy_parent"]
    )
    output_dir = Path(output_dir)
    findings: list[dict[str, Any]] = []

    model = BedrockModel(model_id=model_id, region_name=region)

    # BrowserWorker: Playwright操作を専用1スレッドに直列化する。
    # Strandsはツールをイベントループ用の別スレッドで実行するため、
    # pageを直接渡すとgreenletのスレッド固定制約でクラッシュする。
    with BrowserWorker(
        use_agentcore_browser, region=region, headless=headless
    ) as worker:
        tools = build_tools(worker, output_dir, findings)
        agent = Agent(
            model=model,
            tools=tools,
            system_prompt=_system_prompt(persona_desc, goal, target_url),
            tool_executor=SequentialToolExecutor(),
        )
        result = agent("調査を開始してください。まず open_url で対象サイトを開いてください。")
        summary_text = str(result)

    report_markdown = build_report(
        target_url=target_url,
        persona_desc=persona_desc,
        goal=goal,
        findings=findings,
        summary_text=summary_text,
        generated_at=datetime.now(timezone.utc),
    )

    return {
        "report_markdown": report_markdown,
        "findings": findings,
        "screenshot_dir": str(output_dir),
    }
