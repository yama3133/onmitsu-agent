from __future__ import annotations

from datetime import datetime
from typing import Any

_SEVERITY_LABEL = {"high": "重大", "medium": "中", "low": "軽微"}
_SEVERITY_ORDER = {"high": 0, "medium": 1, "low": 2}


def build_report(
    target_url: str,
    persona_desc: str,
    goal: str,
    findings: list[dict[str, Any]],
    summary_text: str,
    generated_at: datetime,
) -> str:
    lines = [
        "# 隠密 UX/アクセシビリティ調査レポート",
        "",
        f"- 調査対象: {target_url}",
        f"- 実施日時(UTC): {generated_at.isoformat(timespec='seconds')}",
        f"- ペルソナ: {persona_desc}",
        f"- 目標: {goal}",
        "",
        "## 調査サマリー",
        "",
        summary_text.strip(),
        "",
        f"## 検出された課題（{len(findings)}件）",
        "",
    ]

    if not findings:
        lines.append("課題は記録されませんでした。")
    else:
        ordered = sorted(
            findings, key=lambda f: _SEVERITY_ORDER.get(f.get("severity", "low"), 3)
        )
        for i, f in enumerate(ordered, start=1):
            label = _SEVERITY_LABEL.get(f.get("severity", "low"), f.get("severity", ""))
            lines.append(f"### {i}. [{label}] {f.get('title', '')}")
            lines.append("")
            lines.append(f.get("detail", ""))
            if f.get("screenshot"):
                lines.append(f"\n証跡スクリーンショット: `{f['screenshot']}`")
            lines.append(f"\n発生ページ: {f.get('url', '')}")
            lines.append("")

    return "\n".join(lines)
