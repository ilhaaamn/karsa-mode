"""Run after npm run build with Python Playwright and Chrome installed."""
from playwright.sync_api import expect, sync_playwright
from drawer_test import serve


def test_board():
    tasks = [dict(id=f"task-{i}", title=f"Example {i}", repo="/demo", agent="demo",
                  status=status, stage=stage, events=[], spec_version=int(i == 2),
                  updated="2026-01-01 12:00:00", created="2026-01-01 12:00:00")
             for i, (status, stage) in enumerate([
                 ("Allocated", ""), ("Waiting", "clarify"), ("Running", ""),
                 ("Blocked", "implement"), ("Interrupted", "review"),
                 ("Queued", ""), ("Done", ""), ("Cancelled", "")])]
    tasks[0].update(repo="/other", agent="other")
    archived = dict(tasks[6], id="old", title="Archived task", archived=True)
    writes = []

    def route(request):
        if request.request.method != "GET":
            writes.append(request.request.method)
            return request.abort()
        if "/api/tasks" in request.request.url:
            if "archived=true" in request.request.url:
                return request.fulfill(json=[archived])
            return request.fulfill(json=tasks)
        serve(request)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        page = browser.new_page()
        page.route("**/*", route)
        page.add_init_script("""window.EventSource = class {
            constructor(){window.refreshTasks = () => this.onmessage({data:'ready'})
                          queueMicrotask(window.refreshTasks)}
            close(){}
        }""")
        page.goto("http://factory.test/")
        lanes = page.locator("main section")
        expect(lanes.locator(".card")).to_have_count(7)
        expect(lanes).to_have_count(4)
        assert [lane.locator(".card").count() for lane in lanes.all()] == [1, 2, 3, 1]
        button = lambda name: page.get_by_role("button", name=name, exact=True)
        for i in range(7):
            expect(lanes.get_by_text(f"Example {i}", exact=True)).to_have_count(1)
        expect(lanes.nth(2)).to_contain_text("Review")
        button("Detailed").click()
        button("Overview").click()
        fresh = browser.new_context(storage_state=page.context.storage_state())
        reopened = fresh.new_page()
        reopened.route("**/*", route)
        reopened.add_init_script("window.EventSource=class{constructor(){queueMicrotask(()=>this.onmessage({data:'ready'}))} close(){}}")
        reopened.goto("http://factory.test/")
        expect(reopened.locator("main section")).to_have_count(7)
        fresh.close()
        page.reload()
        expect(lanes).to_have_count(7)
        button("Overview").click()
        inbox = page.get_by_role("region", name="Inbox")
        expect(inbox.get_by_role("button")).to_have_count(4)
        expect(inbox).to_contain_text("Approve specification v1")
        assert inbox.bounding_box()["y"] < lanes.first.bounding_box()["y"]
        inbox.get_by_text("Example 2").click()
        expect(page.get_by_role("dialog")).to_contain_text("Example 2")
        page.keyboard.press("Escape")
        lanes.get_by_text("Example 6").click()
        expect(page.get_by_role("dialog")).to_contain_text("private link")
        page.keyboard.press("Escape")
        page.get_by_label("Status", exact=True).select_option("Waiting")
        expect(inbox.get_by_role("button")).to_have_count(1)
        button("Parent").click()
        expect(lanes.locator(".card")).to_have_count(1)
        page.get_by_role("searchbox").fill("Example 0")
        expect(inbox).to_have_count(0)
        button("Clear filters").click()
        page.get_by_label("Agent", exact=True).select_option("other")
        expect(inbox).to_have_count(0)
        button("Clear filters").click()
        button("All projects").click()
        page.get_by_role("checkbox", name="other").click()
        page.keyboard.press("Escape")
        expect(inbox).to_have_count(0)
        button("Clear filters").click()
        expect(inbox.get_by_role("button")).to_have_count(4)
        page.get_by_role("searchbox").fill("Example 1")
        expect(inbox.get_by_role("button")).to_have_count(1)
        tasks[1].update(status="Running")
        page.evaluate("refreshTasks()")
        expect(inbox).to_have_count(0)
        expect(lanes.locator(".card")).to_have_count(1)
        button("Clear filters").click()
        page.get_by_role("navigation").get_by_text("Inbox").click()
        expect(page.locator("article")).to_have_count(3)
        button("Cancelled").click()
        expect(page.get_by_text("Example 7")).to_be_visible()
        button("Archived").click()
        expect(page.get_by_text("Archived task")).to_be_visible()
        page.evaluate("localStorage.setItem('karsa.board.view','invalid')")
        page.reload()
        expect(lanes).to_have_count(4)
        page.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error()}})")
        page.reload()
        expect(lanes).to_have_count(4)
        button("Detailed").click()
        expect(lanes).to_have_count(7)
        assert not writes
        browser.close()


if __name__ == "__main__":
    test_board()
