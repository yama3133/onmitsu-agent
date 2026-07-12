"""ブラウザセッションの生成。

ローカル実行時は Playwright のヘッドレス Chromium を直接起動する。
AgentCore 実行時は AgentCore Browser Tool が提供するマネージドブラウザに
CDP 経由で接続する。どちらも Playwright の Page オブジェクトを返すため、
呼び出し側（tools.py）はどちらのセッションかを意識しなくてよい。

Playwright の同期APIは「ブラウザを開いたスレッド」からしか操作できない。
一方 Strands Agents はツールを内部のイベントループ用スレッドで実行するため、
そのままでは greenlet.error でクラッシュする。BrowserWorker は専用の
1スレッドを立て、ブラウザの起動〜全ツール操作〜終了をすべてそのスレッド上で
実行することでこの制約を吸収する。
"""

from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
from typing import Any, Callable, Iterator

from playwright.sync_api import Page, sync_playwright


@contextmanager
def local_browser_session(headless: bool = True) -> Iterator[Page]:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=headless)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        try:
            yield page
        finally:
            browser.close()


@contextmanager
def agentcore_browser_session(region: str) -> Iterator[Page]:
    from bedrock_agentcore.tools.browser_client import browser_session

    with browser_session(region=region) as client:
        ws_url, headers = client.generate_ws_headers()
        with sync_playwright() as p:
            browser = p.chromium.connect_over_cdp(ws_url, headers=headers)
            context = (
                browser.contexts[0] if browser.contexts else browser.new_context()
            )
            page = context.pages[0] if context.pages else context.new_page()
            page.set_viewport_size({"width": 1280, "height": 800})
            try:
                yield page
            finally:
                browser.close()


def open_browser_session(
    use_agentcore: bool, region: str = "us-east-1", headless: bool = True
):
    if use_agentcore:
        return agentcore_browser_session(region=region)
    return local_browser_session(headless=headless)


class BrowserWorker:
    """Playwright操作を専用1スレッドに直列化するプロキシ。

    run() に渡した関数は page を引数に、必ずブラウザ起動と同一のスレッドで
    実行される。呼び出し元スレッドは結果が返るまでブロックする。
    """

    def __init__(
        self,
        use_agentcore: bool,
        region: str = "us-east-1",
        headless: bool = True,
    ) -> None:
        self._executor = ThreadPoolExecutor(max_workers=1)
        self._cm = open_browser_session(use_agentcore, region=region, headless=headless)
        self._page: Page = self._executor.submit(self._cm.__enter__).result()

    def run(self, func: Callable[[Page], Any]) -> Any:
        return self._executor.submit(func, self._page).result()

    def close(self) -> None:
        try:
            self._executor.submit(self._cm.__exit__, None, None, None).result()
        finally:
            self._executor.shutdown(wait=True)

    def __enter__(self) -> "BrowserWorker":
        return self

    def __exit__(self, exc_type, exc_val, exc_tb) -> None:
        self.close()
