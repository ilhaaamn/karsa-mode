"""Run after npm run build with Python Playwright and Chrome installed."""

from pathlib import Path

from playwright.sync_api import sync_playwright, expect


def serve(route):
    path = route.request.url.split("factory.test/")[1].split("?")[0]
    if path == "api/tasks":
        route.fulfill(json=[dict(
            id="demo", title="Example task", repo="/example", status="Running",
            events=[], agent="test", created="2026-01-01 12:00:00", updated="2026-01-01 12:00:00",
        )])
    else:
        route.fulfill(path=Path(__file__).parent / "dist" / (path or "index.html"))


def test_drawer():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 1440, "height": 800})
        page.route("**/*", serve)
        # A finite SSE response disconnects before the task fetch can finish.
        page.add_init_script("""
            window.EventSource = class {
                constructor() { queueMicrotask(() => this.onmessage?.({data: 'ready'})) }
                close() {}
            }
        """)
        page.goto("http://factory.test/")
        task = page.get_by_text("Example task", exact=True)
        drawer = page.get_by_role("dialog")
        task.click()
        expect(drawer).to_have_css("width", "700px")
        page.mouse.move(743, 300)
        page.mouse.down()
        page.mouse.move(593, 300)
        page.mouse.up()
        expect(drawer).to_have_css("width", "850px")
        page.reload()
        task.click()
        drawer.get_by_text("Spec", exact=True).click()
        expect(drawer).to_have_css("width", "850px")
        page.set_viewport_size({"width": 680, "height": 800})
        expect(drawer).to_have_css("width", "680px")
        expect(page.get_by_role("separator", name="Resize task details")).to_be_hidden()
        page.set_viewport_size({"width": 1440, "height": 800})
        expect(drawer).to_have_css("width", "850px")
        browser.close()


if __name__ == "__main__":
    test_drawer()
