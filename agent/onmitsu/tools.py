"""隠密エージェントがブラウザを操作するためのStrandsツール群。

page（Playwright Page）と findings（発見事項を蓄積するリスト）をクロージャで
共有することで、エージェントの各ツール呼び出しの結果を1回の調査セッション内で
状態として持ち回る。
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from strands import tool

_OBSERVE_JS = """
() => {
  const results = [];
  let idx = 0;
  const selector = 'a, button, input, textarea, select, [role="button"], [onclick]';
  document.querySelectorAll(selector).forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') return;
    el.setAttribute('data-onmitsu-id', String(idx));
    let labelText = '';
    if (el.id) {
      const labelEl = document.querySelector(`label[for="${el.id}"]`);
      if (labelEl) labelText = labelEl.innerText;
    }
    if (!labelText) {
      const closestLabel = el.closest('label');
      if (closestLabel) labelText = closestLabel.innerText;
    }
    const isCheckLike = el.tagName === 'INPUT' &&
      (el.getAttribute('type') === 'checkbox' || el.getAttribute('type') === 'radio');
    const valueText = isCheckLike ? '' : (el.value || '');
    const label = (labelText || el.innerText || valueText || el.placeholder ||
      el.getAttribute('aria-label') || '').trim().slice(0, 120);
    results.push({
      id: idx,
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type') || '',
      text: label,
      required: el.hasAttribute('required'),
      checked: isCheckLike ? el.checked : undefined,
      ariaLabel: el.getAttribute('aria-label') || '',
      href: el.getAttribute('href') || '',
    });
    idx += 1;
  });
  return results;
}
"""


def build_tools(
    worker: Any, output_dir: Path, findings: list[dict[str, Any]]
) -> list[Any]:
    """workerはBrowserWorker。全Playwright操作をworker.run()経由で
    ブラウザ専用スレッドに直列化する（Strandsのツール実行スレッドから
    直接pageを触るとgreenletエラーになるため）。"""
    output_dir.mkdir(parents=True, exist_ok=True)
    shot_count = {"n": 0}

    @tool
    def open_url(url: str) -> str:
        """指定したURLにブラウザで遷移する。調査開始時に一度だけ呼ぶ。"""

        def _go(page):
            page.goto(url, wait_until="networkidle", timeout=15000)
            return f"遷移しました: {page.url} / タイトル: {page.title()}"

        return worker.run(_go)

    @tool
    def observe_page() -> list[dict[str, Any]]:
        """現在のページ上のクリック・入力可能な要素の一覧を取得する。
        各要素のidをclick_elementやfill_fieldの引数として使う。"""
        return worker.run(lambda page: page.evaluate(_OBSERVE_JS))

    @tool
    def read_page_text() -> str:
        """現在のページの可視テキストを取得する。文言の曖昧さの確認に使う。"""
        return worker.run(lambda page: page.inner_text("body")[:4000])

    @tool
    def click_element(element_id: int) -> str:
        """observe_pageで得たidの要素をクリックする。"""

        def _click(page):
            page.click(f'[data-onmitsu-id="{element_id}"]', timeout=5000)
            page.wait_for_timeout(300)
            return f"id={element_id} をクリックしました。現在のURL: {page.url}"

        return worker.run(_click)

    @tool
    def fill_field(element_id: int, text: str) -> str:
        """observe_pageで得たidの入力欄に文字列を入力する。"""

        def _fill(page):
            page.fill(f'[data-onmitsu-id="{element_id}"]', text, timeout=5000)
            return f"id={element_id} に '{text}' を入力しました。"

        return worker.run(_fill)

    @tool
    def take_screenshot(label: str) -> str:
        """現在の画面をスクリーンショットとして保存する。
        問題箇所の証跡を残す際にrecord_findingとセットで使う。"""
        shot_count["n"] += 1
        filename = f"{shot_count['n']:02d}_{label}.png"
        worker.run(lambda page: page.screenshot(path=str(output_dir / filename)))
        return filename

    @tool
    def record_finding(
        severity: str, title: str, detail: str, screenshot_label: str = ""
    ) -> str:
        """UX/アクセシビリティ上の問題点を記録する。
        severityは 'high' | 'medium' | 'low' のいずれか。
        気づいた問題は感想を述べるだけでなく必ずこのツールで記録すること。"""
        current_url = worker.run(lambda page: page.url)
        findings.append(
            {
                "severity": severity,
                "title": title,
                "detail": detail,
                "screenshot": screenshot_label,
                "url": current_url,
            }
        )
        return "記録しました。"

    @tool
    def wait_seconds(seconds: float) -> str:
        """指定秒数だけ待機する。セッションタイムアウトの挙動を確認する際に使う。
        (最大30秒に制限される)"""
        capped = min(seconds, 30)
        worker.run(lambda page: page.wait_for_timeout(capped * 1000))
        return f"{capped}秒待機しました。"

    return [
        open_url,
        observe_page,
        read_page_text,
        click_element,
        fill_field,
        take_screenshot,
        record_finding,
        wait_seconds,
    ]
